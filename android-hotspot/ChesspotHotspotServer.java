package com.chesspot.app;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.EOFException;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Zero-dependency RFC 6455 WebSocket + static HTTP relay server for Chesspot Hotspot/LAN play.
 * Compatible with Java 8+ and Android API 21+.
 *
 * Can be embedded directly in Android (via AssetProvider reading assets/public/)
 * or run standalone on desktop/CLI for testing:
 *   javac ChesspotHotspotServer.java && java com.chesspot.app.ChesspotHotspotServer 3000 /path/to/www
 */
public class ChesspotHotspotServer {
    public static final int DEFAULT_PORT = 3000;
    private static final String WS_MAGIC_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
    private static final int MAX_FRAME_BYTES = 2 * 1024 * 1024; // 2 MB safety cap
    private static final char[] BASE64_TABLE =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".toCharArray();

    private static final Set<String> RELAY_TYPES = new HashSet<String>();
    static {
        RELAY_TYPES.add("move");
        RELAY_TYPES.add("resign");
        RELAY_TYPES.add("claim_victory");
        RELAY_TYPES.add("reset");
        RELAY_TYPES.add("restart");
        RELAY_TYPES.add("start_match");
    }

    public interface AssetProvider {
        byte[] readAsset(String path) throws IOException;
    }

    private final int port;
    private final AssetProvider assetProvider;
    private final ConcurrentHashMap<String, Room> rooms = new ConcurrentHashMap<String, Room>();
    private final Set<ClientConnection> allClients =
            Collections.newSetFromMap(new ConcurrentHashMap<ClientConnection, Boolean>());

    private volatile boolean running = false;
    private ServerSocket serverSocket;
    private Thread acceptThread;
    private ExecutorService clientPool;

    public ChesspotHotspotServer(int port, AssetProvider assetProvider) {
        this.port = port > 0 && port <= 65535 ? port : DEFAULT_PORT;
        this.assetProvider = assetProvider;
    }

    public synchronized void start() throws IOException {
        if (running) return;
        ServerSocket ss = new ServerSocket();
        ss.setReuseAddress(true);
        ss.bind(new InetSocketAddress("0.0.0.0", port), 32);
        this.serverSocket = ss;
        this.clientPool = Executors.newCachedThreadPool();
        this.running = true;

        acceptThread = new Thread(new Runnable() {
            @Override
            public void run() {
                acceptLoop();
            }
        }, "ChesspotHotspotAccept");
        acceptThread.setDaemon(true);
        acceptThread.start();
    }

    public synchronized void stop() {
        if (!running) return;
        running = false;
        try {
            if (serverSocket != null) {
                serverSocket.close();
            }
        } catch (IOException ignored) {
        }
        serverSocket = null;

        List<ClientConnection> snapshot = new ArrayList<ClientConnection>(allClients);
        for (ClientConnection c : snapshot) {
            c.closeSilently();
        }
        allClients.clear();
        rooms.clear();

        if (clientPool != null) {
            clientPool.shutdownNow();
            clientPool = null;
        }
        acceptThread = null;
    }

    public boolean isRunning() {
        return running;
    }

    public int getPort() {
        return serverSocket != null ? serverSocket.getLocalPort() : port;
    }

    public int getConnectedClientCount() {
        return allClients.size();
    }

    private void acceptLoop() {
        while (running) {
            final Socket socket;
            try {
                ServerSocket ss = serverSocket;
                if (ss == null) break;
                socket = ss.accept();
            } catch (IOException e) {
                if (!running) break;
                continue;
            }
            try {
                socket.setTcpNoDelay(true);
                socket.setKeepAlive(true);
            } catch (SocketException ignored) {
            }
            ExecutorService pool = clientPool;
            if (pool == null || pool.isShutdown()) {
                try {
                    socket.close();
                } catch (IOException ignored) {
                }
                break;
            }
            pool.execute(new Runnable() {
                @Override
                public void run() {
                    handleSocket(socket);
                }
            });
        }
    }

    private void handleSocket(Socket socket) {
        ClientConnection conn = null;
        try {
            BufferedInputStream in = new BufferedInputStream(socket.getInputStream());
            OutputStream out = socket.getOutputStream();

            HttpRequest req = readHttpRequest(in);
            if (req == null) {
                return;
            }

            String upgrade = req.headers.get("upgrade");
            String wsKey = req.headers.get("sec-websocket-key");
            if (upgrade != null && upgrade.toLowerCase(Locale.US).contains("websocket") && wsKey != null) {
                String accept = computeWebSocketAccept(wsKey.trim());
                String response =
                        "HTTP/1.1 101 Switching Protocols\r\n" +
                        "Upgrade: websocket\r\n" +
                        "Connection: Upgrade\r\n" +
                        "Sec-WebSocket-Accept: " + accept + "\r\n\r\n";
                synchronized (out) {
                    out.write(response.getBytes(StandardCharsets.US_ASCII));
                    out.flush();
                }

                conn = new ClientConnection(socket, out);
                allClients.add(conn);
                readWebSocketLoop(in, conn);
            } else {
                serveHttpStatic(req, out);
            }
        } catch (IOException ignored) {
        } finally {
            if (conn != null) {
                cleanupClient(conn);
                allClients.remove(conn);
            }
            try {
                socket.close();
            } catch (IOException ignored) {
            }
        }
    }

    private void serveHttpStatic(HttpRequest req, OutputStream out) throws IOException {
        if ("/health".equals(req.path)) {
            byte[] body = "{\"ok\":true,\"server\":\"chesspot-hotspot\"}".getBytes(StandardCharsets.UTF_8);
            writeHttpResponse(out, 200, "OK", "application/json; charset=utf-8", body);
            return;
        }
        if (assetProvider == null) {
            writeHttpResponse(
                    out,
                    200,
                    "OK",
                    "text/plain; charset=utf-8",
                    "Chesspot Hotspot WebSocket server is running.".getBytes(StandardCharsets.UTF_8));
            return;
        }

        String relPath = sanitizeStaticPath(req.path);
        if (relPath == null) {
            writeHttpResponse(out, 404, "Not Found", "text/plain; charset=utf-8",
                    "Not found".getBytes(StandardCharsets.UTF_8));
            return;
        }

        byte[] data;
        try {
            data = assetProvider.readAsset(relPath);
        } catch (IOException e) {
            data = null;
        }

        if (data == null) {
            writeHttpResponse(out, 404, "Not Found", "text/plain; charset=utf-8",
                    "Not found".getBytes(StandardCharsets.UTF_8));
            return;
        }

        writeHttpResponse(out, 200, "OK", getMimeType(relPath), data);
    }

    private static String sanitizeStaticPath(String rawPath) {
        if (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) {
            return "index.html";
        }
        int qIdx = rawPath.indexOf('?');
        String clean = qIdx >= 0 ? rawPath.substring(0, qIdx) : rawPath;
        if (clean.startsWith("/")) clean = clean.substring(1);
        if (clean.isEmpty()) return "index.html";
        if (clean.contains("..") || clean.contains("\\") || clean.startsWith("/")) {
            return null;
        }
        if ("index.html".equals(clean) || "style.css".equals(clean) || "game.js".equals(clean)) {
            return clean;
        }
        if (clean.startsWith("sounds/") && clean.endsWith(".mp3") && clean.indexOf('/', 7) < 0) {
            return clean;
        }
        return null;
    }

    private static String getMimeType(String path) {
        String lower = path.toLowerCase(Locale.US);
        if (lower.endsWith(".html")) return "text/html; charset=utf-8";
        if (lower.endsWith(".css")) return "text/css; charset=utf-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".json")) return "application/json; charset=utf-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    private static void writeHttpResponse(
            OutputStream out, int code, String reason, String contentType, byte[] body) throws IOException {
        String header =
                "HTTP/1.1 " + code + " " + reason + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + body.length + "\r\n" +
                "Cache-Control: no-store\r\n" +
                "Connection: close\r\n\r\n";
        synchronized (out) {
            out.write(header.getBytes(StandardCharsets.US_ASCII));
            out.write(body);
            out.flush();
        }
    }

    private void readWebSocketLoop(InputStream in, ClientConnection conn) throws IOException {
        ByteArrayOutputStream fragBuf = null;
        while (running) {
            int b0 = in.read();
            if (b0 < 0) break;
            int b1 = in.read();
            if (b1 < 0) break;

            boolean fin = (b0 & 0x80) != 0;
            int opcode = b0 & 0x0F;
            boolean masked = (b1 & 0x80) != 0;
            long payloadLen = b1 & 0x7F;

            if (payloadLen == 126) {
                int hi = in.read();
                int lo = in.read();
                if (hi < 0 || lo < 0) break;
                payloadLen = ((hi & 0xFF) << 8) | (lo & 0xFF);
            } else if (payloadLen == 127) {
                long len = 0;
                for (int i = 0; i < 8; i++) {
                    int b = in.read();
                    if (b < 0) return;
                    len = (len << 8) | (b & 0xFF);
                }
                payloadLen = len;
            }

            if (payloadLen < 0 || payloadLen > MAX_FRAME_BYTES) {
                sendCloseQuietly(conn);
                break;
            }

            byte[] mask = new byte[4];
            if (masked) {
                readFully(in, mask, 0, 4);
            }

            byte[] payload = new byte[(int) payloadLen];
            if (payloadLen > 0) {
                readFully(in, payload, 0, (int) payloadLen);
                if (masked) {
                    for (int i = 0; i < payload.length; i++) {
                        payload[i] = (byte) (payload[i] ^ mask[i & 3]);
                    }
                }
            }

            if (opcode == 0x8) { // Close
                sendFrameQuietly(conn, 0x8, new byte[0]);
                break;
            } else if (opcode == 0x9) { // Ping -> Pong
                sendFrameQuietly(conn, 0xA, payload);
            } else if (opcode == 0xA) { // Pong
                // Ignore
            } else if (opcode == 0x1 || opcode == 0x0) { // Text or Continuation
                if (opcode == 0x1) {
                    if (fin) {
                        handleTextMessage(conn, new String(payload, StandardCharsets.UTF_8));
                    } else {
                        fragBuf = new ByteArrayOutputStream(payload.length);
                        fragBuf.write(payload);
                    }
                } else if (fragBuf != null) {
                    if (fragBuf.size() + payload.length > MAX_FRAME_BYTES) {
                        sendCloseQuietly(conn);
                        break;
                    }
                    fragBuf.write(payload);
                    if (fin) {
                        String full = new String(fragBuf.toByteArray(), StandardCharsets.UTF_8);
                        fragBuf = null;
                        handleTextMessage(conn, full);
                    }
                }
            }
        }
    }

    private void handleTextMessage(ClientConnection conn, String raw) {
        String type = extractJsonString(raw, "type");
        if (type == null) return;

        if ("join".equals(type)) {
            String roomCode = extractJsonString(raw, "room");
            if (roomCode == null) return;
            roomCode = roomCode.trim().toUpperCase(Locale.US);
            if (roomCode.isEmpty()) return;

            String seat = extractJsonString(raw, "seat");
            if (seat != null) seat = seat.trim();
            String msgMode = extractJsonString(raw, "mode");
            String msgRuleset = extractJsonString(raw, "ruleset");

            cleanupClient(conn);

            Room room = rooms.get(roomCode);
            if (room == null) {
                Room created = new Room(roomCode);
                Room existing = rooms.putIfAbsent(roomCode, created);
                room = existing != null ? existing : created;
            }

            List<ClientConnection> notifyPeers;
            int playerCount;
            String seatsJson;
            String activeMode;
            String activeRuleset;
            boolean seatTaken = false;

            synchronized (room) {
                if (seat != null && !seat.isEmpty()) {
                    ClientConnection holder = room.seats.get(seat);
                    if (holder != null && holder != conn) {
                        seatTaken = true;
                    }
                }
                if (seatTaken) {
                    seatsJson = buildSeatsJsonArray(room.seats.keySet());
                    playerCount = room.clients.size();
                    activeMode = room.mode;
                    activeRuleset = room.ruleset;
                    notifyPeers = Collections.emptyList();
                } else {
                    if (room.clients.isEmpty()) {
                        if (msgMode != null && !msgMode.isEmpty()) room.mode = msgMode;
                        if (msgRuleset != null && !msgRuleset.isEmpty()) room.ruleset = msgRuleset;
                    }
                    room.clients.add(conn);
                    if (seat != null && !seat.isEmpty()) {
                        room.seats.put(seat, conn);
                    }
                    conn.roomCode = roomCode;
                    conn.seat = seat;
                    playerCount = room.clients.size();
                    seatsJson = buildSeatsJsonArray(room.seats.keySet());
                    activeMode = room.mode;
                    activeRuleset = room.ruleset;
                    notifyPeers = new ArrayList<ClientConnection>(room.clients);
                }
            }

            if (seatTaken) {
                String takenMsg = "{\"type\":\"seat_taken\",\"room\":\"" + escapeJson(roomCode) +
                        "\",\"seat\":\"" + escapeJson(seat) +
                        "\",\"players\":" + playerCount +
                        ",\"seats\":" + seatsJson + "}";
                sendTextQuietly(conn, takenMsg);
                return;
            }

            StringBuilder joined = new StringBuilder();
            joined.append("{\"type\":\"joined\",\"room\":\"").append(escapeJson(roomCode)).append('"');
            if (seat != null && !seat.isEmpty()) {
                joined.append(",\"seat\":\"").append(escapeJson(seat)).append('"');
            }
            if (activeMode != null && !activeMode.isEmpty()) {
                joined.append(",\"mode\":\"").append(escapeJson(activeMode)).append('"');
            }
            if (activeRuleset != null && !activeRuleset.isEmpty()) {
                joined.append(",\"ruleset\":\"").append(escapeJson(activeRuleset)).append('"');
            }
            joined.append(",\"players\":").append(playerCount);
            joined.append(",\"seats\":").append(seatsJson).append('}');
            sendTextQuietly(conn, joined.toString());

            StringBuilder peerJoined = new StringBuilder();
            peerJoined.append("{\"type\":\"peer_joined\",\"room\":\"").append(escapeJson(roomCode)).append('"');
            if (seat != null && !seat.isEmpty()) {
                peerJoined.append(",\"seat\":\"").append(escapeJson(seat)).append('"');
            }
            peerJoined.append(",\"players\":").append(playerCount);
            peerJoined.append(",\"seats\":").append(seatsJson).append('}');
            String peerJson = peerJoined.toString();

            for (ClientConnection peer : notifyPeers) {
                if (peer != conn) {
                    sendTextQuietly(peer, peerJson);
                }
            }
            return;
        }

        if ("ping".equals(type)) {
            sendTextQuietly(conn, "{\"type\":\"pong\"}");
            return;
        }

        if (RELAY_TYPES.contains(type) && conn.roomCode != null) {
            Room room = rooms.get(conn.roomCode);
            if (room == null) return;
            List<ClientConnection> peers;
            synchronized (room) {
                if ("restart".equals(type) || "reset".equals(type) || "start_match".equals(type)) {
                    String newMode = extractJsonString(raw, "mode");
                    String newRuleset = extractJsonString(raw, "ruleset");
                    if (newMode != null && !newMode.isEmpty()) room.mode = newMode;
                    if (newRuleset != null && !newRuleset.isEmpty()) room.ruleset = newRuleset;
                }
                peers = new ArrayList<ClientConnection>(room.clients);
            }
            // Relay the raw JSON verbatim so nested move objects remain untouched.
            for (ClientConnection peer : peers) {
                if (peer != conn) {
                    sendTextQuietly(peer, raw);
                }
            }
        }
    }

    private void cleanupClient(ClientConnection conn) {
        String code = conn.roomCode;
        String seat = conn.seat;
        conn.roomCode = null;
        conn.seat = null;
        if (code == null) return;

        Room room = rooms.get(code);
        if (room == null) return;

        List<ClientConnection> remaining;
        int playerCount;
        String seatsJson;
        synchronized (room) {
            room.clients.remove(conn);
            if (seat != null && room.seats.get(seat) == conn) {
                room.seats.remove(seat);
            }
            if (room.clients.isEmpty()) {
                rooms.remove(code, room);
                return;
            }
            playerCount = room.clients.size();
            seatsJson = buildSeatsJsonArray(room.seats.keySet());
            remaining = new ArrayList<ClientConnection>(room.clients);
        }

        StringBuilder msg = new StringBuilder();
        msg.append("{\"type\":\"peer_left\",\"room\":\"").append(escapeJson(code)).append('"');
        if (seat != null && !seat.isEmpty()) {
            msg.append(",\"seat\":\"").append(escapeJson(seat)).append('"');
        }
        msg.append(",\"players\":").append(playerCount);
        msg.append(",\"seats\":").append(seatsJson).append('}');
        String json = msg.toString();

        for (ClientConnection peer : remaining) {
            sendTextQuietly(peer, json);
        }
    }

    private static void sendTextQuietly(ClientConnection conn, String text) {
        sendFrameQuietly(conn, 0x1, text.getBytes(StandardCharsets.UTF_8));
    }

    private static void sendCloseQuietly(ClientConnection conn) {
        sendFrameQuietly(conn, 0x8, new byte[0]);
    }

    private static void sendFrameQuietly(ClientConnection conn, int opcode, byte[] payload) {
        try {
            synchronized (conn.out) {
                conn.out.write(0x80 | (opcode & 0x0F));
                int len = payload.length;
                if (len <= 125) {
                    conn.out.write(len);
                } else if (len <= 65535) {
                    conn.out.write(126);
                    conn.out.write((len >> 8) & 0xFF);
                    conn.out.write(len & 0xFF);
                } else {
                    conn.out.write(127);
                    long llen = len;
                    for (int i = 7; i >= 0; i--) {
                        conn.out.write((int) ((llen >> (i * 8)) & 0xFF));
                    }
                }
                if (len > 0) {
                    conn.out.write(payload);
                }
                conn.out.flush();
            }
        } catch (IOException e) {
            conn.closeSilently();
        }
    }

    private static HttpRequest readHttpRequest(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        int state = 0;
        while (buf.size() < 16384) {
            int b = in.read();
            if (b < 0) return null;
            buf.write(b);
            if (state == 0 && b == '\r') state = 1;
            else if (state == 1 && b == '\n') state = 2;
            else if (state == 2 && b == '\r') state = 3;
            else if (state == 3 && b == '\n') break;
            else state = (b == '\r') ? 1 : 0;
        }
        String raw = new String(buf.toByteArray(), StandardCharsets.US_ASCII);
        String[] lines = raw.split("\r\n");
        if (lines.length == 0) return null;

        String[] reqLine = lines[0].split(" ");
        if (reqLine.length < 2) return null;

        Map<String, String> headers = new HashMap<String, String>();
        for (int i = 1; i < lines.length; i++) {
            String line = lines[i];
            if (line.isEmpty()) break;
            int idx = line.indexOf(':');
            if (idx > 0) {
                String k = line.substring(0, idx).trim().toLowerCase(Locale.US);
                String v = line.substring(idx + 1).trim();
                headers.put(k, v);
            }
        }
        return new HttpRequest(reqLine[0], reqLine[1], headers);
    }

    private static void readFully(InputStream in, byte[] dst, int off, int len) throws IOException {
        int total = 0;
        while (total < len) {
            int r = in.read(dst, off + total, len - total);
            if (r < 0) throw new EOFException("Unexpected EOF");
            total += r;
        }
    }

    private static String computeWebSocketAccept(String clientKey) throws IOException {
        try {
            MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
            byte[] digest = sha1.digest((clientKey + WS_MAGIC_GUID).getBytes(StandardCharsets.US_ASCII));
            return encodeBase64(digest);
        } catch (Exception e) {
            throw new IOException("SHA-1 unavailable", e);
        }
    }

    // Minimal Base64 encoder for API 21+ compatibility (java.util.Base64 requires API 26).
    private static String encodeBase64(byte[] data) {
        StringBuilder sb = new StringBuilder(((data.length + 2) / 3) * 4);
        int i = 0;
        while (i < data.length) {
            int b0 = data[i++] & 0xFF;
            int b1 = i < data.length ? (data[i++] & 0xFF) : -1;
            int b2 = i < data.length ? (data[i++] & 0xFF) : -1;
            sb.append(BASE64_TABLE[b0 >> 2]);
            sb.append(BASE64_TABLE[((b0 & 0x03) << 4) | (b1 >= 0 ? (b1 >> 4) : 0)]);
            sb.append(b1 >= 0 ? BASE64_TABLE[((b1 & 0x0F) << 2) | (b2 >= 0 ? (b2 >> 6) : 0)] : '=');
            sb.append(b2 >= 0 ? BASE64_TABLE[b2 & 0x3F] : '=');
        }
        return sb.toString();
    }

    // Lightweight top-level JSON string extractor (handles escapes without external JSON libs).
    private static String extractJsonString(String json, String key) {
        int n = json.length();
        int i = 0;
        int depth = 0;
        while (i < n) {
            char c = json.charAt(i);
            if (c == '{') {
                depth++;
                i++;
            } else if (c == '}') {
                depth--;
                i++;
            } else if (c == '"') {
                int[] next = new int[1];
                String str = readJsonString(json, i, next);
                if (str == null) return null;
                i = next[0];
                if (depth == 1) {
                    int j = skipWs(json, i);
                    if (j < n && json.charAt(j) == ':') {
                        j = skipWs(json, j + 1);
                        if (key.equals(str)) {
                            if (j < n && json.charAt(j) == '"') {
                                return readJsonString(json, j, new int[1]);
                            }
                            return null;
                        }
                        i = j;
                    }
                }
            } else {
                i++;
            }
        }
        return null;
    }

    private static int skipWs(String s, int i) {
        int n = s.length();
        while (i < n) {
            char c = s.charAt(i);
            if (c == ' ' || c == '\t' || c == '\r' || c == '\n') i++;
            else break;
        }
        return i;
    }

    private static String readJsonString(String s, int startQuote, int[] outNext) {
        int n = s.length();
        if (startQuote >= n || s.charAt(startQuote) != '"') return null;
        StringBuilder sb = new StringBuilder();
        int i = startQuote + 1;
        while (i < n) {
            char c = s.charAt(i++);
            if (c == '"') {
                outNext[0] = i;
                return sb.toString();
            }
            if (c == '\\' && i < n) {
                char esc = s.charAt(i++);
                if (esc == '"' || esc == '\\' || esc == '/') sb.append(esc);
                else if (esc == 'b') sb.append('\b');
                else if (esc == 'f') sb.append('\f');
                else if (esc == 'n') sb.append('\n');
                else if (esc == 'r') sb.append('\r');
                else if (esc == 't') sb.append('\t');
                else if (esc == 'u' && i + 4 <= n) {
                    try {
                        sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                    } catch (NumberFormatException ignored) {
                    }
                    i += 4;
                } else {
                    sb.append(esc);
                }
            } else {
                sb.append(c);
            }
        }
        return null;
    }

    private static String buildSeatsJsonArray(Set<String> seats) {
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (String seat : seats) {
            if (!first) sb.append(',');
            first = false;
            sb.append('"').append(escapeJson(seat)).append('"');
        }
        sb.append(']');
        return sb.toString();
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(s.length() + 4);
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') sb.append('\\').append(c);
            else if (c == '\n') sb.append("\\n");
            else if (c == '\r') sb.append("\\r");
            else if (c == '\t') sb.append("\\t");
            else if (c < 0x20) sb.append(String.format(Locale.US, "\\u%04x", (int) c));
            else sb.append(c);
        }
        return sb.toString();
    }

    /**
     * Returns candidate IPv4 addresses sorted with likely Android hotspot/AP addresses first.
     */
    public static List<String> detectLocalIps() {
        List<RankedIp> ranked = new ArrayList<RankedIp>();
        try {
            Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
            if (ifaces != null) {
                while (ifaces.hasMoreElements()) {
                    NetworkInterface nif = ifaces.nextElement();
                    if (!nif.isUp() || nif.isLoopback() || nif.isVirtual()) continue;
                    String name = nif.getName() == null ? "" : nif.getName().toLowerCase(Locale.US);
                    if (name.startsWith("rmnet") || name.startsWith("ccmni") || name.startsWith("pdp")) {
                        continue; // Skip cellular WAN interfaces
                    }
                    Enumeration<InetAddress> addrs = nif.getInetAddresses();
                    while (addrs.hasMoreElements()) {
                        InetAddress addr = addrs.nextElement();
                        if (!(addr instanceof Inet4Address) || addr.isLoopbackAddress()) continue;
                        String ip = addr.getHostAddress();
                        if (ip == null || ip.startsWith("169.254.")) continue;
                        int score = scoreHotspotIp(name, ip);
                        ranked.add(new RankedIp(ip, score));
                    }
                }
            }
        } catch (SocketException ignored) {
        }

        Collections.sort(ranked);
        List<String> result = new ArrayList<String>();
        for (RankedIp r : ranked) {
            if (!result.contains(r.ip)) {
                result.add(r.ip);
            }
        }
        return result;
    }

    private static int scoreHotspotIp(String ifName, String ip) {
        int score = 0;
        if ("192.168.43.1".equals(ip)) score += 100;
        else if (ip.startsWith("192.168.43.")) score += 85;
        else if (ip.startsWith("192.168.") && ip.endsWith(".1")) score += 75;
        else if (ip.startsWith("192.168.")) score += 60;
        else if (ip.startsWith("10.")) score += 45;
        else if (ip.startsWith("172.")) score += 40;

        if (ifName.startsWith("ap") || ifName.startsWith("swlan") || ifName.startsWith("softap")) {
            score += 50;
        } else if (ifName.startsWith("tether") || ifName.startsWith("rndis")) {
            score += 35;
        } else if (ifName.startsWith("wlan")) {
            score += 25;
        }
        return score;
    }

    private static final class RankedIp implements Comparable<RankedIp> {
        final String ip;
        final int score;

        RankedIp(String ip, int score) {
            this.ip = ip;
            this.score = score;
        }

        @Override
        public int compareTo(RankedIp o) {
            return Integer.compare(o.score, this.score);
        }
    }

    private static final class HttpRequest {
        final String method;
        final String path;
        final Map<String, String> headers;

        HttpRequest(String method, String path, Map<String, String> headers) {
            this.method = method;
            this.path = path;
            this.headers = headers;
        }
    }

    private static final class Room {
        final String code;
        final Set<ClientConnection> clients = new HashSet<ClientConnection>();
        final Map<String, ClientConnection> seats = new LinkedHashMap<String, ClientConnection>();
        String mode;
        String ruleset;

        Room(String code) {
            this.code = code;
        }
    }

    private static final class ClientConnection {
        final Socket socket;
        final OutputStream out;
        volatile String roomCode;
        volatile String seat;

        ClientConnection(Socket socket, OutputStream out) {
            this.socket = socket;
            this.out = out;
        }

        void closeSilently() {
            try {
                socket.close();
            } catch (IOException ignored) {
            }
        }
    }

    // Standalone CLI entry point for local testing without Android SDK.
    public static void main(String[] args) throws Exception {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : DEFAULT_PORT;
        final File webRoot = args.length > 1 ? new File(args[1]) : null;
        AssetProvider provider = webRoot == null ? null : new AssetProvider() {
            @Override
            public byte[] readAsset(String relPath) throws IOException {
                File f = new File(webRoot, relPath);
                if (!f.isFile()) return null;
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                FileInputStream fis = new FileInputStream(f);
                try {
                    byte[] buf = new byte[8192];
                    int r;
                    while ((r = fis.read(buf)) >= 0) out.write(buf, 0, r);
                } finally {
                    fis.close();
                }
                return out.toByteArray();
            }
        };

        final ChesspotHotspotServer server = new ChesspotHotspotServer(port, provider);
        server.start();
        List<String> ips = detectLocalIps();
        System.out.println("CHESSPOT_HOTSPOT_READY port=" + server.getPort() + " ips=" + ips);
        Runtime.getRuntime().addShutdownHook(new Thread(new Runnable() {
            @Override
            public void run() {
                server.stop();
            }
        }));
        Thread.sleep(Long.MAX_VALUE);
    }
}

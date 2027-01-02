const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = Number(process.env.PORT) || 3000;
const rooms = new Map();

const RELAY_TYPES = new Set([
  "move",
  "resign",
  "claim_victory",
  "reset",
  "restart",
  "start_match",
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mp3": "audio/mpeg",
};

function sanitizePath(rawUrl) {
  const cleanUrl = (rawUrl || "/").split("?")[0];
  if (cleanUrl === "/") return "index.html";
  const rel = cleanUrl.replace(/^\/+/, "");
  if (!rel || rel.includes("..") || rel.includes("\\")) return null;
  if (rel === "index.html" || rel === "style.css" || rel === "game.js") return rel;
  if (rel.startsWith("sounds/") && rel.endsWith(".mp3") && rel.indexOf("/", 7) === -1) return rel;
  return null;
}

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || "/").split("?")[0];
  if (cleanUrl === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true, server: "chesspot-node" }));
    return;
  }

  const relPath = sanitizePath(cleanUrl);
  if (!relPath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const filePath = path.join(__dirname, relPath);
  const ext = path.extname(relPath).toLowerCase();

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === "ENOENT" ? 404 : 500, {
        "Content-Type": "text/plain; charset=utf-8",
      });
      res.end(err.code === "ENOENT" ? "Not found" : "Error loading file");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
});

function getOrCreateRoom(code) {
  if (!rooms.has(code)) {
    rooms.set(code, {
      clients: new Set(),
      seats: new Map(),
      mode: null,
      ruleset: null,
    });
  }
  return rooms.get(code);
}

function removeFromRoom(ws) {
  const code = ws._roomCode;
  const seat = ws._seat;
  ws._roomCode = null;
  ws._seat = null;
  if (!code || !rooms.has(code)) return;

  const room = rooms.get(code);
  room.clients.delete(ws);
  if (seat && room.seats.get(seat) === ws) {
    room.seats.delete(seat);
  }

  if (room.clients.size === 0) {
    rooms.delete(code);
    return;
  }

  const seats = Array.from(room.seats.keys());
  const payload = JSON.stringify({
    type: "peer_left",
    room: code,
    seat: seat || undefined,
    players: room.clients.size,
    seats,
  });
  for (const client of room.clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
}

const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  ws._roomCode = null;
  ws._seat = null;

  ws.on("message", (raw) => {
    const rawStr = raw.toString();
    let msg;
    try {
      msg = JSON.parse(rawStr);
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== "string") return;

    if (msg.type === "join") {
      const code = String(msg.room || "").trim().toUpperCase();
      if (!code) return;
      const seat = typeof msg.seat === "string" ? msg.seat.trim() : "";

      removeFromRoom(ws);
      const room = getOrCreateRoom(code);

      if (seat && room.seats.has(seat) && room.seats.get(seat) !== ws) {
        ws.send(
          JSON.stringify({
            type: "seat_taken",
            room: code,
            seat,
            players: room.clients.size,
            seats: Array.from(room.seats.keys()),
          })
        );
        return;
      }

      if (room.clients.size === 0) {
        if (typeof msg.mode === "string" && msg.mode) room.mode = msg.mode;
        if (typeof msg.ruleset === "string" && msg.ruleset) room.ruleset = msg.ruleset;
      }

      room.clients.add(ws);
      if (seat) room.seats.set(seat, ws);
      ws._roomCode = code;
      ws._seat = seat || null;

      const count = room.clients.size;
      const seats = Array.from(room.seats.keys());
      ws.send(
        JSON.stringify({
          type: "joined",
          room: code,
          seat: seat || undefined,
          mode: room.mode || undefined,
          ruleset: room.ruleset || undefined,
          players: count,
          seats,
        })
      );

      const peerMsg = JSON.stringify({
        type: "peer_joined",
        room: code,
        seat: seat || undefined,
        players: count,
        seats,
      });
      for (const client of room.clients) {
        if (client !== ws && client.readyState === 1) {
          client.send(peerMsg);
        }
      }
      return;
    }

    if (msg.type === "ping") {
      if (ws.readyState === 1) ws.send(JSON.stringify({ type: "pong" }));
      return;
    }

    if (RELAY_TYPES.has(msg.type) && ws._roomCode && rooms.has(ws._roomCode)) {
      const room = rooms.get(ws._roomCode);
      if (msg.type === "restart" || msg.type === "reset" || msg.type === "start_match") {
        if (typeof msg.mode === "string" && msg.mode) room.mode = msg.mode;
        if (typeof msg.ruleset === "string" && msg.ruleset) room.ruleset = msg.ruleset;
      }
      for (const client of room.clients) {
        if (client !== ws && client.readyState === 1) {
          client.send(rawStr);
        }
      }
    }
  });

  ws.on("close", () => removeFromRoom(ws));
  ws.on("error", () => removeFromRoom(ws));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Chesspot running on http://0.0.0.0:${PORT}`);
});
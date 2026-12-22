const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = 3000;
const rooms = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || "/").split("?")[0];
  let fileName = cleanUrl === "/" ? "index.html" : path.basename(cleanUrl);

  const allowed = new Set(["index.html", "style.css", "game.js"]);
  if (!allowed.has(fileName)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const filePath = path.join(__dirname, fileName);
  const ext = path.extname(fileName);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Error loading file");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  let currentRoom = null;

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === "join") {
      const code = String(msg.room || "").trim().toUpperCase();
      if (!code) return;

      if (currentRoom && rooms.has(currentRoom)) {
        rooms.get(currentRoom).delete(ws);
      }

      currentRoom = code;
      if (!rooms.has(code)) {
        rooms.set(code, new Set());
      }
      rooms.get(code).add(ws);

      const count = rooms.get(code).size;
      ws.send(JSON.stringify({ type: "joined", room: code, players: count }));

      for (const client of rooms.get(code)) {
        if (client !== ws && client.readyState === 1) {
          client.send(JSON.stringify({ type: "peer_joined", players: count }));
        }
      }
      return;
    }

    if (
      (msg.type === "move" || msg.type === "reset" || msg.type === "restart") &&
      currentRoom &&
      rooms.has(currentRoom)
    ) {
      for (const client of rooms.get(currentRoom)) {
        if (client !== ws && client.readyState === 1) {
          client.send(JSON.stringify(msg));
        }
      }
    }
  });

  ws.on("close", () => {
    if (currentRoom && rooms.has(currentRoom)) {
      rooms.get(currentRoom).delete(ws);
      if (rooms.get(currentRoom).size === 0) {
        rooms.delete(currentRoom);
      }
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Chesspot running on http://0.0.0.0:${PORT}`);
});
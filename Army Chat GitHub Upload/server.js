import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const rooms = new Map();
let waitingSocket = null;

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  return rooms.get(roomId);
}

function leaveCurrentRoom(socket) {
  const roomId = socket.data.roomId;
  if (!roomId || !rooms.has(roomId)) return;

  const room = rooms.get(roomId);
  room.delete(socket.id);
  socket.leave(roomId);
  socket.to(roomId).emit("peer-left");
  socket.data.roomId = null;

  if (room.size === 0) {
    rooms.delete(roomId);
  }
}

io.on("connection", (socket) => {
  socket.on("find-partner", () => {
    if (waitingSocket?.id === socket.id) return;

    leaveCurrentRoom(socket);

    if (waitingSocket?.connected) {
      const partner = waitingSocket;
      const roomId = `${partner.id}-${socket.id}`;
      const room = getRoom(roomId);

      waitingSocket = null;
      room.add(partner.id);
      room.add(socket.id);

      partner.join(roomId);
      socket.join(roomId);
      partner.data.roomId = roomId;
      socket.data.roomId = roomId;

      partner.emit("matched", { roomId, isCaller: true });
      socket.emit("matched", { roomId, isCaller: false });
      return;
    }

    waitingSocket = socket;
    socket.emit("waiting");
  });

  socket.on("join-room", ({ roomId }) => {
    const room = getRoom(roomId);

    if (room.size >= 2) {
      socket.emit("room-full");
      return;
    }

    socket.join(roomId);
    room.add(socket.id);
    socket.data.roomId = roomId;

    socket.emit("joined-room", {
      roomId,
      isCaller: room.size === 2
    });

    if (room.size === 2) {
      socket.to(roomId).emit("peer-joined");
    }
  });

  socket.on("leave-room", () => {
    if (waitingSocket?.id === socket.id) {
      waitingSocket = null;
    }

    leaveCurrentRoom(socket);
  });

  socket.on("offer", ({ roomId, offer }) => {
    socket.to(roomId).emit("offer", { offer });
  });

  socket.on("answer", ({ roomId, answer }) => {
    socket.to(roomId).emit("answer", { answer });
  });

  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", { candidate });
  });

  socket.on("disconnect", () => {
    if (waitingSocket?.id === socket.id) {
      waitingSocket = null;
    }

    leaveCurrentRoom(socket);
  });
});

server.listen(PORT, () => {
  console.log(`Army Chat is running at http://localhost:${PORT}`);
});

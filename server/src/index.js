import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

import { CONFIG } from './config.js';
import { registerSocketHandlers } from './handlers/registerSocketHandlers.js';
import { RoomManager } from './rooms/RoomManager.js';

const app = express();
app.use(cors({ origin: CONFIG.CLIENT_ORIGIN }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: CONFIG.CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

const roomManager = new RoomManager(io);

io.on('connection', (socket) => {
  registerSocketHandlers(io, socket, roomManager);
});

httpServer.listen(CONFIG.PORT, () => {
  console.log(`Reflex game server listening on port ${CONFIG.PORT}`);
});

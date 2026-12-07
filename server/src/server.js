import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initSockets } from './sockets/socketHandler.js';
import { seedDatabaseIfEmpty } from './seed.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Connect Database (falls back smoothly to in-memory MongoDB if local daemon is absent)
    await connectDB();

    // 2. Seed realistic demo data if collection is empty
    await seedDatabaseIfEmpty();

    // 3. Create HTTP & Socket.IO server
    const server = http.createServer(app);

    const io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE']
      }
    });

    // 4. Initialize Socket.IO rooms & events
    initSockets(io);

    server.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`🚀 QueueLess Server running on http://localhost:${PORT}`);
      console.log(`📡 Socket.IO Real-time service active`);
      console.log(`===============================================`);
    });
  } catch (err) {
    console.error('Fatal Server Startup Error:', err);
    process.exit(1);
  }
};

startServer();

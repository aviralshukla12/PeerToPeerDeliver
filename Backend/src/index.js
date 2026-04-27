import 'dotenv/config';
import http from 'http';
import app, { setIo } from './app.js';
import connectDB from './db/db.js';
import { Server } from 'socket.io';
import socketHandler from './controllers/Sockethandler.js';

// Connect to Database
connectDB();

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true,
    },
});

// Inject io into app routes
setIo(io);
socketHandler(io);

const PORT = process.env.PORT || 5000;

// Start server
server.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle port already in use — don't crash, just log clearly
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${PORT} is already in use.`);
        console.error(`👉 Fix: run  taskkill /F /IM node.exe  then try again\n`);
        process.exit(1);
    } else {
        throw err;
    }
});

// Graceful shutdown on Ctrl+C
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.close(() => {
        console.log('✅ Server closed cleanly.');
        process.exit(0);
    });
});
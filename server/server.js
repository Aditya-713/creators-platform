import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

import { createServer } from 'http';
import { Server } from 'socket.io';

import connectDB from './config/database.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import errorHandler from './middleware/errorMiddleware.js';

dotenv.config();

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

/* -----------------------
   Create HTTP server
----------------------- */
const httpServer = createServer(app);

/* -----------------------
   Middleware
----------------------- */
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

app.use(express.json());

/* -----------------------
   Routes
----------------------- */
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

/* -----------------------
   Health check
----------------------- */
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Server is running!',
        timestamp: new Date(),
        database: 'Connected'
    });
});

/* -----------------------
   Error handling middleware
----------------------- */
app.use(errorHandler);

/* -----------------------
   Socket.io setup
----------------------- */
const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
    }
});

/* -----------------------
   Socket connection handling
----------------------- */
io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    socket.on('disconnect', (reason) => {
        console.log(`❌ User disconnected: ${socket.id} (${reason})`);
    });
});

/* -----------------------
   Start server
----------------------- */
httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔌 Socket.io ready for connections`);
});
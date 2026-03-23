import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import jwt from "jsonwebtoken";
import { createServer } from 'http';
import { Server } from 'socket.io';
import uploadRoutes from "./routes/upload.js";
import connectDB from './config/database.js';
import cloudinary from './config/cloudinary.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import errorHandler from './middleware/errorMiddleware.js';
import timingMiddleware from './middleware/timing.js';

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

/* -----------------------
   Create HTTP server
----------------------- */
const httpServer = createServer(app);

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
   Socket authentication middleware
----------------------- */
io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.data.user = decoded;
        } catch (error) {
            console.warn('Invalid token:', error.message);
        }
    }
    next();
});

/* -----------------------
   Socket connection handling
----------------------- */
io.on('connection', (socket) => {
    const userEmail = socket.data.user?.email || 'Anonymous';
    console.log(
        `✅ User connected: ${socket.id} | User: ${userEmail}`
    );

    socket.on('disconnect', (reason) => {
        console.log(`❌ User disconnected: ${socket.id} (${reason})`);
    });
});

/* -----------------------
   Middleware
----------------------- */
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

app.use(express.json());

// ⏱️ Request timing middleware - logs all requests with execution time
app.use(timingMiddleware);

/* -----------------------
   Routes
----------------------- */
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes(io));
app.use("/api/upload", uploadRoutes);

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
   Start server
----------------------- */
httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔌 Socket.io ready for connections`);
});
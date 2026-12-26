import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import flagRoutes from './routes/flagRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
//import socialRoutes from './routes/socialRoutes.js';
import path from 'path';

dotenv.config();


const app = express();

// Middleware to handle CORS
const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map((url) => url.trim())
    : ["http://localhost:5173", "http://localhost:3000"];

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (e.g. mobile apps, curl)
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`CORS blocked for origin: ${origin}`));
        },
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
    })
);

// Middleware
app.use(express.json());

// Database connection middleware for Serverless
app.use(async (req, res, next) => {
    if (req.path === '/') return next();
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Database connection failed for request:", error.message);
        return res.status(500).json({
            message: "Database connection failed. Please ensure MongoDB Atlas Network Access has 0.0.0.0/0 whitelisted.",
            error: error.message
        });
    }
});



// Basic route for testing
app.get('/', (req, res) => {
    res.json({ 
        message: 'Task Manager API is running!', 
        status: 'success',
        timestamp: new Date().toISOString()
    });
})

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/flags", flagRoutes);
app.use("/api/reports", reportRoutes);
//app.use("/api/socials", socialRoutes);

// Serve uploads folder
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// 404 handler for undefined routes
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found',
    });
});

// Start Server (local dev only — Vercel uses the export below)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Visit http://localhost:${PORT} to test the API`);
    });
}

export default app;
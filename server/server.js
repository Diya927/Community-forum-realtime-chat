const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http'); // Built-in Node.js network module
const { Server } = require('socket.io'); // Import Socket.IO core
const connectDB = require('./config/db');

// Route Imports
const authRoutes = require('./routes/auth');
const discussionRoutes = require('./routes/discussions');
const commentRoutes = require('./routes/comments');
const socketHandler = require('./sockets/chatSocket'); // Import our live socket module

dotenv.config();
const app = express();

// 1. Wrap Express App into an HTTP Server to support WebSockets
const server = http.createServer(app);

// 2. Initialize Socket.IO Server with permissive security parameters
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000", // Target location for our future React frontend
        methods: ["GET", "POST"]
    }
});

// 3. Connect to Database Instance
connectDB();

// 4. Global Middlewares
app.use(cors());
app.use(express.json());

// 5. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/discussions', discussionRoutes);
app.use('/api/comments', commentRoutes);

// 6. Connect our Real-Time Socket Architecture logic
socketHandler(io);

// Diagnostic Health Check Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: "healthy", message: "MERN Real-Time API Engine Active" });
});

// 7. Execute Server Listening on HTTP Server instance (NOT app.listen!)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Real-Time Server Engine running smoothly on port: ${PORT}`);
});
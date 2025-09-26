const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Socket.IO middleware for authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (token) {
      const jwt = require('jsonwebtoken');
      const User = require('./models/User');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      socket.userId = user._id;
      socket.userRole = user.role;
      socket.userName = user.name;
    }
    next();
  } catch (err) {
    next(err);
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userName} (${socket.userRole})`);
  
  // Join user to their specific rooms
  if (socket.userId) {
    socket.join(`user_${socket.userId}`);
    socket.join(`role_${socket.userRole}`);
  }

  // Handle real-time notifications
  socket.on('join_notification_room', (data) => {
    const { department, year, section } = data;
    if (department) socket.join(`dept_${department}`);
    if (year && section) socket.join(`class_${department}_${year}_${section}`);
  });

  // Handle timetable updates
  socket.on('timetable_update', (data) => {
    socket.broadcast.emit('timetable_changed', data);
  });

  // Handle attendance updates
  socket.on('attendance_marked', (data) => {
    io.to(`class_${data.department}_${data.year}_${data.section}`).emit('attendance_update', data);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userName}`);
  });
});

// Make io available to routes
app.set('io', io);

// Routes
const authRoutes = require('./routes/authRoutes');
const timetableRoutes = require('./routes/timetableRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/timetable', timetableRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Smart Timetable Management System API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      timetable: '/api/timetable'
    }
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Connect to MongoDB
const connectDB = require('./config/database');
connectDB();

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  // Default server error
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Handle 404 routes
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'API endpoint not found',
    availableEndpoints: {
      auth: '/api/auth',
      timetable: '/api/timetable'
    }
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    mongoose.connection.close();
    process.exit(0);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Smart Timetable Management System API running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Socket.IO enabled for real-time features`);
});
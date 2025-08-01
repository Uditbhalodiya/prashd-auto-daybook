const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session configuration
const { sessionConfig } = require('./routes/auth');
app.use(session(sessionConfig));

// MongoDB Connection with Atlas-specific options
const mongoOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    retryWrites: true,
    w: 'majority'
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/prashd-daybook', mongoOptions);

const db = mongoose.connection;

// Enhanced error handling for MongoDB Atlas
db.on('error', (error) => {
    console.error('❌ MongoDB connection error:', error.message);
    if (error.name === 'MongoNetworkError') {
        console.log('💡 Tip: Check your network access settings in MongoDB Atlas');
    } else if (error.name === 'MongoServerSelectionError') {
        console.log('💡 Tip: Your Atlas cluster might be paused. Resume it from the dashboard.');
    }
});

db.on('connected', () => {
    console.log('✅ Connected to MongoDB successfully!');
    if (process.env.MONGODB_URI && process.env.MONGODB_URI.includes('mongodb.net')) {
        console.log('🌐 Connected to MongoDB Atlas');
    } else {
        console.log('🏠 Connected to local MongoDB');
    }
});

db.on('disconnected', () => {
    console.log('⚠️ MongoDB disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('MongoDB connection closed through app termination');
    process.exit(0);
});

// Import routes
const { router: authRouter, authenticateToken } = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const reportRoutes = require('./routes/reports'); // Import report routes

// Public routes (no authentication required)
app.use('/api/auth', authRouter);

// Serve static files
app.use(express.static('public'));

// Authentication middleware for protected routes
app.use('/api/transactions', authenticateToken, transactionRoutes);
app.use('/api/reports', authenticateToken, reportRoutes); // Use report routes

// Serve login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Serve register page
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Serve the main application (protected)
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Redirect root to login
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Start server
app.listen(PORT, () => {
    console.log(`Prashd Auto Daybook server running on port ${PORT}`);
    console.log(`Login page: http://localhost:${PORT}/login`);
    console.log(`Register page: http://localhost:${PORT}/register`);
    console.log(`Dashboard: http://localhost:${PORT}/dashboard`);
}); 


// ... existing code ...

// Serve forgot password page
app.get('/forgot-password', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'forgot-password.html'));
});

// ... rest of the code ...
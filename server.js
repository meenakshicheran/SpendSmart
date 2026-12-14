const express = require('express');
const session = require('express-session');
const path = require('node:path');
const crypto = require('node:crypto');

require('dotenv').config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

// Initialize Express
const app = express();

const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing in .env');
}

// JSON middleware
app.use(express.json({ limit: '16kb' }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Serve frontend files
app.use(express.static(
    path.join(__dirname, 'public')
));

// Connect API routes
app.use('/api', authRoutes);
app.use('/api', transactionRoutes);

// Handle unknown API endpoints
app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'API endpoint not found'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {

    console.error(err);

    res.status(err.status || 500).json({
        error: err.status === 400
            ? 'Invalid request'
            : 'Request failed'
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(
        `SpendSmart running at http://localhost:${PORT}`
    );
});
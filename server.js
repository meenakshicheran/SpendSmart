
const express = require('express');
const session = require('express-session');
const path = require('node:path');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

require('dotenv').config();

// Import database connection
const pool = require('./config/db');

// Import MySQL session store
const MySQLStore = require('express-mysql-session')(session);

// Import routes
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

// Initialize Express
const app = express();

const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Validate session secret
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

// Trust the hosting platform's reverse proxy
if (isProduction) {
    app.set('trust proxy', 1);
}

// Configure MySQL session storage
const sessionStore = new MySQLStore({
    createDatabaseTable: false,
    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: 24 * 60 * 60 * 1000,
    endConnectionOnClose: false,

    schema: {
        tableName: 'sessions',
        columnNames: {
            session_id: 'session_id',
            expires: 'expires',
            data: 'data'
        }
    }
}, pool);

// JSON middleware
app.use(express.json({ limit: '16kb' }));
// Rate limiting for authentication
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        error: 'Too many attempts. Please try again after 15 minutes.'
    }
});

app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);
// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            "upgrade-insecure-requests": isProduction ? [] : null
        }
    },
    strictTransportSecurity: isProduction
}));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,

    store: sessionStore,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: isProduction,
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

// Start server after session store initialization
sessionStore.onReady()
    .then(() => {
        console.log('MySQL session store connected successfully!');

        app.listen(PORT, () => {
            console.log(
                `SpendSmart running at http://localhost:${PORT}`
            );
        });
    })
    .catch((error) => {
        console.error('Session store initialization failed:', error);
        process.exit(1);
    });

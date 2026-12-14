const express = require('express');
const session = require('express-session');
const path = require('node:path');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

require('dotenv').config();

const pool = require('./config/postgres');
const PostgresRateLimitStore =
    require('./middleware/postgresRateLimitStore');
const PgSession = require('connect-pg-simple')(session);

const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

const app = express();

const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Validate environment variables
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

// Reverse proxy configuration
if (isProduction) {
    app.set('trust proxy', 1);
}

// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            "upgrade-insecure-requests": isProduction ? [] : null
        }
    },
    strictTransportSecurity: isProduction
}));

// JSON middleware
app.use(express.json({ limit: '16kb' }));

// Authentication rate limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,

    store: new PostgresRateLimitStore(),

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        error: 'Too many attempts. Please try again after 15 minutes.'
    }
});

app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);

// PostgreSQL session storage
const sessionStore = new PgSession({
    pool: pool,
    schemaName: 'public',
    tableName: 'sessions',
    createTableIfMissing: false,
    pruneSessionInterval: false
});

// Session middleware
app.use(session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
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

// API routes
app.use('/api', authRoutes);
app.use('/api', transactionRoutes);

// Handle unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'API endpoint not found'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.code || err.name);

    res.status(err.status || 500).json({
        error: err.status === 400
            ? 'Invalid request'
            : 'Request failed'
    });
});

// Start local development server
if (require.main === module && !process.env.VERCEL) {
    pool.query('SELECT 1')
        .then(() => {
            console.log('PostgreSQL connected successfully!');

            app.listen(PORT, () => {
                console.log(
                    `SpendSmart running at http://localhost:${PORT}`
                );
            });
        })
        .catch(error => {
            console.error(
                'Database connection failed:',
                error.message
            );

            process.exit(1);
        });
}

// Export Express application for Vercel
module.exports = app;
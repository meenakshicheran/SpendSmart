const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const pool = require('../config/postgres');

// Register user
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 100 ||
            typeof email !== 'string' ||
            email.length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof password !== 'string' ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: 'Invalid registration details'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existing = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existing.rows.length > 0) {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO users
             (id, name, email, password_hash)
             VALUES ($1, $2, $3, $4)`,
            [
                crypto.randomUUID(),
                name.trim(),
                normalizedEmail,
                passwordHash
            ]
        );

        res.json({ ok: true });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        console.error('Registration error:', error.code);

        res.status(500).json({
            error: 'Registration failed'
        });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: 'Invalid login details'
            });
        }

        const result = await pool.query(
            `SELECT id, name, email, password_hash
             FROM users WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (
            !user ||
            !(await bcrypt.compare(password, user.password_hash))
        ) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    error: 'Session creation failed'
                });
            }

            req.session.user = {
                id: user.id,
                name: user.name
            };

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        error: 'Session saving failed'
                    });
                }

                res.json(req.session.user);
            });
        });

    } catch (error) {
        console.error('Login error:', error.code);

        res.status(500).json({
            error: 'Login failed'
        });
    }
};

// Get logged-in user
exports.getUser = (req, res) => {
    res.json(req.session.user);
};

// Logout user
exports.logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                error: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');
        res.json({ ok: true });
    });
};
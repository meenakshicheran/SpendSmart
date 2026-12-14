const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const pool = require('../config/db');

// 1. User Registration
async function register(req, res) {

    const { name, email, password } = req.body || {};

    // Validate user input
    if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.length > 100 ||
        typeof email !== 'string' ||
        !/^\S+@\S+\.\S+$/.test(email) ||
        email.length > 255 ||
        typeof password !== 'string' ||
        password.length < 8 ||
        Buffer.byteLength(password) > 72
    ) {
        return res.status(400).json({
            error: 'Enter a valid name, email and password'
        });
    }

    try {

        const normalizedEmail = email.trim().toLowerCase();

        // Check duplicate email
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        // Generate user ID and hash password
        const id = crypto.randomUUID();

        const passwordHash = await bcrypt.hash(password, 10);

        // Insert user into MySQL
        await pool.execute(
            `INSERT INTO users
            (id, name, email, password_hash)
            VALUES (?, ?, ?, ?)`,
            [
                id,
                name.trim(),
                normalizedEmail,
                passwordHash
            ]
        );

        res.json({ ok: true });

    } catch (error) {

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        console.error('Registration error:', error.code);

        res.status(500).json({
            error: 'Registration failed'
        });
    }
}


// 2. User Login
async function login(req, res) {

    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        Buffer.byteLength(password) > 72
    ) {
        return res.status(401).json({
            error: 'Invalid email or password'
        });
    }

    try {

        // Retrieve user from MySQL
        const [users] = await pool.execute(
            `SELECT id, name, email, password_hash
             FROM users
             WHERE email = ?`,
            [email.trim().toLowerCase()]
        );

        const user = users[0];

        // Verify credentials
        if (
            !user ||
            !(await bcrypt.compare(
                password,
                user.password_hash
            ))
        ) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Create a fresh login session
        req.session.regenerate(err => {

            if (err) {
                return res.status(500).json({
                    error: 'Session error'
                });
            }

            req.session.user = {
                id: user.id,
                name: user.name
            };

            res.json(req.session.user);
        });

    } catch (error) {

        console.error('Login error:', error.code);

        res.status(500).json({
            error: 'Login failed'
        });
    }
}


// 3. Retrieve Logged-in User
function getUser(req, res) {

    res.json(req.session.user);
}


// 4. User Logout
function logout(req, res) {

    req.session.destroy(err => {

        if (err) {
            return res.status(500).json({
                error: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');

        res.json({ ok: true });
    });
}


// Export all controller functions
module.exports = {
    register,
    login,
    getUser,
    logout
};
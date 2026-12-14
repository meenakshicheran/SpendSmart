const crypto = require('node:crypto');
const pool = require('../config/postgres');

// Validate transaction details
function isValidTransaction(data) {
    const { title, type, category, amount } = data;

    return (
        typeof title === 'string' &&
        title.trim().length > 0 &&
        title.trim().length <= 150 &&

        typeof amount === 'number' &&
        Number.isFinite(amount) &&
        amount >= 0.01 &&
        amount <= 9999999999.99 &&
        Math.abs(amount * 100 - Math.round(amount * 100)) < 0.001 &&

        ['Income', 'Expense'].includes(type) &&

        typeof category === 'string' &&
        category.trim().length > 0 &&
        category.trim().length <= 50
    );
}

// Get all transactions
exports.getTransactions = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, user_id AS "userId",
                    title, type, category, amount, date
             FROM transactions
             WHERE user_id = $1
             ORDER BY date ASC, id ASC`,
            [req.session.user.id]
        );

        const transactions = result.rows.map(row => ({
            ...row,
            amount: Number(row.amount),
            date: new Date(row.date).toISOString()
        }));

        res.json(transactions);

    } catch (error) {
        console.error('Fetch error:', error.code);

        res.status(500).json({
            error: 'Failed to fetch transactions'
        });
    }
};

// Add transaction
exports.addTransaction = async (req, res) => {
    try {
        if (!isValidTransaction(req.body)) {
            return res.status(400).json({
                error: 'Invalid transaction details'
            });
        }

        const { title, type, category, amount } = req.body;

        await pool.query(
            `INSERT INTO transactions
             (id, user_id, title, type, category, amount, date)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
                crypto.randomUUID(),
                req.session.user.id,
                title.trim(),
                type,
                category.trim(),
                amount.toFixed(2),
                new Date()
            ]
        );

        res.json({ ok: true });

    } catch (error) {
        console.error('Insert error:', error.code);

        res.status(500).json({
            error: 'Failed to add transaction'
        });
    }
};

// Update transaction
exports.updateTransaction = async (req, res) => {
    try {
        if (!isValidTransaction(req.body)) {
            return res.status(400).json({
                error: 'Invalid transaction details'
            });
        }

        const { title, type, category, amount } = req.body;

        const result = await pool.query(
            `UPDATE transactions
             SET title = $1,
                 type = $2,
                 category = $3,
                 amount = $4
             WHERE id = $5
             AND user_id = $6`,
            [
                title.trim(),
                type,
                category.trim(),
                amount.toFixed(2),
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Transaction not found'
            });
        }

        res.json({ ok: true });

    } catch (error) {
        if (error.code === '22P02') {
            return res.status(400).json({
                error: 'Invalid transaction ID'
            });
        }

        console.error('Update error:', error.code);

        res.status(500).json({
            error: 'Failed to update transaction'
        });
    }
};

// Delete transaction
exports.deleteTransaction = async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM transactions
             WHERE id = $1 AND user_id = $2`,
            [
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Transaction not found'
            });
        }

        res.json({ ok: true });

    } catch (error) {
        if (error.code === '22P02') {
            return res.status(400).json({
                error: 'Invalid transaction ID'
            });
        }

        console.error('Delete error:', error.code);

        res.status(500).json({
            error: 'Failed to delete transaction'
        });
    }
};
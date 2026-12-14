const crypto = require('node:crypto');
const pool = require('../config/db');

// Validate transaction details
function validateTransaction(body) {

    const { title, amount, type, category } = body || {};

    return (
        typeof title === 'string' &&
        title.trim().length > 0 &&
        title.length <= 150 &&
        typeof amount === 'number' &&
        Number.isFinite(amount) &&
        amount >= 0.01 &&
        amount <= 9999999999.99 &&
        Math.abs(amount * 100 - Math.round(amount * 100)) < 0.001 &&
        ['Income', 'Expense'].includes(type) &&
        typeof category === 'string' &&
        category.trim().length > 0 &&
        category.length <= 50
    );
}


// 1. READ - Retrieve transactions
async function getTransactions(req, res) {

    try {

        const [rows] = await pool.execute(
            `SELECT id, user_id AS userId,
                    title, type, category, amount, date
             FROM transactions
             WHERE user_id = ?
             ORDER BY date ASC, id ASC`,
            [req.session.user.id]
        );

        // Convert MySQL values to frontend-compatible format
        const transactions = rows.map(row => ({
            ...row,
            amount: Number(row.amount),
            date: new Date(row.date).toISOString()
        }));

        res.json(transactions);

    } catch (error) {

        console.error('Fetch transactions error:', error.code);

        res.status(500).json({
            error: 'Failed to retrieve transactions'
        });
    }
}


// 2. CREATE - Add transaction
async function addTransaction(req, res) {

    if (!validateTransaction(req.body)) {
        return res.status(400).json({
            error: 'Invalid transaction details'
        });
    }

    const { title, amount, type, category } = req.body;

    try {

        await pool.execute(
            `INSERT INTO transactions
             (id, user_id, title, type, category, amount, date)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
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

        console.error('Add transaction error:', error.code);

        res.status(500).json({
            error: 'Failed to add transaction'
        });
    }
}


// 3. UPDATE - Edit transaction
async function updateTransaction(req, res) {

    if (!validateTransaction(req.body)) {
        return res.status(400).json({
            error: 'Invalid transaction details'
        });
    }

    const { title, amount, type, category } = req.body;

    try {

        const [result] = await pool.execute(
            `UPDATE transactions
             SET title = ?, amount = ?,
                 type = ?, category = ?
             WHERE id = ? AND user_id = ?`,
            [
                title.trim(),
                amount.toFixed(2),
                type,
                category.trim(),
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Transaction not found'
            });
        }

        res.json({ ok: true });

    } catch (error) {

        console.error('Update transaction error:', error.code);

        res.status(500).json({
            error: 'Failed to update transaction'
        });
    }
}


// 4. DELETE - Remove transaction
async function deleteTransaction(req, res) {

    try {

        const [result] = await pool.execute(
            `DELETE FROM transactions
             WHERE id = ? AND user_id = ?`,
            [
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Transaction not found'
            });
        }

        res.json({ ok: true });

    } catch (error) {

        console.error('Delete transaction error:', error.code);

        res.status(500).json({
            error: 'Failed to delete transaction'
        });
    }
}


// Export controller functions
module.exports = {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
};

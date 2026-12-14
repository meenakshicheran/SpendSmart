const express = require('express');

const router = express.Router();

// Import transaction controller
const {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
} = require('../controllers/transactionController');

// Import authentication middleware
const auth = require('../middleware/authMiddleware');

// READ - Retrieve transactions
router.get('/transactions', auth, getTransactions);

// CREATE - Add transaction
router.post('/transactions', auth, addTransaction);

// UPDATE - Edit transaction
router.put('/transactions/:id', auth, updateTransaction);

// DELETE - Remove transaction
router.delete('/transactions/:id', auth, deleteTransaction);

// Export router
module.exports = router;
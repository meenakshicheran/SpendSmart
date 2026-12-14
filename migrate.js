const fs = require('fs');
const path = require('path');
const pool = require('./config/db');

async function migrate() {
    let connection;

    try {
        const data = JSON.parse(
            fs.readFileSync(
                path.join(__dirname, 'data.json'),
                'utf8'
            )
        );

        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Check whether the database is empty
        const [users] = await connection.query(
            'SELECT COUNT(*) AS total FROM users'
        );

        const [transactions] = await connection.query(
            'SELECT COUNT(*) AS total FROM transactions'
        );

        if (users[0].total > 0 || transactions[0].total > 0) {
            throw new Error(
                'Database already contains records. Migration stopped.'
            );
        }

        // Migrate users
        for (const user of data.users) {
            await connection.execute(
                `INSERT INTO users
                (id, name, email, password_hash)
                VALUES (?, ?, ?, ?)`,
                [
                    user.id,
                    user.name,
                    user.email,
                    user.passwordHash
                ]
            );
        }

        // Migrate transactions
        for (const transaction of data.transactions) {
            await connection.execute(
                `INSERT INTO transactions
                (id, user_id, title, type, category, amount, date)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    transaction.id,
                    transaction.userId,
                    transaction.title,
                    transaction.type,
                    transaction.category,
                    transaction.amount,
                    new Date(transaction.date)
                ]
            );
        }

        await connection.commit();

        console.log('Migration completed successfully!');
        console.log('Users migrated:', data.users.length);
        console.log(
            'Transactions migrated:',
            data.transactions.length
        );

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Migration failed:', error.message);
        process.exitCode = 1;

    } finally {
        if (connection) {
            connection.release();
        }

        await pool.end();
    }
}

migrate();

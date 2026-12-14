const pool = require('./config/postgres');

async function testConnection() {
    try {
        const result = await pool.query(`
            SELECT current_database() AS database,
                   NOW() AS server_time
        `);

        console.log('PostgreSQL connected successfully!');
        console.table(result.rows);

        const tables = await pool.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_name IN (
                'users',
                'transactions',
                'sessions'
            )
            ORDER BY table_name
        `);

        console.log('Available tables:');
        console.table(tables.rows);

    } catch (error) {
        console.error('Connection failed:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

testConnection();
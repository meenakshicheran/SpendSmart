const pool = require('./config/db');

async function testConnection() {
    try {
        const [rows] = await pool.query(
            'SELECT DATABASE() AS database_name, VERSION() AS version'
        );

        console.log('MySQL connection successful!');
        console.log('Database:', rows[0].database_name);
        console.log('MySQL Version:', rows[0].version);

        const [tables] = await pool.query('SHOW TABLES');

        console.log('Available tables:');
        console.table(tables);

    } catch (error) {
        console.error('Database connection failed:');
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

testConnection();

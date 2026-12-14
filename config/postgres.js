require('dotenv').config();

const { Pool } = require('pg');
const fs = require('node:fs');
const path = require('node:path');

const pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT),
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,

    ssl: {
        rejectUnauthorized: true,
        ca: fs.readFileSync(
            path.join(__dirname, '../certs/supabase-ca.crt'),
            'utf8'
        )
    },

    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 15000
});

module.exports = pool;
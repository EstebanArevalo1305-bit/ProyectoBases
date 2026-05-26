require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT) || 5432,
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    //Nombre de la bd acá
    database: process.env.PGDATABASE || 'Final',
    max: 10,
    idleTimeoutMillis: 30000,
});
pool.on('error', (err) => {
    console.error('Error inesperado en cliente PG:', err);
});

module.exports = pool;
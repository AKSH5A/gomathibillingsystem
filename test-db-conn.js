const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function testConnection() {
    let config;
    try {
        config = JSON.parse(fs.readFileSync(path.join(__dirname, 'mysql-config.json'), 'utf8'));
    } catch (error) {
        console.error('Error reading config');
        return;
    }

    try {
        const connection = await mysql.createConnection({
            host: config.host,
            user: config.user,
            password: config.password
        });
        console.log('✅ Successfully connected to MySQL server');
        await connection.end();
    } catch (error) {
        console.error('❌ Failed to connect to MySQL:', error.message);
    }
}

testConnection();

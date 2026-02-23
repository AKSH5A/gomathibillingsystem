const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

let dbConnection;
let dbConfig;

// Load MySQL config
try {
    const configPath = path.join(__dirname, 'mysql-config.json');
    if (fs.existsSync(configPath)) {
        dbConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        console.log('✅ MySQL config loaded');
    } else {
        console.warn('❌ MySQL config file not found');
    }
} catch (error) {
    console.error('Error loading MySQL config:', error);
}

async function connectToMySQL() {
    if (!dbConfig || dbConfig.password === 'your_password_here') {
        return null;
    }

    try {
        if (dbConnection) {
            try {
                await dbConnection.query('SELECT 1');
                return dbConnection;
            } catch (e) {
                dbConnection = null;
            }
        }

        dbConnection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            database: dbConfig.database,
            family: 4
        });
        console.log('🚀 Connected to MySQL successfully');
        return dbConnection;
    } catch (error) {
        console.error('MySQL connection error:', error.message);
        return null;
    }
}

// Endpoints
app.get('/api/is-configured', async (req, res) => {
    const isConfigured = !!dbConfig && dbConfig.password !== 'your_password_here';
    if (!isConfigured) return res.json(false);

    const conn = await connectToMySQL();
    res.json(!!conn);
});

app.post('/api/query', async (req, res) => {
    const { sql, params } = req.body;
    try {
        const conn = await connectToMySQL();
        if (!conn) return res.status(500).json({ error: 'MySQL not connected' });
        const [rows] = await conn.execute(sql, params);
        res.json(rows);
    } catch (error) {
        console.error('Query error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/execute', async (req, res) => {
    const { sql, params } = req.body;
    try {
        const conn = await connectToMySQL();
        if (!conn) return res.status(500).json({ error: 'MySQL not connected' });
        const [result] = await conn.execute(sql, params);
        res.json(result);
    } catch (error) {
        console.error('Execute error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`📡 Bridge Server running at http://localhost:${port}`);
});

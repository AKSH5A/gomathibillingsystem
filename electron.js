const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');

let dbConnection;
let dbConfig;

try {
  const configPath = path.join(__dirname, 'mysql-config.json');
  console.log('Checking for MySQL config at:', configPath);
  if (fs.existsSync(configPath)) {
    dbConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    console.log('MySQL config loaded successfully:', { ...dbConfig, password: '***' });
  } else {
    console.warn('MySQL config file not found at:', configPath);
  }
} catch (error) {
  console.error('Error loading MySQL config:', error);
}

async function connectToMySQL() {
  if (!dbConfig || dbConfig.password === 'your_password_here') {
    console.log('MySQL not configured yet.');
    return null;
  }

  try {
    // If already connected, test if it's still alive
    if (dbConnection) {
      try {
        await dbConnection.query('SELECT 1');
        return dbConnection;
      } catch (e) {
        console.log('MySQL connection lost, reconnecting...');
        dbConnection = null;
      }
    }

    dbConnection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database,
      family: 4 // Force IPv4 to avoid localhost resolution issues
    });
    console.log('Connected to MySQL successfully');

    // Handle connection errors
    dbConnection.on('error', (err) => {
      console.error('MySQL connection runtime error:', err);
      if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        dbConnection = null;
      }
    });

    return dbConnection;
  } catch (error) {
    console.error('MySQL connection error:', error.message);
    dbConnection = null;
    return null;
  }
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, 'public', 'icon.png'),
    title: 'Gomathi Surgicals Billing System'
  });

  // Load React app
  const startUrl = process.env.ELECTRON_START_URL || `file://${path.join(__dirname, 'build/index.html')}`;
  mainWindow.loadURL(startUrl);

  // Open DevTools in development
  if (process.env.ELECTRON_START_URL) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', async () => {
  createWindow();
  initializeDatabase();
  setupAutoBackup();
  await connectToMySQL();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Database initialization
function initializeDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'database');

  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  // Copy template if database doesn't exist
  const templatePath = path.join(__dirname, 'database', 'template.xlsx');
  const dbFilePath = path.join(dbPath, 'gomathi_surgicals.xlsx');

  if (!fs.existsSync(dbFilePath) && fs.existsSync(templatePath)) {
    fs.copyFileSync(templatePath, dbFilePath);
  }
}

// Auto-backup every 24 hours
function setupAutoBackup() {
  setInterval(() => {
    const dbPath = path.join(app.getPath('userData'), 'database', 'gomathi_surgicals.xlsx');
    const backupPath = path.join(app.getPath('userData'), 'backups');

    if (!fs.existsSync(backupPath)) {
      fs.mkdirSync(backupPath, { recursive: true });
    }

    if (fs.existsSync(dbPath)) {
      const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
      const backupFile = path.join(backupPath, `backup_${timestamp}.xlsx`);
      fs.copyFileSync(dbPath, backupFile);

      // Keep only last 30 backups
      const backups = fs.readdirSync(backupPath)
        .filter(f => f.startsWith('backup_'))
        .sort()
        .reverse();

      if (backups.length > 30) {
        backups.slice(30).forEach(f => {
          fs.unlinkSync(path.join(backupPath, f));
        });
      }
    }
  }, 24 * 60 * 60 * 1000); // 24 hours
}

// IPC Handlers for database path
ipcMain.handle('get-db-path', () => {
  return path.join(app.getPath('userData'), 'database', 'gomathi_surgicals.xlsx');
});

ipcMain.handle('get-app-path', () => {
  return app.getPath('userData');
});

ipcMain.handle('backup-now', () => {
  const dbPath = path.join(app.getPath('userData'), 'database', 'gomathi_surgicals.xlsx');
  const backupPath = path.join(app.getPath('userData'), 'backups');

  if (!fs.existsSync(backupPath)) {
    fs.mkdirSync(backupPath, { recursive: true });
  }

  if (fs.existsSync(dbPath)) {
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const backupFile = path.join(backupPath, `manual_backup_${timestamp}.xlsx`);
    fs.copyFileSync(dbPath, backupFile);
    return { success: true, path: backupFile };
  }

  return { success: false, error: 'Database file not found' };
});

// MySQL IPC Handlers
ipcMain.handle('mysql-query', async (event, { sql, params }) => {
  console.log('IPC: mysql-query called', { sql, params });
  try {
    if (!dbConnection) await connectToMySQL();
    if (!dbConnection) throw new Error('MySQL not connected');
    const [rows] = await dbConnection.execute(sql, params);
    console.log(`IPC: mysql-query success, returned ${rows.length} rows`);
    return rows;
  } catch (error) {
    console.error('IPC: MySQL Query Error:', error);
    throw error;
  }
});

ipcMain.handle('mysql-execute', async (event, { sql, params }) => {
  console.log('IPC: mysql-execute called', { sql, params });
  try {
    if (!dbConnection) await connectToMySQL();
    if (!dbConnection) throw new Error('MySQL not connected');
    const [result] = await dbConnection.execute(sql, params);
    console.log('IPC: mysql-execute success', result);
    return result;
  } catch (error) {
    console.error('IPC: MySQL Execute Error:', error);
    throw error;
  }
});

ipcMain.handle('mysql-is-configured', async () => {
  const isConfigured = !!dbConfig && dbConfig.password !== 'your_password_here';
  console.log('IPC: mysql-is-configured check:', isConfigured);
  if (!isConfigured) return false;

  try {
    const conn = await connectToMySQL();
    const isConnected = !!conn;
    console.log('IPC: mysql-is-configured connection test:', isConnected);
    return isConnected;
  } catch (error) {
    console.error('IPC: mysql-is-configured error:', error);
    return false;
  }
});

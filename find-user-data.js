const { app } = require('electron');
const path = require('path');
const fs = require('fs');

app.on('ready', () => {
    const userData = app.getPath('userData');
    const dbPath = path.join(userData, 'database', 'gomathi_surgicals.xlsx');
    console.log('USER_DATA_PATH:', userData);
    console.log('DB_PATH:', dbPath);
    console.log('DB_EXISTS:', fs.existsSync(dbPath));
    app.quit();
});

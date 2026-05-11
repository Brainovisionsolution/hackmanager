const express = require('express');
const cors = require('cors');
const db = require('./db.js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth.js');
const apiRoutes = require('./routes/api.js');
const storageRoutes = require('./routes/storage.js');

app.use('/api/auth', authRoutes);
app.use('/api/storage', storageRoutes);
app.use('/api', apiRoutes);

// Basic health check and db verification
app.get('/api/health', async (req, res) => {
    try {
        const result = await db.getOne('SELECT sqlite_version() AS version');
        res.json({ status: 'ok', database: 'SQLite', version: result.version });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start the SQLite Local Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

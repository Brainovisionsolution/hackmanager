const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const crypto = require('crypto');

const router = express.Router();

router.post('/register', async (req, res) => {
    const { email, password, full_name, role } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = crypto.randomUUID();
        
        // Ensure user is inserted inside transaction or sequentially 
        await db.execute('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)', [userId, email, hashedPassword]);
        
        const profileId = crypto.randomUUID();
        await db.execute('INSERT INTO profiles (id, user_id, full_name) VALUES (?, ?, ?)', [profileId, userId, full_name || '']);

        const roleId = crypto.randomUUID();
        // default approve based on role or system setting (usually students auto-approved, jury pending)
        const approved = role === 'student' ? 1 : 0; 
        await db.execute('INSERT INTO user_roles (id, user_id, role, approved) VALUES (?, ?, ?, ?)', [roleId, userId, role || 'student', approved]);

        // Auto login (JWT issue)
        const token = jwt.sign({ id: userId, email, role: role || 'student' }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ token, user: { id: userId, email, role, full_name } });
    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already exists.' });
        }
        res.status(500).json({ error: error.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await db.getOne('SELECT u.*, r.role as role, p.full_name FROM users u LEFT JOIN user_roles r ON u.id = r.user_id LEFT JOIN profiles p ON u.id = p.user_id WHERE u.email = ?', [email]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, email: user.email, role: user.role, full_name: user.full_name }});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/me', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err) return res.sendStatus(403);
        try {
            const user = await db.getOne('SELECT u.id, u.email, r.role, p.full_name FROM users u LEFT JOIN user_roles r ON u.id = r.user_id LEFT JOIN profiles p ON u.id = p.user_id WHERE u.id = ?', [decoded.id]);
            res.json(user);
        } catch(e) {
            res.status(500).json({error: e.message});
        }
    });
});

module.exports = router;

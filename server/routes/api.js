const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);

// Helper to execute simple CRUD
const getAll = (table) => async (req, res) => {
    try {
        const rows = await db.query(`SELECT * FROM ${table} ORDER BY created_at DESC`);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Hackathons
router.get('/hackathons', getAll('hackathons'));
router.post('/hackathons', async (req, res) => {
    const id = require('crypto').randomUUID();
    const { name, description, start_date, end_date, winner_count } = req.body;
    await db.execute('INSERT INTO hackathons (id, name, description, start_date, end_date, winner_count, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, name, description, start_date, end_date, winner_count, req.user.id]);
    res.json({ id, name, description, start_date, end_date });
});
router.put('/hackathons/:id', async (req, res) => {
    const updates = Object.entries(req.body).map(([k, v]) => `${k} = ?`).join(', ');
    const values = Object.values(req.body);
    await db.execute(`UPDATE hackathons SET ${updates} WHERE id = ?`, [...values, req.params.id]);
    res.json({ success: true });
});

// Domains
router.get('/domains', async (req, res) => {
    const { hackathon_id } = req.query;
    let sql = 'SELECT * FROM domains ORDER BY name';
    let params = [];
    if (hackathon_id) { sql = 'SELECT * FROM domains WHERE hackathon_id = ? ORDER BY name'; params = [hackathon_id]; }
    res.json(await db.query(sql, params));
});
router.post('/domains', async (req, res) => {
    const id = require('crypto').randomUUID();
    const { name, description, hackathon_id } = req.body;
    await db.execute('INSERT INTO domains (id, name, description, hackathon_id) VALUES (?, ?, ?, ?)', [id, name, description, hackathon_id]);
    res.json({ id, name, description, hackathon_id });
});
router.delete('/domains/:id', async (req, res) => {
    await db.execute('DELETE FROM domains WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// Phases
router.get('/phases', async (req, res) => {
    const { hackathon_id } = req.query;
    let sql = 'SELECT * FROM phases ORDER BY sort_order';
    let params = [];
    if (hackathon_id) { sql = 'SELECT * FROM phases WHERE hackathon_id = ? ORDER BY sort_order'; params = [hackathon_id]; }
    res.json(await db.query(sql, params));
});
router.post('/phases', async (req, res) => {
    const id = require('crypto').randomUUID();
    const { name, description, hackathon_id, max_marks, start_date, end_date, timer_enabled, sort_order } = req.body;
    await db.execute('INSERT INTO phases (id, name, description, hackathon_id, max_marks, start_date, end_date, timer_enabled, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [id, name, description, hackathon_id, max_marks || 100, start_date, end_date, timer_enabled === false ? 0 : 1, sort_order || 0]);
    res.json({ id, name, hackathon_id });
});
router.put('/phases/:id', async (req, res) => {
    const updates = Object.entries(req.body).map(([k, v]) => `${k} = ?`).join(', ');
    const values = Object.values(req.body);
    await db.execute(`UPDATE phases SET ${updates} WHERE id = ?`, [...values, req.params.id]);
    res.json({ success: true });
});
router.delete('/phases/:id', async (req, res) => {
    await db.execute('DELETE FROM phases WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// Teams
router.get('/teams', async (req, res) => {
    const { hackathon_id } = req.query;
    let sql = 'SELECT t.*, d.name as domain_name FROM teams t LEFT JOIN domains d ON t.domain_id = d.id ORDER BY t.created_at DESC';
    let params = [];
    if (hackathon_id) { sql = 'SELECT t.*, d.name as domain_name FROM teams t LEFT JOIN domains d ON t.domain_id = d.id WHERE t.hackathon_id = ? ORDER BY t.created_at DESC'; params = [hackathon_id]; }
    res.json(await db.query(sql, params));
});
router.get('/my-team', async (req, res) => {
    const { hackathon_id } = req.query;
    let sql = `SELECT tm.team_id, tm.is_leader, t.*, d.name as domain_name, h.name as hackathon_name 
               FROM team_members tm 
               JOIN teams t ON tm.team_id = t.id 
               LEFT JOIN domains d ON t.domain_id = d.id
               LEFT JOIN hackathons h ON t.hackathon_id = h.id
               WHERE tm.user_id = ?`;
    let params = [req.user.id];
    const memberships = await db.query(sql, params);
    
    let filtered = memberships;
    if (hackathon_id) {
        filtered = memberships.filter(m => m.hackathon_id === hackathon_id);
    }
    if (filtered.length === 0) return res.json(null);
    const primary = filtered[0];
    
    const members = await db.query('SELECT tm.*, p.full_name FROM team_members tm LEFT JOIN profiles p ON tm.user_id = p.user_id WHERE tm.team_id = ?', [primary.team_id]);
    
    res.json({ ...primary, members, allTeams: memberships });
});

// Submissions
router.get('/submissions', async (req, res) => {
    const { team_id } = req.query;
    if (!team_id) return res.json([]);
    const rows = await db.query('SELECT s.*, p.name as phase_name, p.max_marks FROM submissions s LEFT JOIN phases p ON s.phase_id = p.id WHERE s.team_id = ? ORDER BY s.created_at', [team_id]);
    res.json(rows);
});
router.post('/submissions', async (req, res) => {
    const id = require('crypto').randomUUID();
    const { team_id, phase_id, problem_statement, idea_description, tech_stack, github_link, demo_video_link, ppt_file_url } = req.body;
    await db.execute('INSERT INTO submissions (id, team_id, phase_id, problem_statement, idea_description, tech_stack, github_link, demo_video_link, ppt_file_url, status, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [id, team_id, phase_id, problem_statement, idea_description, tech_stack, github_link, demo_video_link, ppt_file_url, 'submitted', new Date().toISOString()]);
    res.json({ id });
});

// Users
router.get('/users/roles', async (req, res) => {
    const roles = await db.query('SELECT r.*, p.full_name, p.avatar_url FROM user_roles r LEFT JOIN profiles p ON r.user_id = p.user_id ORDER BY r.created_at DESC');
    res.json(roles);
});
router.put('/users/roles/:id/approve', async (req, res) => {
    await db.execute('UPDATE user_roles SET approved = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});
router.delete('/users/roles/:id', async (req, res) => {
    await db.execute('DELETE FROM user_roles WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// Join Requests
router.get('/join-requests', async (req, res) => {
    const { hackathon_id } = req.query;
    let sql = 'SELECT r.*, h.name as hackathon_name, p.full_name, p.avatar_url FROM hackathon_join_requests r LEFT JOIN hackathons h ON r.hackathon_id = h.id LEFT JOIN profiles p ON r.user_id = p.user_id ORDER BY r.created_at DESC';
    let params = [];
    if (hackathon_id) { sql = 'SELECT r.*, h.name as hackathon_name, p.full_name, p.avatar_url FROM hackathon_join_requests r LEFT JOIN hackathons h ON r.hackathon_id = h.id LEFT JOIN profiles p ON r.user_id = p.user_id WHERE r.hackathon_id = ? ORDER BY r.created_at DESC'; params = [hackathon_id]; }
    res.json(await db.query(sql, params));
});
router.get('/my-join-requests', async (req, res) => {
    const sql = 'SELECT r.*, h.name, h.description, h.start_date, h.end_date, h.is_active FROM hackathon_join_requests r LEFT JOIN hackathons h ON r.hackathon_id = h.id WHERE r.user_id = ?';
    res.json(await db.query(sql, [req.user.id]));
});
router.post('/join-requests', async (req, res) => {
    const id = require('crypto').randomUUID();
    const { hackathon_id } = req.body;
    await db.execute('INSERT INTO hackathon_join_requests (id, hackathon_id, user_id) VALUES (?, ?, ?)', [id, hackathon_id, req.user.id]);
    res.json({ id });
});
router.delete('/join-requests/:id', async (req, res) => {
    await db.execute('DELETE FROM hackathon_join_requests WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});
router.put('/join-requests/:id', async (req, res) => {
    const { status, rejection_reason } = req.body;
    await db.execute('UPDATE hackathon_join_requests SET status = ?, rejection_reason = ? WHERE id = ?', [status, rejection_reason || null, req.params.id]);
    res.json({ success: true });
});

// Jury Assignments
router.get('/jury-assignments', async (req, res) => {
    const { hackathon_id } = req.query;
    let sql = 'SELECT a.*, d.name as domain_name, h.name as hackathon_name, p.full_name as profile_name FROM jury_assignments a LEFT JOIN domains d ON a.domain_id = d.id LEFT JOIN hackathons h ON a.hackathon_id = h.id LEFT JOIN profiles p ON a.user_id = p.user_id ORDER BY a.created_at DESC';
    let params = [];
    if (hackathon_id) { sql = 'SELECT a.*, d.name as domain_name, h.name as hackathon_name, p.full_name as profile_name FROM jury_assignments a LEFT JOIN domains d ON a.domain_id = d.id LEFT JOIN hackathons h ON a.hackathon_id = h.id LEFT JOIN profiles p ON a.user_id = p.user_id WHERE a.hackathon_id = ? ORDER BY a.created_at DESC'; params = [hackathon_id]; }
    res.json(await db.query(sql, params));
});
router.post('/jury-assignments', async (req, res) => {
    const id = require('crypto').randomUUID();
    const { hackathon_id, user_id, domain_id } = req.body;
    await db.execute('INSERT INTO jury_assignments (id, hackathon_id, user_id, domain_id) VALUES (?, ?, ?, ?)', [id, hackathon_id, user_id, domain_id]);
    res.json({ id });
});
router.delete('/jury-assignments/:id', async (req, res) => {
    await db.execute('DELETE FROM jury_assignments WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

module.exports = router;

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '..', 'uploads', 'submissions');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  // Return a faux bucket URL path to match Supabase's signature roughly
  res.json({ path: req.file.filename, url: `/uploads/submissions/${req.file.filename}` });
});

router.post('/createSignedUrl', (req, res) => {
    // In local architecture, we can just serve the static files directly
    const { path: filePath } = req.body;
    res.json({ signedUrl: `http://localhost:3000/uploads/submissions/${filePath}` });
});

module.exports = router;

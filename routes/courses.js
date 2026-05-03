import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

// GET all active courses (public)
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, title, category, duration, rating, mode, skills, theme, image_url FROM courses WHERE is_active = TRUE ORDER BY id ASC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch courses.' });
    }
});

// GET single course by ID (public)
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM courses WHERE id = ? AND is_active = TRUE', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Course not found.' });
        
        // Parse JSON fields
        const course = rows[0];
        const jsonFields = ['curriculum', 'what_you_learn', 'requirements', 'who_is_for', 'course_includes'];
        jsonFields.forEach(field => {
            if (course[field] && typeof course[field] === 'string') {
                try { course[field] = JSON.parse(course[field]); } catch(e) { course[field] = []; }
            }
        });
        res.json(course);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch course.' });
    }
});

export default router;

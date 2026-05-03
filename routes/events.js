import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

// GET all active events (public)
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM events WHERE is_active = TRUE ORDER BY event_date ASC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch events.' });
    }
});

export default router;

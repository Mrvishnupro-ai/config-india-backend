import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

// GET all active schedule items (public)
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM schedule WHERE is_active = TRUE ORDER BY start_date ASC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch schedule.' });
    }
});

export default router;

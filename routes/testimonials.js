import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

// GET all active testimonials (public)
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY id ASC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch testimonials.' });
    }
});

export default router;

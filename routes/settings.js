import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

// GET all site settings (public)
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT setting_key, setting_value FROM site_settings');
        // Convert to object: { students_trained: '4200', ... }
        const settings = {};
        rows.forEach(row => { settings[row.setting_key] = row.setting_value; });
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch settings.' });
    }
});

export default router;

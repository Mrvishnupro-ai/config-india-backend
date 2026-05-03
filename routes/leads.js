import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';

const router = Router();

// Honeypot field name (bots will fill this, humans won't see it)
const HONEYPOT_FIELD = 'website_url';

// POST submit a lead (contact form, event registration, enrollment)
router.post('/',
    [
        body('name').trim().notEmpty().withMessage('Name is required').escape(),
        body('email').optional().isEmail().withMessage('Invalid email').normalizeEmail(),
        body('phone').optional().trim().escape(),
        body('source').optional().isIn(['contact', 'event', 'enrollment']),
        body('program_interest').optional().trim().escape(),
        body('experience_level').optional().trim().escape(),
        body('event_id').optional().isInt(),
        body('message').optional().trim().escape()
    ],
    async (req, res) => {
        // Honeypot check — if the hidden field is filled, it's a bot
        if (req.body[HONEYPOT_FIELD]) {
            return res.status(200).json({ message: 'Submitted successfully.' }); // Fake success
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        try {
            const { name, email, phone, source, program_interest, experience_level, event_id, message } = req.body;
            await pool.query(
                'INSERT INTO leads (name, email, phone, source, program_interest, experience_level, event_id, message) VALUES (?,?,?,?,?,?,?,?)',
                [name, email || null, phone || null, source || 'contact', program_interest || null, experience_level || null, event_id || null, message || null]
            );
            res.status(201).json({ message: 'Submitted successfully.' });
        } catch (err) {
            res.status(500).json({ error: 'Failed to submit. Please try again.' });
        }
    }
);

export default router;

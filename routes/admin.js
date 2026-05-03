import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';
import auth from '../middleware/auth.js';

const router = Router();

// ─── LOGIN ───
router.post('/login',
    [
        body('username').trim().notEmpty().escape(),
        body('password').trim().notEmpty()
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        try {
            const { username, password } = req.body;
            const [rows] = await pool.query('SELECT * FROM admin_users WHERE username = ?', [username]);
            if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials.' });

            const admin = rows[0];
            const isMatch = await bcrypt.compare(password, admin.password_hash);
            if (!isMatch) return res.status(401).json({ error: 'Invalid credentials.' });

            const token = jwt.sign(
                { id: admin.id, username: admin.username, role: admin.role },
                process.env.JWT_SECRET,
                { expiresIn: '8h' }
            );
            res.json({ token, username: admin.username, role: admin.role });
        } catch (err) {
            res.status(500).json({ error: 'Login failed.' });
        }
    }
);

// ─── DASHBOARD STATS ───
router.get('/dashboard', auth, async (req, res) => {
    try {
        const [[{ totalCourses }]] = await pool.query('SELECT COUNT(*) as totalCourses FROM courses');
        const [[{ totalEvents }]] = await pool.query('SELECT COUNT(*) as totalEvents FROM events WHERE is_active = TRUE');
        const [[{ totalLeads }]] = await pool.query('SELECT COUNT(*) as totalLeads FROM leads');
        const [[{ todayLeads }]] = await pool.query("SELECT COUNT(*) as todayLeads FROM leads WHERE DATE(created_at) = CURDATE()");
        const [[{ totalSchedule }]] = await pool.query('SELECT COUNT(*) as totalSchedule FROM schedule WHERE is_active = TRUE');
        const [[{ totalTestimonials }]] = await pool.query('SELECT COUNT(*) as totalTestimonials FROM testimonials WHERE is_active = TRUE');

        const [recentLeads] = await pool.query('SELECT id, name, email, source, program_interest, created_at FROM leads ORDER BY created_at DESC LIMIT 5');

        res.json({ totalCourses, totalEvents, totalLeads, todayLeads, totalSchedule, totalTestimonials, recentLeads });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch dashboard data.' });
    }
});

// ─── COURSES CRUD ───
router.get('/courses', auth, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM courses ORDER BY id ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.post('/courses', auth, async (req, res) => {
    try {
        const b = req.body;
        const jsonify = (v) => JSON.stringify(v || []);
        const [result] = await pool.query(
            `INSERT INTO courses (title,category,duration,rating,mode,skills,theme,image_url,price,original_price,description,curriculum,
             instructor_name,students_count,what_you_learn,requirements,
             instructor_bio,instructor_rating,instructor_reviews,instructor_total_students,instructor_courses_count,
             who_is_for,course_includes,is_active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            [b.title, b.category, b.duration, b.rating||0, b.mode||'Live Zoom', b.skills, b.theme||'blue', b.image_url,
             b.price||0, b.original_price||0, b.description, jsonify(b.curriculum),
             b.instructor_name||'Config India Expert Team', b.students_count||'0', jsonify(b.what_you_learn), jsonify(b.requirements),
             b.instructor_bio||'', b.instructor_rating||'4.8', b.instructor_reviews||'25,000+', b.instructor_total_students||'150,000+', b.instructor_courses_count||'15',
             jsonify(b.who_is_for), jsonify(b.course_includes), b.is_active!==false]
        );
        res.status(201).json({ id: result.insertId, message: 'Course created.' });
    } catch (err) { console.error('Course create error:', err.message); res.status(500).json({ error: 'Failed to create course: ' + err.message }); }
});

router.put('/courses/:id', auth, async (req, res) => {
    try {
        const b = req.body;
        const jsonify = (v) => JSON.stringify(v || []);
        await pool.query(
            `UPDATE courses SET title=?,category=?,duration=?,rating=?,mode=?,skills=?,theme=?,image_url=?,price=?,original_price=?,description=?,curriculum=?,
             instructor_name=?,students_count=?,what_you_learn=?,requirements=?,
             instructor_bio=?,instructor_rating=?,instructor_reviews=?,instructor_total_students=?,instructor_courses_count=?,
             who_is_for=?,course_includes=?,is_active=? WHERE id=?`,
            [b.title, b.category, b.duration, b.rating, b.mode, b.skills, b.theme, b.image_url,
             b.price, b.original_price, b.description, jsonify(b.curriculum),
             b.instructor_name, b.students_count, jsonify(b.what_you_learn), jsonify(b.requirements),
             b.instructor_bio, b.instructor_rating, b.instructor_reviews, b.instructor_total_students, b.instructor_courses_count,
             jsonify(b.who_is_for), jsonify(b.course_includes), b.is_active, req.params.id]
        );
        res.json({ message: 'Course updated.' });
    } catch (err) { console.error('Course update error:', err.message); res.status(500).json({ error: 'Failed to update course.' }); }
});

router.delete('/courses/:id', auth, async (req, res) => {
    try {
        await pool.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
        res.json({ message: 'Course deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed to delete course.' }); }
});

// ─── EVENTS CRUD ───
router.get('/events', auth, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM events ORDER BY event_date ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.post('/events', auth, async (req, res) => {
    try {
        const { title, type, event_date, time_range, location, is_online, is_active } = req.body;
        const [result] = await pool.query(
            'INSERT INTO events (title,type,event_date,time_range,location,is_online,is_active) VALUES (?,?,?,?,?,?,?)',
            [title, type, event_date, time_range, location, is_online!==false, is_active!==false]
        );
        res.status(201).json({ id: result.insertId, message: 'Event created.' });
    } catch (err) { res.status(500).json({ error: 'Failed to create event.' }); }
});

router.put('/events/:id', auth, async (req, res) => {
    try {
        const { title, type, event_date, time_range, location, is_online, is_active } = req.body;
        await pool.query(
            'UPDATE events SET title=?,type=?,event_date=?,time_range=?,location=?,is_online=?,is_active=? WHERE id=?',
            [title, type, event_date, time_range, location, is_online, is_active, req.params.id]
        );
        res.json({ message: 'Event updated.' });
    } catch (err) { res.status(500).json({ error: 'Failed to update event.' }); }
});

router.delete('/events/:id', auth, async (req, res) => {
    try {
        await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
        res.json({ message: 'Event deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed to delete event.' }); }
});

// ─── SCHEDULE CRUD ───
router.get('/schedule', auth, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM schedule ORDER BY start_date ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.post('/schedule', auth, async (req, res) => {
    try {
        const { course_name, trainer, start_date, time, status, category, is_active } = req.body;
        const [result] = await pool.query(
            'INSERT INTO schedule (course_name,trainer,start_date,time,status,category,is_active) VALUES (?,?,?,?,?,?,?)',
            [course_name, trainer, start_date, time, status||'Enrolling', category, is_active!==false]
        );
        res.status(201).json({ id: result.insertId, message: 'Schedule created.' });
    } catch (err) { res.status(500).json({ error: 'Failed to create schedule.' }); }
});

router.put('/schedule/:id', auth, async (req, res) => {
    try {
        const { course_name, trainer, start_date, time, status, category, is_active } = req.body;
        await pool.query(
            'UPDATE schedule SET course_name=?,trainer=?,start_date=?,time=?,status=?,category=?,is_active=? WHERE id=?',
            [course_name, trainer, start_date, time, status, category, is_active, req.params.id]
        );
        res.json({ message: 'Schedule updated.' });
    } catch (err) { res.status(500).json({ error: 'Failed to update schedule.' }); }
});

router.delete('/schedule/:id', auth, async (req, res) => {
    try {
        await pool.query('DELETE FROM schedule WHERE id = ?', [req.params.id]);
        res.json({ message: 'Schedule deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed to delete schedule.' }); }
});

// ─── LEADS (Read & Delete only) ───
router.get('/leads', auth, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.delete('/leads/:id', auth, async (req, res) => {
    try {
        await pool.query('DELETE FROM leads WHERE id = ?', [req.params.id]);
        res.json({ message: 'Lead deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

// ─── TESTIMONIALS CRUD ───
router.get('/testimonials', auth, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM testimonials ORDER BY id ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.post('/testimonials', auth, async (req, res) => {
    try {
        const { name, initials, course, stars, text, placement, is_active } = req.body;
        const [result] = await pool.query(
            'INSERT INTO testimonials (name,initials,course,stars,text,placement,is_active) VALUES (?,?,?,?,?,?,?)',
            [name, initials, course, stars||5, text, placement, is_active!==false]
        );
        res.status(201).json({ id: result.insertId, message: 'Testimonial created.' });
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.put('/testimonials/:id', auth, async (req, res) => {
    try {
        const { name, initials, course, stars, text, placement, is_active } = req.body;
        await pool.query(
            'UPDATE testimonials SET name=?,initials=?,course=?,stars=?,text=?,placement=?,is_active=? WHERE id=?',
            [name, initials, course, stars, text, placement, is_active, req.params.id]
        );
        res.json({ message: 'Testimonial updated.' });
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.delete('/testimonials/:id', auth, async (req, res) => {
    try {
        await pool.query('DELETE FROM testimonials WHERE id = ?', [req.params.id]);
        res.json({ message: 'Testimonial deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

// ─── SETTINGS CRUD ───
router.get('/settings', auth, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM site_settings ORDER BY id ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

router.put('/settings/:id', auth, async (req, res) => {
    try {
        const { setting_value } = req.body;
        await pool.query('UPDATE site_settings SET setting_value = ? WHERE id = ?', [setting_value, req.params.id]);
        res.json({ message: 'Setting updated.' });
    } catch (err) { res.status(500).json({ error: 'Failed.' }); }
});

export default router;

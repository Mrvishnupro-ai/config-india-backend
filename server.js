import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import migrate from './config/migrate.js';

// Route imports
import coursesRouter from './routes/courses.js';
import eventsRouter from './routes/events.js';
import scheduleRouter from './routes/schedule.js';
import leadsRouter from './routes/leads.js';
import testimonialsRouter from './routes/testimonials.js';
import settingsRouter from './routes/settings.js';
import adminRouter from './routes/admin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── SECURITY MIDDLEWARE ───
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting — 100 requests per 15 minutes per IP
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: 'Too many requests. Please try again later.' }
});

// Stricter rate limit for form submissions
const formLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: 'Too many submissions. Please try again later.' }
});

// ─── PUBLIC API ROUTES ───
app.use('/api/courses', apiLimiter, coursesRouter);
app.use('/api/events', apiLimiter, eventsRouter);
app.use('/api/schedule', apiLimiter, scheduleRouter);
app.use('/api/testimonials', apiLimiter, testimonialsRouter);
app.use('/api/settings', apiLimiter, settingsRouter);
app.use('/api/leads', formLimiter, leadsRouter);

// ─── ADMIN API ROUTES ───
app.use('/api/admin', apiLimiter, adminRouter);

// ─── HEALTH CHECK ───
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 HANDLER ───
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
});

// ─── ERROR HANDLER ───
app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
});

// ─── START SERVER ───
const start = async () => {
    try {
        await migrate();
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
        });
    } catch (err) {
        console.error('❌ Failed to start server:', err.message);
        process.exit(1);
    }
};

start();

import pool from './db.js';
import bcrypt from 'bcryptjs';

const migrate = async () => {
    console.log('🔄 Running database migrations...');

    const queries = [
        `CREATE TABLE IF NOT EXISTS courses (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            category VARCHAR(100),
            duration VARCHAR(50),
            rating DECIMAL(2,1) DEFAULT 0,
            mode VARCHAR(50) DEFAULT 'Live Zoom',
            skills TEXT,
            theme VARCHAR(20) DEFAULT 'blue',
            image_url TEXT,
            price DECIMAL(10,2) DEFAULT 0,
            original_price DECIMAL(10,2) DEFAULT 0,
            description TEXT,
            curriculum JSON,
            instructor_name VARCHAR(150) DEFAULT 'Config India Expert Team',
            students_count VARCHAR(20) DEFAULT '0',
            what_you_learn JSON,
            requirements JSON,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        `CREATE TABLE IF NOT EXISTS events (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            type ENUM('Webinar','Workshop','Seminar') DEFAULT 'Webinar',
            event_date DATE,
            time_range VARCHAR(100),
            location VARCHAR(255),
            is_online BOOLEAN DEFAULT TRUE,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        `CREATE TABLE IF NOT EXISTS schedule (
            id INT AUTO_INCREMENT PRIMARY KEY,
            course_name VARCHAR(255) NOT NULL,
            trainer VARCHAR(100),
            start_date DATE,
            time TIME,
            status ENUM('Starting Soon','Enrolling','In Progress','Past','Cancelled') DEFAULT 'Enrolling',
            category VARCHAR(50),
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        `CREATE TABLE IF NOT EXISTS leads (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150),
            phone VARCHAR(20),
            source ENUM('contact','event','enrollment') DEFAULT 'contact',
            program_interest VARCHAR(100),
            experience_level VARCHAR(50),
            event_id INT NULL,
            message TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
        )`,

        `CREATE TABLE IF NOT EXISTS testimonials (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            initials VARCHAR(5),
            course VARCHAR(100),
            stars INT DEFAULT 5,
            text TEXT,
            placement VARCHAR(100),
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        `CREATE TABLE IF NOT EXISTS admin_users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role ENUM('superadmin','admin') DEFAULT 'admin',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,

        `CREATE TABLE IF NOT EXISTS site_settings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            setting_key VARCHAR(100) UNIQUE NOT NULL,
            setting_value TEXT
        )`
    ];

    try {
        for (const query of queries) {
            await pool.query(query);
        }
        console.log('✅ All tables created successfully.');

        // Add new columns to existing tables (safe — ignores if column already exists)
        const alterQueries = [
            "ALTER TABLE courses ADD COLUMN instructor_name VARCHAR(150) DEFAULT 'Config India Expert Team'",
            "ALTER TABLE courses ADD COLUMN students_count VARCHAR(20) DEFAULT '0'",
            "ALTER TABLE courses ADD COLUMN what_you_learn JSON",
            "ALTER TABLE courses ADD COLUMN requirements JSON",
            "ALTER TABLE courses ADD COLUMN instructor_bio TEXT",
            "ALTER TABLE courses ADD COLUMN instructor_rating VARCHAR(10) DEFAULT '4.8'",
            "ALTER TABLE courses ADD COLUMN instructor_reviews VARCHAR(20) DEFAULT '25,000+'",
            "ALTER TABLE courses ADD COLUMN instructor_total_students VARCHAR(20) DEFAULT '150,000+'",
            "ALTER TABLE courses ADD COLUMN instructor_courses_count VARCHAR(10) DEFAULT '15'",
            "ALTER TABLE courses ADD COLUMN who_is_for JSON",
            "ALTER TABLE courses ADD COLUMN course_includes JSON"
        ];
        for (const q of alterQueries) {
            try { await pool.query(q); } catch (e) { /* column already exists — ignore */ }
        }
        console.log('✅ Column migrations complete.');
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    }
};

export default migrate;

import pool from './db.js';
import bcrypt from 'bcryptjs';
import migrate from './migrate.js';

const seed = async () => {
    // Run migrations first
    await migrate();

    console.log('🌱 Seeding database with initial data...');

    try {
        // Check if data already exists
        const [existingCourses] = await pool.query('SELECT COUNT(*) as count FROM courses');
        if (existingCourses[0].count > 0) {
            console.log('⚠️  Data already exists. Skipping seed.');
            process.exit(0);
        }

        // Seed Courses
        const defaultLearn = JSON.stringify([
            "Master all core concepts with hands-on practice",
            "Build real-world projects and add them to your portfolio",
            "Understand industry best practices and design patterns",
            "Ace technical interviews with confidence",
            "Deploy applications to cloud platforms",
            "Work with modern frameworks and libraries"
        ]);
        const defaultReqs = JSON.stringify([
            "Basic understanding of computers",
            "No prior programming experience needed",
            "A willingness to learn and practice daily"
        ]);

        const courses = [
            ['Java Fullstack Developer', 'Java', '5 Months', 4.8, 'Live Zoom', 'Core Java, Spring Boot, React', 'blue', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80', 25000, 40000, 'Become a full-stack Java developer with hands-on Spring Boot and React projects. This comprehensive program takes you from zero to job-ready.', JSON.stringify([{title:'Core Java',lectures:20},{title:'Spring Boot',lectures:25},{title:'React.js',lectures:20},{title:'Capstone Project',lectures:10}]), 'KS Reddy', '4,200', defaultLearn, defaultReqs],
            ['Spring Boot with Microservices', 'Spring', '3 Months', 4.9, 'Live Zoom', 'Spring Boot, Microservices, REST', 'red', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80', 18000, 30000, 'Master Spring Boot microservices architecture from scratch with real-world production patterns.', JSON.stringify([{title:'Spring Basics',lectures:15},{title:'REST APIs',lectures:12},{title:'Microservices',lectures:20},{title:'Deployment',lectures:8}]), 'KS Reddy', '2,800', defaultLearn, defaultReqs],
            ['Java Realtime Project', 'Java', '3 Months', 4.7, 'Live Zoom', 'Live Project, CI/CD, AWS', 'blue', 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=400&q=80', 15000, 25000, 'Build a production-ready Java application with CI/CD pipelines and cloud deployment.', JSON.stringify([{title:'Project Setup',lectures:10},{title:'Development',lectures:20},{title:'Testing',lectures:10},{title:'Deployment',lectures:8}]), 'KS Reddy', '1,950', defaultLearn, defaultReqs],
            ['DevOps with AWS', 'AWS', '4 Months', 4.8, 'Live Zoom', 'AWS, Docker, Jenkins, Kubernetes', 'red', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80', 22000, 35000, 'Learn cloud computing and DevOps with real-world AWS projects, Docker containers, and Kubernetes orchestration.', JSON.stringify([{title:'AWS Fundamentals',lectures:15},{title:'Docker & Containers',lectures:12},{title:'CI/CD Pipelines',lectures:15},{title:'Kubernetes',lectures:12}]), 'Mr. Gupta', '3,100', defaultLearn, defaultReqs],
            ['Python Fullstack Developer', 'Python', '4 Months', 4.9, 'Live Zoom', 'Django, Fast API, Angular', 'blue', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80', 23000, 38000, 'Full-stack Python development with Django and modern frameworks. Build scalable web applications from day one.', JSON.stringify([{title:'Python Core',lectures:18},{title:'Django',lectures:20},{title:'FastAPI',lectures:12},{title:'Angular',lectures:15}]), 'KS Reddy', '3,500', defaultLearn, defaultReqs],
            ['Software Testing', 'Testing', '3 Months', 4.6, 'Live Zoom', 'Selenium, API Testing, Junit', 'red', 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=400&q=80', 12000, 20000, 'Master software testing with industry-standard tools including Selenium, API testing, and JUnit.', JSON.stringify([{title:'Manual Testing',lectures:12},{title:'Selenium',lectures:15},{title:'API Testing',lectures:10},{title:'JUnit & TestNG',lectures:10}]), 'Dr. Sharma', '2,400', defaultLearn, defaultReqs]
        ];

        for (const c of courses) {
            await pool.query(
                'INSERT INTO courses (title,category,duration,rating,mode,skills,theme,image_url,price,original_price,description,curriculum,instructor_name,students_count,what_you_learn,requirements) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                c
            );
        }

        // Seed Events
        const events = [
            ['AWS Cloud Practitioner Masterclass', 'Webinar', '2026-06-12', '11:00 AM - 01:00 PM', 'Online', true],
            ['Cracking Top Tech Interviews in 2026', 'Seminar', '2026-06-05', '02:00 PM - 05:00 PM', 'City Convention Center', false],
            ['Hands-on Microservices with Spring Boot', 'Workshop', '2026-05-22', '09:00 AM - 04:00 PM', 'Config India Campus', false]
        ];
        for (const e of events) {
            await pool.query('INSERT INTO events (title,type,event_date,time_range,location,is_online) VALUES (?,?,?,?,?,?)', e);
        }

        // Seed Schedule
        const schedules = [
            ['Java Fullstack Developer', 'KS REDDY', '2026-10-07', '18:25:00', 'Starting Soon', 'Java'],
            ['Python Full Stack', 'Mr. KS REDDY', '2026-10-15', '17:00:00', 'Enrolling', 'Python'],
            ['J2EE (JDBC-SERVLET-JSP-SPRING-SPRINGBOOT & MICROSERVICES)', 'Mr. KS REDDY', '2026-01-05', '09:00:00', 'In Progress', 'Java'],
            ['Python & Full Stack Python', 'Mr. KS REDDY', '2026-01-05', '11:30:00', 'In Progress', 'Python'],
            ['Data Science with AI', 'Dr. Sharma', '2026-08-20', '18:00:00', 'In Progress', 'Java'],
            ['Cloud Computing Masters', 'Mr. Gupta', '2026-09-01', '14:00:00', 'Cancelled', 'Full Stack']
        ];
        for (const s of schedules) {
            await pool.query('INSERT INTO schedule (course_name,trainer,start_date,time,status,category) VALUES (?,?,?,?,?,?)', s);
        }

        // Seed Testimonials
        const testimonials = [
            ['Aditya Rao', 'AR', 'Java Full Stack · Batch 2023', 5, '"I was skeptical about online training. But attending live Zoom classes felt exactly like being in a classroom — with 25 years of experience talking directly to you."', 'Placed at TCS'],
            ['Priya Mehta', 'PM', 'Python Development · Batch 2024', 5, '"The free trial was the best decision I made. After day 3 I knew I had to enroll. The way concepts are explained — simple, clear, no shortcuts."', 'Placed at Infosys'],
            ['Sai Kumar', 'SK', 'React.js · Batch 2024', 5, '"Switched from a non-IT job at 26. Config India gave me a structured path, real projects, and the confidence to crack interviews. Best investment I made."', 'Placed at Wipro Digital']
        ];
        for (const t of testimonials) {
            await pool.query('INSERT INTO testimonials (name,initials,course,stars,text,placement) VALUES (?,?,?,?,?,?)', t);
        }

        // Seed Site Settings
        const settings = [
            ['students_trained', '4200'],
            ['companies_hired', '150'],
            ['years_active', '25'],
            ['placement_rate', '95'],
            ['phone', '+91 98765 43210'],
            ['email_admissions', 'admissions@configindia.com'],
            ['email_support', 'support@configindia.com'],
            ['email_corporate', 'corporate@configindia.com'],
            ['address', 'HITEC City, Hyderabad, Telangana, India']
        ];
        for (const s of settings) {
            await pool.query('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?)', s);
        }

        // Seed Admin User
        const hashedPassword = await bcrypt.hash('admin123', 12);
        await pool.query(
            'INSERT INTO admin_users (username,password_hash,role) VALUES (?,?,?)',
            ['admin', hashedPassword, 'superadmin']
        );

        console.log('✅ Database seeded successfully!');
        console.log('📌 Admin credentials: username=admin, password=admin123');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        process.exit(1);
    }
};

seed();

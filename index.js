const express    = require('express');
const bodyParser = require('body-parser');
const mysql      = require('mysql2/promise');
const cors       = require('cors');
const app        = express();
const port       = 5000;

app.use(bodyParser.json());
app.use(cors());

let conn = null;

const initDBConnection = async () => {
    conn = await mysql.createConnection({
        host:     'localhost',
        user:     'root',
        password: 'root',
        database: 'webdb',
        port:     5500   // ✅ คงไว้ตามเดิม
    });
};

const validateData = (userData) => {
    let errors = [];
    if (!userData.title)           errors.push('กรุณาเลือกคำนำหน้า');
    if (!userData.first_name)      errors.push('กรุณากรอกชื่อ');
    if (!userData.last_name)       errors.push('กรุณากรอกนามสกุล');
    if (!userData.date_of_birth)   errors.push('กรุณาเลือกวันเกิด');
    if (!userData.email)           errors.push('กรุณากรอกอีเมล');
    if (!userData.password)        errors.push('กรุณากรอกรหัสผ่าน');
    if (!userData.role)            errors.push('กรุณาเลือกบทบาท');
    if (!userData.education_level) errors.push('กรุณาเลือกระดับการศึกษา');
    if (!userData.province)        errors.push('กรุณาเลือกจังหวัด');
    return errors;
};

// ─────────────────────────────────────
//  USERS
// ─────────────────────────────────────
app.get('/users', async (req, res) => {
    try {
        const [results] = await conn.query('SELECT * FROM users');
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/users/:id', async (req, res) => {
    try {
        const [results] = await conn.query(
            'SELECT * FROM users WHERE users_id = ?', [req.params.id]);
        if (results.length === 0)
            return res.status(404).json({ message: 'User not found' });
        res.json(results[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/users', async (req, res) => {
    try {
        const user   = req.body;
        const errors = validateData(user);
        if (errors.length > 0)
            return res.status(400).json({ message: 'กรอกข้อมูลไม่ครบ', errors });

        const dob = new Date(user.date_of_birth)
            .toISOString().slice(0, 19).replace('T', ' ');
        const now = new Date()
            .toISOString().slice(0, 19).replace('T', ' ');

        const [results] = await conn.query(
            `INSERT INTO users
             (title, first_name, last_name, date_of_birth, email, password,
              role, education_level, province, created_date, update_date, update_by)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
            [user.title, user.first_name, user.last_name, dob,
             user.email, user.password, user.role,
             user.education_level, user.province,
             now, now, user.update_by || null]
        );
        res.json({ message: 'User created successfully', insertId: results.insertId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ✅ แก้ — ย้ายออกมาอยู่นอก app.post
app.put('/users/:id', async (req, res) => {
    try {
        const [results] = await conn.query(
            'UPDATE users SET ? WHERE users_id = ?', [req.body, req.params.id]);
        if (results.affectedRows === 0)
            return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User updated successfully', data: req.body });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ✅ แก้ — ย้ายออกมา + แก้ WHERE id → users_id
app.delete('/users/:id', async (req, res) => {
    try {
        const [results] = await conn.query(
            'DELETE FROM users WHERE users_id = ?', [req.params.id]);
        if (results.affectedRows === 0)
            return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ─────────────────────────────────────
//  LOGIN
// ─────────────────────────────────────
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({
                message: 'กรอกข้อมูลไม่ครบ',
                errors: ['กรุณากรอกอีเมลและรหัสผ่าน']
            });

        const [results] = await conn.query(
            'SELECT * FROM users WHERE email = ? AND password = ?',
            [email, password]);

        if (results.length === 0)
            return res.status(401).json({
                message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
                errors: ['อีเมลหรือรหัสผ่านไม่ถูกต้อง']
            });

        res.json({ message: 'เข้าสู่ระบบสำเร็จ!', user: results[0] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ─────────────────────────────────────
//  COURSES
// ─────────────────────────────────────
app.get('/courses', async (req, res) => {
    try {
        const [results] = await conn.query('SELECT * FROM courses');
        res.json(results);
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.get('/courses/:id', async (req, res) => {
    try {
        const [results] = await conn.query(
            'SELECT * FROM courses WHERE courses_id = ?', [req.params.id]);
        if (results.length === 0)
            return res.status(404).json({ message: 'Course not found' });
        res.json(results[0]);
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post('/courses', async (req, res) => {
    try {
        const { title_courses, description, users_id, courses_code } = req.body;
        const [results] = await conn.query(
            'INSERT INTO courses (title_courses, description, users_id, courses_code) VALUES (?,?,?,?)',
            [title_courses, description, users_id, courses_code]);
        res.json({ message: 'Course created', insertId: results.insertId });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.put('/courses/:id', async (req, res) => {
    try {
        const { title_courses, description, users_id, courses_code } = req.body;
        const [results] = await conn.query(
            'UPDATE courses SET title_courses=?, description=?, users_id=?, courses_code=? WHERE courses_id=?',
            [title_courses, description, users_id, courses_code, req.params.id]);
        if (results.affectedRows === 0)
            return res.status(404).json({ message: 'Course not found' });
        res.json({ message: 'Course updated' });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.delete('/courses/:id', async (req, res) => {
    try {
        await conn.query('DELETE FROM courses WHERE courses_id = ?', [req.params.id]);
        res.json({ message: 'Course deleted' });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

// ─────────────────────────────────────
//  LESSONS
// ─────────────────────────────────────
app.get('/lessons', async (req, res) => {
    try {
        const [results] = await conn.query(
            'SELECT * FROM lessons WHERE courses_id = ? ORDER BY lesson_order',
            [req.query.courses_id]);
        res.json(results);
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post('/lessons', async (req, res) => {
    try {
        const { courses_id, title, description, lesson_order } = req.body;
        const [results] = await conn.query(
            'INSERT INTO lessons (courses_id, title, description, lesson_order) VALUES (?,?,?,?)',
            [courses_id, title, description, lesson_order]);
        res.json({ message: 'Lesson created', insertId: results.insertId });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.put('/lessons/:id', async (req, res) => {
    try {
        const { title, description, lesson_order } = req.body;
        const [results] = await conn.query(
            'UPDATE lessons SET title=?, description=?, lesson_order=? WHERE lesson_id=?',
            [title, description, lesson_order, req.params.id]);
        if (results.affectedRows === 0)
            return res.status(404).json({ message: 'Lesson not found' });
        res.json({ message: 'Lesson updated' });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.delete('/lessons/:id', async (req, res) => {
    try {
        await conn.query('DELETE FROM lessons WHERE lesson_id = ?', [req.params.id]);
        res.json({ message: 'Lesson deleted' });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

app.post('/api/start-lessons', (req, res) => {
    const { users_id, courses_id, lesson_id } = req.body;
   
    // ใช้คำสั่ง SQL INSERT ... ON DUPLICATE KEY UPDATE
    // เพื่อให้มันบันทึกทับเวลาเดิมถ้าเคยเรียนไปแล้ว
    const sql = `INSERT INTO progress (users_id, courses_id, lesson_id, last_watched)
                 VALUES (?, ?, ?, NOW())
                 ON DUPLICATE KEY UPDATE last_watched = NOW()`;
   
    db.query(sql, [users_id, courses_id, lesson_id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Progress updated!", id: result.insertId });
    });
});

app.listen(port, async () => {
    await initDBConnection();
    console.log(`Server is running on port ${port}`);
});
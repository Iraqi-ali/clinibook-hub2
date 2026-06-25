// CliniBook Hub - Backend API Web Server
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend assets from the root workspace
app.use(express.static(__dirname));

// --- API Endpoints ---

// 1. COMPLEXES (PROFILES)
app.get('/api/complexes', async (req, res) => {
    try {
        const complexes = await db.query('SELECT * FROM complexes ORDER BY id ASC');
        res.json(complexes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve complexes' });
    }
});

app.post('/api/complexes', async (req, res) => {
    const { name, type, phone, lat, lng } = req.body;
    if (!name || !type || !phone || isNaN(lat) || isNaN(lng)) {
        return res.status(400).json({ error: 'Missing required complex details' });
    }

    try {
        const result = await db.run(
            'INSERT INTO complexes (name, type, phone, lat, lng, rating, reviews_count) VALUES (?, ?, ?, ?, ?, 5.0, 1)',
            [name, type, phone, lat, lng]
        );
        res.json({ id: result.id, name, type, phone, lat, lng, rating: 5.0, reviews_count: 1 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to register complex' });
    }
});

// 2. SOCIAL TIMELINE POSTS
app.get('/api/posts', async (req, res) => {
    try {
        const posts = await db.query('SELECT * FROM posts ORDER BY id ASC');
        // Parse JSON strings to arrays
        posts.forEach(post => {
            post.likes = JSON.parse(post.likes || '[]');
            post.comments = JSON.parse(post.comments || '[]');
        });
        res.json(posts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve posts' });
    }
});

app.post('/api/posts', async (req, res) => {
    const { userId, userName, userType, content, type } = req.body;
    if (!userId || !userName || !userType || !content || !type) {
        return res.status(400).json({ error: 'Missing required post fields' });
    }

    try {
        const result = await db.run(
            'INSERT INTO posts (user_id, user_name, user_type, content, date, type, likes, comments) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, userName, userType, content, 'الآن', type, '[]', '[]']
        );
        res.json({ id: result.id, userId, userName, userType, content, date: 'الآن', type, likes: [], comments: [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create post' });
    }
});

app.post('/api/posts/:id/like', async (req, res) => {
    const postId = parseInt(req.params.id);
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });

    try {
        const post = await db.get('SELECT likes FROM posts WHERE id = ?', [postId]);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        let likes = JSON.parse(post.likes || '[]');
        const index = likes.indexOf(userId);

        if (index === -1) {
            likes.push(userId);
        } else {
            likes.splice(index, 1);
        }

        await db.run('UPDATE posts SET likes = ? WHERE id = ?', [JSON.stringify(likes), postId]);
        res.json({ likes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to toggle like' });
    }
});

app.post('/api/posts/:id/comments', async (req, res) => {
    const postId = parseInt(req.params.id);
    const { userName, userType, content } = req.body;
    if (!userName || !userType || !content) {
        return res.status(400).json({ error: 'Missing required comment fields' });
    }

    try {
        const post = await db.get('SELECT comments FROM posts WHERE id = ?', [postId]);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        let comments = JSON.parse(post.comments || '[]');
        const newComment = {
            id: Date.now(),
            userName,
            userType,
            content,
            date: 'الآن'
        };
        comments.push(newComment);

        await db.run('UPDATE posts SET comments = ? WHERE id = ?', [JSON.stringify(comments), postId]);
        res.json(newComment);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add comment' });
    }
});

// 3. PATIENT URGENT REQUESTS
app.get('/api/requests', async (req, res) => {
    try {
        const requests = await db.query('SELECT * FROM requests ORDER BY id ASC');
        requests.forEach(r => {
            r.replies = JSON.parse(r.replies || '[]');
        });
        res.json(requests);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve requests' });
    }
});

app.post('/api/requests', async (req, res) => {
    const { title, description, patientName, patientPhone } = req.body;
    if (!title || !description || !patientName || !patientPhone) {
        return res.status(400).json({ error: 'Missing request details' });
    }

    try {
        const dateString = new Date().toISOString().split('T')[0];
        const result = await db.run(
            'INSERT INTO requests (title, description, patient_name, patient_phone, date, status, fulfilled_by, replies) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, patientName, patientPhone, dateString, 'pending', null, '[]']
        );
        res.json({ id: result.id, title, description, patientName, patientPhone, date: dateString, status: 'pending', fulfilled_by: null, replies: [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create request' });
    }
});

app.post('/api/requests/:id/reply', async (req, res) => {
    const requestId = parseInt(req.params.id);
    const { userName, userType, content } = req.body;
    if (!userName || !userType || !content) {
        return res.status(400).json({ error: 'Missing reply details' });
    }

    try {
        const request = await db.get('SELECT replies FROM requests WHERE id = ?', [requestId]);
        if (!request) return res.status(404).json({ error: 'Request not found' });

        let replies = JSON.parse(request.replies || '[]');
        const newReply = {
            id: Date.now(),
            userName,
            userType,
            content,
            date: 'الآن'
        };
        replies.push(newReply);

        await db.run('UPDATE requests SET replies = ? WHERE id = ?', [JSON.stringify(replies), requestId]);
        res.json(newReply);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add reply' });
    }
});

app.post('/api/requests/:id/fulfill', async (req, res) => {
    const requestId = parseInt(req.params.id);
    const { fulfilledBy, userName, userType } = req.body;
    if (!fulfilledBy || !userName || !userType) {
        return res.status(400).json({ error: 'Missing fulfillment details' });
    }

    try {
        const request = await db.get('SELECT replies FROM requests WHERE id = ?', [requestId]);
        if (!request) return res.status(404).json({ error: 'Request not found' });

        let replies = JSON.parse(request.replies || '[]');
        replies.push({
            id: Date.now(),
            userName,
            userType,
            content: 'لقد قمنا بتلبية هذا الطلب وتوفير الدواء/الحجز للمريض بالكامل. يرجى التواصل معنا للتسليم.',
            date: 'الآن'
        });

        await db.run(
            'UPDATE requests SET status = ?, fulfilled_by = ?, replies = ? WHERE id = ?',
            ['fulfilled', fulfilledBy, JSON.stringify(replies), requestId]
        );
        res.json({ status: 'fulfilled', fulfilled_by: fulfilledBy, replies });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fulfill request' });
    }
});

// 4. PRIVATE CLINIC PATIENTS
app.get('/api/patients', async (req, res) => {
    try {
        const patients = await db.query('SELECT * FROM patients ORDER BY id ASC');
        res.json(patients);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve patients' });
    }
});

app.post('/api/patients', async (req, res) => {
    const { name, phone, age, gender, bloodType } = req.body;
    if (!name || !phone || isNaN(age) || !gender || !bloodType) {
        return res.status(400).json({ error: 'Missing patient details' });
    }

    try {
        const result = await db.run(
            'INSERT INTO patients (name, phone, age, gender, blood_type) VALUES (?, ?, ?, ?, ?)',
            [name, phone, age, gender, bloodType]
        );
        res.json({ id: result.id, name, phone, age, gender, bloodType, medicalHistory: [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create patient' });
    }
});

app.get('/api/patients/:id/history', async (req, res) => {
    const patientId = parseInt(req.params.id);
    try {
        const history = await db.query('SELECT * FROM medical_history WHERE patient_id = ? ORDER BY id ASC', [patientId]);
        res.json(history);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve medical history' });
    }
});

app.post('/api/patients/:id/visits', async (req, res) => {
    const patientId = parseInt(req.params.id);
    const { diagnosis, prescription, doctorName } = req.body;
    if (!diagnosis || !prescription || !doctorName) {
        return res.status(400).json({ error: 'Missing visit records' });
    }

    try {
        const dateString = new Date().toISOString().split('T')[0];
        const result = await db.run(
            'INSERT INTO medical_history (patient_id, date, diagnosis, prescription, doctor_name) VALUES (?, ?, ?, ?, ?)',
            [patientId, dateString, diagnosis, prescription, doctorName]
        );
        res.json({ id: result.id, patientId, date: dateString, diagnosis, prescription, doctorName });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to log patient visit' });
    }
});

// Serve frontend single page index.html by default for any other page route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize database and start the server listener
db.init().then(() => {
    app.listen(PORT, () => {
        console.log(`CliniBook Hub server is running and listening on port ${PORT}...`);
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
});

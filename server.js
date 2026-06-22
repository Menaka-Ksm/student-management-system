const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Database file path
const studentsDbPath = path.join(__dirname, 'students-db.json');

// Get all students
app.get('/api/students', (req, res) => {
    try {
        if (fs.existsSync(studentsDbPath)) {
            const data = fs.readFileSync(studentsDbPath, 'utf8');
            const students = JSON.parse(data);
            res.json(students);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Error reading students:', error);
        res.status(500).json({ error: 'Failed to read students' });
    }
});

// Get single student
app.get('/api/students/:studentId', (req, res) => {
    try {
        if (fs.existsSync(studentsDbPath)) {
            const data = fs.readFileSync(studentsDbPath, 'utf8');
            const students = JSON.parse(data);
            const student = students.find(s => s.studentId === req.params.studentId);
            if (student) {
                res.json(student);
            } else {
                res.status(404).json({ error: 'Student not found' });
            }
        } else {
            res.status(404).json({ error: 'No students found' });
        }
    } catch (error) {
        console.error('Error reading student:', error);
        res.status(500).json({ error: 'Failed to read student' });
    }
});

// Create/Add student
app.post('/api/students', (req, res) => {
    try {
        const { name, studentId, location } = req.body;

        if (!name || !studentId || !location) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        let students = [];
        if (fs.existsSync(studentsDbPath)) {
            const data = fs.readFileSync(studentsDbPath, 'utf8');
            students = JSON.parse(data);
        }

        // Check if student already exists
        const existingIndex = students.findIndex(s => s.studentId === studentId);
        
        const student = {
            name,
            studentId,
            location: {
                latitude: location.latitude || 11.8664,
                longitude: location.longitude || 78.1460
            },
            status: 'online',
            lastUpdate: new Date().toISOString()
        };

        if (existingIndex >= 0) {
            students[existingIndex] = student;
        } else {
            students.push(student);
        }

        fs.writeFileSync(studentsDbPath, JSON.stringify(students, null, 2));
        
        // Broadcast update via WebSocket
        io.emit('student-updated', student);
        
        res.json(student);
    } catch (error) {
        console.error('Error creating student:', error);
        res.status(500).json({ error: 'Failed to create student' });
    }
});

// Update student location
app.put('/api/students/:studentId/location', (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        if (latitude === undefined || longitude === undefined) {
            return res.status(400).json({ error: 'Missing latitude or longitude' });
        }

        let students = [];
        if (fs.existsSync(studentsDbPath)) {
            const data = fs.readFileSync(studentsDbPath, 'utf8');
            students = JSON.parse(data);
        }

        const student = students.find(s => s.studentId === req.params.studentId);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        student.location = {
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude)
        };
        student.lastUpdate = new Date().toISOString();
        student.status = 'online';

        fs.writeFileSync(studentsDbPath, JSON.stringify(students, null, 2));

        // Broadcast update via WebSocket
        io.emit('location-updated', student);

        res.json(student);
    } catch (error) {
        console.error('Error updating location:', error);
        res.status(500).json({ error: 'Failed to update location' });
    }
});

// Update student status
app.put('/api/students/:studentId/status', (req, res) => {
    try {
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ error: 'Missing status' });
        }

        let students = [];
        if (fs.existsSync(studentsDbPath)) {
            const data = fs.readFileSync(studentsDbPath, 'utf8');
            students = JSON.parse(data);
        }

        const student = students.find(s => s.studentId === req.params.studentId);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        student.status = status;
        student.lastUpdate = new Date().toISOString();

        fs.writeFileSync(studentsDbPath, JSON.stringify(students, null, 2));

        // Broadcast update via WebSocket
        io.emit('status-updated', student);

        res.json(student);
    } catch (error) {
        console.error('Error updating status:', error);
        res.status(500).json({ error: 'Failed to update status' });
    }
});

// Delete student
app.delete('/api/students/:studentId', (req, res) => {
    try {
        let students = [];
        if (fs.existsSync(studentsDbPath)) {
            const data = fs.readFileSync(studentsDbPath, 'utf8');
            students = JSON.parse(data);
        }

        const index = students.findIndex(s => s.studentId === req.params.studentId);
        if (index === -1) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const deletedStudent = students.splice(index, 1);
        fs.writeFileSync(studentsDbPath, JSON.stringify(students, null, 2));

        // Broadcast deletion via WebSocket
        io.emit('student-deleted', deletedStudent[0]);

        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ error: 'Failed to delete student' });
    }
});

// WebSocket Events
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });

    socket.on('request-location-update', (data) => {
        io.emit('location-update-request', data);
    });

    socket.on('student-location', (data) => {
        io.emit('location-updated', data);
    });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Student GPS Tracking Server running on http://localhost:${PORT}`);
    console.log('📍 Tracking Dashboard: http://localhost:3000/tracking-dashboard.html');
});

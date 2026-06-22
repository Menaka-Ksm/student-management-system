/**
 * Tracking System API Client
 * Handles real-time location updates and WebSocket connections
 */

class TrackingClient {
    constructor(serverUrl = 'http://localhost:3000') {
        this.serverUrl = serverUrl;
        this.students = [];
        this.socket = null;
        this.callback = null;
    }

    /**
     * Initialize the client
     */
    init(callback) {
        this.callback = callback;
        this.connectWebSocket();
    }

    /**
     * Connect to WebSocket for real-time updates
     */
    connectWebSocket() {
        try {
            // Check if Socket.IO is available
            if (typeof io === 'undefined') {
                console.warn('Socket.IO not loaded. Using polling instead.');
                return;
            }

            this.socket = io(this.serverUrl, {
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionDelayMax: 5000,
                reconnectionAttempts: 5
            });

            this.socket.on('connect', () => {
                console.log('✅ WebSocket connected');
            });

            this.socket.on('location-updated', (student) => {
                console.log('📍 Location updated:', student.studentId);
                if (this.callback) {
                    this.callback('location-updated', student);
                }
            });

            this.socket.on('status-updated', (student) => {
                console.log('🔄 Status updated:', student.studentId, student.status);
                if (this.callback) {
                    this.callback('status-updated', student);
                }
            });

            this.socket.on('student-updated', (student) => {
                console.log('👤 Student updated:', student.studentId);
                if (this.callback) {
                    this.callback('student-updated', student);
                }
            });

            this.socket.on('disconnect', () => {
                console.warn('⚠️ WebSocket disconnected. Attempting to reconnect...');
            });

            this.socket.on('error', (error) => {
                console.error('WebSocket error:', error);
            });
        } catch (error) {
            console.error('Failed to connect WebSocket:', error);
        }
    }

    /**
     * Fetch all students
     */
    async getStudents() {
        try {
            const response = await fetch(`${this.serverUrl}/api/students`);
            this.students = await response.json();
            return this.students;
        } catch (error) {
            console.error('Error fetching students:', error);
            return [];
        }
    }

    /**
     * Get single student
     */
    async getStudent(studentId) {
        try {
            const response = await fetch(`${this.serverUrl}/api/students/${studentId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching student:', error);
            return null;
        }
    }

    /**
     * Add new student
     */
    async addStudent(name, studentId, latitude = 11.8664, longitude = 78.1460) {
        try {
            const response = await fetch(`${this.serverUrl}/api/students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    studentId,
                    location: {
                        latitude,
                        longitude
                    }
                })
            });
            const student = await response.json();
            console.log('➕ Student added:', studentId);
            return student;
        } catch (error) {
            console.error('Error adding student:', error);
            return null;
        }
    }

    /**
     * Update student location
     */
    async updateLocation(studentId, latitude, longitude) {
        try {
            const response = await fetch(
                `${this.serverUrl}/api/students/${studentId}/location`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        latitude,
                        longitude
                    })
                }
            );
            return await response.json();
        } catch (error) {
            console.error('Error updating location:', error);
            return null;
        }
    }

    /**
     * Update student status
     */
    async updateStatus(studentId, status) {
        try {
            const response = await fetch(
                `${this.serverUrl}/api/students/${studentId}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status })
                }
            );
            return await response.json();
        } catch (error) {
            console.error('Error updating status:', error);
            return null;
        }
    }

    /**
     * Delete student
     */
    async deleteStudent(studentId) {
        try {
            const response = await fetch(
                `${this.serverUrl}/api/students/${studentId}`,
                {
                    method: 'DELETE'
                }
            );
            console.log('🗑️ Student deleted:', studentId);
            return await response.json();
        } catch (error) {
            console.error('Error deleting student:', error);
            return null;
        }
    }

    /**
     * Get students by status
     */
    getStudentsByStatus(status) {
        return this.students.filter(s => s.status === status);
    }

    /**
     * Get statistics
     */
    getStats() {
        return {
            total: this.students.length,
            online: this.students.filter(s => s.status === 'online').length,
            offline: this.students.filter(s => s.status === 'offline').length,
            lastUpdate: new Date().toISOString()
        };
    }

    /**
     * Disconnect
     */
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}

// Export for use in browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TrackingClient;
}

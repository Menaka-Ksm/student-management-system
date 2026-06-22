// ========== STUDENT DASHBOARD ==========

// Sample student data
const studentDatabase = {
    "1001": {
        name: "Ravi Kumar",
        rollNumber: "1001",
        email: "ravi@student.com",
        age: 18,
        class: "12-A",
        phone: "9876543210",
        marks: {
            "Mathematics": 85,
            "English": 78,
            "Science": 90,
            "History": 82,
            "Computer": 88
        },
        attendance: []
    },
    "1002": {
        name: "Arun Singh",
        rollNumber: "1002",
        email: "arun@student.com",
        age: 17,
        class: "12-B",
        phone: "9876543211",
        marks: {
            "Mathematics": 92,
            "English": 85,
            "Science": 88,
            "History": 80,
            "Computer": 95
        },
        attendance: []
    }
};

// Get current logged-in student
function getCurrentStudent() {
    const user = localStorage.getItem("currentUser");
    if (!user) {
        window.location = "mou.html";
        return null;
    }
    
    const userData = JSON.parse(user);
    const studentData = studentDatabase[userData.rollNumber] || studentDatabase["1001"];
    return studentData;
}

// Load student profile on page load
function loadStudentProfile() {
    const student = getCurrentStudent();
    if (!student) return;

    document.getElementById("profileName").textContent = student.name;
    document.getElementById("profileRoll").textContent = student.rollNumber;
    document.getElementById("profileEmail").textContent = student.email;
    document.getElementById("profileAge").textContent = student.age;
    document.getElementById("profileClass").textContent = student.class;
    document.getElementById("profilePhone").textContent = student.phone;
    
    // Load initial data
    loadAttendanceHistory();
    loadMarks();
}

// ========== QR ATTENDANCE FUNCTIONS ==========

// Generate QR Code for the student
function generateQRCode() {
    const student = getCurrentStudent();
    const qrData = {
        studentName: student.name,
        rollNumber: student.rollNumber,
        timestamp: new Date().toLocaleString()
    };

    // In real app, use a QR code library like QRCode.js
    const qrCodeDisplay = document.getElementById("qrCodeDisplay");
    qrCodeDisplay.innerHTML = `
        <div style="padding: 20px;">
            <div style="font-size: 14px; background: white; padding: 15px; border-radius: 8px;">
                <strong>${student.name}</strong><br>
                Roll: ${student.rollNumber}<br>
                Time: ${new Date().toLocaleTimeString()}<br>
                <br>
                <code style="background: #f0f0f0; padding: 8px; display: block; margin-top: 10px;">
                    ${btoa(JSON.stringify(qrData))}
                </code>
            </div>
        </div>
    `;

    alert("QR Code generated! Show this to teacher to mark attendance.");
}

// Mark attendance
function markAttendance() {
    const student = getCurrentStudent();
    const attendanceCode = document.getElementById("attendanceCode").value;

    if (!attendanceCode.trim()) {
        alert("Please enter an attendance code");
        return;
    }

    // Create attendance record
    const attendance = {
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        code: attendanceCode,
        status: "Present"
    };

    // Add to attendance list
    student.attendance.push(attendance);
    
    // Save to localStorage
    saveStudentData(student);

    // Clear input
    document.getElementById("attendanceCode").value = "";

    // Update display
    loadAttendanceHistory();
    alert("Attendance marked successfully!");
}

// Load attendance history
function loadAttendanceHistory() {
    const student = getCurrentStudent();
    const attendanceList = document.getElementById("attendanceList");

    if (student.attendance.length === 0) {
        attendanceList.innerHTML = '<p class="text-muted">No attendance records yet</p>';
        return;
    }

    let html = '';
    student.attendance.forEach((record, index) => {
        html += `
            <div class="attendance-item">
                <div class="d-flex justify-content-between">
                    <div>
                        <strong>Date:</strong> ${record.date}<br>
                        <strong>Time:</strong> ${record.time}<br>
                        <strong>Status:</strong> <span class="badge bg-success">${record.status}</span>
                    </div>
                    <button class="btn btn-sm btn-danger" onclick="deleteAttendance(${index})">Delete</button>
                </div>
            </div>
        `;
    });

    attendanceList.innerHTML = html;
}

// Delete attendance record
function deleteAttendance(index) {
    const student = getCurrentStudent();
    if (confirm("Are you sure you want to delete this record?")) {
        student.attendance.splice(index, 1);
        saveStudentData(student);
        loadAttendanceHistory();
    }
}

// ========== MARKS FUNCTIONS ==========

// Load and display marks
function loadMarks() {
    const student = getCurrentStudent();
    const marksList = document.getElementById("marksList");

    let html = '';
    let totalMarks = 0;
    let subjectCount = 0;

    for (const subject in student.marks) {
        const marks = student.marks[subject];
        totalMarks += marks;
        subjectCount++;

        const percentage = marks;
        let color = '#28a745'; // green
        if (percentage < 60) color = '#dc3545'; // red
        else if (percentage < 75) color = '#ffc107'; // yellow

        html += `
            <div class="marks-item">
                <div>
                    <strong>${subject}</strong><br>
                    <small class="text-muted">Marks obtained</small>
                </div>
                <div style="text-align: right;">
                    <h4 style="color: ${color}; margin: 0;">${marks}/100</h4>
                    <small>${percentage}%</small>
                </div>
            </div>
        `;
    }

    marksList.innerHTML = html;

    // Calculate summary
    const avgMarks = (totalMarks / subjectCount).toFixed(2);
    const maxMarks = Math.max(...Object.values(student.marks));
    const minMarks = Math.min(...Object.values(student.marks));
    const grade = calculateGrade(avgMarks);

    document.getElementById("avgScore").textContent = avgMarks;
    document.getElementById("maxScore").textContent = maxMarks;
    document.getElementById("minScore").textContent = minMarks;
    document.getElementById("grade").textContent = grade;
}

// Calculate grade based on average
function calculateGrade(average) {
    if (average >= 90) return "A+";
    if (average >= 80) return "A";
    if (average >= 70) return "B";
    if (average >= 60) return "C";
    if (average >= 50) return "D";
    return "F";
}

// ========== UTILITY FUNCTIONS ==========

// Save student data to localStorage
function saveStudentData(student) {
    localStorage.setItem("studentData_" + student.rollNumber, JSON.stringify(student));
}

// Logout
function logoutUser() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("currentUser");
        localStorage.removeItem("loginTimestamp");
        alert("You have been logged out");
        window.location = "mou.html";
    }
}

// Protect page
function protectPage() {
    if (!localStorage.getItem("currentUser")) {
        alert("Please login first");
        window.location = "mou.html";
    }
}

// Load data on page load
window.addEventListener('load', function() {
    protectPage();
    loadStudentProfile();
});

// ========== SAMPLE DATA INITIALIZATION ==========

// Initialize with sample data
function initializeSampleData() {
    for (const rollNo in studentDatabase) {
        const student = studentDatabase[rollNo];
        student.attendance = [
            {
                date: "07/03/2026",
                time: "09:15:00 AM",
                code: "ATT001",
                status: "Present"
            },
            {
                date: "06/03/2026",
                time: "09:20:00 AM",
                code: "ATT002",
                status: "Present"
            }
        ];
    }
}

// Initialize on page load
initializeSampleData();

# Student GPS Device Tracking System 📍

A complete real-time GPS tracking system for educational institutions to monitor student locations using Arduino + LoRa technology.

## 🎯 Project Overview

This system enables colleges to:
- **Track student locations** in real-time using GPS devices
- **Monitor student whereabouts** on an interactive map
- **View live status** (online/offline) of all students
- **Receive location updates** from LoRa gateway receiver

### System Architecture

```
Student GPS Device (Bag/ID Card)
        ↓
    Arduino + GPS Module + LoRa Transmitter
        ↓
    LoRa Receiver (College Gateway)
        ↓
    Server (Node.js + Express)
        ↓
    Web Dashboard (Real-time Map)
        ↓
    Teacher/Admin Interface
```

## 📋 Project Files

```
d:/prog/
├── server.js                      # Main Node.js backend server
├── package.json                   # NPM dependencies
├── students-db.json              # Student data storage
├── tracking-dashboard.html       # Main tracking map interface
├── device-simulator.js           # GPS device simulator
├── tracking-client.js            # API client for real-time updates
├── teacher_dashboard.html        # Teacher view interface
├── admin_dashboard.html          # Admin view interface
├── student-dashboard.html        # Student view interface
└── student-dashboard.js          # Student dashboard scripts
```

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (comes with Node.js)
- **Modern web browser** (Chrome, Firefox, Safari)
- **Arduino/LoRa Hardware** (for actual implementation)

### Step 1: Install Dependencies

```bash
cd d:\prog
npm install
```

This installs:
- `express` - Web server framework
- `cors` - Enable cross-origin requests
- `socket.io` - Real-time WebSocket communication
- `dotenv` - Environment configuration

### Step 2: Start the Server

```bash
npm start
# Or with auto-reload (if nodemon is installed):
npm run dev
```

**Expected Output:**
```
🚀 Student GPS Tracking Server running on http://localhost:3000
📍 Tracking Dashboard: http://localhost:3000/tracking-dashboard.html
```

### Step 3: Open the Tracking Dashboard

Open your browser and navigate to:
```
http://localhost:3000/tracking-dashboard.html
```

You should see:
- Interactive map centered on college location
- Student tracking list on the right
- Real-time location updates
- Live statistics (total, online, offline)

## 📡 API Endpoints

### GET /api/students
Fetch all students with their current locations.
```bash
curl http://localhost:3000/api/students
```

**Response:**
```json
[
  {
    "name": "Aarav Kumar",
    "studentId": "STU001",
    "location": {
      "latitude": 11.8664,
      "longitude": 78.1460
    },
    "status": "online",
    "lastUpdate": "2026-03-15T10:30:00Z"
  }
]
```

### GET /api/students/:studentId
Fetch single student details.
```bash
curl http://localhost:3000/api/students/STU001
```

### POST /api/students
Add a new student to the system.
```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "studentId": "STU009",
    "location": {
      "latitude": 11.8670,
      "longitude": 78.1470
    }
  }'
```

### PUT /api/students/:studentId/location
Update a student's location (GPS data from LoRa receiver).
```bash
curl -X PUT http://localhost:3000/api/students/STU001/location \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 11.8670,
    "longitude": 78.1470
  }'
```

### PUT /api/students/:studentId/status
Update student status (online/offline).
```bash
curl -X PUT http://localhost:3000/api/students/STU001/status \
  -H "Content-Type: application/json" \
  -d '{"status": "offline"}'
```

### DELETE /api/students/:studentId
Remove a student from the system.
```bash
curl -X DELETE http://localhost:3000/api/students/STU001
```

## 🎮 Using the Device Simulator

The simulator mimics real GPS devices sending location updates.

**In a new terminal:**
```bash
node device-simulator.js
```

**Expected Output:**
```
🚀 GPS Device Simulator Started
📡 Simulating LoRa GPS Data from Student Devices...

[10:30:00] 📍 Aarav Kumar (STU001): 11.8664, 78.1460
[10:30:00] 📍 Isha Sharma (STU002): 11.8680, 78.1475
...
```

The simulator sends updates every 3 seconds. Watch the dashboard update live!

## 🌐 Dashboard Features

### Tracking Dashboard
- **Interactive Map**: OpenStreetMap with real-time markers
- **Student List**: Sortable list with status indicators
- **Live Statistics**: Total, online, and offline counts
- **Auto-refresh**: Updates every 5 seconds
- **Click to Select**: Click any student to pan map and view details
- **Status Badges**: Visual indicators for online/offline status

### Teacher Dashboard
- View all assigned students
- Filter by status or location
- Export location reports

### Admin Dashboard
- Manage all students in the system
- Add/remove students
- Configure system settings
- View statistics and reports

### Student Dashboard
- View own location
- Set privacy preferences
- Emergency SOS button

## 🔧 Hardware Integration (Arduino + LoRa)

### Arduino Code Example
```cpp
#include <TinyGPS++.h>
#include <SoftwareSerial.h>
#include <LoRa.h>

// GPS Module (RX=10, TX=11)
SoftwareSerial gpsSerial(10, 11);
TinyGPSPlus gps;

// LoRa Module (CS=10, RST=9, DIO0=2)
#define SS_PIN 10
#define RST_PIN 9
#define DIO0_PIN 2

void setup() {
    Serial.begin(9600);
    gpsSerial.begin(9600);
    
    LoRa.setPins(SS_PIN, RST_PIN, DIO0_PIN);
    if (!LoRa.begin(433E6)) {
        Serial.println("LoRa init failed");
        while (1);
    }
}

void loop() {
    // Read GPS data
    while (gpsSerial.available() > 0) {
        gps.encode(gpsSerial.read());
    }
    
    if (gps.location.isUpdated()) {
        // Create JSON packet
        String packet = "{";
        packet += "\"studentId\":\"STU001\",";
        packet += "\"latitude\":" + String(gps.location.lat(), 6) + ",";
        packet += "\"longitude\":" + String(gps.location.lng(), 6);
        packet += "}";
        
        // Send via LoRa
        LoRa.beginPacket();
        LoRa.print(packet);
        LoRa.endPacket();
        
        Serial.println("Sent: " + packet);
    }
    
    delay(3000); // Send every 3 seconds
}
```

### LoRa Receiver (Gateway)
```cpp
#include <LoRa.h>

void setup() {
    Serial.begin(9600);
    
    if (!LoRa.begin(433E6)) {
        Serial.println("LoRa init failed");
        while (1);
    }
}

void loop() {
    int packetSize = LoRa.parsePacket();
    
    if (packetSize) {
        String packet = "";
        while (LoRa.available()) {
            packet += (char)LoRa.read();
        }
        
        Serial.println("Received: " + packet);
        sendToServer(packet);
    }
}

void sendToServer(String packet) {
    // Forward location data to server
    // Use WiFi/Ethernet module to POST to:
    // http://server-ip:3000/api/students/{studentId}/location
}
```

## 📊 Database Schema

### students-db.json
```json
{
  "name": "Student Name",
  "studentId": "STU001",
  "location": {
    "latitude": 11.8664,
    "longitude": 78.1460
  },
  "status": "online|offline",
  "lastUpdate": "2026-03-15T10:30:00Z"
}
```

## 🌍 Map Coordinates

Default college location (Coimbatore, India):
- **Latitude**: 11.8664
- **Longitude**: 78.1460

Customize by modifying `tracking-dashboard.html` line 326:
```javascript
map = L.map('map').setView([11.8664, 78.1460], 12);
```

## 🔒 Security Features

### Implement HTTPS
```bash
npm install https
# Use SSL certificates in production
```

### API Authentication
Add JWT tokens for secure endpoint access.

### Data Encryption
Encrypt sensitive location data in transit.

### Access Control
- Teachers: View assigned students only
- Admins: View all students
- Parents: View child's location only
- Students: View own location

## 🐛 Troubleshooting

### Dashboard not loading?
1. Check if server is running: `http://localhost:3000`
2. Check browser console for errors (F12)
3. Ensure CORS is enabled
4. Clear browser cache

### No students showing?
1. Verify `students-db.json` exists
2. Run device simulator: `node device-simulator.js`
3. Check server console for errors

### WebSocket not connecting?
1. Ensure Socket.IO is loaded in HTML
2. Check firewall settings
3. Switch to polling mode if needed

### GPS coordinates not updating?
1. Verify LoRa receiver is sending data
2. Check API endpoint is receiving data
3. Ensure student IDs match in database

## 📈 Performance Optimization

- **Polling interval**: Adjust to 5-10 seconds for better performance
- **Map zoom**: Consider clustering for many markers
- **Database**: Switch to MongoDB for scalability
- **Caching**: Use Redis for frequent queries

## 📱 Mobile Responsive

All dashboards are mobile-friendly. Access from smartphones:
```
http://server-ip:3000/tracking-dashboard.html
```

## 🚀 Deployment

### Local Network
```bash
# Find your IP address
ipconfig  # Windows
ifconfig  # Linux/Mac

# Access from another device
http://YOUR-IP:3000/tracking-dashboard.html
```

### Production (Heroku)
```bash
npm install -g heroku-cli
heroku create your-app-name
git push heroku main
```

### Docker
```bash
docker build -t student-gps-tracker .
docker run -p 3000:3000 student-gps-tracker
```

## 📞 Support Features

### Emergency SOS
Students can send SOS with one click, alerting admin/teachers.

### Geofencing
Alerts when student leaves designated zone.

### Battery Status
Shows device battery level from LoRa packets.

### Offline Caching
Dashboard works offline, syncs when connected.

## 📝 License

MIT License - Open source project

## 👨‍💻 Author

Student GPS Tracking System v1.0

---

## 🎓 Educational Value

This project demonstrates:
- ✅ IoT device integration (Arduino + LoRa)
- ✅ Real-time data streaming (WebSockets)
- ✅ REST API design
- ✅ Geolocation services
- ✅ Map integration
- ✅ Database management
- ✅ Full-stack web development

**Perfect for:** Computer Science, IoT, Embedded Systems curriculum

---

**Start tracking now! 🗺️📍**

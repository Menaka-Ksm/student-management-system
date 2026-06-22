# 🚀 QUICK START GUIDE - Student GPS Tracking System

## 📌 Project Files Created

✅ **Backend Server**
- `server.js` - Main Express.js server with REST APIs
- `package.json` - Node dependencies
- `students-db.json` - Student GPS data storage

✅ **Frontend Dashboards**
- `tracking-dashboard.html` - Real-time map view with Leaflet.js
- `tracking-client.js` - API client for WebSocket & HTTP
- `teacher_dashboard.html` - Updated with GPS tracking tab
- `device-simulator.js` - GPS device simulator

✅ **Documentation**
- `README.md` - Full project documentation

---

## ⚡ STEP 1: Install Dependencies (Run Once)

Open PowerShell in your workspace folder `d:\prog` and run:

```powershell
npm install
```

This installs:
- express
- cors
- socket.io
- dotenv

**Expected Output:**
```
added 50 packages in 2s
```

---

## 🎯 STEP 2: Start the Server

In your workspace terminal, run:

```powershell
npm start
```

**Expected Output:**
```
🚀 Student GPS Tracking Server running on http://localhost:3000
📍 Tracking Dashboard: http://localhost:3000/tracking-dashboard.html
```

✅ **Keep this terminal running!**

---

## 🗺️ STEP 3: Open the Tracking Dashboard

In your browser, go to:

```
http://localhost:3000/tracking-dashboard.html
```

You should see:
- Interactive map (Leaflet)
- Student list sidebar
- Statistics (total, online, offline)
- **But NO students yet** (database is empty initially)

---

## 🎮 STEP 4: Run GPS Device Simulator (New Terminal)

Open a **NEW PowerShell terminal** in the same folder and run:

```powershell
node device-simulator.js
```

**Expected Output:**
```
🚀 GPS Device Simulator Started
📡 Simulating LoRa GPS Data from Student Devices...

[HH:MM:SS] 📍 Aarav Kumar (STU001): 11.8664, 78.1460
[HH:MM:SS] 📍 Isha Sharma (STU002): 11.8680, 78.1475
...
✅ Simulator running. GPS data sent every 3 seconds.
```

✅ **Keep this terminal running too!**

**Watch your browser:** The map should immediately update with student locations! 

---

## 📊 STEP 5: Verify Everything Works

### ✅ Tracking Dashboard
- [ ] Map displays with student markers
- [ ] Student list shows all 8 students
- [ ] Auto-refresh every 5 seconds
- [ ] Click student name to select on map
- [ ] Statistics update in real-time

### ✅ Teacher Dashboard
- Go to: `http://localhost:3000/teacher_dashboard.html`
- Click **GPS Tracking** menu item
- You should see student locations table
- Stats showing online/offline count

---

## 🌐 API Testing (Optional)

Test the APIs with these commands:

### Get All Students
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/students" | ConvertFrom-Json | Format-Table
```

### Update Location
```powershell
$body = @{
    latitude = 11.8700
    longitude = 78.1500
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/students/STU001/location" `
  -Method PUT `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

### Add New Student
```powershell
$body = @{
    name = "John Doe"
    studentId = "STU009"
    location = @{
        latitude = 11.8664
        longitude = 78.1460
    }
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/students" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

---

## 🔌 Integration with Real Hardware

### Arduino LoRa Device Code

```cpp
#include <TinyGPS++.h>
#include <SoftwareSerial.h>
#include <LoRa.h>
#include <ArduinoJson.h>

// GPS setup
SoftwareSerial gpsSerial(10, 11);
TinyGPSPlus gps;

// LoRa pins: CS=10, RST=9, DIO0=2
#define SS_PIN 10
#define RST_PIN 9
#define DIO0_PIN 2

String studentId = "STU001";

void setup() {
    Serial.begin(9600);
    gpsSerial.begin(9600);
    
    LoRa.setPins(SS_PIN, RST_PIN, DIO0_PIN);
    if (!LoRa.begin(433E6)) {
        Serial.println("LoRa Failed");
        while (1);
    }
}

void loop() {
    // Read GPS
    while (gpsSerial.available() > 0) {
        gps.encode(gpsSerial.read());
    }
    
    if (gps.location.isUpdated()) {
        // Create JSON
        StaticJsonDocument<200> doc;
        doc["studentId"] = studentId;
        doc["latitude"] = gps.location.lat();
        doc["longitude"] = gps.location.lng();
        
        String jsonString;
        serializeJson(doc, jsonString);
        
        // Send via LoRa
        LoRa.beginPacket();
        LoRa.print(jsonString);
        LoRa.endPacket();
        
        Serial.println("Sent: " + jsonString);
    }
    
    delay(3000);
}
```

### LoRa Gateway Receiver Code

```cpp
#include <LoRa.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

#define SS_PIN 5
#define RST_PIN 14
#define DIO0_PIN 2

const char* ssid = "YOUR_WIFI";
const char* password = "YOUR_PASSWORD";
const char* serverUrl = "http://YOUR_SERVER_IP:3000/api/students/";

void setup() {
    Serial.begin(9600);
    
    // WiFi
    WiFi.begin(ssid, password);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("WiFi Connected");
    
    // LoRa
    LoRa.setPins(SS_PIN, RST_PIN, DIO0_PIN);
    if (!LoRa.begin(433E6)) {
        Serial.println("LoRa Failed");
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
        
        // Parse JSON
        StaticJsonDocument<200> doc;
        deserializeJson(doc, packet);
        
        String studentId = doc["studentId"];
        float lat = doc["latitude"];
        float lon = doc["longitude"];
        
        // Send to server
        if (WiFi.status() == WL_CONNECTED) {
            HTTPClient http;
            String url = String(serverUrl) + studentId + "/location";
            
            StaticJsonDocument<100> payload;
            payload["latitude"] = lat;
            payload["longitude"] = lon;
            
            String jsonPayload;
            serializeJson(payload, jsonPayload);
            
            http.begin(url);
            http.addHeader("Content-Type", "application/json");
            int httpCode = http.PUT(jsonPayload);
            
            if (httpCode == 200) {
                Serial.println("Sent to server");
            }
            http.end();
        }
    }
}
```

---

## 🛠️ Troubleshooting

### Problem: Dashboard shows "No students found"

**Solution:**
1. Make sure server is running (`npm start`)
2. Make sure simulator is running (`node device-simulator.js`)
3. Wait 3 seconds for first update
4. Check browser console for errors (F12)

### Problem: "Cannot GET /tracking-dashboard.html"

**Solution:**
- Make sure file `tracking-dashboard.html` exists in `d:\prog`
- Make sure server is running
- Refresh the page

### Problem: CORS errors

**Solution:**
- CORS is already enabled in server.js
- If still getting errors, check firewall settings
- Make sure you're accessing `http://localhost:3000` (not `127.0.0.1`)

### Problem: WebSocket not connecting

**Solution:**
- Switch to polling (already implemented as fallback)
- Check if Socket.IO is loaded in HTML
- Ensure no ad blockers blocking sockets

---

## 📱 Access from Other Devices

To access from a phone/tablet on same network:

1. Find your computer's IP:
```powershell
ipconfig
# Look for "IPv4 Address" like 192.168.x.x
```

2. Open browser and go to:
```
http://YOUR_IP:3000/tracking-dashboard.html
```

---

## 🔒 Security Tips for Production

- [ ] Add HTTPS (use Let's Encrypt)
- [ ] Add user authentication (JWT tokens)
- [ ] Add password encryption
- [ ] Validate all API inputs
- [ ] Rate limiting on APIs
- [ ] Use MongoDB instead of JSON file
- [ ] Add environment variables (.env)
- [ ] Enable HTTPS only

---

## 📊 Monitor Real-Time Live Updates

### What happens every 3 seconds:
1. Device Simulator generates new GPS coordinates (±small offset)
2. Sends PUT request to `/api/students/{studentId}/location`
3. Server updates student location in database
4. Broadcasts via WebSocket
5. Dashboard updates map markers
6. Student list refreshes from table

---

## 🎓 Learning Outcomes

This project teaches you:
- ✅ RESTful API design
- ✅ Real-time data with WebSockets
- ✅ Geolocation & mapping (Leaflet.js)
- ✅ Backend with Node.js/Express
- ✅ Frontend dashboard design
- ✅ IoT device integration (Arduino + LoRa)
- ✅ Full-stack development

---

## 📞 API Documentation

| Method | Endpoint | Body | Purpose |
|--------|----------|------|---------|
| GET | /api/students | - | Fetch all students |
| GET | /api/students/:id | - | Get single student |
| POST | /api/students | {name, studentId, location} | Add student |
| PUT | /api/students/:id/location | {latitude, longitude} | Update location |
| PUT | /api/students/:id/status | {status} | Update status |
| DELETE | /api/students/:id | - | Remove student |

---

## 🎯 Next Steps

1. ✅ Run the system and verify it works
2. ✅ Test APIs manually
3. ✅ Customize map center for your college
4. ✅ Integrate with real Arduino hardware
5. ✅ Deploy to cloud (Heroku, AWS, etc.)
6. ✅ Add authentication & authorization
7. ✅ Set up database (MongoDB)

---

## 📝 File Summary

| File | Purpose | Status |
|------|---------|--------|
| server.js | Express server with APIs | ✅ Created |
| tracking-dashboard.html | Map-based tracking | ✅ Created |
| device-simulator.js | GPS simulator | ✅ Created |
| tracking-client.js | API client | ✅ Created |
| teacher_dashboard.html | Teacher interface | ✅ Updated |
| README.md | Full documentation | ✅ Created |
| package.json | Dependencies | ✅ Created |
| students-db.json | Data storage | ✅ Created |

---

**🎉 Your Student GPS Tracking System is ready to use!**

For detailed documentation, see `README.md`

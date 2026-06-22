/**
 * GPS Device Simulator
 * Simulates real GPS data from LoRa devices attached to student tracking devices
 * Usage: node device-simulator.js
 */

const http = require('http');

// College location coordinates (Coimbatore center)
const collegeBase = {
    lat: 11.8664,
    lon: 78.1460
};

// Simulated students with their LoRa device locations
const students = [
    {
        id: 'STU001',
        name: 'Aarav Kumar',
        initialLat: 11.8664,
        initialLon: 78.1460
    },
    {
        id: 'STU002',
        name: 'Isha Sharma',
        initialLat: 11.8680,
        initialLon: 78.1475
    },
    {
        id: 'STU003',
        name: 'Rohan Patel',
        initialLat: 11.8650,
        initialLon: 78.1440
    },
    {
        id: 'STU004',
        name: 'Priya Singh',
        initialLat: 11.8695,
        initialLon: 78.1490
    },
    {
        id: 'STU005',
        name: 'Arjun Dev',
        initialLat: 11.8620,
        initialLon: 78.1425
    },
    {
        id: 'STU006',
        name: 'Ananya Gupta',
        initialLat: 11.8710,
        initialLon: 78.1505
    },
    {
        id: 'STU007',
        name: 'Vikram Thakur',
        initialLat: 11.8630,
        initialLon: 78.1450
    },
    {
        id: 'STU008',
        name: 'Nehal Rai',
        initialLat: 11.8700,
        initialLon: 78.1520
    }
];

/**
 * Generate random GPS offset (simulates device movement)
 * Returns coordinates within a small radius
 */
function generateGPSOffset() {
    const maxOffset = 0.001; // ~100 meters
    return {
        lat: (Math.random() - 0.5) * maxOffset * 2,
        lon: (Math.random() - 0.5) * maxOffset * 2
    };
}

/**
 * Send GPS data to server
 */
function sendGPSData(student) {
    const offset = generateGPSOffset();
    const gpsData = {
        latitude: student.initialLat + offset.lat,
        longitude: student.initialLon + offset.lon
    };

    const data = JSON.stringify(gpsData);

    const options = {
        hostname: 'localhost',
        port: 3000,
        path: `/api/students/${student.id}/location`,
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = http.request(options, (res) => {
        let responseData = '';
        res.on('data', (chunk) => {
            responseData += chunk;
        });
        res.on('end', () => {
            console.log(`[${new Date().toLocaleTimeString()}] 📍 ${student.name} (${student.id}): ${gpsData.latitude.toFixed(4)}, ${gpsData.longitude.toFixed(4)}`);
        });
    });

    req.on('error', (error) => {
        console.error(`Error updating ${student.id}:`, error.message);
    });

    req.write(data);
    req.end();
}

/**
 * Start device simulator
 */
function startSimulator() {
    console.log('🚀 GPS Device Simulator Started');
    console.log('📡 Simulating LoRa GPS Data from Student Devices...\n');

    // Send initial data
    students.forEach(student => {
        sendGPSData(student);
    });

    // Send updates every 3 seconds
    setInterval(() => {
        students.forEach(student => {
            sendGPSData(student);
        });
    }, 3000);

    console.log('\n✅ Simulator running. GPS data sent every 3 seconds.');
    console.log('Open tracking-dashboard.html to see live updates.\n');
}

// Start the simulator
startSimulator();

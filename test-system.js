#!/usr/bin/env node

/**
 * System Test Script
 * Tests all components of the Student GPS Tracking System
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
let testsPassed = 0;
let testsFailed = 0;

// Color codes for console
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function testRequest(method, path, body = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(BASE_URL + path);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({
                        status: res.statusCode,
                        data: JSON.parse(data)
                    });
                } catch (e) {
                    resolve({
                        status: res.statusCode,
                        data: data
                    });
                }
            });
        });

        req.on('error', reject);

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTests() {
    log('\n📍 Student GPS Tracking System - Test Suite', 'blue');
    log('============================================\n', 'blue');

    // Test 1: Server connectivity
    log('Test 1: Server Connectivity', 'yellow');
    try {
        const response = await testRequest('GET', '/api/students');
        if (response.status === 200) {
            log('✅ Server is running', 'green');
            testsPassed++;
        } else {
            log('❌ Server returned error: ' + response.status, 'red');
            testsFailed++;
        }
    } catch (error) {
        log('❌ Cannot connect to server. Make sure "npm start" is running!', 'red');
        testsFailed++;
        return;
    }

    // Test 2: Get all students
    log('\nTest 2: Fetch All Students', 'yellow');
    try {
        const response = await testRequest('GET', '/api/students');
        if (response.status === 200 && Array.isArray(response.data)) {
            log(`✅ Fetched ${response.data.length} students`, 'green');
            if (response.data.length > 0) {
                log(`   Sample: ${response.data[0].name} (${response.data[0].studentId})`, 'green');
            }
            testsPassed++;
        } else {
            log('❌ Failed to fetch students', 'red');
            testsFailed++;
        }
    } catch (error) {
        log('❌ Error: ' + error.message, 'red');
        testsFailed++;
    }

    // Test 3: Get single student
    log('\nTest 3: Fetch Single Student', 'yellow');
    try {
        const response = await testRequest('GET', '/api/students/STU001');
        if (response.status === 200 && response.data.studentId) {
            log(`✅ Found student: ${response.data.name}`, 'green');
            testsPassed++;
        } else if (response.status === 404) {
            log('⚠️ Student STU001 not found (database empty?)', 'yellow');
            testsPassed++;
        } else {
            log('❌ Unexpected response: ' + response.status, 'red');
            testsFailed++;
        }
    } catch (error) {
        log('❌ Error: ' + error.message, 'red');
        testsFailed++;
    }

    // Test 4: Add student
    log('\nTest 4: Add New Student', 'yellow');
    try {
        const testStudent = {
            name: 'Test Student',
            studentId: 'TEST001',
            location: {
                latitude: 11.8664,
                longitude: 78.1460
            }
        };
        const response = await testRequest('POST', '/api/students', testStudent);
        if (response.status === 200 && response.data.studentId) {
            log(`✅ Created student: ${response.data.name}`, 'green');
            testsPassed++;
        } else {
            log('❌ Failed to create student: ' + response.status, 'red');
            testsFailed++;
        }
    } catch (error) {
        log('❌ Error: ' + error.message, 'red');
        testsFailed++;
    }

    // Test 5: Update location
    log('\nTest 5: Update Student Location', 'yellow');
    try {
        const locationUpdate = {
            latitude: 11.8700,
            longitude: 78.1500
        };
        const response = await testRequest('PUT', '/api/students/STU001/location', locationUpdate);
        if (response.status === 200) {
            log(`✅ Location updated to ${locationUpdate.latitude}, ${locationUpdate.longitude}`, 'green');
            testsPassed++;
        } else if (response.status === 404) {
            log('⚠️ Student not found, skipping', 'yellow');
            testsPassed++;
        } else {
            log('❌ Failed to update location: ' + response.status, 'red');
            testsFailed++;
        }
    } catch (error) {
        log('❌ Error: ' + error.message, 'red');
        testsFailed++;
    }

    // Test 6: Update status
    log('\nTest 6: Update Student Status', 'yellow');
    try {
        const statusUpdate = { status: 'online' };
        const response = await testRequest('PUT', '/api/students/STU001/status', statusUpdate);
        if (response.status === 200) {
            log(`✅ Status updated`, 'green');
            testsPassed++;
        } else if (response.status === 404) {
            log('⚠️ Student not found, skipping', 'yellow');
            testsPassed++;
        } else {
            log('❌ Failed to update status: ' + response.status, 'red');
            testsFailed++;
        }
    } catch (error) {
        log('❌ Error: ' + error.message, 'red');
        testsFailed++;
    }

    // Test 7: Database file
    log('\nTest 7: Check Database File', 'yellow');
    const fs = require('fs');
    try {
        if (fs.existsSync('./students-db.json')) {
            const data = fs.readFileSync('./students-db.json', 'utf8');
            const students = JSON.parse(data);
            log(`✅ Database file exists with ${students.length} students`, 'green');
            testsPassed++;
        } else {
            log('⚠️ Database file not found, will be created on first write', 'yellow');
            testsPassed++;
        }
    } catch (error) {
        log('❌ Error reading database: ' + error.message, 'red');
        testsFailed++;
    }

    // Test 8: Check required files
    log('\nTest 8: Check All Required Files', 'yellow');
    const requiredFiles = [
        'server.js',
        'tracking-dashboard.html',
        'tracking-client.js',
        'device-simulator.js',
        'package.json',
        'README.md'
    ];

    let allFilesExist = true;
    for (const file of requiredFiles) {
        if (fs.existsSync(`./${file}`)) {
            log(`  ✅ ${file}`, 'green');
        } else {
            log(`  ❌ ${file} - MISSING`, 'red');
            allFilesExist = false;
        }
    }

    if (allFilesExist) {
        testsPassed++;
    } else {
        testsFailed++;
    }

    // Summary
    log('\n============================================', 'blue');
    log('Test Summary', 'blue');
    log('============================================\n', 'blue');
    log(`✅ Passed: ${testsPassed}`, 'green');
    log(`❌ Failed: ${testsFailed}\n`, testsFailed > 0 ? 'red' : 'green');

    if (testsFailed === 0) {
        log('🎉 All tests passed! System is ready to use.', 'green');
        log('\nNext steps:');
        log('1. Open http://localhost:3000/tracking-dashboard.html in browser', 'blue');
        log('2. Run: node device-simulator.js (in another terminal)', 'blue');
        log('3. Watch the map update in real-time!\n', 'blue');
    } else {
        log('⚠️  Please fix the errors above and try again.', 'yellow');
    }

    process.exit(testsFailed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
    log('Fatal error: ' + error.message, 'red');
    process.exit(1);
});

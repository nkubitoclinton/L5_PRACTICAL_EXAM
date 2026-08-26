require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

let app;
let adminToken;
let teacherToken;
let adminUser;
let teacherUser;

beforeAll(async () => {
  const express = require('express');
  const cors = require('cors');
  const authRoutes = require('../routes/authRoutes');
  const studentRoutes = require('../routes/studentRoutes');
  const attendanceRoutes = require('../routes/attendanceRoutes');
  const dashboardRoutes = require('../routes/dashboardRoutes');
  const { notFound, errorHandler } = require('../middleware/errorMiddleware');

  app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use(notFound);
  app.use(errorHandler);

  if (mongoose.connection.readyState === 0) {
    try {
      const testUri = process.env.TEST_MONGO_URI || 
        (process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_school_attendance');
      await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    } catch (e) {
      console.warn('MongoDB not available - skipping DB tests');
    }
  }

  if (mongoose.connection.readyState !== 0) {
    await User.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});

    const res1 = await request(app).post('/api/auth/register').send({
      name: 'Test Admin',
      email: 'test_admin_unique@test.com',
      password: 'password123',
    });
    if (res1.body.token) teacherToken = res1.body.token;

    await User.updateOne(
      { email: 'test_admin_unique@test.com' },
      { $set: { role: 'admin' } }
    );
    adminUser = await User.findOne({ email: 'test_admin_unique@test.com' });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'test_admin_unique@test.com',
      password: 'password123',
    });
    if (loginRes.body.token) adminToken = loginRes.body.token;

    const res2 = await request(app).post('/api/auth/register').send({
      name: 'Test Teacher',
      email: 'test_teacher_unique@test.com',
      password: 'password123',
    });
    if (res2.body.token) teacherToken = res2.body.token;
    teacherUser = await User.findOne({ email: 'test_teacher_unique@test.com' });
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await User.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
  }
});

const skipIfNoDB = () => mongoose.connection.readyState === 0;

describe('Authentication', () => {
  test('register new user returns 201 with token', async () => {
    if (skipIfNoDB()) return;
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Test',
      email: 'alice_test_reg@test.com',
      password: 'password123',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('teacher');
  });

  test('register duplicate email returns 400', async () => {
    if (skipIfNoDB()) return;
    await request(app).post('/api/auth/register').send({
      name: 'Dup User',
      email: 'dup@test.com',
      password: 'password123',
    });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dup User 2',
      email: 'dup@test.com',
      password: 'password123',
    });
    expect(res.statusCode).toBe(400);
  });

  test('login with correct credentials returns 200 with token', async () => {
    if (skipIfNoDB()) return;
    const res = await request(app).post('/api/auth/login').send({
      email: 'test_teacher_unique@test.com',
      password: 'password123',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('login with wrong password returns 401', async () => {
    if (skipIfNoDB()) return;
    const res = await request(app).post('/api/auth/login').send({
      email: 'test_teacher_unique@test.com',
      password: 'wrongpassword',
    });
    expect(res.statusCode).toBe(401);
  });

  test('protected route without token returns 401', async () => {
    const res = await request(app).get('/api/students');
    expect(res.statusCode).toBe(401);
  });

  test('protected route with valid token returns 200', async () => {
    if (skipIfNoDB() || !adminToken) return;
    const res = await request(app)
      .get('/api/students')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });
});

describe('Student CRUD', () => {
  let createdStudent;

  test('admin can create student', async () => {
    if (skipIfNoDB() || !adminToken) return;
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: 'TEST001',
        firstName: 'Test',
        lastName: 'Student',
        gender: 'Male',
        className: 'L5 SOD',
        phone: '0780000000',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.studentId).toBe('TEST001');
    createdStudent = res.body;
  });

  test('duplicate student ID returns 400', async () => {
    if (skipIfNoDB() || !adminToken) return;
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: 'TEST001',
        firstName: 'Another',
        lastName: 'Student',
        gender: 'Female',
        className: 'L6 SOD',
      });
    expect(res.statusCode).toBe(400);
  });

  test('admin can update student', async () => {
    if (skipIfNoDB() || !adminToken || !createdStudent) return;
    const res = await request(app)
      .put(`/api/students/${createdStudent._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ firstName: 'Updated' });
    expect(res.statusCode).toBe(200);
    expect(res.body.firstName).toBe('Updated');
  });

  test('teacher cannot delete student (403)', async () => {
    if (skipIfNoDB() || !teacherToken || !createdStudent) return;
    const res = await request(app)
      .delete(`/api/students/${createdStudent._id}`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('admin can delete student', async () => {
    if (skipIfNoDB() || !adminToken || !createdStudent) return;
    const res = await request(app)
      .delete(`/api/students/${createdStudent._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });
});

describe('Attendance', () => {
  let tempStudent;

  beforeAll(async () => {
    if (skipIfNoDB() || !adminToken) return;
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: 'ATT_TEST_001',
        firstName: 'Att',
        lastName: 'Tester',
        gender: 'Female',
        className: 'L5 SOD',
      });
    tempStudent = res.body;
  });

  test('create attendance returns 201', async () => {
    if (skipIfNoDB() || !adminToken || !tempStudent) return;
    const res = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        student: tempStudent._id,
        date: '2026-08-13',
        status: 'Present',
      });
    expect(res.statusCode).toBe(201);
  });

  test('re-submit attendance same date updates status and returns 201', async () => {
    if (skipIfNoDB() || !adminToken || !tempStudent) return;
    const res = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        student: tempStudent._id,
        date: '2026-08-13',
        status: 'Absent',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('Absent');
  });
});

describe('Dashboard', () => {
  test('dashboard returns calculated stats from DB', async () => {
    if (skipIfNoDB() || !adminToken) return;
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(typeof res.body.totalStudents).toBe('number');
    expect(typeof res.body.presentToday).toBe('number');
    expect(typeof res.body.absentToday).toBe('number');
    expect(typeof res.body.lateToday).toBe('number');
  });
});

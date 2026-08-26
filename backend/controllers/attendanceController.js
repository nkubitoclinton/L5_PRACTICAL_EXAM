const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

const VALID_STATUSES = ['Present', 'Absent', 'Late'];

const normalizeDate = (dateStr) => {
  const d = new Date(dateStr);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const createAttendance = asyncHandler(async (req, res) => {
  const { student: studentId, date, status } = req.body;

  if (!studentId || !date || !status) {
    res.status(400);
    throw new Error('Student, date, and status are required');
  }

  if (!VALID_STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  if (!mongoose.Types.ObjectId.isValid(studentId)) {
    res.status(400);
    throw new Error('Invalid student ID');
  }

  const studentExists = await Student.findById(studentId);
  if (!studentExists) {
    res.status(404);
    throw new Error('Student not found');
  }

  const normalizedDate = normalizeDate(date);

  const existing = await Attendance.findOne({
    student: studentId,
    date: normalizedDate,
  });

  let attendance;
  if (existing) {
    if (existing.status === status) {
      attendance = existing;
    } else {
      existing.status = status;
      existing.recordedBy = req.user._id;
      attendance = await existing.save();
    }
  } else {
    attendance = await Attendance.create({
      student: studentId,
      date: normalizedDate,
      status,
      recordedBy: req.user._id,
    });
  }

  const populated = await Attendance.findById(attendance._id)
    .populate('student', 'studentId firstName lastName className')
    .populate('recordedBy', 'name email role');

  res.status(201).json(populated);
});

const getAttendance = asyncHandler(async (req, res) => {
  const { date, status, className, student } = req.query;

  let query = {};

  if (date) {
    query.date = normalizeDate(date);
  }

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
    }
    query.status = status;
  }

  if (student) {
    if (!mongoose.Types.ObjectId.isValid(student)) {
      res.status(400);
      throw new Error('Invalid student ID');
    }
    query.student = student;
  }

  let attendanceQuery = Attendance.find(query);

  if (className) {
    attendanceQuery = attendanceQuery.populate({
      path: 'student',
      match: { className: { $regex: className, $options: 'i' } },
      select: 'studentId firstName lastName className gender phone',
    });
  } else {
    attendanceQuery = attendanceQuery.populate(
      'student',
      'studentId firstName lastName className gender phone'
    );
  }

  attendanceQuery = attendanceQuery.populate(
    'recordedBy',
    'name email role'
  );

  let attendance = await attendanceQuery.sort({ date: -1, createdAt: -1 });

  if (className) {
    attendance = attendance.filter((a) => a.student !== null);
  }

  res.json(attendance);
});

const getAttendanceByDate = asyncHandler(async (req, res) => {
  const { date } = req.params;
  const normalizedDate = normalizeDate(date);

  const attendance = await Attendance.find({ date: normalizedDate })
    .populate('student', 'studentId firstName lastName className gender phone')
    .populate('recordedBy', 'name email role')
    .sort({ createdAt: -1 });

  res.json(attendance);
});

const getAttendanceByStudent = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(studentId)) {
    res.status(400);
    throw new Error('Invalid student ID');
  }

  const studentExists = await Student.findById(studentId);
  if (!studentExists) {
    res.status(404);
    throw new Error('Student not found');
  }

  const attendance = await Attendance.find({ student: studentId })
    .populate('student', 'studentId firstName lastName className')
    .populate('recordedBy', 'name email role')
    .sort({ date: -1 });

  res.json(attendance);
});

const bulkCreateAttendance = asyncHandler(async (req, res) => {
  const { date, records } = req.body;

  if (!date || !records || !Array.isArray(records)) {
    res.status(400);
    throw new Error('Date and records array are required');
  }

  if (records.length === 0) {
    res.status(400);
    throw new Error('No attendance records provided');
  }

  const normalizedDate = normalizeDate(date);
  const results = {
    success: [],
    errors: [],
  };
  const seenStudentIds = new Set();

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const { student: studentId, status } = record;

    try {
      if (!studentId || !status) {
        throw new Error('Student and status are required');
      }

      if (!VALID_STATUSES.includes(status)) {
        throw new Error(`Invalid status: ${status}`);
      }

      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        throw new Error('Invalid student ID');
      }

      const seenKey = studentId.toString();
      if (seenStudentIds.has(seenKey)) {
        throw new Error('Duplicate student in submission');
      }
      seenStudentIds.add(seenKey);

      const studentExists = await Student.findById(studentId);
      if (!studentExists) {
        throw new Error('Student not found');
      }

      const existing = await Attendance.findOne({
        student: studentId,
        date: normalizedDate,
      });

      let attendance;
      if (existing) {
        if (existing.status === status) {
          attendance = existing;
        } else {
          existing.status = status;
          existing.recordedBy = req.user._id;
          attendance = await existing.save();
        }
      } else {
        attendance = await Attendance.create({
          student: studentId,
          date: normalizedDate,
          status,
          recordedBy: req.user._id,
        });
      }

      const populated = await Attendance.findById(attendance._id)
        .populate('student', 'studentId firstName lastName className')
        .populate('recordedBy', 'name email role');

      results.success.push(populated);
    } catch (error) {
      results.errors.push({
        index: i,
        student: studentId || 'unknown',
        message: error.message,
      });
    }
  }

  const statusCode =
    results.success.length > 0 && results.errors.length === 0
      ? 201
      : results.success.length > 0
      ? 207
      : 400;

  res.status(statusCode).json(results);
});

module.exports = {
  createAttendance,
  getAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  bulkCreateAttendance,
};

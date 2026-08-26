const asyncHandler = require('express-async-handler');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const getDashboardData = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setUTCDate(today.getUTCDate() + 1);

  const totalStudents = await Student.countDocuments();

  const todayAttendance = await Attendance.aggregate([
    {
      $match: {
        date: today,
      },
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const attendanceMap = {};
  todayAttendance.forEach((item) => {
    attendanceMap[item._id] = item.count;
  });

  const presentToday = attendanceMap['Present'] || 0;
  const absentToday = attendanceMap['Absent'] || 0;
  const lateToday = attendanceMap['Late'] || 0;
  const totalRecorded = presentToday + absentToday + lateToday;

  const attendancePercentage =
    totalRecorded > 0
      ? Math.round(((presentToday + lateToday) / totalRecorded) * 100)
      : 0;

  const recentAttendance = await Attendance.find()
    .populate('student', 'studentId firstName lastName className')
    .populate('recordedBy', 'name email role')
    .sort({ createdAt: -1 })
    .limit(10);

  const lastWeekStart = new Date(today);
  lastWeekStart.setUTCDate(today.getUTCDate() - 6);

  const weeklyAttendance = await Attendance.aggregate([
    {
      $match: {
        date: { $gte: lastWeekStart, $lt: tomorrow },
      },
    },
    {
      $group: {
        _id: {
          status: '$status',
          date: '$date',
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { '_id.date': 1 },
    },
  ]);

  const byClass = await Student.aggregate([
    {
      $group: {
        _id: '$className',
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  res.json({
    totalStudents,
    presentToday,
    absentToday,
    lateToday,
    attendancePercentage,
    totalRecordedToday: totalRecorded,
    recentAttendance,
    weeklyAttendance,
    byClass,
    today: today.toISOString().split('T')[0],
  });
});

module.exports = { getDashboardData };

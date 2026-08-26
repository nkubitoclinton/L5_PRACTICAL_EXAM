import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useUI } from '../context/UIContext.jsx';
import { formatDate, statusBadgeClass } from '../utils/helpers.js';

const cards = [
  { key: 'totalStudents', label: 'Total Students', color: 'from-blue-500 to-blue-600', icon: 'users' },
  { key: 'presentToday', label: 'Present Today', color: 'from-green-500 to-green-600', icon: 'check' },
  { key: 'absentToday', label: 'Absent Today', color: 'from-red-500 to-red-600', icon: 'x' },
  { key: 'lateToday', label: 'Late Today', color: 'from-yellow-500 to-yellow-600', icon: 'clock' },
];

const cardIcons = {
  users: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
    </svg>
  ),
  check: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>
  ),
  x: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>
  ),
  clock: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>
  ),
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { error: toastError } = useUI();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.get('/dashboard');
        if (mounted) setData(res.data);
      } catch (err) {
        toastError(getErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [toastError]);

  if (loading) return <Loading message="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            {formatDate(data?.today || new Date(), { weekday: true })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/attendance" className="btn-primary">
            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
            Record Attendance
          </Link>
          <Link to="/students" className="btn-secondary">
            View Students
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.key} className="card overflow-hidden">
            <div className={`h-2 bg-gradient-to-r ${c.color}`}></div>
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{c.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{data?.[c.key] ?? 0}</p>
                </div>
                <div className={`text-white bg-gradient-to-br ${c.color} p-3 rounded-lg`}>
                  {cardIcons[c.icon]}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today&apos;s Overview</h3>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-sm font-medium text-gray-700">Attendance Rate</span>
                <span className="text-sm font-bold text-primary-700">{data?.attendancePercentage ?? 0}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="bg-primary-600 h-2.5 rounded-full transition-all" style={{ width: `${data?.attendancePercentage ?? 0}%` }}></div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
              <div className="text-center">
                <p className="text-xs text-gray-500">Present</p>
                <p className="text-xl font-bold text-green-600">{data?.presentToday ?? 0}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Absent</p>
                <p className="text-xl font-bold text-red-600">{data?.absentToday ?? 0}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Late</p>
                <p className="text-xl font-bold text-yellow-600">{data?.lateToday ?? 0}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Attendance</h3>
            <Link to="/attendance/history" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all →
            </Link>
          </div>
          {data?.recentAttendance?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs text-gray-500 uppercase">
                    <th className="py-2 font-medium">Student</th>
                    <th className="py-2 font-medium">Class</th>
                    <th className="py-2 font-medium">Status</th>
                    <th className="py-2 font-medium">By</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentAttendance.map((r) => (
                    <tr key={r._id} className="border-b border-gray-50 last:border-0">
                      <td className="py-2.5 font-medium text-gray-900">
                        {r.student ? `${r.student.firstName} ${r.student.lastName}` : 'N/A'}
                        <p className="text-xs text-gray-500 font-normal">{r.student?.studentId}</p>
                      </td>
                      <td className="py-2.5 text-gray-600">{r.student?.className}</td>
                      <td className="py-2.5">
                        <span className={statusBadgeClass(r.status)}>{r.status}</span>
                      </td>
                      <td className="py-2.5 text-gray-600 text-xs">{r.recordedBy?.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No attendance yet today"
              message="Start recording attendance for today."
              action={
                <Link to="/attendance" className="btn-primary text-sm">
                  Record Attendance
                </Link>
              }
            />
          )}
        </div>
      </div>

      {data?.byClass?.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Students by Class</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {data.byClass.map((c) => (
              <div key={c._id} className="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
                <p className="text-xs font-medium text-gray-500">{c._id}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{c.count}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useUI } from '../context/UIContext.jsx';
import { formatDate, statusBadgeClass, todayISO } from '../utils/helpers.js';

const AttendanceHistory = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    date: searchParams.get('date') || '',
    status: searchParams.get('status') || '',
    className: searchParams.get('className') || '',
    student: searchParams.get('student') || '',
  });
  const [search, setSearch] = useState('');
  const { error: toastError } = useUI();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.date) params.set('date', filters.date);
      if (filters.status) params.set('status', filters.status);
      if (filters.className) params.set('className', filters.className);
      if (filters.student) params.set('student', filters.student);
      const res = await api.get(`/attendance?${params.toString()}`);
      setRecords(res.data || []);
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, toastError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const classes = useMemo(() => {
    const set = new Set();
    records.forEach((r) => { if (r.student?.className) set.add(r.student.className); });
    return Array.from(set).sort();
  }, [records]);

  const filtered = useMemo(() => {
    if (!search) return records;
    const q = search.toLowerCase();
    return records.filter((r) => {
      const s = r.student;
      if (!s) return false;
      return (
        s.studentId?.toLowerCase().includes(q) ||
        s.firstName?.toLowerCase().includes(q) ||
        s.lastName?.toLowerCase().includes(q) ||
        s.className?.toLowerCase().includes(q)
      );
    });
  }, [records, search]);

  const updateFilter = (k, v) => {
    setFilters((f) => ({ ...f, [k]: v }));
    const params = new URLSearchParams();
    Object.entries({ ...filters, [k]: v }).forEach(([key, val]) => {
      if (val) params.set(key, val);
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ date: '', status: '', className: '', student: '' });
    setSearch('');
    setSearchParams({});
  };

  const summary = useMemo(() => {
    const total = filtered.length;
    const present = filtered.filter((r) => r.status === 'Present').length;
    const absent = filtered.filter((r) => r.status === 'Absent').length;
    const late = filtered.filter((r) => r.status === 'Late').length;
    return { total, present, absent, late };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance History</h1>
          <p className="text-gray-500 text-sm mt-1">View and filter past attendance records</p>
        </div>
      </div>

      <div className="card p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={filters.date}
              onChange={(e) => updateFilter('date', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
            </select>
          </div>
          <div>
            <label className="label">Class</label>
            <select className="input" value={filters.className} onChange={(e) => updateFilter('className', e.target.value)}>
              <option value="">All Classes</option>
              {classes.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="label">Search</label>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input
                type="text"
                className="input pl-10"
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
        {(filters.date || filters.status || filters.className || filters.student || search) && (
          <div className="mt-4 flex justify-end">
            <button onClick={clearFilters} className="btn-secondary text-xs">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="card p-4"><p className="text-xs text-gray-500">Total</p><p className="text-2xl font-bold text-gray-900">{summary.total}</p></div>
          <div className="card p-4"><p className="text-xs text-gray-500">Present</p><p className="text-2xl font-bold text-green-600">{summary.present}</p></div>
          <div className="card p-4"><p className="text-xs text-gray-500">Absent</p><p className="text-2xl font-bold text-red-600">{summary.absent}</p></div>
          <div className="card p-4"><p className="text-xs text-gray-500">Late</p><p className="text-2xl font-bold text-yellow-600">{summary.late}</p></div>
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No attendance records found"
            message={records.length === 0 ? 'No attendance has been recorded yet.' : 'Try adjusting your filters.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student ID</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Status</th>
                  <th>Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r._id}>
                    <td className="text-gray-600 whitespace-nowrap">
                      {formatDate(r.date)}
                    </td>
                    <td className="font-mono font-semibold text-gray-900 whitespace-nowrap">
                      {r.student?.studentId}
                    </td>
                    <td className="font-medium text-gray-900">
                      {r.student?.firstName} {r.student?.lastName}
                    </td>
                    <td className="text-gray-600">{r.student?.className}</td>
                    <td>
                      <span className={statusBadgeClass(r.status)}>{r.status}</span>
                    </td>
                    <td className="text-gray-600 text-xs">
                      {r.recordedBy?.name || '—'}
                      <p className="text-gray-400">{r.recordedBy?.role}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceHistory;

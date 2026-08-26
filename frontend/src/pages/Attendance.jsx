import { useState, useEffect, useMemo, useCallback } from 'react';
import api, { getErrorMessage } from '../services/api.js';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useUI } from '../context/UIContext.jsx';
import { todayISO, formatDate } from '../utils/helpers.js';

const STATUS_OPTIONS = ['Present', 'Absent', 'Late'];

const Attendance = () => {
  const [date, setDate] = useState(todayISO());
  const [className, setClassName] = useState('');
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { success, error: toastError } = useUI();

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/students?limit=1000');
      const list = res.data.students || [];
      setStudents(list);
      const cls = Array.from(new Set(list.map((s) => s.className))).sort();
      setClasses(cls);
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  const fetchExisting = useCallback(async () => {
    try {
      const res = await api.get(`/attendance/date/${date}`);
      const existing = {};
      res.data.forEach((a) => {
        if (a.student) existing[a.student._id] = a.status;
      });
      setStatuses(existing);
    } catch (err) {
      toastError(getErrorMessage(err));
    }
  }, [date, toastError]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    if (date) fetchExisting();
  }, [date, fetchExisting]);

  const setStatus = (studentId, status) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const filtered = useMemo(() => {
    let list = students;
    if (className) list = list.filter((s) => s.className === className);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.studentId.toLowerCase().includes(q) ||
          s.firstName.toLowerCase().includes(q) ||
          s.lastName.toLowerCase().includes(q) ||
          s.className.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => a.className.localeCompare(b.className) || a.studentId.localeCompare(b.studentId));
  }, [students, className, search]);

  const changed = useMemo(() => {
    return filtered.filter((s) => statuses[s._id]);
  }, [filtered, statuses]);

  const handleSave = async () => {
    const records = Object.entries(statuses)
      .filter(([id, status]) => status && STATUS_OPTIONS.includes(status))
      .map(([student, status]) => ({ student, status }));

    if (records.length === 0) {
      toastError('Please select attendance status for at least one student');
      return;
    }

    setSaving(true);
    try {
      const res = await api.post('/attendance/bulk', { date, records });
      const successCount = res.data.success?.length || 0;
      const errorCount = res.data.errors?.length || 0;

      if (successCount > 0) {
        success(`Saved ${successCount} attendance record(s)`);
      }
      if (errorCount > 0) {
        const firstMsg = res.data.errors[0].message;
        toastError(`${errorCount} error(s). First: ${firstMsg}`);
      }
      fetchExisting();
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const markAll = (status) => {
    const updates = {};
    filtered.forEach((s) => { updates[s._id] = status; });
    setStatuses((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Record Attendance</h1>
          <p className="text-gray-500 text-sm mt-1">Mark attendance for students</p>
        </div>
      </div>

      <div className="card p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="adate" className="label">Date</label>
            <input
              id="adate"
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="aclass" className="label">Class</label>
            <select
              id="aclass"
              className="input"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="asearch" className="label">Search Student</label>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input
                id="asearch"
                type="text"
                className="input pl-10"
                placeholder="Search by ID, name, or class..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
          <span className="text-xs text-gray-500 mr-1 self-center">Mark all as:</span>
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => markAll(s)}
              className={`status-btn-${s.toLowerCase()}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No students found"
            message={students.length === 0 ? 'No students exist. Add students first.' : 'Try adjusting your filters.'}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Student</th>
                    <th>Class</th>
                    <th className="text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s._id} className={statuses[s._id] ? 'bg-green-50/50' : ''}>
                      <td className="font-mono font-semibold text-gray-900">{s.studentId}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">
                            {s.firstName[0]}{s.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{s.firstName} {s.lastName}</p>
                            <p className="text-xs text-gray-500">{s.gender}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-gray-600">{s.className}</td>
                      <td>
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          {STATUS_OPTIONS.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStatus(s._id, st)}
                              className={`status-btn-${st.toLowerCase()} ${statuses[s._id] === st ? 'active' : ''}`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 sm:px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{filtered.length}</span> students ·{' '}
                <span className="font-semibold text-green-700">{changed.length}</span> marked for{' '}
                <span className="font-semibold">{formatDate(date)}</span>
              </div>
              <button
                onClick={handleSave}
                disabled={saving || changed.length === 0}
                className="btn-primary disabled:opacity-50"
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                    </svg>
                    Save Attendance
                  </span>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Attendance;

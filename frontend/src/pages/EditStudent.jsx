import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import Loading from '../components/Loading.jsx';
import { useUI } from '../context/UIContext.jsx';
import { validateRequired } from '../utils/helpers.js';

const EditStudent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { success, error: toastError } = useUI();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.get(`/students/${id}`);
        if (mounted) setForm(res.data);
      } catch (err) {
        toastError(getErrorMessage(err));
        if (mounted) navigate('/students');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id, navigate, toastError]);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form) return e;
    if (!validateRequired(form.studentId)) e.studentId = 'Student ID is required';
    if (!validateRequired(form.firstName)) e.firstName = 'First name is required';
    if (!validateRequired(form.lastName)) e.lastName = 'Last name is required';
    if (!validateRequired(form.className)) e.className = 'Class is required';
    if (!['Male', 'Female', 'Other'].includes(form.gender)) e.gender = 'Invalid gender';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;
    setSubmitting(true);
    try {
      await api.put(`/students/${id}`, form);
      success('Student updated successfully');
      navigate('/students');
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !form) return <Loading fullScreen />;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/students" className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Student</h1>
          <p className="text-gray-500 text-sm mt-1">Update details for {form.firstName} {form.lastName}</p>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="studentId" className="label">Student ID *</label>
              <input id="studentId" type="text" className={`input ${errors.studentId ? 'border-red-400' : ''}`} value={form.studentId} onChange={update('studentId')} />
              {errors.studentId && <p className="mt-1 text-xs text-red-600">{errors.studentId}</p>}
            </div>
            <div>
              <label htmlFor="className" className="label">Class *</label>
              <input id="className" type="text" className={`input ${errors.className ? 'border-red-400' : ''}`} value={form.className} onChange={update('className')} />
              {errors.className && <p className="mt-1 text-xs text-red-600">{errors.className}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="firstName" className="label">First Name *</label>
              <input id="firstName" type="text" className={`input ${errors.firstName ? 'border-red-400' : ''}`} value={form.firstName} onChange={update('firstName')} />
              {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
            </div>
            <div>
              <label htmlFor="lastName" className="label">Last Name *</label>
              <input id="lastName" type="text" className={`input ${errors.lastName ? 'border-red-400' : ''}`} value={form.lastName} onChange={update('lastName')} />
              {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="gender" className="label">Gender *</label>
              <select id="gender" className={`input ${errors.gender ? 'border-red-400' : ''}`} value={form.gender} onChange={update('gender')}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <p className="mt-1 text-xs text-red-600">{errors.gender}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="label">Phone</label>
              <input id="phone" type="tel" className="input" value={form.phone || ''} onChange={update('phone')} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Link to="/students" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStudent;

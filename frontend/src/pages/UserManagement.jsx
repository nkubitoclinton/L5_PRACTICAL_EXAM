import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useUI } from '../context/UIContext.jsx';
import { validateEmail } from '../utils/helpers.js';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'teacher' });
  const { success, error } = useUI();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data || []);
    } catch (err) {
      error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = (id, role) => {
    setUsers((prev) => prev.map((u) => (u._id === id || u.id === id ? { ...u, role } : u)));
  };

  const saveUser = async (id) => {
    setSaving((s) => ({ ...s, [id]: true }));
    try {
      const user = users.find((u) => u._id === id || u.id === id);
      const payload = { name: user.name, email: user.email, role: user.role };
      if (user.password) payload.password = user.password;
      await api.put(`/auth/users/${id}`, payload);
      success('User updated');
      await fetchUsers();
    } catch (err) {
      error('Failed to update user');
    } finally {
      setSaving((s) => ({ ...s, [id]: false }));
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    setSaving((s) => ({ ...s, [id]: true }));
    try {
      await api.delete(`/auth/users/${id}`);
      success('User deleted');
      await fetchUsers();
    } catch (err) {
      error('Failed to delete user');
    } finally {
      setSaving((s) => ({ ...s, [id]: false }));
    }
  };

  const createNewUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      error('Name, email and password are required');
      return;
    }
    if (!validateEmail(newUser.email)) {
      error('Enter a valid email');
      return;
    }
    setCreating(true);
    try {
      await api.post('/auth/users', newUser);
      success('User created');
      setNewUser({ name: '', email: '', password: '', role: 'teacher' });
      await fetchUsers();
    } catch (err) {
      error('Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div>Loading users...</div>;

  return (
    <div className="card p-6">
      <h2 className="text-xl font-semibold mb-4">User Management</h2>

      <div className="mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input className="input" placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
        <input className="input" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
        <input className="input" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
        <div className="flex items-center gap-2">
          <select className="input flex-1" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
            <option value="teacher">teacher</option>
            <option value="admin">admin</option>
          </select>
          <button onClick={createNewUser} disabled={creating} className="btn-primary">{creating ? 'Creating...' : 'Create'}</button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="text-left">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Password (reset)</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id || u.id} className="border-t">
                <td className="px-3 py-2">
                  <input className="input" value={u.name || ''} onChange={(e) => setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, name: e.target.value } : x)))} />
                </td>
                <td className="px-3 py-2">
                  <input className="input" value={u.email || ''} onChange={(e) => setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, email: e.target.value } : x)))} />
                </td>
                <td className="px-3 py-2">
                  <select value={u.role} onChange={(e) => setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, role: e.target.value } : x)))} className="input">
                    <option value="teacher">teacher</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-3 py-2">
                  <input className="input" placeholder="Leave blank to keep" onChange={(e) => setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, password: e.target.value } : x)))} />
                </td>
                <td className="px-3 py-2 flex items-center gap-2">
                  <button onClick={() => saveUser(u._id || u.id)} disabled={saving[u._id || u.id]} className="btn-primary">{saving[u._id || u.id] ? 'Saving...' : 'Save'}</button>
                  <button onClick={() => deleteUser(u._id || u.id)} disabled={saving[u._id || u.id]} className="btn-secondary">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;

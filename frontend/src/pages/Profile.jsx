import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/helpers.js';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">View your account information</p>
      </div>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-3xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <span className={`inline-block mt-2 ${user?.role === 'admin' ? 'bg-white/20' : 'bg-white/20'} rounded-full px-3 py-1 text-xs font-medium`}>
                {user?.role === 'admin' ? 'Administrator' : 'Teacher'}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Full Name</p>
              <p className="mt-1 text-gray-900 font-medium">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email</p>
              <p className="mt-1 text-gray-900 font-medium break-all">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Role</p>
              <p className="mt-1">
                <span className={user?.role === 'admin' ? 'badge-admin' : 'badge-teacher'}>
                  {user?.role}
                </span>
              </p>
            </div>
          </div>

          {user?.createdAt && (
            <div className="pt-4 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Account created</p>
              <p className="mt-1 text-gray-700">{formatDate(user.createdAt)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;

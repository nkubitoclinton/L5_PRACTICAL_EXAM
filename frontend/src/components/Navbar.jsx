import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/helpers.js';

const Navbar = ({ onToggleSidebar }) => {
  const { user } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <div className="hidden sm:block">
            <h2 className="text-lg font-semibold text-gray-900">
              Welcome back, {user?.name?.split(' ')[0]}
            </h2>
            <p className="text-xs text-gray-500">{formatDate(new Date(), { weekday: true })}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`hidden sm:inline-block ${user?.role === 'admin' ? 'badge-admin' : 'badge-teacher'}`}>
            {user?.role}
          </span>
          <div className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-semibold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Package, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel mx-4 mt-4 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="bg-brand-500 p-2 rounded-xl group-hover:bg-brand-600 transition-colors">
          <Package className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-teal-500">
          PeerDeliver
        </span>
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to="/find-packages" className="text-brand-600 hover:text-brand-800 font-bold transition-colors">
              Find Packages
            </Link>
            <Link to="/dashboard" className="text-slate-600 hover:text-brand-600 font-medium transition-colors">
              Dashboard
            </Link>
            <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
              <Link to="/profile" className="flex items-center gap-2 hover:bg-slate-100 p-1.5 pr-3 rounded-full transition-colors cursor-pointer">
                {user.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="bg-slate-200 p-1.5 rounded-full">
                    <User className="w-5 h-5 text-slate-600" />
                  </div>
                )}
                <span className="font-semibold text-slate-700 hidden sm:block">{user.name}</span>
              </Link>
              <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors" title="Log Out">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-slate-600 hover:text-brand-600 font-medium transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

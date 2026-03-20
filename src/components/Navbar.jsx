import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plane, Bell, LogOut, User, LayoutDashboard, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <Plane size={22} />
          SkyBook
        </Link>

        {currentUser && (
          <div className="nav-links">
            <Link to="/flights" className={isActive('/flights')}>Search Flights</Link>
            <Link to="/hotels" className={isActive('/hotels')}>Hotels</Link>
            <Link to="/cars" className={isActive('/cars')}>Car Rentals</Link>
            <Link to="/dashboard" className={isActive('/dashboard')}>My Bookings</Link>
            {userProfile?.role === 'admin' && (
              <Link to="/admin" className={isActive('/admin')}>Admin</Link>
            )}
          </div>
        )}

        <div className="nav-user">
          {currentUser ? (
            <>
              <NotificationBell />
              <Link to="/dashboard" title="Profile">
                <div className="nav-avatar">
                  {userProfile?.photoURL ? (
                    <img src={userProfile.photoURL} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    (userProfile?.displayName?.[0] || currentUser.email?.[0] || 'U').toUpperCase()
                  )}
                </div>
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm" title="Sign out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

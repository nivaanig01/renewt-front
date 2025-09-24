import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, ShoppingBag, Gift, User, LogOut, Home, Plus } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <NavLink to="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">RT</span>
              </div>
              <span className="text-xl font-bold text-gray-900">ReNew Tech</span>
            </NavLink>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLink to="/" className={({ isActive }) =>
              isActive
                ? 'text-green-500 font-semibold flex items-center space-x-1'  // Active styles
                : 'text-gray-700 hover:text-primary-600 flex items-center space-x-1'  // Inactive styles
            }>
              <Home size={16} />
              <span>Home</span>
            </NavLink>
            <NavLink to="/centers" className={({ isActive }) =>
              isActive
                ? 'text-green-500 font-semibold flex items-center space-x-1'  // Active styles
                : 'text-gray-700 hover:text-primary-600 flex items-center space-x-1'  // Inactive styles
            }>
              <MapPin size={16} />
              <span>Centers</span>
            </NavLink>
            <NavLink to="/marketplace" className={({ isActive }) =>
              isActive
                ? 'text-green-500 font-semibold flex items-center space-x-1'  // Active styles
                : 'text-gray-700 hover:text-primary-600 flex items-center space-x-1'  // Inactive styles
            }>
              <ShoppingBag size={16} />
              <span>Marketplace</span>
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/rewards" className={({ isActive }) =>
                  isActive
                    ? 'text-green-500 font-semibold flex items-center space-x-1'  // Active styles
                    : 'text-gray-700 hover:text-primary-600 flex items-center space-x-1'  // Inactive styles
                }>
                  <Gift size={16} />
                  <span>Rewards</span>
                  {user?.ecoPoints > 0 && (
                    <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                      {user.ecoPoints}
                    </span>
                  )}
                </NavLink>
                <NavLink to="/dashboard" className={({ isActive }) =>
                  isActive
                    ? 'text-green-500 font-semibold flex items-center space-x-1'  // Active styles
                    : 'text-gray-700 hover:text-primary-600 flex items-center space-x-1'  // Inactive styles
                }>
                  <User size={16} />
                  <span>Dashboard</span>
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 flex items-center space-x-1"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <NavLink to="/login" className="text-gray-700 hover:text-primary-600">
                  Login
                </NavLink>
                <NavLink to="/register" className="btn-primary">
                  Sign Up
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

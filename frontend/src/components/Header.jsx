import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BRAND } from '../config/brand';

function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isProfileMenuOpen && !event.target.closest('.profile-menu')) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isProfileMenuOpen]);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/software', label: 'Software' },
    { path: '/courses', label: 'Courses' },
    { path: '/about', label: 'About Us' },
    { path: '/blog', label: 'Blog' },
    { path: '/contact', label: 'Contact Us' },
    { path: '/faq', label: 'FAQs' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
          ? 'bg-[#001A14]/90 backdrop-blur-md shadow-lg shadow-emerald-500/10'
          : 'bg-transparent'
        }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">

          {/* LOGO */}
          <Link to="/" className="flex items-center space-x-3 group">
            <span className="flex items-center justify-center rounded-lg bg-white px-1.5 py-1 shadow-md shadow-black/30 ring-1 ring-emerald-900/10">
              <img
                src={BRAND.navLogo}
                alt={`${BRAND.name} logo`}
                height="36"
                className="h-9 w-auto object-contain"
              />
            </span>
            <span className="text-lg md:text-xl font-semibold bg-gradient-to-r from-emerald-300 via-lime-300 to-emerald-400 bg-clip-text text-transparent">
              {BRAND.name}
            </span>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-all duration-300 relative group ${location.pathname === link.path
                    ? 'text-lime-300'
                    : 'text-gray-300 hover:text-lime-300'
                  }`}
              >
                {link.label}

                {/* Hover Underline */}
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-emerald-400 to-lime-300 transition-all duration-300 ${location.pathname === link.path ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                />
              </Link>
            ))}

            {/* AUTHENTICATION SECTION */}
            {isAuthenticated ? (
              <div className="relative profile-menu">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-900/60 border border-emerald-600 rounded-lg text-emerald-100 hover:bg-emerald-900 hover:border-lime-300 transition-all duration-300"
                >
                  <User size={18} />
                  <span className="text-sm font-medium">
                    {user?.firstName || 'User'}
                  </span>
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-slate-950 border border-emerald-700/60 rounded-lg shadow-xl shadow-black/50 py-2 z-50">
                    <Link
                      to="/my-courses"
                      className="flex items-center space-x-3 px-4 py-3 text-sm text-emerald-100 hover:bg-emerald-900/60 transition-colors"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      <User size={16} />
                      <span>Profile</span>
                    </Link>

                    <Link
                      to="/my-courses"
                      className="flex items-center space-x-3 px-4 py-3 text-sm text-emerald-100 hover:bg-emerald-900/60 transition-colors"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      <User size={16} />
                      <span>My Courses</span>
                    </Link>

                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center space-x-3 px-4 py-3 text-sm text-emerald-100 hover:bg-emerald-900/60 transition-colors"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <User size={16} />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <hr className="border-emerald-800/60 my-2" />

                    <button
                      onClick={() => {
                        logout();
                        setIsProfileMenuOpen(false);
                      }}
                      className="flex items-center space-x-3 px-4 py-3 text-sm text-red-300 hover:bg-red-900/40 transition-colors w-full text-left"
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-900 rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-lime-300/40"
              >
                Login
              </Link>
            )}
          </nav>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-gray-300 hover:text-lime-300 transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>
      </div>

      {/* MOBILE NAV MENU */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#001A14]/95 backdrop-blur-xl border-t border-emerald-800/40">
          <nav className="container mx-auto px-4 py-6 flex flex-col space-y-4">

            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-base font-medium transition-colors ${location.pathname === link.path
                    ? 'text-lime-300'
                    : 'text-gray-300 hover:text-lime-300'
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {/* MOBILE AUTHENTICATION */}
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="px-4 py-2 bg-emerald-900/40 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <User size={18} className="text-emerald-300" />
                    <span className="text-emerald-100 font-medium">
                      {user?.firstName} {user?.lastName}
                    </span>
                  </div>
                </div>

                <Link
                  to="/my-courses"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-6 py-3 bg-emerald-900/60 border border-emerald-600 rounded-lg font-medium text-center text-emerald-100 transition-all duration-300 hover:border-lime-300 hover:bg-emerald-900"
                >
                  Profile
                </Link>

                <Link
                  to="/my-courses"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-6 py-3 bg-emerald-900/60 border border-emerald-600 rounded-lg font-medium text-center text-emerald-100 transition-all duration-300 hover:border-lime-300 hover:bg-emerald-900"
                >
                  My Courses
                </Link>

                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-6 py-3 bg-emerald-900/60 border border-emerald-600 rounded-lg font-medium text-center text-emerald-100 transition-all duration-300 hover:border-lime-300 hover:bg-emerald-900"
                  >
                    Admin Dashboard
                  </Link>
                )}

                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full px-6 py-3 bg-red-900/60 border border-red-600 rounded-lg font-medium text-center text-red-300 transition-all duration-300 hover:border-red-400 hover:bg-red-900"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-6 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-900 rounded-lg font-medium text-center transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-lime-300/40"
              >
                Login
              </Link>
            )}

          </nav>
        </div>
      )}
    </header>
  );
}

export default Header;

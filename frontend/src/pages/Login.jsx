import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);

      if (result.success) {
        // AuthContext has updated, now navigate
        navigate(from, { replace: true });
      } else {
        setError(
          result.message === 'Invalid credentials'
            ? 'Email or password is incorrect.'
            : result.message || 'Login failed'
        );
      }
    } catch (error) {
      if (error.status === 401) {
        setError('Email or password is incorrect.');
      } else if (error.status === 429) {
        setError('Too many requests. Please wait a few minutes before trying again.');
      } else if (error.network || error.timeout) {
        setError('Cannot reach the server. Check your connection and try again.');
      } else {
        setError(error.message || 'Login failed. Please try again.');
      }
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center text-white">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-emerald-200/80 hover:text-lime-300 transition-colors mb-8"
        >
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </Link>

        {/* Login Form */}
        <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-2xl shadow-black/50">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">
              <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
                Welcome Back
              </span>
            </h1>
            <p className="text-emerald-100/80">
              Sign in to your Digi Wealth account
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-900/40 border border-red-700/60 rounded-lg flex items-center space-x-3">
              <AlertCircle className="text-red-400" size={20} />
              <span className="text-red-200 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-emerald-100 mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 pl-12 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                  placeholder="rahul@example.com"
                />
                <Mail
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-emerald-300"
                  size={20}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-emerald-100 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 pl-12 pr-12 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                  placeholder="Enter your password"
                />
                <Lock
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-emerald-300"
                  size={20}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-300 hover:text-lime-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-emerald-200/80 hover:text-lime-300 transition-colors"
              >
                Forgot your password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-lime-300/40 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-emerald-950"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Signing In...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 text-center">
            <p className="text-emerald-100/80">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-lime-300 hover:text-lime-200 font-medium transition-colors"
              >
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

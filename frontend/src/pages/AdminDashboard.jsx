import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import BlogsManagement from '../components/admin/BlogsManagement';
import LeadsManagement from '../components/admin/LeadsManagement';
import {
  BarChart3,
  Users,
  BookOpen,
  ShoppingCart,
  DollarSign,
  Settings,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  UserCheck,
  UserX,
  Tag,
  Percent,
  Monitor
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

const ADMIN_ERROR_EVENT = 'admin:load-error';

/** Log a failed admin load and tell the page to show it, so it is never silently empty. */
function reportAdminError(area, error) {
  console.error(area, error);
  window.dispatchEvent(
    new CustomEvent(ADMIN_ERROR_EVENT, {
      detail: { area, status: error?.status ?? 0, network: Boolean(error?.network || error?.timeout) },
    })
  );
}

function AdminLoadBanner({ errors, onRelogin }) {
  if (errors.length === 0) return null;
  const areas = [...new Set(errors.map((e) => e.area))].join(', ');
  const hasStatus = (code) => errors.some((e) => e.status === code);
  const hasNetwork = errors.some((e) => e.network);

  let message = 'The server had a problem loading this data. Please retry.';
  if (hasStatus(401)) message = 'Your admin session has expired. Please log in again.';
  else if (hasStatus(403)) message = 'This account does not have admin access.';
  else if (hasNetwork) message = 'Cannot reach the server. Check your connection, then retry.';

  return (
    <div role="alert" className="mx-6 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/60 bg-red-900/40 p-4 text-sm text-red-100">
      <div>
        <p className="font-semibold">Some admin data did not load ({areas}).</p>
        <p className="text-red-200/90">{message}</p>
      </div>
      {hasStatus(401) ? (
        <button type="button" onClick={onRelogin} className="rounded bg-red-600 px-4 py-2 font-semibold hover:bg-red-700">
          Log in again
        </button>
      ) : (
        <button type="button" onClick={() => window.location.reload()} className="rounded bg-emerald-600 px-4 py-2 font-semibold hover:bg-emerald-700">
          Retry
        </button>
      )}
    </div>
  );
}

function AdminDashboard() {
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loadErrors, setLoadErrors] = useState([]);

  // Collect load failures from the admin sections (hooks must stay above the early returns)
  useEffect(() => {
    const onError = (e) =>
      setLoadErrors((prev) => [...prev.filter((x) => x.area !== e.detail.area), e.detail]);
    window.addEventListener(ADMIN_ERROR_EVENT, onError);
    return () => window.removeEventListener(ADMIN_ERROR_EVENT, onError);
  }, []);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  // Check if user is admin - redirect if not authenticated or not admin
  if (!isAuthenticated || user?.role !== 'admin') {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
    } else {
      navigate('/');
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <AdminLoadBanner
        errors={loadErrors}
        onRelogin={() => {
          logout();
          navigate('/login');
        }}
      />
      {/* Header */}
      {/* <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-emerald-400">Digi Wealth Admin</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300">Welcome, {user?.firstName}</span>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header> */}

      <div className="flex mt-20">
        {/* Sidebar */}
        <nav className="w-64 bg-gray-800 min-h-screen border-r border-gray-700">
          <div className="p-6">
            <ul className="space-y-2">
              <li>
                <Link
                  to="/admin"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <BarChart3 size={20} />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/users"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/users'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <Users size={20} />
                  <span>Users</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/courses"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/courses'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <BookOpen size={20} />
                  <span>Courses</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/orders"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/orders'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <ShoppingCart size={20} />
                  <span>Orders</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/promocodes"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/promocodes'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <Tag size={20} />
                  <span>Promo Codes</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/software-plans"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/software-plans'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <Monitor size={20} />
                  <span>Software Plans</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/software"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/software'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <ShoppingCart size={20} />
                  <span>Software Subscriptions</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/blogs"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/blogs'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <BookOpen size={20} />
                  <span>Blogs</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/leads"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/admin/leads'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  <Users size={20} />
                  <span>Leads</span>
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/users" element={<UsersManagement />} />
            <Route path="/courses" element={<CoursesManagement />} />
            <Route path="/orders" element={<OrdersManagement />} />
            <Route path="/promocodes" element={<PromoCodesManagement />} />
            <Route path="/software-plans" element={<SoftwareManagement />} />
            <Route path="/software" element={<SoftwareSubscriptionsManagement />} />
            <Route path="/blogs" element={<BlogsManagement />} />
            <Route path="/leads" element={<LeadsManagement />} />
          </Routes>
        </main>

      </div>
    </div>
  );
}

// Dashboard Home Component
function DashboardHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/admin/dashboard', { auth: true });
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      reportAdminError('dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Dashboard Overview</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <div className="flex items-center">
            <Users className="text-emerald-400" size={24} />
            <div className="ml-4">
              <p className="text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-white">{stats?.stats.totalUsers || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <div className="flex items-center">
            <BookOpen className="text-blue-400" size={24} />
            <div className="ml-4">
              <p className="text-gray-400">Total Courses</p>
              <p className="text-2xl font-bold text-white">{stats?.stats.totalCourses || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <div className="flex items-center">
            <ShoppingCart className="text-purple-400" size={24} />
            <div className="ml-4">
              <p className="text-gray-400">Total Orders</p>
              <p className="text-2xl font-bold text-white">{stats?.stats.totalOrders || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <div className="flex items-center">
            <DollarSign className="text-green-400" size={24} />
            <div className="ml-4">
              <p className="text-gray-400">Total Revenue</p>
              <p className="text-2xl font-bold text-white">₹{stats?.stats.totalRevenue || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Recent Orders</h3>
        <div className="space-y-3">
          {stats?.recentOrders?.map((order) => (
            <div key={order._id} className="flex items-center justify-between p-3 bg-gray-700 rounded">
              <div>
                <p className="text-white font-medium">{order.user?.firstName} {order.user?.lastName}</p>
                <p className="text-gray-400 text-sm">{order.course?.title}</p>
              </div>
              <div className="text-right">
                <p className="text-green-400 font-bold">₹{order.totalAmount}</p>
                <p className="text-gray-400 text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          )) || (
              <p className="text-gray-400">No recent orders</p>
            )}
        </div>
      </div>
    </div>
  );
}

// Users Management Component
function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/admin/users', { auth: true });
      if (data.success) {
        setUsers(data.data);
      }
    } catch (error) {
      reportAdminError('users:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();
      if (data.success) {
        fetchUsers(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">User Management</h2>

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Courses</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{user.firstName} {user.lastName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{user.purchasedCourses?.length || 0} courses</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                      user.role === 'blocked' ? 'bg-red-100 text-red-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                      {user.role === 'admin' ? 'Admin' : user.role === 'blocked' ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {user.role !== 'admin' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => updateUserStatus(user._id, user.role === 'blocked' ? 'active' : 'blocked')}
                          className={`px-3 py-1 rounded text-xs ${user.role === 'blocked'
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-red-600 hover:bg-red-700 text-white'
                            }`}
                        >
                          {user.role === 'blocked' ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Courses Management Component
function CoursesManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    instructor: '',
    category: 'trading',
    level: 'beginner',
    price: '',
    originalPrice: '',
    duration: '',
    totalLessons: '',
    thumbnail: '',
    status: 'draft',
    features: [],
    highlights: [],
    bonuses: [],
    modules: [],
    instructorBio: '',
    instructorImage: ''
  });
  const [saving, setSaving] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/admin/courses', { auth: true });
      if (data.success) {
        setCourses(data.data);
      }
    } catch (error) {
      reportAdminError('courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleEditClick = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title || '',
      description: course.description || '',
      shortDescription: course.shortDescription || '',
      instructor: course.instructor || '',
      category: course.category || 'trading',
      level: course.level || 'beginner',
      price: course.price || '',
      originalPrice: course.originalPrice || '',
      duration: course.duration || '',
      totalLessons: course.totalLessons || '',
      thumbnail: course.thumbnail || '',
      status: course.status || 'draft',
      features: course.features || [],
      highlights: course.highlights || [],
      bonuses: course.bonuses || [],
      modules: course.modules || [],
      instructorBio: course.instructorBio || '',
      instructorImage: course.instructorImage || ''
    });
    setShowCreateForm(true);
  };

  const handleCancelEdit = () => {
    setEditingCourse(null);
    setShowCreateForm(false);
    setFormData({
      title: '',
      description: '',
      shortDescription: '',
      instructor: '',
      category: 'trading',
      level: 'beginner',
      price: '',
      originalPrice: '',
      duration: '',
      totalLessons: '',
      thumbnail: '',
      status: 'draft',
      features: [],
      highlights: [],
      bonuses: [],
      modules: [],
      instructorBio: '',
      instructorImage: ''
    });
  };

  const createCourse = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          originalPrice: parseFloat(formData.originalPrice),
          totalLessons: parseInt(formData.totalLessons)
        })
      });

      const data = await response.json();
      if (data.success) {
        setShowCreateForm(false);
        setFormData({
          title: '',
          description: '',
          shortDescription: '',
          instructor: '',
          category: 'trading',
          level: 'beginner',
          price: '',
          originalPrice: '',
          duration: '',
          totalLessons: '',
          thumbnail: '',
          status: 'draft',
          features: [],
          highlights: [],
          bonuses: [],
          modules: []
        });
        fetchCourses();
      }
    } catch (error) {
      console.error('Error creating course:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateCourse = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/courses/${editingCourse._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...formData,
            price: parseFloat(formData.price),
            originalPrice: parseFloat(formData.originalPrice),
            totalLessons: parseInt(formData.totalLessons),
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setEditingCourse(null);
        setShowCreateForm(false);
        setFormData({
          title: '',
          description: '',
          shortDescription: '',
          instructor: '',
          category: 'trading',
          level: 'beginner',
          price: '',
          originalPrice: '',
          duration: '',
          totalLessons: '',
          thumbnail: '',
          status: 'draft',
          features: [],
          highlights: [],
          bonuses: [],
          modules: [],
          instructorBio: '',
          instructorImage: ''
        });
        fetchCourses();
      } else {
        console.error('Error updating course:', data.message);
      }
    } catch (error) {
      console.error('Error updating course:', error);
    } finally {
      setSaving(false);
    }
  };

  const deleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/courses/${courseId}`,
          {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();
        if (data.success) {
          fetchCourses(); // Refresh the list
        } else {
          console.error('Error deleting course:', data.message);
        }
      } catch (error) {
        console.error('Error deleting course:', error);
      }
    }
  };

  const toggleCoursePublish = async (courseId, published) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/courses/${courseId}/publish`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ published })
      });

      const data = await response.json();
      if (data.success) {
        fetchCourses(); // Refresh the list
      }
    } catch (error) {
      console.error('Error toggling course publish:', error);
    }
  };

  // Helper functions for dynamic arrays
  const addArrayItem = (field) => {
    setFormData({
      ...formData,
      [field]: [...(formData[field] || []), '']
    });
  };

  const removeArrayItem = (field, index) => {
    const newArray = [...(formData[field] || [])];
    newArray.splice(index, 1);
    setFormData({
      ...formData,
      [field]: newArray
    });
  };

  const handleArrayChange = (field, index, value) => {
    const newArray = [...(formData[field] || [])];
    newArray[index] = value;
    setFormData({
      ...formData,
      [field]: newArray
    });
  };

  // Helper for Bonuses
  const addBonus = () => {
    setFormData({
      ...formData,
      bonuses: [...(formData.bonuses || []), { title: '', value: '', description: '' }]
    });
  };

  const removeBonus = (index) => {
    const newBonuses = [...(formData.bonuses || [])];
    newBonuses.splice(index, 1);
    setFormData({ ...formData, bonuses: newBonuses });
  };

  const handleBonusChange = (index, field, value) => {
    const newBonuses = [...(formData.bonuses || [])];
    newBonuses[index] = { ...newBonuses[index], [field]: value };
    setFormData({ ...formData, bonuses: newBonuses });
  };

  // Helper for Modules
  const addModule = () => {
    setFormData({
      ...formData,
      modules: [...(formData.modules || []), { title: '', duration: '', lessons: 0, topics: [] }]
    });
  };

  const removeModule = (index) => {
    const newModules = [...(formData.modules || [])];
    newModules.splice(index, 1);
    setFormData({ ...formData, modules: newModules });
  };

  const handleModuleChange = (index, field, value) => {
    const newModules = [...(formData.modules || [])];
    newModules[index] = { ...newModules[index], [field]: value };
    setFormData({ ...formData, modules: newModules });
  };

  // Helper for Topics within Modules
  const addTopic = (moduleIndex) => {
    const newModules = [...(formData.modules || [])];
    if (!newModules[moduleIndex].topics) newModules[moduleIndex].topics = [];
    newModules[moduleIndex].topics.push('');
    setFormData({ ...formData, modules: newModules });
  };

  const removeTopic = (moduleIndex, topicIndex) => {
    const newModules = [...(formData.modules || [])];
    newModules[moduleIndex].topics.splice(topicIndex, 1);
    setFormData({ ...formData, modules: newModules });
  };

  const handleTopicChange = (moduleIndex, topicIndex, value) => {
    const newModules = [...(formData.modules || [])];
    newModules[moduleIndex].topics[topicIndex] = value;
    setFormData({ ...formData, modules: newModules });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Course Management</h2>
        <button
          onClick={editingCourse ? handleCancelEdit : () => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>{showCreateForm ? 'Cancel' : 'Add Course'}</span>
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">{editingCourse ? 'Edit Course' : 'Create New Course'}</h3>
          <form onSubmit={editingCourse ? updateCourse : createCourse} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Instructor</label>
                <input
                  type="text"
                  name="instructor"
                  value={formData.instructor}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Instructor Bio</label>
                <textarea
                  name="instructorBio"
                  value={formData.instructorBio}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Instructor Image URL</label>
                <input
                  type="url"
                  name="instructorImage"
                  value={formData.instructorImage}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Original Price (₹)</label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Duration</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Total Lessons</label>
                <input
                  type="number"
                  name="totalLessons"
                  value={formData.totalLessons}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                >
                  <option value="trading">Trading</option>
                  <option value="analysis">Analysis</option>
                  <option value="finance">Finance</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="all-levels">All Levels</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Short Description</label>
              <input
                type="text"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows="3"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Thumbnail URL</label>
              <input
                type="url"
                name="thumbnail"
                value={formData.thumbnail}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
              />
            </div>

            {/* Features (Card View) */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Features (Card Display)</label>
                <button
                  type="button"
                  onClick={() => addArrayItem('features')}
                  className="text-xs px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-white"
                >
                  + Add Feature
                </button>
              </div>
              {formData.features && formData.features.map((feature, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => handleArrayChange('features', index, e.target.value)}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    placeholder="e.g. Lifetime Access"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('features', index)}
                    className="p-2 text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* Highlights (What You'll Learn) */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Highlights (What You'll Learn)</label>
                <button
                  type="button"
                  onClick={() => addArrayItem('highlights')}
                  className="text-xs px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-white"
                >
                  + Add Highlight
                </button>
              </div>
              {formData.highlights && formData.highlights.map((highlight, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={highlight}
                    onChange={(e) => handleArrayChange('highlights', index, e.target.value)}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    placeholder="e.g. Master Technical Analysis"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem('highlights', index)}
                    className="p-2 text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* Bonuses */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Bonuses</label>
                <button
                  type="button"
                  onClick={addBonus}
                  className="text-xs px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-white"
                >
                  + Add Bonus
                </button>
              </div>
              {formData.bonuses && formData.bonuses.map((bonus, index) => (
                <div key={index} className="mb-4 p-4 border border-gray-600 rounded-lg bg-gray-700/50">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-400">Bonus #{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeBonus(index)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Title"
                      value={bonus.title}
                      onChange={(e) => handleBonusChange(index, 'title', e.target.value)}
                      className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. ₹5000)"
                      value={bonus.value}
                      onChange={(e) => handleBonusChange(index, 'value', e.target.value)}
                      className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    />
                  </div>
                  <textarea
                    placeholder="Description"
                    value={bonus.description}
                    onChange={(e) => handleBonusChange(index, 'description', e.target.value)}
                    rows="2"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  />
                </div>
              ))}
            </div>

            {/* Modules */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Curriculum Modules</label>
                <button
                  type="button"
                  onClick={addModule}
                  className="text-xs px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-white"
                >
                  + Add Module
                </button>
              </div>
              {formData.modules && formData.modules.map((module, mIndex) => (
                <div key={mIndex} className="mb-4 p-4 border border-gray-600 rounded-lg bg-gray-700/50">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-400">Module #{mIndex + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeModule(mIndex)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Module Title"
                      value={module.title}
                      onChange={(e) => handleModuleChange(mIndex, 'title', e.target.value)}
                      className="md:col-span-2 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={module.duration}
                      onChange={(e) => handleModuleChange(mIndex, 'duration', e.target.value)}
                      className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    />
                    <input
                      type="number"
                      placeholder="Lessons"
                      value={module.lessons}
                      onChange={(e) => handleModuleChange(mIndex, 'lessons', parseInt(e.target.value) || 0)}
                      className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    />
                  </div>

                  {/* Topics within Module */}
                  <div className="mt-2 pl-4 border-l-2 border-gray-600">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Topics</span>
                      <button
                        type="button"
                        onClick={() => addTopic(mIndex)}
                        className="text-xs px-2 py-0.5 bg-gray-600 hover:bg-gray-500 rounded text-white"
                      >
                        + Add Topic
                      </button>
                    </div>
                    {module.topics && module.topics.map((topic, tIndex) => (
                      <div key={tIndex} className="flex gap-2 mb-1">
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => handleTopicChange(mIndex, tIndex, e.target.value)}
                          className="flex-1 px-2 py-1 text-sm bg-gray-700 border border-gray-600 rounded text-white"
                          placeholder="Topic Title"
                        />
                        <button
                          type="button"
                          onClick={() => removeTopic(mIndex, tIndex)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded text-white"
              >
                {saving ? (editingCourse ? 'Updating...' : 'Creating...') : (editingCourse ? 'Update Course' : 'Create Course')}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Students</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {courses.map((course) => (
                <tr key={course._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{course.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">₹{course.price}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{course.totalStudents || 0}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${course.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => toggleCoursePublish(course._id, course.status !== 'published')}
                        className={`px-3 py-1 rounded text-xs ${course.status === 'published'
                          ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                      >
                        {course.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        onClick={() => handleEditClick(course)}
                        className="px-3 py-1 rounded text-xs bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCourse(course._id)}
                        className="px-3 py-1 rounded text-xs bg-red-600 hover:bg-red-700 text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Orders Management Component
function OrdersManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/admin/orders', { auth: true });
      if (data.success) {
        setOrders(data.data);
      }
    } catch (error) {
      reportAdminError('orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Order Management</h2>

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{order.orderId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{order.user?.firstName} {order.user?.lastName}</div>
                    <div className="text-xs text-gray-400">{order.user?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{order.course?.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-white">₹{order.totalAmount}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${order.status === 'paid' ? 'bg-green-100 text-green-800' :
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'failed' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                      }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{new Date(order.createdAt).toLocaleDateString()}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Promo Codes Management Component
function PromoCodesManagement() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    maxDiscount: '',
    minOrderValue: '',
    expiryDate: '',
    usageLimit: '',
    applicableCourses: '',
    applicableCategories: []
  });
  const [saving, setSaving] = useState(false);
  const [editingPromoCode, setEditingPromoCode] = useState(null);

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/promocodes', { auth: true });
      if (data.success) {
        setPromoCodes(data.data);
      }
    } catch (error) {
      reportAdminError('promo codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleCategoryChange = (category) => {
    setFormData({
      ...formData,
      applicableCategories: formData.applicableCategories.includes(category)
        ? formData.applicableCategories.filter(c => c !== category)
        : [...formData.applicableCategories, category]
    });
  };

  const handleEditClick = (promo) => {
    setEditingPromoCode(promo);
    setFormData({
      code: promo.code || '',
      description: promo.description || '',
      discountType: promo.discountType || 'percentage',
      discountValue: promo.discountValue || '',
      maxDiscount: promo.maxDiscount || '',
      minOrderValue: promo.minOrderValue || '',
      expiryDate: promo.expiryDate ? new Date(promo.expiryDate).toISOString().slice(0, 16) : '',
      usageLimit: promo.usageLimit || '',
      applicableCourses: promo.applicableCourses[0]?._id || '',
      applicableCategories: promo.applicableCategories || []
    });
    setShowCreateForm(true);
  };

  const handleCancelEdit = () => {
    setEditingPromoCode(null);
    setShowCreateForm(false);
    setFormData({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: '',
      maxDiscount: '',
      minOrderValue: '',
      expiryDate: '',
      usageLimit: '',
      applicableCourses: '',
      applicableCategories: []
    });
  };

  const createPromoCode = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/promocodes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          code: formData.code.toUpperCase(),
          discountValue: parseFloat(formData.discountValue),
          maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : undefined,
          minOrderValue: formData.minOrderValue ? parseFloat(formData.minOrderValue) : 0,
          usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
          applicableCourses: formData.applicableCourses ? [formData.applicableCourses] : []
        })
      });

      const data = await response.json();
      if (data.success) {
        setShowCreateForm(false);
        setFormData({
          code: '',
          description: '',
          discountType: 'percentage',
          discountValue: '',
          maxDiscount: '',
          minOrderValue: '',
          expiryDate: '',
          usageLimit: '',
          applicableCourses: '',
          applicableCategories: []
        });
        fetchPromoCodes();
      }
    } catch (error) {
      console.error('Error creating promo code:', error);
    } finally {
      setSaving(false);
    }
  };

  const updatePromoCode = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/promocodes/${editingPromoCode._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...formData,
            code: formData.code.toUpperCase(),
            discountValue: parseFloat(formData.discountValue),
            maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : undefined,
            minOrderValue: formData.minOrderValue ? parseFloat(formData.minOrderValue) : 0,
            usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
            applicableCourses: formData.applicableCourses ? [formData.applicableCourses] : []
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setEditingPromoCode(null);
        setShowCreateForm(false);
        setFormData({
          code: '',
          description: '',
          discountType: 'percentage',
          discountValue: '',
          maxDiscount: '',
          minOrderValue: '',
          expiryDate: '',
          usageLimit: '',
          applicableCourses: '',
          applicableCategories: []
        });
        fetchPromoCodes();
      } else {
        console.error('Error updating promo code:', data.message);
      }
    } catch (error) {
      console.error('Error updating promo code:', error);
    } finally {
      setSaving(false);
    }
  };

  const deletePromoCode = async (promoCodeId) => {
    if (window.confirm('Are you sure you want to delete this promo code?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/promocodes/${promoCodeId}`,
          {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();
        if (data.success) {
          fetchPromoCodes(); // Refresh the list
        } else {
          console.error('Error deleting promo code:', data.message);
        }
      } catch (error) {
        console.error('Error deleting promo code:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Promo Code Management</h2>
        <button
          onClick={editingPromoCode ? handleCancelEdit : () => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>{showCreateForm ? 'Cancel' : 'Add Promo Code'}</span>
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">{editingPromoCode ? 'Edit Promo Code' : 'Create New Promo Code'}</h3>
          <form onSubmit={editingPromoCode ? updatePromoCode : createPromoCode} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Code</label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  required
                  placeholder="WELCOME20"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white uppercase"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Discount Type</label>
                <select
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                >
                  <option value="percentage">Percentage</option>
                  <option value="flat">Flat Amount</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Discount Value {formData.discountType === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <input
                  type="number"
                  name="discountValue"
                  value={formData.discountValue}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              {formData.discountType === 'percentage' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Max Discount (₹)</label>
                  <input
                    type="number"
                    name="maxDiscount"
                    value={formData.maxDiscount}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Minimum Order Value (₹)</label>
                <input
                  type="number"
                  name="minOrderValue"
                  value={formData.minOrderValue}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Expiry Date</label>
                <input
                  type="datetime-local"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Usage Limit</label>
                <input
                  type="number"
                  name="usageLimit"
                  value={formData.usageLimit}
                  onChange={handleInputChange}
                  placeholder="Leave empty for unlimited"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Applicable Categories</label>
              <div className="flex space-x-4">
                {['trading', 'analysis', 'finance'].map((category) => (
                  <label key={category} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.applicableCategories.includes(category)}
                      onChange={() => handleCategoryChange(category)}
                      className="mr-2"
                    />
                    <span className="text-gray-300 capitalize">{category}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">Leave unchecked to apply to all categories</p>
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded text-white"
              >
                {saving ? (editingPromoCode ? 'Updating...' : 'Creating...') : (editingPromoCode ? 'Update Promo Code' : 'Create Promo Code')}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Used</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {promoCodes.map((promo) => (
                <tr key={promo._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{promo.code}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-300 max-w-xs truncate">{promo.description}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300 capitalize">{promo.discountType}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      {promo.discountType === 'percentage' ? `${promo.discountValue}%` : `₹${promo.discountValue}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{promo.usedCount || 0}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${promo.isActive && !promo.isExpired ? 'bg-green-100 text-green-800' :
                      !promo.isActive ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                      {promo.isActive && !promo.isExpired ? 'Active' :
                        !promo.isActive ? 'Inactive' : 'Expired'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button onClick={() => handleEditClick(promo)} className="text-blue-400 hover:text-blue-300">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => deletePromoCode(promo._id)} className="text-red-400 hover:text-red-300">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
// Software Management Component
function SoftwareManagement() {
  const [softwares, setSoftwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    icon: 'Monitor',
    features: [],
    plans: [],
    status: 'published',
    displayOrder: 0
  });
  const [saving, setSaving] = useState(false);
  const [editingSoftware, setEditingSoftware] = useState(null);
  const [editingPlanIndex, setEditingPlanIndex] = useState(null);
  const [planFormData, setPlanFormData] = useState({
    name: '',
    planId: '',
    price: '',
    originalPrice: '',
    duration: '',
    features: [],
    isPopular: false
  });

  useEffect(() => {
    fetchSoftwares();
  }, []);

  const fetchSoftwares = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/software', { auth: true });
      if (data.success) {
        setSoftwares(data.data);
      }
    } catch (error) {
      reportAdminError('softwares:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleEditClick = (software) => {
    setEditingSoftware(software);
    setFormData({
      title: software.title || '',
      description: software.description || '',
      image: software.image || '',
      icon: software.icon || 'Monitor',
      features: software.features || [],
      plans: software.plans || [],
      status: software.status || 'published',
      displayOrder: software.displayOrder || 0
    });
    setShowCreateForm(true);
  };

  const handleCancelEdit = () => {
    setEditingSoftware(null);
    setShowCreateForm(false);
    setEditingPlanIndex(null);
    setFormData({
      title: '',
      description: '',
      image: '',
      icon: 'Monitor',
      features: [],
      plans: [],
      status: 'published',
      displayOrder: 0
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const method = editingSoftware ? 'PUT' : 'POST';
      const url = editingSoftware
        ? `${import.meta.env.VITE_BACKEND_URL}/api/software/${editingSoftware._id}`
        : `${import.meta.env.VITE_BACKEND_URL}/api/software`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          displayOrder: parseInt(formData.displayOrder)
        })
      });

      const data = await response.json();
      if (data.success) {
        handleCancelEdit();
        fetchSoftwares();
      }
    } catch (error) {
      console.error('Error saving software:', error);
    } finally {
      setSaving(false);
    }
  };

  const deleteSoftware = async (id) => {
    if (window.confirm('Are you sure you want to delete this software product?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/software/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          fetchSoftwares();
        }
      } catch (error) {
        console.error('Error deleting software:', error);
      }
    }
  };

  // Plan Management Functions
  const openPlanForm = (index = null) => {
    if (index !== null) {
      setEditingPlanIndex(index);
      setPlanFormData(formData.plans[index]);
    } else {
      setEditingPlanIndex('new');
      setPlanFormData({
        name: '',
        planId: '',
        price: '',
        originalPrice: '',
        duration: '',
        features: [],
        isPopular: false
      });
    }
  };

  const savePlan = () => {
    const newPlans = [...formData.plans];
    if (editingPlanIndex === 'new') {
      newPlans.push({ ...planFormData });
    } else {
      newPlans[editingPlanIndex] = { ...planFormData };
    }
    setFormData({ ...formData, plans: newPlans });
    setEditingPlanIndex(null);
  };

  const removePlan = (index) => {
    const newPlans = formData.plans.filter((_, i) => i !== index);
    setFormData({ ...formData, plans: newPlans });
  };

  const handlePlanInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setPlanFormData({
      ...planFormData,
      [e.target.name]: value
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Software Management</h2>
        <button
          onClick={editingSoftware ? handleCancelEdit : () => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>{showCreateForm ? 'Cancel' : 'Add Software'}</span>
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">{editingSoftware ? 'Edit Software' : 'Create New Software'}</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Image URL</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Display Order</label>
                <input
                  type="number"
                  name="displayOrder"
                  value={formData.displayOrder}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* Nested Plans Management */}
            <div className="border-t border-gray-700 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold text-white">Pricing Plans</h4>
                <button
                  type="button"
                  onClick={() => openPlanForm()}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm text-white flex items-center"
                >
                  <Plus size={16} className="mr-1" /> Add Plan
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {formData.plans.map((plan, index) => (
                  <div key={index} className="bg-gray-700 p-4 rounded-lg relative group">
                    <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button type="button" onClick={() => openPlanForm(index)} className="p-1 text-blue-400 hover:bg-blue-400/10 rounded">
                        <Edit size={14} />
                      </button>
                      <button type="button" onClick={() => removePlan(index)} className="p-1 text-red-400 hover:bg-red-400/10 rounded">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <h5 className="font-bold text-white">{plan.name}</h5>
                    <p className="text-sm text-gray-400">₹{plan.price} / {plan.duration}</p>
                    <p className="text-xs text-gray-500 mt-1">{plan.planId}</p>
                    {plan.isPopular && <span className="text-[10px] bg-emerald-500 text-white px-1 rounded uppercase font-bold">Popular</span>}
                  </div>
                ))}
              </div>

              {editingPlanIndex !== null && (
                <div className="mt-6 bg-gray-900 border border-emerald-500/30 p-4 rounded-lg space-y-4">
                  <h5 className="font-bold text-white">{editingPlanIndex === 'new' ? 'Add New Plan' : 'Edit Plan'}</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Plan Name</label>
                      <input
                        type="text"
                        name="name"
                        value={planFormData.name}
                        onChange={handlePlanInputChange}
                        className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
                        placeholder="1 Month Entry"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Plan ID</label>
                      <input
                        type="text"
                        name="planId"
                        value={planFormData.planId}
                        onChange={handlePlanInputChange}
                        className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
                        placeholder="tdp_1m"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Price</label>
                      <input
                        type="number"
                        name="price"
                        value={planFormData.price}
                        onChange={handlePlanInputChange}
                        className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Duration</label>
                      <input
                        type="text"
                        name="duration"
                        value={planFormData.duration}
                        onChange={handlePlanInputChange}
                        className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
                        placeholder="1 Month"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="isPopular"
                        checked={planFormData.isPopular}
                        onChange={handlePlanInputChange}
                        className="mr-2"
                      />
                      <span className="text-xs text-gray-300">Popular</span>
                    </label>
                    <button
                      type="button"
                      onClick={savePlan}
                      className="px-4 py-1 bg-emerald-600 hover:bg-emerald-500 rounded text-xs text-white"
                    >
                      Save Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPlanIndex(null)}
                      className="px-4 py-1 bg-gray-800 hover:bg-gray-700 rounded text-xs text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex space-x-4 pt-4 border-t border-gray-700">
              <button
                type="submit"
                disabled={saving || editingPlanIndex !== null}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded text-white"
              >
                {saving ? 'Saving...' : (editingSoftware ? 'Update Software' : 'Create Software')}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Software</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Plans</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {softwares.map((sw) => (
                <tr key={sw._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <img src={sw.image} className="w-10 h-10 rounded mr-3 object-cover" />
                      <div>
                        <div className="text-sm font-medium text-white">{sw.title}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">{sw.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    <span className="bg-gray-900 px-2 py-1 rounded border border-gray-700">
                      {sw.plans?.length || 0} Plans
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${sw.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {sw.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button onClick={() => handleEditClick(sw)} className="text-blue-400 hover:text-blue-300">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => deleteSoftware(sw._id)} className="text-red-400 hover:text-red-300">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


// Software Subscriptions Management Component
function SoftwareSubscriptionsManagement() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [formData, setFormData] = useState({
    status: '',
    planType: '',
    expiryDate: '',
    tradingViewId: ''
  });

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await api.get('/api/admin/software-subscriptions', { auth: true });
      if (data.success) {
        setSubscriptions(data.data);
      }
    } catch (error) {
      reportAdminError('subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (sub) => {
    setEditingSubscription(sub);
    setFormData({
      status: sub.status,
      planType: sub.planType,
      expiryDate: sub.expiryDate ? sub.expiryDate.split('T')[0] : '',
      tradingViewId: sub.tradingViewId || ''
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/software-subscriptions/${editingSubscription._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setEditingSubscription(null);
        fetchSubscriptions();
      } else {
        alert('Failed to update: ' + data.message);
      }
    } catch (error) {
      console.error('Error updating subscription:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Software Subscriptions</h2>

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">TradingView ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Expiry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {subscriptions.map((sub) => (
                <tr key={sub._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{sub.user?.firstName} {sub.user?.lastName}</div>
                    <div className="text-xs text-gray-400">{sub.user?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {sub.planType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${sub.status === 'Active' ? 'bg-green-100 text-green-800' :
                      sub.status === 'Expired' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">
                    {sub.tradingViewId || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {sub.expiryDate ? new Date(sub.expiryDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleEditClick(sub)}
                      className="text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
                    >
                      <Edit size={16} />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingSubscription && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">Edit Subscription</h3>
            <form onSubmit={handleUpdate} className="space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                >
                  <option value="Pending Activation">Pending Activation</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Active">Active</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">TradingView ID</label>
                <input
                  type="text"
                  value={formData.tradingViewId}
                  onChange={(e) => setFormData({ ...formData, tradingViewId: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Plan Type</label>
                <input
                  type="text"
                  value={formData.planType}
                  onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingSubscription(null)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded text-white font-medium"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

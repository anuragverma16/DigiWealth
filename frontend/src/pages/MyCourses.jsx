import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Clock, Download, PlayCircle, Loader, CheckCircle, ExternalLink, Calendar } from 'lucide-react';
import { api } from '../lib/api';

function MyCourses() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [softwareStatus, setSoftwareStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [ordersError, setOrdersError] = useState(false);
    const [softwareError, setSoftwareError] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const results = await Promise.allSettled([
                api.get('/api/payments/orders', { auth: true, timeoutMs: 12000, retries: 0 }),
                api.get('/api/software/status', { auth: true, timeoutMs: 12000, retries: 0 }),
            ]);

            const [ordersResult, softwareResult] = results;

            if (ordersResult.status === 'fulfilled' && ordersResult.value.success) {
                const courseOrders = ordersResult.value.data.filter(
                    (order) => order.orderType === 'course' || !order.orderType
                );
                setOrders(courseOrders);
                setOrdersError(false);
            } else {
                const reason = ordersResult.status === 'rejected'
                    ? ordersResult.reason
                    : new Error(ordersResult.value.message || 'Could not load your course orders.');
                console.error('Error fetching course orders:', reason);
                setOrdersError(true);
            }

            if (softwareResult.status === 'fulfilled' && softwareResult.value.success) {
                setSoftwareStatus(softwareResult.value.data);
                setSoftwareError(false);
            } else {
                const reason = softwareResult.status === 'rejected'
                    ? softwareResult.reason
                    : new Error(softwareResult.value.message || 'Could not load software status.');
                console.error('Error fetching software status:', reason);
                setSoftwareError(true);
            }

            setLoading(false);
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
                <div className="text-white flex items-center space-x-2">
                    <Loader className="animate-spin text-lime-300" />
                    <span>Loading Dashboard...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-white">
            <div className="container mx-auto max-w-6xl">

                <div className="mb-12">
                    <h1 className="text-3xl font-bold mb-2">My Dashboard</h1>
                    <p className="text-emerald-200/70">Welcome back, {user?.firstName}!</p>
                </div>

                {/* SOFTWARE SUBSCRIPTION SECTION */}
                <div className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
                        <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">TDP Software Access</span>
                    </h2>

                    {softwareError ? (
                        <div role="alert" className="rounded-xl border border-yellow-700/40 bg-yellow-900/20 p-6 text-center text-sm text-yellow-200">
                            Software access status is temporarily unavailable. Please try again later.
                        </div>
                    ) : !softwareStatus ? (
                        <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-800/60 rounded-xl p-8 text-center">
                            <p className="text-emerald-100/70 mb-6">You don't have an active software subscription.</p>
                            <Link to="/software" className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 rounded-lg font-semibold hover:scale-105 transition-transform">
                                Get Access Now
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl p-6 md:p-8 shadow-lg relative overflow-hidden">
                            {/* Status Badge */}
                            <div className="absolute top-6 right-6">
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${softwareStatus.status === 'Active' ? 'bg-lime-900/40 border-lime-500/50 text-lime-300' :
                                    softwareStatus.status === 'expired' /* mismatch case in status check? backend returned lowercase? let's assume Title Case from backend or handle both */ || softwareStatus.status === 'Expired' ? 'bg-red-900/40 border-red-500/50 text-red-300' :
                                        'bg-yellow-900/40 border-yellow-500/50 text-yellow-300'
                                    }`}>
                                    {softwareStatus.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">{softwareStatus.plan}</h3>
                                    <p className="text-sm text-emerald-100/60 mb-6 flex items-center space-x-1">
                                        <Calendar size={14} />
                                        <span>Expires: {new Date(softwareStatus.expiryDate).toLocaleDateString()}</span>
                                    </p>

                                    <div className="space-y-4">
                                        {softwareStatus.status === 'Pending Activation' && (
                                            <div className="bg-yellow-900/20 border border-yellow-700/40 p-4 rounded-lg">
                                                <p className="text-yellow-200 text-sm mb-3">Action Required: Submit your details to activate access.</p>
                                                <Link to="/software/activate" className="inline-flex items-center space-x-2 text-yellow-300 hover:text-yellow-200 font-semibold underline">
                                                    <span>Complete Activation</span>
                                                    <ExternalLink size={16} />
                                                </Link>
                                            </div>
                                        )}

                                        {softwareStatus.status === 'Pending Verification' && (
                                            <div className="bg-blue-900/20 border border-blue-700/40 p-4 rounded-lg">
                                                <p className="text-blue-200 text-sm">Your activation request is under review. Please allow up to 24 hours.</p>
                                            </div>
                                        )}

                                        {softwareStatus.status === 'Active' && (
                                            <div className="space-y-4">
                                                <div className="bg-lime-900/10 border border-lime-700/30 p-4 rounded-lg">
                                                    <p className="text-lime-200 text-sm mb-1">TradingView ID Linked:</p>
                                                    <p className="text-white font-mono">{softwareStatus.tradingViewId || 'N/A'}</p>
                                                </div>
                                                <div className="flex space-x-4">
                                                    <a href="https://in.tradingview.com/" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 rounded text-sm text-white transition-colors">
                                                        Go to TradingView
                                                    </a>
                                                    <Link to="/software" className="px-4 py-2 border border-emerald-600 hover:bg-emerald-900/40 rounded text-sm text-emerald-200 transition-colors">
                                                        Extend Plan
                                                    </Link>
                                                </div>
                                            </div>
                                        )}

                                        {softwareStatus.status === 'Expired' && (
                                            <div>
                                                <p className="text-red-300 mb-4">Your plan has expired. Renew now to regain access.</p>
                                                <Link to="/software" className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 rounded-lg font-bold hover:scale-105 transition-transform">
                                                    Renew Access
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* MY COURSES SECTION */}
                <div>
                    <h2 className="text-2xl font-bold mb-6">My Courses</h2>

                    {ordersError ? (
                        <div role="alert" className="rounded-xl border border-yellow-700/40 bg-yellow-900/20 p-6 text-center text-sm text-yellow-200">
                            Your course purchases couldn’t be loaded. Please try again later.
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-12 bg-emerald-900/20 border border-emerald-800/40 rounded-xl">
                            <p className="text-emerald-200/60 mb-4">You haven't enrolled in any courses yet.</p>
                            <Link to="/courses" className="text-lime-300 hover:underline">Browse Courses</Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {orders.map((order) => (
                                <div key={order._id} className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-800/60 rounded-xl overflow-hidden hover:border-emerald-600 transition-colors">
                                    {order.course && (
                                        <>
                                            <div className="h-40 bg-emerald-900/40 relative">
                                                {order.course.thumbnail && (
                                                    <img src={order.course.thumbnail} alt={order.course.title} className="w-full h-full object-cover opacity-80" />
                                                )}
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                                    <PlayCircle size={48} className="text-white/80" />
                                                </div>
                                            </div>
                                            <div className="p-6">
                                                <h3 className="font-bold text-lg mb-2 text-white line-clamp-1">{order.course.title}</h3>
                                                <p className="text-xs text-emerald-100/60 mb-4">Purchased on {new Date(order.createdAt).toLocaleDateString()}</p>

                                                <Link to={`/course/${order.course._id}`} className="block w-full py-2 bg-emerald-800/60 border border-emerald-600 rounded text-center text-emerald-100 text-sm hover:bg-emerald-700 transition-colors">
                                                    Go to Course
                                                </Link>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default MyCourses;

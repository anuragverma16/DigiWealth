import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, AtSign, User, Smartphone, Monitor } from 'lucide-react';

function Activation() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, isAuthenticated } = useAuth();
    const { purchaseDetails } = location.state || {};

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        mobileNumber: '',
        tradingViewId: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                fullName: `${user.firstName} ${user.lastName}`,
                email: user.email,
                mobileNumber: user.phone || ''
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/software/activate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/thank-you', {
                        state: {
                            purchaseDetails: purchaseDetails || { title: 'TDP Software', amount: 'Paid', orderId: 'N/A', paymentId: 'N/A' },
                            type: 'software'
                        }
                    });
                }, 2000);
            } else {
                setError(data.message || 'Activation submission failed');
            }

        } catch (err) {
            console.error('Activation error', err);
            setError('Server error');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
                <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-12 text-center max-w-lg w-full">
                    <div className="w-20 h-20 bg-lime-300/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="text-lime-300" size={40} />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">Submission Received</h2>
                    <p className="text-emerald-100/80 mb-6">
                        Your activation request is under verification. Our admin team has been notified.
                        <br />Redirecting to dashboard...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
            <div className="max-w-xl w-full">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">Access Activation</h1>
                    <p className="text-emerald-200/80">Submit your details to activate your TradingView access.</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-2xl space-y-6">

                    <div>
                        <label className="block text-sm font-medium text-emerald-100 mb-2">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3.5 text-emerald-500" size={18} />
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:outline-none focus:border-lime-300"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-emerald-100 mb-2">Email ID</label>
                        <div className="relative">
                            <AtSign className="absolute left-3 top-3.5 text-emerald-500" size={18} />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:outline-none focus:border-lime-300"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-emerald-100 mb-2">Mobile Number</label>
                        <div className="relative">
                            <Smartphone className="absolute left-3 top-3.5 text-emerald-500" size={18} />
                            <input
                                type="tel"
                                name="mobileNumber"
                                value={formData.mobileNumber}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:outline-none focus:border-lime-300"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-emerald-100 mb-2">TradingView Username / ID</label>
                        <div className="relative">
                            <Monitor className="absolute left-3 top-3.5 text-emerald-500" size={18} />
                            <input
                                type="text"
                                name="tradingViewId"
                                value={formData.tradingViewId}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:outline-none focus:border-lime-300"
                                placeholder="e.g. trader_joe_123"
                                required
                            />
                        </div>
                        <p className="text-xs text-emerald-400/60 mt-1">Make sure this is your correct TradingView username.</p>
                    </div>

                    {error && <div className="p-3 bg-red-900/40 border border-red-500/50 rounded text-red-200 text-sm text-center">{error}</div>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-emerald-500 to-lime-400 text-emerald-950 font-bold rounded-lg hover:shadow-lg hover:shadow-lime-300/20 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Submitting...' : 'Submit Activation Request'}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Activation;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Check, Shield, Zap, Clock, ArrowLeft, Monitor } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const SoftwareDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [software, setSoftware] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSoftware = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/software/${id}`);
                const data = await response.json();
                if (data.success) {
                    setSoftware(data.data);
                } else {
                    setError('Software not found');
                }
            } catch (err) {
                setError('Error fetching software details');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchSoftware();
    }, [id]);

    const handlePurchase = (plan) => {
        if (!user) {
            navigate('/login', { state: { from: `/software/${id}` } });
            return;
        }

        // Pass plan details to checkout
        navigate(`/checkout/software/${id}/${plan.planId}`, {
            state: {
                softwareTitle: software.title,
                softwareId: id,
                plan: plan
            }
        });
    };

    if (loading) {
        return (
            <div className="pt-32 pb-20 flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
            </div>
        );
    }

    if (error || !software) {
        return (
            <div className="pt-32 pb-20 text-center">
                <p className="text-red-400 mb-4">{error || 'Something went wrong'}</p>
                <button onClick={() => navigate('/software')} className="text-emerald-400 hover:underline">
                    Back to Software
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-20 bg-[#003C42]">
            {/* HEADER BANNER */}
            <div className="relative h-96 bg-gradient-to-br from-green-900 to-black overflow-hidden">
                <img
                    src={software.image}
                    alt={software.title}
                    className="w-full h-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

                <div className="absolute inset-0 flex items-center">
                    <div className="container mx-auto px-4">
                        <div className="max-w-4xl">
                            <div className="inline-block px-3 py-1.5 bg-green-600/20 border border-green-500/30 rounded-full mb-4">
                                <span className="text-green-300 font-medium text-sm">Software</span>
                            </div>

                            <h1 className="text-4xl md:text-5xl font-bold mb-3 text-white">
                                {software.title}
                            </h1>

                            <p className="text-xl text-gray-300 mb-6">{software.description}</p>

                            <div className="flex flex-wrap items-center gap-6 text-sm">
                                <div className="flex items-center space-x-2 text-gray-300">
                                    <Monitor size={18} className="text-green-400" />
                                    <span>Professional Trading Tool</span>
                                </div>
                                <div className="flex items-center space-x-1 text-gray-300">
                                    <Shield size={18} className="text-green-400" />
                                    <span>Secure & Verified</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="container mx-auto px-4 -mt-16 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* LEFT CONTENT */}
                    <div className="lg:col-span-2">
                        <div className="bg-[#002F34] border border-green-900 rounded-2xl p-8 mb-8">
                            <h2 className="text-3xl font-bold mb-4 text-white">About This Software</h2>
                            <p className="text-gray-300 leading-relaxed mb-8 whitespace-pre-line">
                                {software.description}
                            </p>

                            {software.features && software.features.length > 0 && (
                                <div>
                                    <h3 className="text-xl font-bold mb-3 text-white">Key Capabilities</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {software.features.map((feature, i) => (
                                            <div key={i} className="flex items-start space-x-2">
                                                <Check className="text-green-400 shrink-0 mt-1" size={18} />
                                                <span className="text-gray-300 text-sm">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* PLANS GRID */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold text-white mb-6">Pricing Plans</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {software.plans?.sort((a, b) => a.price - b.price).map((plan) => (
                                    <div
                                        key={plan._id}
                                        className={`bg-[#002F34] border ${plan.isPopular ? 'border-green-400 shadow-lg shadow-green-500/10' : 'border-green-900'} rounded-2xl p-6 relative`}
                                    >
                                        {plan.isPopular && (
                                            <div className="absolute -top-3 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                                                Popular
                                            </div>
                                        )}
                                        <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                                        <div className="flex items-baseline space-x-2 mb-4">
                                            <span className="text-3xl font-bold text-white">₹{plan.price}</span>
                                            {plan.originalPrice && (
                                                <span className="text-lg text-gray-500 line-through">₹{plan.originalPrice}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center text-gray-400 text-sm mb-6">
                                            <Clock size={14} className="mr-1 text-green-400" />
                                            {plan.duration} access
                                        </div>

                                        <ul className="space-y-3 mb-8">
                                            {plan.features?.map((feat, idx) => (
                                                <li key={idx} className="flex items-start text-sm text-gray-300">
                                                    <Check className="text-green-400 mr-2 mt-1 shrink-0" size={14} />
                                                    {feat}
                                                </li>
                                            ))}
                                        </ul>

                                        <button
                                            onClick={() => handlePurchase(plan)}
                                            className={`w-full py-3 rounded-lg font-bold transition-all ${plan.isPopular
                                                ? 'bg-gradient-to-r from-green-600 to-emerald-500 text-white hover:scale-[1.02]'
                                                : 'bg-green-900/40 border border-green-800 text-white hover:border-green-400'
                                                }`}
                                        >
                                            Select {plan.name} Plan
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDEBAR */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <div className="bg-[#002F34] border border-green-900 rounded-2xl p-6 shadow-xl">
                                <h3 className="text-xl font-bold text-white mb-4">Software Includes</h3>
                                <div className="space-y-4 mb-8">
                                    {[
                                        { icon: Clock, text: 'Instant Setup Access' },
                                        { icon: Shield, text: 'Secure License Key' },
                                        { icon: Zap, text: 'Regular Logical Updates' },
                                        { icon: Monitor, text: 'Multi-device Support' },
                                    ].map((item, index) => (
                                        <div key={index} className="flex items-center space-x-3 text-gray-300">
                                            <item.icon className="text-green-400" size={18} />
                                            <span>{item.text}</span>
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    to="/contact"
                                    className="block w-full py-4 bg-green-900 border border-green-700 rounded-lg text-white text-center hover:border-green-400 transition"
                                >
                                    Request Demo
                                </Link>

                                <div className="mt-8 pt-6 border-t border-green-900">
                                    <button
                                        onClick={() => navigate('/software')}
                                        className="w-full flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="mr-2" size={18} />
                                        Back to Software Catalog
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SoftwareDetails;

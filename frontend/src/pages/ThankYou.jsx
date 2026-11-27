import { useLocation, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowRight, BookOpen, Settings, MessageSquare, Download, PlayCircle } from 'lucide-react';
import { useEffect } from 'react';

function ThankYou() {
    const location = useLocation();
    const navigate = useNavigate();
    const { purchaseDetails, type } = location.state || {};

    // If someone accesses this page directly without purchase details, redirect to home
    useEffect(() => {
        if (!purchaseDetails) {
            const timer = setTimeout(() => {
                // navigate('/');
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [purchaseDetails, navigate]);

    if (!purchaseDetails) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center text-white text-center">
                <div>
                    <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">Thank You!</h1>
                    <p className="text-emerald-100/80 mb-8 text-lg">Your order is being processed.</p>
                    <Link to="/" className="inline-block px-8 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all hover:scale-105">
                        Go to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    const isSoftware = type === 'software';

    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-white">
            <div className="max-w-4xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <div className="w-24 h-24 bg-lime-300/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                        <CheckCircle className="text-lime-300" size={56} />
                    </div>
                    <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-emerald-300 via-lime-300 to-emerald-300 bg-clip-text text-transparent animate-gradient">
                        Payment Successful!
                    </h1>
                    <p className="text-xl text-emerald-100/80">
                        Thank you for choosing Digi Wealth. Your {isSoftware ? 'software subscription' : 'course enrollment'} is now active.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    {/* Order Summary */}
                    <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6 flex items-center">
                            <span className="w-8 h-8 bg-emerald-500/20 rounded flex items-center justify-center mr-3">
                                <Settings size={18} className="text-lime-300" />
                            </span>
                            Order Details
                        </h3>
                        <div className="space-y-4 text-emerald-100/70">
                            <div className="flex justify-between pb-4 border-b border-emerald-800/60">
                                <span>Item:</span>
                                <span className="text-white font-medium">{purchaseDetails.title}</span>
                            </div>
                            <div className="flex justify-between pb-4 border-b border-emerald-800/60">
                                <span>Order ID:</span>
                                <span className="text-white font-medium">#{purchaseDetails.orderId}</span>
                            </div>
                            <div className="flex justify-between pb-4 border-b border-emerald-800/60">
                                <span>Transaction ID:</span>
                                <span className="text-white font-medium text-xs md:text-sm">{purchaseDetails.paymentId}</span>
                            </div>
                            <div className="flex justify-between pt-2">
                                <span>Amount Paid:</span>
                                <span className="text-2xl font-bold text-lime-300">₹{purchaseDetails.amount}</span>
                            </div>
                        </div>
                    </div>

                    {/* Instructions */}
                    <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6 flex items-center">
                            <span className="w-8 h-8 bg-emerald-500/20 rounded flex items-center justify-center mr-3">
                                <ArrowRight size={18} className="text-lime-300" />
                            </span>
                            Next Steps
                        </h3>
                        <div className="space-y-6">
                            {isSoftware ? (
                                <>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-emerald-900/60 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-700">
                                            <CheckCircle className="text-lime-300" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-1">Activation Submitted</h4>
                                            <p className="text-sm text-emerald-100/60">Your TradingView ID has been received and is being processed by our team.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-emerald-900/60 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-700">
                                            <Download className="text-lime-300" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-1">Setup Guide</h4>
                                            <p className="text-sm text-emerald-100/60">We've sent a setup guide to your registered email address.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-emerald-900/60 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-700">
                                            <MessageSquare className="text-lime-300" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-1">Support Group</h4>
                                            <p className="text-sm text-emerald-100/60">Join our Discord for real-time alerts and expert support.</p>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-emerald-900/60 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-700">
                                            <PlayCircle className="text-lime-300" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-1">Start Learning</h4>
                                            <p className="text-sm text-emerald-100/60">Your course is unlocked. Head to your dashboard to start the first module.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-emerald-900/60 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-700">
                                            <BookOpen className="text-lime-300" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-1">Resource Center</h4>
                                            <p className="text-sm text-emerald-100/60">Download checklists, spreadsheets, and PDF guides from the course materials.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-emerald-900/60 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-700">
                                            <MessageSquare className="text-lime-300" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-white mb-1">Student Community</h4>
                                            <p className="text-sm text-emerald-100/60">Join the private student group to network and ask questions.</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                    <Link
                        to="/my-courses"
                        className="w-full sm:w-auto px-10 py-5 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-xl font-bold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-lime-300/40 hover:scale-105 flex items-center justify-center"
                    >
                        Go to My Dashboard <ArrowRight className="ml-2" size={20} />
                    </Link>
                    <Link
                        to="/"
                        className="w-full sm:w-auto px-10 py-5 bg-emerald-900/40 border border-emerald-700 text-white rounded-xl font-semibold text-lg transition-all duration-300 hover:bg-emerald-900/60 hover:border-emerald-500 flex items-center justify-center"
                    >
                        Back to Home
                    </Link>
                </div>

                {/* Support Section */}
                <div className="mt-16 text-center">
                    <p className="text-emerald-100/60 mb-4">Having trouble or need assistance?</p>
                    <Link to="/contact" className="text-lime-300 hover:text-lime-200 underline underline-offset-4">
                        Contact our Support Team
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default ThankYou;

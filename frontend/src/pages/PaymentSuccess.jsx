import { CheckCircle, ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

function PaymentSuccess() {
  const { state } = useLocation();
  const { purchaseDetails, type } = state || {};
  const isSoftware = type === 'software';

  if (!purchaseDetails) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center text-white text-center">
        <div>
          <h1 className="text-3xl font-bold mb-4">Payment details unavailable</h1>
          <p className="text-emerald-100/80 mb-8">
            Check your account for the latest order status.
          </p>
          <Link
            to="/my-courses"
            className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold"
          >
            View My Courses <ArrowRight className="ml-2" size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-white">
      <div className="max-w-xl mx-auto text-center bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-2xl">
        <CheckCircle className="text-lime-300 mx-auto mb-5" size={64} />
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
          Payment Successful
        </h1>
        <p className="text-emerald-100/80 mb-8">
          {isSoftware
            ? 'Your software payment is confirmed. Continue to activation to submit your details.'
            : 'Your course payment is confirmed. Your course is ready in your account.'}
        </p>

        <div className="text-left space-y-3 border-y border-emerald-800/60 py-5 mb-8">
          <p><span className="text-emerald-100/60">Item:</span> {purchaseDetails.title}</p>
          <p><span className="text-emerald-100/60">Order ID:</span> {purchaseDetails.orderId}</p>
          <p><span className="text-emerald-100/60">Payment ID:</span> {purchaseDetails.paymentId}</p>
          <p className="text-xl font-semibold text-lime-300">
            Amount paid: ₹{Number(purchaseDetails.amount).toLocaleString('en-IN')}
          </p>
        </div>

        <Link
          to={isSoftware ? '/software/activate' : '/my-courses'}
          state={isSoftware ? { purchaseDetails, type: 'software' } : undefined}
          className="inline-flex items-center justify-center px-8 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-transform hover:scale-105"
        >
          {isSoftware ? 'Continue to Activation' : 'Go to My Courses'}
          <ArrowRight className="ml-2" size={18} />
        </Link>
      </div>
    </div>
  );
}

export default PaymentSuccess;

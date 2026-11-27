import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Lock, Shield, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BRAND } from '../config/brand';
import { getCheckoutConfig, splitGst } from '../config/checkoutCourses';

function Checkout() {
  const { id, softwareId, planId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Check if this is a software checkout
  const isSoftware = location.pathname.includes('/checkout/software');
  const softwarePlan = location.state?.plan; // Plan details passed from Software page
  const selectedSoftwareId = isSoftware ? (softwareId || location.state?.softwareId) : null;
  const selectedPlanId = isSoftware ? (planId || softwarePlan?.planId || id) : null;

  const [isProcessing, setIsProcessing] = useState(false);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(!isSoftware); // Only load if not software (or if software plan missing)
  const [error, setError] = useState('');
  const [orderData, setOrderData] = useState(null);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone ? user.phone.replace(/\D/g, '').slice(-10) : '',
    billingAddress: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    tradingViewUsername: '',
    batch: '',
    agreeToTerms: false,
  });

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState(null);
  const [promoCodeError, setPromoCodeError] = useState('');
  const [promoCodeLoading, setPromoCodeLoading] = useState(false);

  // Check authentication
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  // Fetch course data (ONLY IF NOT SOFTWARE)
  useEffect(() => {
    if (isSoftware) {
      if (!softwarePlan) {
        // Ideally should fetch plan details if not in state, but for now redirect back
        // or we could hardcode/fetch plans. 
        // For MVP, if state is lost (refresh), we might error.
        // Let's rely on state for now or handle gracefully.
        // If state is lost (refresh), we can still proceed using URL params
        // and let backend validate `softwareId` + `planId`.
        if (selectedSoftwareId && selectedPlanId) {
          setLoading(false);
        } else {
          setError('Invalid plan selected');
          setLoading(false);
        }
      }
      return;
    }

    const fetchCourse = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/courses/${id}`);
        const data = await response.json();

        if (data.success) {
          setCourse(data.data);

          // Check if user already purchased this course
          if (data.data.hasPurchased) {
            setError('You have already purchased this course');
            return;
          }
        } else {
          setError('Course not found');
        }
      } catch (error) {
        console.error('Error fetching course:', error);
        setError('Failed to load course details');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && id) {
      fetchCourse();
    }
  }, [id, isAuthenticated, isSoftware, softwarePlan]);

  // Calculate pricing
  let originalPrice = 0;
  let title = '';
  let description = '';

  if (isSoftware) {
    if (softwarePlan) {
      originalPrice = softwarePlan.price;
      const softwareName = location.state?.softwareTitle || 'Software';
      title = `${softwareName} - ${softwarePlan.name}`;
      description = `Access for ${softwarePlan.duration}`;
    } else {
      // Fallback if refresh
      title = 'Software Plan';
    }
  } else if (course) {
    originalPrice = course.price;
    title = course.title;
    description = 'Lifetime access to all course content';
  }

  const promoDiscount = appliedPromoCode ? appliedPromoCode.discountAmount : 0;
  const discountedPrice = originalPrice - promoDiscount;

  // Course prices include 18% GST. Software plans keep their existing 10% tax.
  const checkoutConfig = !isSoftware && course ? getCheckoutConfig(course.slug) : null;
  const gstSplit = splitGst(discountedPrice, formData.state);
  const softwareTax = Math.round(discountedPrice * 0.1);
  const tax = isSoftware ? softwareTax : gstSplit.gst;
  const total = isSoftware ? discountedPrice + softwareTax : discountedPrice;

  const handleChange = (e) => {
    const value = e.target.name === 'phone'
      ? e.target.value.replace(/\D/g, '').slice(0, 10)
      : e.target.value;

    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handlePromoCodeChange = (e) => {
    setPromoCode(e.target.value.toUpperCase());
    if (promoCodeError) setPromoCodeError('');
  };

  const applyPromoCode = async () => {
    if (!promoCode.trim()) {
      setPromoCodeError('Please enter a promo code');
      return;
    }

    // Disable promo for software for now
    if (isSoftware) {
      setPromoCodeError('Promo codes not applicable on software plans');
      return;
    }

    setPromoCodeLoading(true);
    setPromoCodeError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/promocodes/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code: promoCode,
          courseId: course._id,
          orderValue: originalPrice
        })
      });

      const data = await response.json();

      if (data.success) {
        setAppliedPromoCode(data.data.promoCode);
        setPromoCode('');
      } else {
        setPromoCodeError(data.message);
      }
    } catch (error) {
      setPromoCodeError('Failed to validate promo code');
      console.error('Promo code validation error:', error);
    } finally {
      setPromoCodeLoading(false);
    }
  };

  const removePromoCode = () => {
    setAppliedPromoCode(null);
    setPromoCode('');
    setPromoCodeError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(formData.phone)) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    // Extra fields required by the course type
    const extraFields = {};
    if (!isSoftware && checkoutConfig?.type === 'indicator') {
      if (!formData.tradingViewUsername.trim()) {
        setError('Please enter your TradingView username');
        return;
      }
      extraFields['TradingView username'] = formData.tradingViewUsername.trim();
    }
    if (!isSoftware && checkoutConfig?.type === 'live-batch') {
      if (!formData.batch) {
        setError('Please select a batch');
        return;
      }
      extraFields['Batch'] = formData.batch;
    }

    setIsProcessing(true);

    try {
      // Create order
      const token = localStorage.getItem('token');

      const payload = {
        billingDetails: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: {
            street: formData.billingAddress,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            country: formData.country
          }
        },
        promoCode: appliedPromoCode ? { code: appliedPromoCode.code } : null
      };

      if (isSoftware) {
        payload.planType = selectedPlanId;
        payload.softwareId = selectedSoftwareId;
      } else {
        payload.courseId = course._id;
        payload.extraFields = extraFields;
      }

      const orderResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        throw new Error(orderData.message || 'Failed to create order');
      }

      setOrderData(orderData.data);

      if (!window.Razorpay) {
        throw new Error('Payment gateway failed to load. Please refresh and try again.');
      }

      // Initialize Razorpay
      const options = {
        key: orderData.data.key,
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: BRAND.legalName,
        description: `Payment for ${title}`,
        order_id: orderData.data.razorpayOrderId,
        handler: async function (response) {
          try {
            // Verify payment
            const verifyResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/payments/verify-payment`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: orderData.data.orderId
              })
            });

            const verifyData = await verifyResponse.json();

            if (verifyData.success) {
              setIsProcessing(false);

              const purchaseDetails = {
                title: title,
                orderId: orderData.data.orderId,
                paymentId: response.razorpay_payment_id,
                amount: total
              };

              navigate('/payment-success', {
                replace: true,
                state: { purchaseDetails, type: isSoftware ? 'software' : 'course' }
              });

            } else {
              throw new Error(verifyData.message || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            setError('Payment verification failed. Please contact support.');
            setIsProcessing(false);
          }
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#059669'
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            setError('Payment was cancelled');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Payment error:', error);
      setError(error.message || 'Payment failed. Please try again.');
      setIsProcessing(false);
    }
  };


  // Loading state (show while auth is being checked or course is loading)
  if (isLoading || loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-300 mx-auto mb-4"></div>
          <p className="text-emerald-100">
            {isLoading ? 'Checking authentication...' : 'Loading details...'}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !course && !isSoftware) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center text-white">
        <div className="max-w-md w-full text-center">
          <div className="bg-red-900/40 border border-red-700/60 rounded-2xl p-8">
            <AlertCircle className="text-red-400 mx-auto mb-4" size={48} />
            <h1 className="text-2xl font-bold mb-4 text-white">Error</h1>
            <p className="text-red-200 mb-6">{error}</p>
            <Link
              to="/courses"
              className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-lime-300/40"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // CHECKOUT FORM
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-white">
      <div className="container mx-auto max-w-6xl">
        <Link
          to={isSoftware ? "/software" : "/courses"}
          className="inline-flex items-center space-x-2 text-emerald-200/80 hover:text-lime-300 transition-colors mb-8"
        >
          <ArrowLeft size={20} />
          <span>Back to {isSoftware ? "Software Plans" : "Courses"}</span>
        </Link>

        <h1 className="text-4xl font-bold mb-8">
          <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
            Checkout
          </span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: FORM */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* STEP 1: PERSONAL INFO */}
              <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-xl shadow-black/40">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
                    1
                  </div>
                  Personal Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      placeholder="Rahul"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      placeholder="Sharma"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      placeholder="rahul@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      minLength={10}
                      maxLength={10}
                      pattern="[0-9]{10}"
                      title="Enter a 10-digit phone number"
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      placeholder="9876543210"
                    />
                  </div>
                </div>
              </div>


              {/* STEP 2: BILLING ADDRESS */}
              <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-xl shadow-black/40">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
                    2
                  </div>
                  Billing Address
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      name="billingAddress"
                      value={formData.billingAddress}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-100 mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                        placeholder="Gurugram"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-100 mb-2">
                        State *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                        placeholder="Haryana"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-100 mb-2">
                        Zip Code *
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                        placeholder="10001"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-100 mb-2">
                        Country *
                      </label>
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      >
                        <option value="">Select</option>
                        <option value="US">United States</option>
                        <option value="CA">Canada</option>
                        <option value="UK">United Kingdom</option>
                        <option value="AU">Australia</option>
                        <option value="IN">India</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* COURSE-TYPE EXTRA FIELD */}
              {!isSoftware && checkoutConfig?.type === 'indicator' && (
                <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-xl shadow-black/40">
                  <h2 className="text-2xl font-bold mb-6 text-white">Course Details</h2>
                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      TradingView Username *
                    </label>
                    <input
                      type="text"
                      name="tradingViewUsername"
                      value={formData.tradingViewUsername}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                      placeholder="your_tradingview_username"
                    />
                    <p className="text-xs text-emerald-100/60 mt-2">The indicator will be access-granted to this username.</p>
                  </div>
                </div>
              )}

              {!isSoftware && checkoutConfig?.type === 'live-batch' && (
                <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-xl shadow-black/40">
                  <h2 className="text-2xl font-bold mb-6 text-white">Course Details</h2>
                  <div>
                    <label className="block text-sm font-medium text-emerald-100 mb-2">
                      Select Batch *
                    </label>
                    <select
                      name="batch"
                      value={formData.batch}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors"
                    >
                      <option value="">Select a batch</option>
                      {checkoutConfig.batches.map((batch) => (
                        <option key={batch} value={batch}>{batch}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* PROMO CODE SECTION - ONLY FOR COURSES */}
              {!isSoftware && (
                <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-xl shadow-black/40">
                  <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
                      3
                    </div>
                    Promo Code
                  </h2>

                  {!appliedPromoCode ? (
                    <div className="space-y-4">
                      <div className="flex space-x-3">
                        <div className="flex-1">
                          <input
                            type="text"
                            value={promoCode}
                            onChange={handlePromoCodeChange}
                            placeholder="Enter promo code"
                            className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none transition-colors uppercase"
                            disabled={promoCodeLoading}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={applyPromoCode}
                          disabled={promoCodeLoading || !promoCode.trim()}
                          className="px-6 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-lime-300/40 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                          {promoCodeLoading ? 'Applying...' : 'Apply'}
                        </button>
                      </div>

                      {promoCodeError && (
                        <div className="p-3 bg-red-900/40 border border-red-700/60 rounded-lg">
                          <p className="text-red-200 text-sm">{promoCodeError}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-lime-900/40 border border-lime-700/60 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-lime-300 font-semibold">{appliedPromoCode.code}</p>
                            <p className="text-lime-200 text-sm">{appliedPromoCode.description}</p>
                            <p className="text-lime-200 text-sm">Discount: ₹{appliedPromoCode.discountAmount}</p>
                          </div>
                          <button
                            type="button"
                            onClick={removePromoCode}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* LIFETIME ACCESS & AGREEMENT */}
              <div className="bg-gradient-to-r from-emerald-600/15 to-lime-400/15 border border-emerald-500/40 rounded-lg p-6 mb-6">
                <div className="text-center mb-4">
                  <p className="text-lime-300 font-semibold text-lg">
                    {isSoftware
                      ? "After purchase, you will be redirected to the activation form."
                      : "After purchase, you receive lifetime access to the course."
                    }
                  </p>
                </div>

                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={(e) => setFormData({ ...formData, agreeToTerms: e.target.checked })}
                    className="mt-1 w-4 h-4 text-lime-300 bg-emerald-900/40 border-emerald-700 rounded focus:ring-lime-300 focus:ring-2"
                    required
                  />
                  <label htmlFor="agreeToTerms" className="text-emerald-100/80 text-sm leading-relaxed">
                    ☑️ I have read and agree to the{' '}
                    <Link to="/refund-policy" className="text-lime-300 hover:text-lime-200 underline">
                      Purchase &amp; Access Policy
                    </Link>{' '}
                    &{' '}
                    <Link to="/terms-of-service" className="text-lime-300 hover:text-lime-200 underline">
                      Terms of Service
                    </Link>
                  </label>
                </div>

                <div className="mt-4 p-3 bg-emerald-900/40 border border-emerald-700/60 rounded-lg">
                  <p className="text-emerald-100/70 text-xs leading-relaxed">
                    <strong>Disclaimer:</strong> Results may vary based on individual effort, skills, and consistency. We do not guarantee income, job placement, or specific outcomes.
                  </p>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={isProcessing || !formData.agreeToTerms}
                className="w-full py-4 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-900 rounded-lg font-bold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-lime-300/40 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isProcessing ? (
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
                    Processing Payment...
                  </span>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <Lock size={20} />
                    <span>Complete Purchase - ₹{total.toLocaleString()}</span>
                  </span>
                )}
              </button>
            </form>
          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-6 shadow-xl shadow-black/40">
                <h3 className="text-xl font-bold mb-4 text-white">
                  Order Summary
                </h3>

                <div className="mb-6 pb-6 border-b border-emerald-800/60">
                  <h4 className="font-semibold text-white mb-2">{title}</h4>
                  <p className="text-sm text-emerald-100/70">
                    {description}
                  </p>
                </div>

                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex justify-between text-emerald-100/80">
                    <span>{isSoftware ? 'Plan Price' : 'Course Price'}</span>
                    <span>₹{originalPrice.toLocaleString()}</span>
                  </div>
                  {appliedPromoCode && (
                    <div className="flex justify-between text-lime-300">
                      <span>Promo Discount ({appliedPromoCode.code})</span>
                      <span>-₹{promoDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  {isSoftware ? (
                    <div className="flex justify-between text-emerald-100/80">
                      <span>Tax (10%)</span>
                      <span>₹{tax.toLocaleString()}</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between text-emerald-100/80">
                        <span>Taxable value</span>
                        <span>₹{gstSplit.taxableValue.toLocaleString()}</span>
                      </div>
                      {gstSplit.igst > 0 ? (
                        <div className="flex justify-between text-emerald-100/80">
                          <span>IGST (18%)</span>
                          <span>₹{gstSplit.igst.toLocaleString()}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between text-emerald-100/80">
                            <span>CGST (9%)</span>
                            <span>₹{gstSplit.cgst.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-emerald-100/80">
                            <span>SGST (9%)</span>
                            <span>₹{gstSplit.sgst.toLocaleString()}</span>
                          </div>
                        </>
                      )}
                    </>
                  )}
                  <div className="pt-3 border-t border-emerald-800/60 flex justify-between text-xl font-bold text-white">
                    <span>Total{isSoftware ? '' : ' (incl. GST)'}</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>
                  {!isSoftware && (
                    <p className="text-xs text-emerald-100/60">
                      GST invoice will be emailed to you after payment.
                    </p>
                  )}
                </div>

                {!isSoftware && (promoDiscount > 0 || originalPrice < course.originalPrice) && (
                  <div className="bg-gradient-to-r from-emerald-600/15 to-lime-400/15 border border-emerald-500/40 rounded-lg p-4 mb-4">
                    <p className="text-lime-300 font-semibold text-sm">
                      {promoDiscount > 0
                        ? `Promo discount applied! You're saving ₹${promoDiscount}`
                        : `You're saving ₹${course.originalPrice - originalPrice} (${Math.round(((course.originalPrice - originalPrice) / course.originalPrice) * 100)}%)`
                      }
                    </p>
                  </div>
                )}

                <div className="space-y-2 text-xs text-emerald-100/80">
                  {/* <div className="flex items-center space-x-2">
                    <Shield size={14} className="text-lime-300" />
                    <span>30-day money-back guarantee</span>
                  </div> */}
                  <div className="flex items-center space-x-2">
                    <CheckCircle size={14} className="text-lime-300" />
                    <span>Instant access after payment</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Lock size={14} className="text-lime-300" />
                    <span>Secure encrypted payment</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-emerald-500/10 to-lime-400/10 border border-emerald-500/40 rounded-2xl p-6 shadow-lg shadow-black/30">
                <h4 className="font-semibold text-white mb-3">Need Help?</h4>
                <p className="text-emerald-100/80 text-sm mb-4">
                  Have questions about this course or need assistance with your purchase?
                </p>
                <Link
                  to="/contact"
                  className="block w-full py-3 bg-emerald-900/60 border border-emerald-600 rounded-lg font-semibold text-center text-emerald-100 transition-all duration-300 hover:border-lime-300 hover:bg-emerald-900 hover:scale-[1.02] text-sm"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;

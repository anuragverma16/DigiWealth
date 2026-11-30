import { useState, useRef } from "react";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  Clock,
  CheckCircle,
} from "lucide-react";
import { submitLead, buildWhatsAppLeadUrl } from "../services/leadsApi";
import { BRAND } from "../config/brand";
import SocialLinks from "../components/SocialLinks";

function Contact() {
  const [consent, setConsent] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [waLeadPreview, setWaLeadPreview] = useState(null);
  const submitLockRef = useRef(false);

  const handleChange = (e) => {
    const value =
      e.target.name === "phone"
        ? e.target.value.replace(/\D/g, "").slice(0, 10)
        : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
    if (formError) setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (submitLockRef.current || submitting) return;

    const name = formData.name?.trim() || "";
    const email = formData.email?.trim() || "";
    const phone = formData.phone || "";

    if (name.length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setFormError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!formData.subject) {
      setFormError("Please select a subject.");
      return;
    }
    if (!consent) {
      setFormError("Please tick the consent box so we can reply to you.");
      return;
    }
    if (!formData.message?.trim()) {
      setFormError("Please enter your message.");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const messageBody = [
        `Subject: ${formData.subject}`,
        formData.message.trim(),
      ].join("\n\n");
      await submitLead({
        name,
        phone,
        email,
        source: "contact",
        interest: "",
        message: messageBody,
        city: "",
        consent: true,
      });
      setWaLeadPreview({ name, interest: formData.subject });
      setIsSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setFormError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  // UPDATED CONTACT INFO
  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      detail: "info@digiwealthhq.com",
      subDetail: "We reply within 24 hours",
    },
    {
      icon: Phone,
      title: "Call Us",
      detail: "+91 92899 85183",
      subDetail: "Mon–Sat, 10 AM - 6 PM IST",
    },
    {
      icon: MapPin,
      title: "Visit Us",
      detail: "Digi Wealth Private Limited",
      subDetail: BRAND.office,
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
      {/* HEADER SECTION */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-lime-300/10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
                Contact Us
              </span>
            </h1>

            <p className="text-xl text-emerald-100/80">
              Have questions? We'd love to hear from you. Send us a message and
              we’ll get back shortly.
            </p>
          </div>
        </div>
      </section>

      {/* MAIN SECTION */}
      <section className="px-4 pb-20">
        <div className="container mx-auto max-w-6xl">
          {/* CONTACT INFO CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {contactInfo.map((info, index) => {
              const Icon = info.icon;

              return (
                <div
                  key={index}
                  className="group p-6 bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl hover:border-lime-300/50 transition-all duration-300 hover:scale-105 text-center shadow-lg shadow-black/30"
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-lime-300 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Icon size={28} className="text-emerald-950" />
                  </div>

                  <h3 className="text-lg font-semibold mb-2 text-white">
                    {info.title}
                  </h3>
                  {info.title === "Email Us" ? (
                    <a
                      href="mailto:info@digiwealthhq.com"
                      className="text-lime-300 font-medium mb-1 hover:text-lime-200 transition-colors block break-all"
                    >
                      {info.detail}
                    </a>
                  ) : info.title === "Call Us" ? (
                    <a
                      href="tel:+919289985183"
                      className="text-lime-300 font-medium mb-1 hover:text-lime-200 transition-colors block"
                    >
                      {info.detail}
                    </a>
                  ) : info.title === "Visit Us" ? (
                    <a
                      href="https://maps.google.com/?q=Unit+716,+ILD+Trade+Centre,+Sector+47,+Gurugram+122018"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lime-300 font-medium mb-1 hover:text-lime-200 transition-colors block"
                    >
                      {info.detail}
                    </a>
                  ) : (
                    <p className="text-lime-300 font-medium mb-1">
                      {info.detail}
                    </p>
                  )}
                  <p className="text-emerald-200/80 text-sm">
                    {info.subDetail}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* CONTACT FORM */}
            <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-8 shadow-xl shadow-black/40">
              <h2 className="text-3xl font-bold mb-6 text-white">
                Send Us a Message
              </h2>

              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-20 h-20 bg-lime-300/20 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="text-lime-300" size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Message Sent!
                  </h3>
                  <p className="text-emerald-200/80 text-center mb-4">
                    Thank you! We'll get back to you within 24 hours.
                  </p>
                  {waLeadPreview && (
                    <a
                      href={buildWhatsAppLeadUrl(waLeadPreview)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-lg bg-[#25D366] px-6 py-3 font-semibold text-white hover:opacity-95"
                    >
                      Continue on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setWaLeadPreview(null);
                    }}
                    className="mt-6 text-sm text-lime-300 hover:text-lime-200 underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-emerald-200 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Rahul Sharma"
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none"
                    />
                  </div>

                  {/* Email + Phone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-200 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="rahul@example.com"
                        className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-200 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="9876543210"
                        className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium text-emerald-200 mb-2"
                    >
                      Subject *
                    </label>

                    <div className="relative">
                      <select
                        id="subject"
                        name="subject"
                        required
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full appearance-none px-4 py-3 pr-10
                 bg-emerald-950 border border-emerald-700
                 rounded-lg text-emerald-100 cursor-pointer
                 outline-none hover:border-emerald-500
                 focus:border-lime-300 focus:ring-2
                 focus:ring-lime-300/20 transition-all duration-200"
                      >
                        <option
                          value=""
                          hidden
                          className="bg-emerald-950 text-emerald-200"
                        >
                          Select a Subject
                        </option>

                        <option
                          value="Course Inquiry"
                          className="bg-emerald-950 text-white"
                        >
                          Course Inquiry
                        </option>
                        <option
                          value="Trading Tools / Indicators"
                          className="bg-emerald-950 text-white"
                        >
                          Trading Tools / Indicators
                        </option>
                        <option
                          value="Algo Trading Setup"
                          className="bg-emerald-950 text-white"
                        >
                          Algo Trading Setup
                        </option>
                        <option
                          value="Book a Call / Appointment"
                          className="bg-emerald-950 text-white"
                        >
                          Book a Call / Appointment
                        </option>
                        <option
                          value="Customer Support"
                          className="bg-emerald-950 text-white"
                        >
                          Customer Support
                        </option>
                        <option
                          value="Payment / Refund"
                          className="bg-emerald-950 text-white"
                        >
                          Payment / Refund
                        </option>
                        <option
                          value="Complaint / Grievance"
                          className="bg-emerald-950 text-white"
                        >
                          Complaint / Grievance
                        </option>
                        <option
                          value="Other"
                          className="bg-emerald-950 text-white"
                        >
                          Other
                        </option>
                      </select>

                      {/* Custom dropdown arrow */}
                      <svg
                        className="absolute right-4 top-1/2 -translate-y-1/2
                 w-5 h-5 text-lime-300 pointer-events-none"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m6 9 6 6 6-6"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-sm font-medium text-emerald-200 mb-2">
                      Message *
                    </label>
                    <textarea
                      rows="5"
                      name="message"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us how we can help you..."
                      className="w-full px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white focus:border-lime-300 resize-none"
                    />
                  </div>

                  <label
                    htmlFor="contact-consent"
                    className="flex items-start gap-3 text-sm leading-relaxed text-emerald-100/80"
                  >
                    <input
                      id="contact-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-emerald-700"
                    />
                    <span>
                      I agree that Digi Wealth may reply to me by phone,
                      WhatsApp or email, as described in the{" "}
                      <a
                        href="/privacy-policy"
                        className="text-lime-300 underline"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>

                  {formError && (
                    <div className="p-3 rounded-lg border border-red-500/60 bg-red-900/30 text-red-200 text-sm">
                      {formError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group w-full px-8 py-4 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 font-semibold rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-300/40 flex items-center justify-center space-x-2 disabled:opacity-60 disabled:hover:scale-100"
                  >
                    <span>{submitting ? "Sending…" : "Send Message"}</span>
                    <Send
                      size={18}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </button>
                </form>
              )}
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="space-y-6">
              {/* Quick Support */}
              <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700 rounded-2xl p-8 shadow-xl">
                <h3 className="text-2xl font-bold mb-4 text-white">
                  Quick Support
                </h3>
                <p className="text-emerald-100/80 mb-6">
                  Need immediate help? Contact us directly on WhatsApp.
                </p>

                <a
                  href="https://wa.me/919289985183"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full px-6 py-4 bg-lime-300 hover:bg-emerald-300 text-emerald-900 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-lime-300/30 flex items-center justify-center space-x-2"
                >
                  <MessageCircle size={20} />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              {/* Follow Us */}
              <div className="mt-8 rounded-2xl border border-emerald-800/60 bg-emerald-950/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-white">
                  Follow Digi Wealth
                </h3>
                <SocialLinks variant="card" />
              </div>

              {/* Business Hours */}
              <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700 rounded-2xl p-8 shadow-xl">
                <Clock size={32} className="text-lime-300 mb-4" />
                <h3 className="text-2xl font-bold mb-4 text-white">
                  Business Hours
                </h3>

                <div className="space-y-3 text-emerald-100/80">
                  <div className="flex justify-between">
                    <span>Monday - Friday</span>
                    <span className="text-lime-300">10:00 AM - 6:00 PM</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Saturday</span>
                    <span className="text-lime-300">10:00 AM - 4:00 PM</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Sunday</span>
                    <span className="text-emerald-500">Closed</span>
                  </div>
                </div>

                <p className="text-emerald-200/50 text-sm mt-4">
                  All times are in India Standard Time (IST)
                </p>
              </div>

              {/* Orientation Box */}
              <div className="bg-gradient-to-r from-emerald-400/20 to-lime-300/20 border border-emerald-500/40 rounded-2xl p-6 shadow-lg">
                <h3 className="text-lg font-bold mb-2 text-white">
                  Book a Free Orientation
                </h3>
                <p className="text-emerald-100/80 text-sm mb-4">
                  Request a free orientation to learn more about our courses and
                  software.
                </p>

                <a
                  href="https://wa.me/919289985183?text=Hi%2C%20I%20would%20like%20to%20book%20a%20free%20orientation%20session."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-6 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-900 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-lime-300/40 text-center"
                >
                  Schedule Now
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;

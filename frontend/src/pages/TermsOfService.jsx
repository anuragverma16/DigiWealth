function TermsOfService() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 bg-gradient-to-b from-[#001E1A] to-[#000F0D] text-emerald-100">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
          Terms of Service
        </h1>

        <p className="text-emerald-200/80 mb-6">
          By accessing Digi Wealth and purchasing our courses, you agree to the terms outlined below.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">1. Use of Service</h2>
        <p className="text-emerald-200/70 mb-4">
          You agree not to misuse or redistribute any content, videos, or material provided by Digi Wealth.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">2. Intellectual Property</h2>
        <p className="text-emerald-200/70 mb-4">
          All course content, logos, branding, and educational resources belong solely to Digi Wealth.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">3. Payment & Access</h2>
        <p className="text-emerald-200/70 mb-4">
          After purchase, you receive lifetime access to the course unless stated otherwise.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">4. Prohibited Activities</h2>
        <ul className="list-disc ml-6 text-emerald-200/70 space-y-2">
          <li>Sharing login credentials</li>
          <li>Copying or reselling course material</li>
          <li>Using our services for illegal purposes</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">5. Contact</h2>
        <p className="text-emerald-200/70">
          For any concerns, reach out at<br />
          <a
            href="mailto:info@digiwealthhq.com"
            className="text-lime-300 hover:text-lime-200 underline underline-offset-2 break-all"
          >
            info@digiwealthhq.com
          </a>
        </p>

      </div>
    </div>
  );
}

export default TermsOfService;

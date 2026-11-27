function PrivacyPolicy() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 bg-gradient-to-b from-[#001E1A] to-[#000F0D] text-emerald-100">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
          Privacy Policy
        </h1>

        <p className="text-emerald-200/80 mb-6">
          At Digi Wealth Private Limited, we value your privacy and are committed
          to protecting your personal information. This policy explains how we collect, use, 
          and safeguard your data.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">Information We Collect</h2>
        <p className="text-emerald-200/70 mb-4">
          We collect personal information such as your name, email, phone number, payment details,
          and course activity when you interact with our platform.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">How We Use Your Information</h2>
        <ul className="list-disc ml-6 text-emerald-200/70 space-y-2">
          <li>To provide course access and support</li>
          <li>To improve our services and user experience</li>
          <li>To send updates, reminders, and promotional offers</li>
          <li>To comply with legal obligations</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">Data Security</h2>
        <p className="text-emerald-200/70 mb-4">
          We use advanced security systems and encryption to keep your data secure.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">Third-Party Services</h2>
        <p className="text-emerald-200/70 mb-4">
          We may share data with trusted partners such as payment gateways, analytics tools, 
          and communication services strictly for operational purposes.
        </p>

        <h2 className="text-2xl font-semibold mt-8 mb-3 text-lime-300">Contact Us</h2>
        <p className="text-emerald-200/70">
          If you have questions regarding this Privacy Policy, contact us at:<br />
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

export default PrivacyPolicy;

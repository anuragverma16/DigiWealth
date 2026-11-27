function RefundPolicy() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 bg-gradient-to-b from-[#001E1A] to-[#000F0D] text-emerald-100">
      <article className="max-w-5xl mx-auto">
        <header className="mb-8 md:mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent leading-tight">
            Purchase &amp; Access Policy
          </h1>
          <p className="text-base sm:text-lg text-emerald-200/80 max-w-3xl">
            This policy explains how purchases, digital access, and subscriptions work for Digi Wealth
            products and services. Please read it carefully before completing any payment.
          </p>
        </header>

        <section className="mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mt-2 mb-3 text-lime-300">
            Nature of our products
          </h2>
          <p className="text-emerald-200/70 text-sm sm:text-base leading-relaxed mb-4">
            Digi Wealth offers digital education, software access, and related services. Once access is
            granted or credentials are delivered, the product is considered consumed in line with
            industry practice for digital goods and intellectual property.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mt-2 mb-3 text-lime-300">
            No refunds &amp; no cancellations
          </h2>
          <p className="text-emerald-200/70 text-sm sm:text-base leading-relaxed mb-4">
            All sales are final. Payments are{' '}
            <strong className="text-emerald-100 font-semibold">non-refundable</strong> and{' '}
            <strong className="text-emerald-100 font-semibold">non-cancellable</strong> once
            processed. This applies to courses, software plans, bundles, promotional pricing, and any
            add-on or upgrade, unless a mandatory legal exception applies in your jurisdiction.
          </p>
          <ul className="list-disc ml-5 sm:ml-6 text-emerald-200/70 space-y-2 text-sm sm:text-base">
            <li>We do not provide refunds for change of mind, lack of time, or unused access.</li>
            <li>Technical or access issues are handled through support; resolution does not imply a refund.</li>
            <li>Sharing accounts, breaching our Terms of Service, or misuse may result in access suspension without refund.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mt-2 mb-3 text-lime-300">
            Access duration
          </h2>
          <p className="text-emerald-200/70 text-sm sm:text-base leading-relaxed">
            Access length (for example lifetime course access or time-bound software plans) is
            stated at checkout and in your order confirmation. Expired software subscriptions must be
            renewed separately; prior periods are not credited or refunded.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mt-2 mb-3 text-lime-300">
            Pricing &amp; changes
          </h2>
          <p className="text-emerald-200/70 text-sm sm:text-base leading-relaxed">
            We may update prices, inclusions, or platform features. Your purchase is locked to the
            terms and description shown at the time of payment. Future price changes do not affect
            past purchases and do not create entitlement to a refund or partial credit.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mt-2 mb-3 text-lime-300">
            Support &amp; contact
          </h2>
          <p className="text-emerald-200/70 text-sm sm:text-base leading-relaxed mb-4">
            For billing questions, access problems, or activation help, contact our support team. We
            aim to respond as soon as possible during business hours.
          </p>
          <p className="text-emerald-200/70 text-sm sm:text-base">
            Email:{' '}
            <a
              href="mailto:info@digiwealthhq.com"
              className="text-lime-300 hover:text-lime-200 underline underline-offset-2 break-all"
            >
              info@digiwealthhq.com
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mt-2 mb-3 text-lime-300">
            General inquiries
          </h2>
          <p className="text-emerald-200/70 text-sm sm:text-base leading-relaxed">
            For other questions about Digi Wealth, you may also write to{' '}
            <a
              href="mailto:info@digiwealthhq.com"
              className="text-lime-300 hover:text-lime-200 underline underline-offset-2 break-all"
            >
              info@digiwealthhq.com
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}

export default RefundPolicy;

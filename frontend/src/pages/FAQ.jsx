import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqCategories = [
    {
      category: 'General Questions',
      faqs: [
        {
          question: 'What is Digi Wealth?',
          answer:
            'Digi Wealth is a premium online trading education platform that provides comprehensive courses on stock market trading, technical analysis, risk management, and more. We help aspiring traders develop the skills and knowledge needed to trade successfully in financial markets.',
        },
        {
          question: 'Who are the courses designed for?',
          answer:
            'Our courses are designed for traders of all levels—from complete beginners to experienced traders looking to refine their strategies.',
        },
        {
          question: 'Do I need prior trading experience?',
          answer:
            'No prior experience is required for beginner courses. Advanced courses may require basic market understanding.',
        },
        {
          question: 'How long do I have access to the courses?',
          answer:
            'Once you enroll, you get lifetime access to all materials—including future updates.',
        },
      ],
    },

    {
      category: 'Course & Content',
      faqs: [
        {
          question: 'What is included in the courses?',
          answer:
            'Video lessons, downloadable resources, templates, practical exercises, community access, and more. Premium courses include mentorship and live sessions.',
        },
        {
          question: 'Can I download the course materials?',
          answer:
            'PDFs and resources are downloadable, but videos remain streaming-only.',
        },
        {
          question: 'How often is the content updated?',
          answer:
            'We update content regularly based on market changes. All updates are free for enrolled students.',
        },
        {
          question: 'Is there live support or mentorship?',
          answer:
            'Yes! Premium students get mentorship and live sessions. All students get community access.',
        },
      ],
    },

    {
      category: 'Payment & Refunds',
      faqs: [
        {
          question: 'What payment methods do you accept?',
          answer:
            'We accept major credit/debit cards and PayPal. All transactions are secure.',
        },
        {
          question: 'Is there a money-back guarantee?',
          answer:
            'All purchases are non-refundable. Please read our Purchase & Access Policy before buying, and contact '+ 'the Digi Wealth team if you face an access problem.',
        },
        {
          question: 'Are there any hidden fees?',
          answer:
            'No hidden fees. One-time payment, lifetime access.',
        },
        {
          question: 'Do you offer payment plans?',
          answer:
            'We offer one-time payment currently. Contact support for installment options for premium courses.',
        },
      ],
    },

    {
      category: 'Technical & Access',
      faqs: [
        {
          question: 'What devices can I use?',
          answer:
            'Our platform works on all devices—PC, laptop, tablet, and mobile.',
        },
        {
          question: 'Do I need special software?',
          answer:
            'For courses: No special software is required. You only need a browser to access our platform. Any software mentioned is for educational purposes only and not provided by us.',
        },
        {
          question: 'What if I encounter technical issues?',
          answer:
            'Our support is available via email, WhatsApp, and live chat during business hours.',
        },
        {
          question: 'Can I access courses offline?',
          answer:
            'Videos require internet, but PDFs/resources can be downloaded for offline use.',
        },
      ],
    },

    {
      category: 'Certification & Career',
      faqs: [
        {
          question: 'Will I receive a certificate?',
          answer:
            'We do not focus on certificates. Our emphasis is on building practical understanding, analytical thinking, and real-world application of research-driven frameworks.',
        },
        {
          question: 'Are certificates recognized?',
          answer:
            'We do not issue formal certificates or claim external recognition. Our focus is on developing analytical ability, structured thinking, and practical application of research-driven frameworks, rather than credentials.',
        },
        {
          question: 'Do you provide job placement assistance?',
          answer:
            'We do not offer job placement or employment guarantees. Our work is intended for individuals seeking to develop independent market skills. Educational material may be shared from time to time.',
        },
        {
          question: 'Can I become a professional trader?',
          answer:
            'Our work provides a structured foundation and analytical perspective, but becoming a professional trader requires consistent practice, risk discipline, capital management, and real-market experience. Results vary based on individual execution and commitment.',
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">

      {/* HEADER SECTION */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-lime-300/10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <HelpCircle className="mx-auto mb-6 text-lime-300" size={48} />

            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
                Frequently Asked Questions
              </span>
            </h1>

            <p className="text-xl text-emerald-100/80">
              Find answers to common questions about our courses, platform, and services
            </p>
          </div>
        </div>
      </section>

      {/* FAQ CONTENT */}
      <section className="px-4 pb-20">
        <div className="container mx-auto max-w-4xl">

          {faqCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-12">

              <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                <div className="w-2 h-8 bg-gradient-to-b from-emerald-300 to-lime-300 rounded-full mr-3" />
                {category.category}
              </h2>

              <div className="space-y-4">
                {category.faqs.map((faq, faqIndex) => {
                  const globalIndex = categoryIndex * 100 + faqIndex;
                  const isOpen = openIndex === globalIndex;

                  return (
                    <div
                      key={globalIndex}
                      className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl overflow-hidden hover:border-lime-300/50 transition-colors shadow-lg shadow-black/20"
                    >
                      <button
                        onClick={() => setOpenIndex(isOpen ? -1 : globalIndex)}
                        className="w-full flex items-center justify-between p-6 text-left hover:bg-emerald-900/30 transition-colors"
                      >
                        <span className="text-lg font-semibold text-white pr-4">
                          {faq.question}
                        </span>

                        {isOpen ? (
                          <ChevronUp size={24} className="text-lime-300" />
                        ) : (
                          <ChevronDown size={24} className="text-emerald-200" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-6 pb-6">
                          <p className="text-emerald-100/80 leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          ))}

          {/* SUPPORT BOX */}
          <div className="mt-16 p-8 bg-gradient-to-r from-emerald-300/20 to-lime-300/20 border border-emerald-500/40 rounded-2xl text-center shadow-lg shadow-black/20">

            <MessageCircle className="mx-auto mb-4 text-lime-300" size={40} />

            <h3 className="text-2xl font-bold mb-3 text-white">Still Have Questions?</h3>
            <p className="text-emerald-100/80 mb-6">
              Can't find the answer you're looking for? Our support team is here to help.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">

              <Link
                to="/contact"
                className="px-8 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-lime-300/40"
              >
                Contact Support
              </Link>

              <a
                href="https://wa.me/919289985183"
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-3 bg-emerald-700 hover:bg-emerald-600 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-500/40"
              >
                WhatsApp Us
              </a>

            </div>
          </div>

        </div>
      </section>
    </div>
  );
}

export default FAQ;

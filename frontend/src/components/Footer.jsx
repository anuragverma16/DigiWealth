import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand';
import SocialLinks from './SocialLinks';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  Send,
} from 'lucide-react';

function Footer() {
  const currentYear = new Date().getFullYear();


  return (
    <footer className="bg-gradient-to-b from-[#001E1A] via-[#002821] to-[#000F0D] border-t border-emerald-900/50">
      <div className="container mx-auto px-4 py-12">

        {/* GRID SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* LOGO + SOCIAL LINKS */}
          <div>
           <Link to="/" className="flex items-center space-x-3 group">
          
              <img
                src={BRAND.footerLogo}
                alt={`${BRAND.name} logo`}
                height="46"
                className="h-36 w-auto object-contain"
              />
          </Link>

            <p className="text-emerald-100/70 text-sm mb-4 leading-relaxed">
              Online education and trading software from Digi Wealth. Learn at your own pace.
            </p>

            <SocialLinks variant="footer" />
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-lime-300">Quick Links</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2">
              <Link
                to="/"
                className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
              >
                Home
              </Link>
              <Link
                to="/about"
                className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
              >
                Contact
              </Link>
              <Link
                to="/courses"
                className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
              >
                Courses
              </Link>
              <Link
                to="/faq"
                className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
              >
                FAQs
              </Link>
              <Link
                to="/blog"
                className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
              >
                Blog
              </Link>
            </div>
          </div>

          {/* COURSES */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-lime-300">Courses</h3>
            <ul className="space-y-2">
              {[
                'Stock Market Mastery',
                'Technical Analysis Pro',
                'Options Trading',
                'Risk Management',
              ].map((course, index) => (
                <li key={index}>
                  <Link
                    to="/courses"
                    className="text-emerald-100/70 hover:text-lime-300 transition-colors text-sm"
                  >
                    {course}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CONTACT INFORMATION */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-lime-300">Contact Info</h3>
            <ul className="space-y-4">

              {/* Address */}
              <li className="flex items-start space-x-3 text-emerald-100/80 text-sm leading-relaxed">
                <MapPin size={18} className="mt-0.5 text-lime-300" />
                <span>
                  {BRAND.legalName}, <br />
                  {BRAND.office}
                </span>
              </li>

              {/* Phone */}
              <li className="flex items-start space-x-3 text-emerald-100/80 text-sm">
                <Phone size={18} className="mt-0.5 text-lime-300" />
                <a href={`tel:+${BRAND.whatsappNumber}`} className="hover:text-lime-300 transition-colors">WhatsApp / Mobile: {BRAND.whatsappDisplay}</a>
              </li>

              {/* Email */}
              <li className="flex items-start space-x-3 text-emerald-100/80 text-sm leading-relaxed">
                <Mail size={18} className="mt-0.5 text-lime-300" />
                <a
                  href={`mailto:${BRAND.email}`}
                  className="hover:text-lime-300 transition-colors break-all"
                >
                  {BRAND.email}
                </a>
              </li>

            </ul>
          </div>

        </div>

        {/* DISCLAIMER SECTION */}
        <div className="border-t border-emerald-800/60 pt-8">
          <div className="bg-gradient-to-r from-emerald-600/10 to-lime-500/10 border border-emerald-500/30 rounded-lg p-5 mb-6 shadow-md shadow-black/20">
            <h4 className="text-lime-300 font-semibold mb-2 text-sm">Important Disclaimer</h4>
            <p className="text-emerald-100/70 text-xs leading-relaxed mb-3">
              Results vary based on individual effort, practice, and market conditions. We do not guarantee profits or income.
            </p>
            <p className="text-emerald-100/70 text-xs leading-relaxed">
              Trading and investing involve significant financial risk. Past performance is not indicative of future results. Digi Wealth provides educational content only and does not provide financial or investment advice. Always consult with a licensed financial advisor before making investment decisions.
            </p>
          </div>

          {/* COPYRIGHT + POLICY LINKS */}
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-emerald-100/60">
            <p>&copy; {currentYear} Digi Wealth. All rights reserved.</p>

            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="/privacy-policy" className="hover:text-lime-300 transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms-of-service" className="hover:text-lime-300 transition-colors">
                Terms of Service
              </Link>
              <Link to="/refund-policy" className="hover:text-lime-300 transition-colors">
                Purchase &amp; Access Policy
              </Link>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
}

export default Footer;

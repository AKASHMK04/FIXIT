import { Link } from 'react-router-dom';
import { Wrench, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E2E8F0] text-[#475569]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 text-[#0F172A] font-semibold text-lg mb-3">
              <span className="w-8 h-8 rounded-lg bg-[#4F46E5] text-white flex items-center justify-center">
                <Wrench className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>FixIt</span>
            </Link>
            <p className="text-sm text-[#64748B] leading-relaxed mb-5">
              Minimal, dependable home service marketplace connecting homeowners with verified local specialists across India.
            </p>
            <div className="flex items-center gap-2">
              {[
                { href: '#social-facebook', label: 'FixIt on Facebook', icon: Facebook },
                { href: '#social-twitter', label: 'FixIt on Twitter', icon: Twitter },
                { href: '#social-instagram', label: 'FixIt on Instagram', icon: Instagram },
                { href: '#social-linkedin', label: 'FixIt on LinkedIn', icon: Linkedin },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="p-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EEF2FF] hover:text-[#4F46E5] hover:border-[#E0E7FF] text-[#64748B] transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#0F172A] uppercase tracking-wider mb-4">Services</h2>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/services?category=Plumbing" className="hover:text-[#4F46E5] transition-colors">Plumbing</Link></li>
              <li><Link to="/services?category=Electrical+Services" className="hover:text-[#4F46E5] transition-colors">Electrical Services</Link></li>
              <li><Link to="/services?category=Home+Cleaning" className="hover:text-[#4F46E5] transition-colors">Home Cleaning</Link></li>
              <li><Link to="/services?category=AC+Repair" className="hover:text-[#4F46E5] transition-colors">AC Repair</Link></li>
              <li><Link to="/services?category=Appliance+Repair" className="hover:text-[#4F46E5] transition-colors">Appliance Repair</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#0F172A] uppercase tracking-wider mb-4">Platform</h2>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/#about-fixit" className="hover:text-[#4F46E5] transition-colors">About FixIt</a></li>
              <li><a href="/#how-it-works" className="hover:text-[#4F46E5] transition-colors">How It Works</a></li>
              <li><Link to="/register/professional" className="hover:text-[#4F46E5] transition-colors">Become a Professional</Link></li>
              <li><a href="/#terms" className="hover:text-[#4F46E5] transition-colors">Terms and Conditions</a></li>
              <li><a href="/#privacy" className="hover:text-[#4F46E5] transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#0F172A] uppercase tracking-wider mb-4">Contact</h2>
            <ul className="space-y-3 text-sm text-[#475569]">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>support@fixit.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>+91 80 4123 9000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Indiranagar, Bengaluru, Karnataka 560038</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>&copy; {new Date().getFullYear()} FixIt Service Marketplace. All rights reserved.</p>
          <p>Bookings display estimated pricing only. No online payment required.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

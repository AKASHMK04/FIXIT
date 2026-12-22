import { Link } from 'react-router-dom';
import { Wrench, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2.5 text-white font-bold text-xl mb-3">
              <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
                <Wrench className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>FixIt</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Trusted home service marketplace connecting homeowners with verified plumbing, electrical, cleaning, and repair professionals across India.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#social-facebook"
                aria-label="FixIt on Facebook"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#social-twitter"
                aria-label="FixIt on Twitter"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#social-instagram"
                aria-label="FixIt on Instagram"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#social-linkedin"
                aria-label="FixIt on LinkedIn"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Services</h2>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/services?category=Plumbing" className="hover:text-white">Plumbing</Link></li>
              <li><Link to="/services?category=Electrical+Services" className="hover:text-white">Electrical Services</Link></li>
              <li><Link to="/services?category=Home+Cleaning" className="hover:text-white">Home Cleaning</Link></li>
              <li><Link to="/services?category=AC+Repair" className="hover:text-white">AC Repair</Link></li>
              <li><Link to="/services?category=Appliance+Repair" className="hover:text-white">Appliance Repair</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Platform</h2>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/#about-fixit" className="hover:text-white">About FixIt</a></li>
              <li><a href="/#how-it-works" className="hover:text-white">How It Works</a></li>
              <li><Link to="/register/professional" className="hover:text-white">Become a Professional</Link></li>
              <li><a href="/#terms" className="hover:text-white">Terms and Conditions</a></li>
              <li><a href="/#privacy" className="hover:text-white">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Contact</h2>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <span>support@fixit.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <span>+91 80 4123 9000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Indiranagar, Bengaluru, Karnataka 560038</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} FixIt Service Marketplace. All rights reserved.</p>
          <p>Bookings show estimated service pricing. No online payment required.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

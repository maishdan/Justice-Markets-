import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, MapPin, Phone, Mail, Globe } from "lucide-react";
import { TooltipProvider } from "./ui/tooltip";

const Footer = () => {
  return (
    <TooltipProvider>
    <footer className="bg-white text-zinc-900 border-t-2 border-emerald-200 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand & Mission */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 shrink-0 group">
                <div className="absolute inset-0 rounded-full bg-emerald-500 opacity-20 animate-ping" />
                <img src="/n logo.png" alt="Justice Markets Kenya Logo" className="h-10 w-10 object-contain relative z-10 transition-transform duration-300 group-hover:scale-110" />
              </div>
              <h4 className="text-xl font-extrabold tracking-tight text-emerald-700">JUSTICE MARKETS KENYA</h4>
            </div>
            <p className="text-zinc-600 leading-relaxed text-sm">
              Driving excellence across Africa and beyond. Built by <span className="font-semibold text-emerald-700">My World Africa</span>. We provide premium marketplace solutions, car sales, direct user advertisements, and strategic asset financing.
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-emerald-50 shadow-sm border border-emerald-200 hover:text-emerald-700 transition-colors rounded-lg">
                <Facebook className="w-5 h-5 text-emerald-700" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-emerald-50 shadow-sm border border-emerald-200 hover:text-emerald-700 transition-colors rounded-lg">
                <Twitter className="w-5 h-5 text-emerald-700" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-emerald-50 shadow-sm border border-emerald-200 hover:text-emerald-700 transition-colors rounded-lg">
                <Instagram className="w-5 h-5 text-emerald-700" />
              </a>
            </div>
          </div>

          {/* Navigation / Market */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 text-emerald-700">Market</h4>
            <ul className="grid grid-cols-1 gap-3 text-sm">
              <li><Link to="/catalogue" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Vehicle Inventory</Link></li>
              <li><Link to="/catalogue" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Electronics & Phones</Link></li>
              <li><Link to="/catalogue" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Property & Houses</Link></li>
              <li><Link to="/catalogue" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Fashion & Apparel</Link></li>
              <li><Link to="/catalogue" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Spare Parts & Rims</Link></li>
            </ul>
          </div>

          {/* Support & Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 text-emerald-700">Support & Actions</h4>
            <ul className="grid grid-cols-1 gap-3 text-sm">
              <li><Link to="/help-support" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Support & FAQs</Link></li>
              <li><Link to="/catalogue" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Sell and Buy</Link></li>
              <li><Link to="/auth" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Register / Login</Link></li>
              <li><Link to="/terms-of-use" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Terms and Conditions</Link></li>
              <li><Link to="/privacy-policy" className="text-zinc-600 hover:text-emerald-700 transition-colors font-medium">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Business Card */}
          <div className="bg-emerald-50/50 p-6 shadow-sm border border-emerald-200 space-y-4 rounded-xl">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-2 text-emerald-700">Primary Reach</h4>
            <div className="flex items-start gap-3 text-left w-full text-zinc-700">
              <MapPin className="w-5 h-5 text-emerald-700 mt-1 shrink-0" />
              <div>
                <p className="font-bold">Headquarters</p>
                <p className="text-xs text-zinc-600">Muthithi Rd, Westlands<br/>Nairobi, Kenya</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-zinc-700">
              <Phone className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <p className="font-bold">Main Sales Line</p>
                <p className="text-xs text-zinc-600">0751 555 544</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-zinc-700">
              <Mail className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <p className="font-bold">General Email</p>
                <p className="text-xs text-zinc-600 truncate">info@justiceultimateautomobiles.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-emerald-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-zinc-600">
            <p className="text-center md:text-left">
              © 2026 Justice Markets Kenya. All rights reserved. Terms of Use & Privacy Policy apply.
            </p>

            <p className="text-center md:text-right italic flex items-center justify-center md:justify-end gap-1">
              Powered by <a href="https://myworldafric.vercel.app" target="_blank" rel="noopener noreferrer" className="text-orange-500 font-bold not-italic hover:underline">My World Africa</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
    </TooltipProvider>
  );
};

export default Footer;

import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Search, Clock, X, Headphones, Smartphone, Music2, Star, Heart } from "lucide-react";
import BrandMarquee from "./BrandMarquee";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import MobileAppDownload from "./MobileAppDownload";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  getRecentSearches,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} from "@/lib/recentSearches";

const Footer = () => {
  const navigate = useNavigate();
  const [footerSearch, setFooterSearch] = useState("");
  const [recent, setRecent] = useState<string[]>(() => getRecentSearches("catalogue"));
  const [showRecent, setShowRecent] = useState(false);

  const submitSearch = (term: string) => {
    const q = term.trim();
    if (q) {
      addRecentSearch(q, "catalogue");
      setRecent(getRecentSearches("catalogue"));
    }
    navigate(q ? `/catalogue?search=${encodeURIComponent(q)}` : "/catalogue");
    setShowRecent(false);
  };

  const handleFooterSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(footerSearch);
  };

  return (
    <TooltipProvider>
    <footer className="bg-zinc-50 dark:bg-zinc-950 border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand & Mission */}
          <div className="space-y-6">
            <h4 className="text-xl font-bold tracking-tight text-red-600">ULTIMATE PLATINUM</h4>
            <p className="text-muted-foreground leading-relaxed">
              Driving excellence across Africa and beyond. We provide premium automotive acquisition solutions,
              global sourcing, and strategic asset financing for the discerning client.
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/UCM.LTD" target="_blank" rel="noopener noreferrer" className="p-2 bg-white dark:bg-zinc-900 shadow-sm border border-border hover:text-red-600 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-white dark:bg-zinc-900 shadow-sm border border-border hover:text-red-600 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-white dark:bg-zinc-900 shadow-sm border border-border hover:text-red-600 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.tiktok.com/@ultimateplatinumcars?_r=1&_t=ZS-976ZdS3k0y0" target="_blank" rel="noopener noreferrer" className="p-2 bg-white dark:bg-zinc-900 shadow-sm border border-border hover:text-red-600 transition-colors">
                <Music2 className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Explore Archive</h4>
            <ul className="grid grid-cols-1 gap-3">
              <li><Link to="/catalogue" className="text-muted-foreground hover:text-red-600 transition-colors">Vehicle Inventory</Link></li>
              <li><Link to="/trade-in" className="text-muted-foreground hover:text-red-600 transition-colors">Trade-In Service</Link></li>
              <li><Link to="/asset-finance" className="text-muted-foreground hover:text-red-600 transition-colors">Asset Financing</Link></li>
              <li><Link to="/rental-catalogue" className="text-muted-foreground hover:text-red-600 transition-colors">Premium Rentals</Link></li>
              <li><Link to="/blogs" className="text-muted-foreground hover:text-red-600 transition-colors">News & Reviews</Link></li>
              <li><Link to="/contact" className="text-muted-foreground hover:text-red-600 transition-colors">Direct Contact</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Client Support</h4>
            <ul className="grid grid-cols-1 gap-3">
              <li><Link to="/faqs" className="text-muted-foreground hover:text-red-600 transition-colors">General FAQs</Link></li>
              <li><Link to="/help-support" className="text-muted-foreground hover:text-red-600 transition-colors">Technical Help</Link></li>
              <li><Link to="/terms-of-use" className="text-muted-foreground hover:text-red-600 transition-colors">Terms of Use</Link></li>
              <li><Link to="/privacy-policy" className="text-muted-foreground hover:text-red-600 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/cookie-policy" className="text-muted-foreground hover:text-red-600 transition-colors">Cookie Management</Link></li>
            </ul>
          </div>

          {/* Contact Business Card */}
          <div className="bg-white dark:bg-zinc-900 p-6 shadow-sm border border-border space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-2">Primary Reach</h4>
            <button
              onClick={() => window.open("https://maps.app.goo.gl/NjCJ26T5KXCEZVrM9", "_blank")}
              className="flex items-start gap-3 text-left w-full hover:text-red-600 transition-colors group"
            >
              <MapPin className="w-5 h-5 text-red-600 mt-1" />
              <div>
                <p className="font-bold">Headquarters</p>
                <p className="text-xs text-muted-foreground group-hover:text-red-600">Muthithi Rd, Westlands<br/>Nairobi, Kenya</p>
              </div>
            </button>
            <a href="tel:+254736464646" className="flex items-center gap-3 hover:text-red-600 transition-colors group">
              <Phone className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-bold">Hotline</p>
                <p className="text-xs text-muted-foreground group-hover:text-red-600">0736 464 646</p>
              </div>
            </a>
            <a href="mailto:support@ultimateplatinumcarsltd.com" className="flex items-center gap-3 hover:text-red-600 transition-colors group">
              <Mail className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-bold">Email</p>
                <p className="text-xs text-muted-foreground group-hover:text-red-600 truncate">support@ultimateplatinumcarsltd.com</p>
              </div>
            </a>
          </div>
        </div>

        {/* Social Proof & Footer Search */}
        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex gap-8 items-center">
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
              </div>
              <p className="text-lg font-bold">5.0</p>
            </div>
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-red-600 fill-red-600" />
              <p className="text-lg font-bold">60K+ LIKES</p>
            </div>
            <div className="flex items-center gap-3 border-l border-border pl-8">
              <Headphones className="h-6 w-6 text-red-600" />
              <div>
                <p className="font-bold text-xs">24/7 SUPPORT</p>
                <p className="text-[10px] text-muted-foreground">+254 736 464 646</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleFooterSearch} className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search Inventory..."
              value={footerSearch}
              onChange={(e) => setFooterSearch(e.target.value)}
              className="pl-10 h-11 bg-white dark:bg-zinc-900 border-border"
            />
          </form>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>© 2026 Ultimate Platinum Cars Ltd | Driving Excellence Across Africa & Beyond</p>
          <p>Powered by <a href="https://github.com/maishdan" target="_blank" rel="noopener noreferrer" className="hover:text-red-600">Daniwest Technologies</a></p>
        </div>
      </div>
    </footer>


      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p className="text-center md:text-left">
              © 2026 Ultimate Platinum Cars Ltd | Driving Excellence Across Africa & Beyond{" "}
              <span className="text-xs italic opacity-70">V. 2.1.0.0</span>
            </p>
            <p className="text-center md:text-right">
              Developed by{" "}
              <a
                href="https://github.com/maishdan"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent/80 font-medium transition-colors"
              >
                Daniwest Technologies
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
    </TooltipProvider>
  );
};

export default Footer;

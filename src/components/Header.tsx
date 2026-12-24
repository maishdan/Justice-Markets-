import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Sun, Moon, User, LogOut, Heart, Bell, Mail, Search, Store, HelpCircle, LayoutDashboard, ShoppingCart, TrendingUp } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import logo from "@/assets/logo.png";
import { authSupabase, supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import { CategoryDropdown } from "./CategoryDropdown";
import SmartSearchBox from "@/components/SmartSearchBox";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    checkAuth();
    fetchCounts();
    
    const { data: { subscription } } = authSupabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        setIsAuthenticated(true);
        fetchUserRole(session.user.id);
        fetchCounts();
      } else if (event === "SIGNED_OUT") {
        setIsAuthenticated(false);
        setUserRole(null);
        setWishlistCount(0);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchCounts = async () => {
    const { data: { session } } = await authSupabase.auth.getSession();
    const user = session?.user ?? null;
    if (user) {
      const { count: wCount } = await supabase
        .from("wishlist")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);
      setWishlistCount(wCount || 0);
    } else {
      const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
      setWishlistCount(local.length);
    }
  };

  const checkAuth = async () => {
    const { data: { session } } = await authSupabase.auth.getSession();
    setIsAuthenticated(!!session);
    if (session) fetchUserRole(session.user.id);
  };

  const fetchUserRole = async (userId: string) => {
    const { data } = await authSupabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();
    setUserRole(data?.role || null);
  };

  const handleSignOut = async () => {
    await authSupabase.auth.signOut();
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUserRole(null);
    toast({ title: "Signed out successfully" });
    navigate("/");
    setShowLogoutConfirm(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalogue?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate("/catalogue");
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-emerald-600 dark:bg-emerald-950 text-white border-b border-emerald-500/30 shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-3">

            {/* Left: Hamburger & Logo */}
            <div className="flex items-center gap-2 sm:gap-3 relative" ref={dropdownRef}>
              {/* Categories Menu Button */}
              <button
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                onMouseEnter={() => setCategoryDropdownOpen(true)}
                className="p-2 rounded-xl bg-emerald-700/50 hover:bg-emerald-500 text-white transition-all flex items-center justify-center"
                aria-label="Categories Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Category Dropdown Menu */}
              <CategoryDropdown
                isOpen={categoryDropdownOpen}
                onClose={() => setCategoryDropdownOpen(false)}
              />

              {/* Logo */}
              <Link to="/" className="flex items-center gap-1.5 sm:gap-2">
                <img src="/n logo.png" alt="Justice Markets Kenya" className="h-8 w-8 sm:h-9 sm:w-9 object-contain" />
                <span className="text-[11px] sm:text-base font-black tracking-tighter uppercase leading-none text-white">
                  Justice Markets <span className="text-emerald-300">Kenya</span>
                </span>
              </Link>
            </div>

            {/* Center: Search Bar */}
            <div className="hidden md:flex flex-1 max-w-sm">
              <SmartSearchBox
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={(submittedValue) => {
                  if (submittedValue.trim()) navigate(`/catalogue?search=${encodeURIComponent(submittedValue)}`);
                }}
                placeholder="Search cars, products, properties..."
                compact
              />
            </div>

            {/* Right: Navigation Links & Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/catalogue" className="hidden lg:inline-block text-xs font-bold uppercase tracking-wider hover:text-emerald-200 transition-colors">
                Market
              </Link>
              <Link to="/market-trends" className="hidden lg:inline-block text-xs font-bold uppercase tracking-wider hover:text-emerald-200 transition-colors">
                Trends
              </Link>
              <Link to="/help-support" className="hidden lg:inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider hover:text-emerald-200 transition-colors">
                <HelpCircle className="w-3.5 h-3.5" /> Support
              </Link>

              {/* Sign In | Registration */}
              {isAuthenticated ? (
                <div className="hidden sm:flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(
                      userRole === "admin"
                        ? "/admin-dashboard"
                        : userRole === "vendor"
                          ? "/vendor-portal"
                          : "/buyer-portal"
                    )}
                    className="text-white hover:bg-emerald-700 text-xs font-bold"
                  >
                    Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLogoutConfirm(true)}
                    className="text-white hover:bg-emerald-700 h-8 w-8"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center text-xs font-bold whitespace-nowrap">
                  <Link to="/auth" className="hover:text-emerald-200 transition-colors">Sign in</Link>
                  <span className="opacity-60 mx-1">|</span>
                  <Link to="/auth?mode=register" className="hover:text-emerald-200 transition-colors">Registration</Link>
                </div>
              )}

              {/* Sell / Buy Button */}
              <Link to="/catalogue">
                <Button className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs uppercase px-3 sm:px-4 py-2 rounded-full shadow-md transition-transform hover:scale-105">
                  Sell / Buy
                </Button>
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl bg-emerald-700/50 hover:bg-emerald-500 text-white transition-all flex items-center justify-center"
                aria-label="Mobile Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Floating Tile Menu */}
        {mobileMenuOpen && (
          <div ref={mobileMenuRef} className="lg:hidden absolute top-16 right-4 w-72 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white rounded-2xl shadow-2xl border-2 border-emerald-300 dark:border-emerald-500/30 p-3 space-y-1 z-50 animate-fade-in">
            <div className="p-2 border-b border-zinc-100 dark:border-zinc-800">
              <SmartSearchBox
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={(submittedValue) => {
                  if (submittedValue.trim()) {
                    setMobileMenuOpen(false);
                    navigate(`/catalogue?search=${encodeURIComponent(submittedValue)}`);
                  }
                }}
                placeholder="Search market..."
                compact
              />
            </div>

            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-zinc-800 text-xs font-bold transition-colors">
              <span>Home</span> 🏠
            </Link>
            <Link to="/catalogue" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-zinc-800 text-xs font-bold transition-colors">
              <span>Market & All Ads</span> 🛒
            </Link>
            <Link to="/market-trends" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-zinc-800 text-xs font-bold transition-colors">
              <span>Market Trends Scout</span> 📊
            </Link>
            <Link to="/help-support" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-zinc-800 text-xs font-bold transition-colors">
              <span>Support & FAQs</span> 💬
            </Link>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1.5">
              <p className="text-[10px] font-black uppercase text-zinc-400 px-2">Direct Portals</p>
              <div className="grid grid-cols-3 gap-1">
                <Button size="sm" onClick={() => { navigate('/admin-portal'); setMobileMenuOpen(false); }} className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold h-8">
                  👑 Admin
                </Button>
                <Button size="sm" onClick={() => { navigate('/vendor-portal'); setMobileMenuOpen(false); }} className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold h-8">
                  🏪 Vendor
                </Button>
                <Button size="sm" onClick={() => { navigate('/buyer-portal'); setMobileMenuOpen(false); }} className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold h-8">
                  🛒 Buyer
                </Button>
              </div>
            </div>

            {!isAuthenticated ? (
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
                <Button size="sm" onClick={() => { navigate('/auth'); setMobileMenuOpen(false); }} className="flex-1 bg-zinc-900 text-white hover:bg-zinc-800 font-bold text-xs h-9">
                  Sign In
                </Button>
                <Button size="sm" onClick={() => { navigate('/auth?mode=register'); setMobileMenuOpen(false); }} className="flex-1 bg-amber-400 text-zinc-950 hover:bg-amber-300 font-bold text-xs h-9">
                  Register
                </Button>
              </div>
            ) : (
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <Button size="sm" onClick={() => { setShowLogoutConfirm(true); setMobileMenuOpen(false); }} className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs h-9">
                  Sign Out
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <LogoutConfirmModal
        isOpen={showLogoutConfirm}
        onConfirm={handleSignOut}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
};

export default Header;

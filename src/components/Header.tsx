import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Sun, Moon, User, LogOut, Heart, Bell, Mail, Search, Store, HelpCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import logo from "@/assets/logo.png";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import { CategoryDropdown } from "./CategoryDropdown";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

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
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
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

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false);
      }
    };
    if (categoryDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [categoryDropdownOpen]);

  const fetchCounts = async () => {
    const { data: { session } } = await supabase.auth.getSession();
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
    const { data: { session } } = await supabase.auth.getSession();
    setIsAuthenticated(!!session);
    if (session) fetchUserRole(session.user.id);
  };

  const fetchUserRole = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();
    setUserRole(data?.role || null);
  };

  const handleSignOut = async () => {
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
          <div className="flex items-center justify-between h-16 gap-4">

            {/* Left: Hamburger & Logo */}
            <div className="flex items-center gap-3 relative" ref={dropdownRef}>
              {/* Three lines menu icon (Hamburger) */}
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
              <Link to="/" className="flex items-center gap-2">
                <img src="/logo.png" alt="Justice Markets Kenya" className="h-9 w-9 object-contain" />
                <span className="text-xs sm:text-base font-black tracking-tighter uppercase leading-none text-white">
                  Justice Markets <span className="text-emerald-300">Kenya</span>
                </span>
              </Link>
            </div>

            {/* Center: Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md items-center bg-white dark:bg-zinc-900 rounded-full px-4 py-1.5 shadow-inner">
              <Search className="w-4 h-4 text-zinc-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search in Cars, Products, Properties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
              />
            </form>

            {/* Right: Navigation Links & Actions */}
            <div className="flex items-center gap-3 sm:gap-4">
              <Link to="/" className="hidden lg:inline-block text-xs font-bold uppercase tracking-wider hover:text-emerald-200 transition-colors">
                Home
              </Link>
              <Link to="/catalogue" className="hidden lg:inline-block text-xs font-bold uppercase tracking-wider hover:text-emerald-200 transition-colors">
                Market
              </Link>
              <Link to="/help-support" className="hidden lg:inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider hover:text-emerald-200 transition-colors">
                <HelpCircle className="w-3.5 h-3.5" /> Support
              </Link>

              {/* Sign In | Registration */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(userRole === "admin" ? "/admin-dashboard" : "/customer-dashboard")}
                    className="text-white hover:bg-emerald-700 text-xs font-bold"
                  >
                    Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLogoutConfirm(true)}
                    className="text-white hover:bg-emerald-700"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Link to="/auth" className="text-xs font-bold whitespace-nowrap hover:text-emerald-200 transition-colors">
                  Sign in <span className="opacity-60 mx-1">|</span> Registration
                </Link>
              )}

              {/* Sell / Buy Button */}
              <Link to="/catalogue">
                <Button className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs uppercase px-4 py-2 rounded-full shadow-md transition-transform hover:scale-105">
                  Sell / Buy
                </Button>
              </Link>

              {/* Dark Mode Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDarkMode(!darkMode)}
                className="text-white hover:bg-emerald-700 h-8 w-8"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
            </div>

          </div>
        </div>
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

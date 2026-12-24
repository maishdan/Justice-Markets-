import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart, Heart, Package, Globe, Shield, Clock, Search, ExternalLink,
  Settings, LogOut, User, ChevronDown
} from "lucide-react";
import { authSupabase, supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { AvatarUpload } from "@/components/AvatarUpload";
import { LogoutConfirmModal } from "@/components/LogoutConfirmModal";

export default function BuyerPortal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [view, setView] = useState<"dashboard" | "profile" | "settings">("dashboard");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [buyerProfile, setBuyerProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    county: "",
    sub_county: "",
    ward: "",
    delivery_address: "",
    avatar_url: "" as string | null,
  });
  const [stats, setStats] = useState({
    activeOrders: 0,
    wishlistItems: 0,
  });

  useEffect(() => {
    if (!user?.id) return;

    const fetchProfile = async () => {
      const { data } = await authSupabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setBuyerProfile({
          full_name: data.full_name || "",
          email: data.email || user.email || "",
          phone: data.phone || "",
          county: data.county || data.county_city || "",
          sub_county: data.sub_county || data.exact_location || "",
          ward: data.ward || "",
          delivery_address: data.delivery_address || "",
          avatar_url: data.avatar_url || null,
        });
      }
    };
    void fetchProfile();

    const fetchStats = async () => {
      const [orders, wishlist] = await Promise.all([
        supabase.from("sales").select("id").eq("customer_id", user.id),
        supabase.from("wishlist").select("id").eq("user_id", user.id),
      ]);

      setStats({
        activeOrders: orders.data?.length || 0,
        wishlistItems: wishlist.data?.length || 0,
      });
    };

    void fetchStats();
  }, [user?.id]);

  const saveProfile = async () => {
    if (!user?.id) return;
    const { avatar_url, ...fields } = buyerProfile;
    const { error } = await authSupabase
      .from("profiles")
      .update({
        ...fields,
        county: fields.county,
        sub_county: fields.sub_county,
        ward: fields.ward,
      })
      .eq("user_id", user.id);
    if (error) {
      toast({ title: "Could not save profile", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Profile saved" });
  };

  const handleSignOut = async () => {
    await authSupabase.auth.signOut();
    await supabase.auth.signOut();
    setShowLogoutModal(false);
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-[#131c2e] text-[#e8eefc] flex font-sans select-none">

      {/* LEFT ICON RAIL */}
      <aside className="w-[74px] bg-[#182238] border-r border-[#253252] flex flex-col items-center py-4 gap-2 sticky top-0 h-screen z-30 shrink-0">
        <div className="w-[42px] h-[42px] rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-extrabold text-lg text-white mb-4">
          BP
        </div>
        <button onClick={() => navigate('/buyer-portal')} className="w-11 h-11 rounded-xl flex items-center justify-center bg-purple-600 text-white shadow-lg shadow-purple-500/30" title="Dashboard">
          <ShoppingCart className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/catalogue')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Browse Market">
          <Search className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/market-trends')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Trends">
          <Heart className="w-5 h-5" />
        </button>
        <div className="flex-1" />
        <button onClick={() => navigate('/')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Home">
          <Globe className="w-5 h-5" />
        </button>
        <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white">
          BY
        </div>
      </aside>

      {/* SIDEBAR */}
      <aside className={`w-[270px] bg-[#182238] border-r border-[#253252] p-4 sticky top-0 h-screen overflow-y-auto transition-all z-20 shrink-0 ${sidebarCollapsed ? "hidden" : ""}`}>
        <div className="text-xs font-bold text-[#e8eefc] mb-3 px-2">Buyer Portal</div>

        <div className="space-y-1 mb-6">
          <div onClick={() => setView("dashboard")} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm cursor-pointer ${view === "dashboard" ? "bg-purple-500/15 text-purple-400" : "text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"}`}>
            <ShoppingCart className="w-4 h-4" /> Buyer Dashboard
          </div>
          <div onClick={() => navigate('/catalogue')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            <Package className="w-4 h-4" /> Browse Marketplace
          </div>
          <div onClick={() => navigate('/market-trends')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            <Heart className="w-4 h-4" /> Saved Wishlist
          </div>
          <div onClick={() => setView("profile")} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer ${view === "profile" ? "bg-purple-500/15 text-purple-400" : "text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"}`}>
            <User className="w-4 h-4" /> Profile
          </div>
          <div onClick={() => setView("settings")} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer ${view === "settings" ? "bg-purple-500/15 text-purple-400" : "text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"}`}>
            <Settings className="w-4 h-4" /> Settings
          </div>
        </div>

        <button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10">
          <LogOut className="w-4 h-4" /> Logout
        </button>

      </aside>

      {/* MAIN AREA */}
      <main className="flex-1 min-w-0 flex flex-col bg-[#131c2e]">

        {/* TOPBAR */}
        <header className="h-[68px] flex items-center gap-4 px-6 border-b border-[#253252] sticky top-0 bg-[#131c2e]/90 backdrop-blur-md z-20">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white">
            <ShoppingCart className="w-5 h-5" />
          </button>
          <h1 className="text-sm md:text-base font-extrabold text-white">Buyer Portal — Justice Markets Kenya</h1>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => navigate('/catalogue')} className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl gap-1">
              <Search className="w-4 h-4" /> Explore Marketplace
            </Button>
            <Button size="sm" onClick={() => navigate('/vendor-portal')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl gap-1">
              🏪 Sell
            </Button>
            <div className="relative">
              <button onClick={() => setProfileMenuOpen((open) => !open)} className="flex items-center gap-1 p-1 rounded-xl hover:bg-[#1a243b]" title="Buyer profile menu">
                {buyerProfile.avatar_url ? (
                  <img src={buyerProfile.avatar_url} alt={buyerProfile.full_name} className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center font-bold text-xs text-white">{(buyerProfile.full_name || "BY").slice(0, 2).toUpperCase()}</div>
                )}
                <ChevronDown className={`w-4 h-4 text-[#8b97b3] ${profileMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#253252] bg-[#182238] shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-[#253252] mb-1">
                    <p className="text-xs font-bold text-white truncate">{buyerProfile.full_name || "Buyer"}</p>
                    <p className="text-[10px] text-[#8b97b3] truncate">{buyerProfile.email}</p>
                  </div>
                  <button onClick={() => { setProfileMenuOpen(false); setView("profile"); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-[#1a243b]"><User className="w-4 h-4" /> Profile</button>
                  <button onClick={() => { setProfileMenuOpen(false); setView("settings"); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-[#1a243b]"><Settings className="w-4 h-4" /> Settings</button>
                  <button onClick={() => { setProfileMenuOpen(false); setShowLogoutModal(true); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-400 hover:bg-rose-500/10"><LogOut className="w-4 h-4" /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {(view === "profile" || view === "settings") && (
            <div className="grid lg:grid-cols-[280px_1fr] gap-6 max-w-5xl">
              <div className="rounded-3xl border border-[#253252] bg-[#1a243b] p-5 h-fit text-center">
                {user?.id && (
                  <AvatarUpload
                    currentAvatarUrl={buyerProfile.avatar_url}
                    userId={user.id}
                    userName={buyerProfile.full_name || "Buyer"}
                    onUploadComplete={(url) => setBuyerProfile((current) => ({ ...current, avatar_url: url }))}
                  />
                )}
                <h2 className="font-black mt-4">{buyerProfile.full_name || "Buyer"}</h2>
                <p className="text-xs text-[#8b97b3] mt-1">Buyer account</p>
              </div>
              <div className="rounded-3xl border border-[#253252] bg-[#1a243b] p-5 md:p-7 space-y-5">
                <div>
                  <h2 className="text-xl font-black">{view === "profile" ? "Buyer profile" : "Buyer settings"}</h2>
                  <p className="text-sm text-[#8b97b3]">Details loaded from Supabase.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="text-sm font-bold">Full name
                    <input disabled={view === "profile"} value={buyerProfile.full_name} onChange={(event) => setBuyerProfile({ ...buyerProfile, full_name: event.target.value })} className="mt-2 w-full rounded-xl border border-[#253252] bg-[#131c2e] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Email
                    <input disabled value={buyerProfile.email} className="mt-2 w-full rounded-xl border border-[#253252] bg-[#131c2e] px-4 py-3 opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Phone
                    <input disabled={view === "profile"} value={buyerProfile.phone} onChange={(event) => setBuyerProfile({ ...buyerProfile, phone: event.target.value })} className="mt-2 w-full rounded-xl border border-[#253252] bg-[#131c2e] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">County
                    <input disabled={view === "profile"} value={buyerProfile.county} onChange={(event) => setBuyerProfile({ ...buyerProfile, county: event.target.value })} className="mt-2 w-full rounded-xl border border-[#253252] bg-[#131c2e] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Town / Sub-county
                    <input disabled={view === "profile"} value={buyerProfile.sub_county} onChange={(event) => setBuyerProfile({ ...buyerProfile, sub_county: event.target.value })} className="mt-2 w-full rounded-xl border border-[#253252] bg-[#131c2e] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Delivery address
                    <input disabled={view === "profile"} value={buyerProfile.delivery_address} onChange={(event) => setBuyerProfile({ ...buyerProfile, delivery_address: event.target.value })} className="mt-2 w-full rounded-xl border border-[#253252] bg-[#131c2e] px-4 py-3 disabled:opacity-70" />
                  </label>
                </div>
                {view === "settings" && <Button onClick={() => void saveProfile()} className="bg-purple-600 hover:bg-purple-700">Save changes</Button>}
              </div>
            </div>
          )}

          {view === "dashboard" && (
            <>
          {/* HERO STATS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-xl">
              <div>
                <h2 className="text-xl font-black text-white mb-1">Welcome Shopper</h2>
                <p className="text-white/90 text-xs">Buyer Protection Active</p>
              </div>
              <div className="mt-4 flex gap-6">
                <div>
                  <div className="text-xl font-black text-white">{stats.activeOrders}</div>
                  <div className="text-[10px] text-white/80 font-bold uppercase">Active Orders</div>
                </div>
                <div>
                  <div className="text-xl font-black text-white">{stats.wishlistItems}</div>
                  <div className="text-[10px] text-white/80 font-bold uppercase">Wishlist Items</div>
                </div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">🛡️</div>
                <Badge className="bg-purple-500/20 text-purple-400 border-none text-[10px] font-bold">Secured</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">Escrow</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">24-Hour Inspection Guarantee</div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">📦</div>
                <Badge className="bg-blue-500/20 text-blue-400 border-none text-[10px] font-bold">In Transit</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">1 Order</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Expected Delivery Today</div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">⭐</div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-[10px] font-bold">Verified</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">Buyer ID</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Trusted Shopper Badge</div>
              </div>
            </div>
          </div>

          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Recent Orders Card */}
            <div className="lg:col-span-2 bg-[#1a243b] border border-[#253252] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Recent Orders & Escrow Status</h3>
                <Button variant="link" onClick={() => navigate('/catalogue')} className="text-purple-400 font-bold text-xs">
                  Browse More <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-[#131c2e] border border-[#253252] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-white">Toyota Fielder 2016 (Mint Condition)</p>
                    <p className="text-xs text-[#8b97b3]">Ordered via Justice Motors · KSh 1,250,000</p>
                  </div>
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-xs font-bold">Escrow Frozen</Badge>
                </div>
                <div className="p-4 rounded-2xl bg-[#131c2e] border border-[#253252] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-white">Apple MacBook Pro M2 16GB</p>
                    <p className="text-xs text-[#8b97b3]">Ordered via TechHub Nairobi · KSh 145,000</p>
                  </div>
                  <Badge className="bg-blue-500/20 text-blue-400 border-none text-xs font-bold">Delivered</Badge>
                </div>
              </div>
            </div>

            {/* Buyer Guidelines Card */}
            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between space-y-4">
              <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Buyer Safety Tips</h3>

              <div className="space-y-3 text-xs text-[#8b97b3] leading-relaxed">
                <p>⚠️ <strong>Do not pay in advance</strong>, even for delivery orders.</p>
                <p>🤝 <strong>Meet in safe public places</strong> for item inspection.</p>
                <p>🛡️ <strong>Escrow Protected</strong>: Funds remain frozen until confirmed.</p>
              </div>

              <Button onClick={() => navigate('/buy-and-sell-guide?tab=buyer')} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl py-3">
                View Complete Buying Guide
              </Button>
            </div>

          </div>
            </>
          )}

        </div>
      </main>
      <LogoutConfirmModal isOpen={showLogoutModal} onConfirm={handleSignOut} onCancel={() => setShowLogoutModal(false)} />
    </div>
  );
}

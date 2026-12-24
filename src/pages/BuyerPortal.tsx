import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart, Heart, Package, Globe, Shield, Clock, Search, ExternalLink
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export default function BuyerPortal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [stats, setStats] = useState({
    activeOrders: 0,
    wishlistItems: 0,
  });

  useEffect(() => {
    if (!user?.id) return;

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
          <div onClick={() => navigate('/buyer-portal')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-purple-500/15 text-purple-400 font-semibold text-sm cursor-pointer">
            <ShoppingCart className="w-4 h-4" /> Buyer Dashboard
          </div>
          <div onClick={() => navigate('/catalogue')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            <Package className="w-4 h-4" /> Browse Marketplace
          </div>
          <div onClick={() => navigate('/market-trends')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            <Heart className="w-4 h-4" /> Saved Wishlist
          </div>
        </div>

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
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center font-bold text-xs text-white ml-2">
              BY
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="p-6 space-y-6 overflow-y-auto">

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

        </div>
      </main>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Store, ShoppingCart, Package, BarChart3, PlusCircle, Globe, DollarSign, TrendingUp, MessageSquare
} from "lucide-react";

export default function VendorPortal() {
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#131c2e] text-[#e8eefc] flex font-sans select-none">

      {/* LEFT ICON RAIL */}
      <aside className="w-[74px] bg-[#182238] border-r border-[#253252] flex flex-col items-center py-4 gap-2 sticky top-0 h-screen z-30 shrink-0">
        <div className="w-[42px] h-[42px] rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-extrabold text-lg text-white mb-4">
          VP
        </div>
        <button onClick={() => navigate('/vendor-portal')} className="w-11 h-11 rounded-xl flex items-center justify-center bg-emerald-600 text-white shadow-lg shadow-emerald-500/30" title="Dashboard">
          <Store className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/catalogue')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Products">
          <Package className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/market-trends')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Analytics">
          <BarChart3 className="w-5 h-5" />
        </button>
        <div className="flex-1" />
        <button onClick={() => navigate('/')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Home">
          <Globe className="w-5 h-5" />
        </button>
        <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-xs font-bold text-white">
          VN
        </div>
      </aside>

      {/* SIDEBAR */}
      <aside className={`w-[270px] bg-[#182238] border-r border-[#253252] p-4 sticky top-0 h-screen overflow-y-auto transition-all z-20 shrink-0 ${sidebarCollapsed ? "hidden" : ""}`}>
        <div className="text-xs font-bold text-[#e8eefc] mb-3 px-2">Vendor Center</div>

        <div className="space-y-1 mb-6">
          <div onClick={() => navigate('/vendor-portal')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 font-semibold text-sm cursor-pointer">
            <Store className="w-4 h-4" /> Store Dashboard
          </div>
          <div onClick={() => navigate('/catalogue')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            <Package className="w-4 h-4" /> My Product Listings
          </div>
          <div onClick={() => navigate('/market-trends')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            <TrendingUp className="w-4 h-4" /> Market Niche Scout
          </div>
        </div>

        <div className="text-xs font-bold text-[#8b97b3] mb-3 px-2 uppercase tracking-wider">Quick Switch</div>
        <div className="space-y-1">
          <div onClick={() => navigate('/admin-portal')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            👑 Admin Portal
          </div>
          <div onClick={() => navigate('/buyer-portal')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b] hover:text-white text-sm cursor-pointer transition-colors">
            🛒 Buyer Portal
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="flex-1 min-w-0 flex flex-col bg-[#131c2e]">

        {/* TOPBAR */}
        <header className="h-[68px] flex items-center gap-4 px-6 border-b border-[#253252] sticky top-0 bg-[#131c2e]/90 backdrop-blur-md z-20">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white">
            <Store className="w-5 h-5" />
          </button>
          <h1 className="text-sm md:text-base font-extrabold text-white">Vendor Center Portal — Justice Markets Kenya</h1>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => navigate('/catalogue')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl gap-1">
              <PlusCircle className="w-4 h-4" /> Post New Product Ad
            </Button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center font-bold text-xs text-white ml-2">
              VN
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="p-6 space-y-6 overflow-y-auto">

          {/* HERO STATS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-xl">
              <div>
                <h2 className="text-xl font-black text-white mb-1">Welcome Vendor</h2>
                <p className="text-white/90 text-xs">Your Storefront is Live</p>
              </div>
              <div className="mt-4 flex gap-6">
                <div>
                  <div className="text-xl font-black text-white">42</div>
                  <div className="text-[10px] text-white/80 font-bold uppercase">Active Ads</div>
                </div>
                <div>
                  <div className="text-xl font-black text-white">12</div>
                  <div className="text-[10px] text-white/80 font-bold uppercase">Sales This Week</div>
                </div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">💵</div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-[10px] font-bold">+18%</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">KSh 485,000</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Store Revenue (Month)</div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">⭐</div>
                <Badge className="bg-blue-500/20 text-blue-400 border-none text-[10px] font-bold">4.9 / 5.0</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">1,240</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Store Profile Views</div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">👑</div>
                <Badge className="bg-amber-500/20 text-amber-400 border-none text-[10px] font-bold">Featured</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">Active</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Escrow Payout Status</div>
              </div>
            </div>
          </div>

          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Sales Chart Card */}
            <div className="lg:col-span-2 bg-[#1a243b] border border-[#253252] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Store Performance Analytics</h3>
                <div className="flex bg-[#182238] rounded-full p-1 gap-1">
                  <button className="px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-600 text-white">Revenue</button>
                  <button className="px-4 py-1.5 rounded-full text-xs font-bold text-[#8b97b3]">Orders</button>
                </div>
              </div>

              <div className="h-[280px] w-full flex items-end justify-between gap-2 pt-6 px-4 border-b border-[#253252]">
                {[20, 35, 45, 60, 55, 80, 75, 90, 85, 95, 88, 100].map((h, i) => (
                  <div key={i} className="flex-1 bg-gradient-to-t from-emerald-500/20 to-emerald-500 rounded-t-lg transition-all hover:bg-amber-400" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="flex justify-between text-[11px] text-[#8b97b3] px-2 font-mono">
                <span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between space-y-4">
              <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Vendor Toolkit</h3>

              <div className="space-y-3">
                <Button onClick={() => navigate('/catalogue')} className="w-full justify-start bg-[#131c2e] hover:bg-[#182238] text-white border border-[#253252] rounded-xl py-3 px-4 font-bold text-xs">
                  📦 Manage Listings & Inventory
                </Button>
                <Button onClick={() => navigate('/market-trends')} className="w-full justify-start bg-[#131c2e] hover:bg-[#182238] text-white border border-[#253252] rounded-xl py-3 px-4 font-bold text-xs">
                  📈 Niche Market Scout
                </Button>
                <Button onClick={() => navigate('/help-support')} className="w-full justify-start bg-[#131c2e] hover:bg-[#182238] text-white border border-[#253252] rounded-xl py-3 px-4 font-bold text-xs">
                  💬 Customer Chats & Inquiries
                </Button>
              </div>

              <div className="p-4 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl">
                <p className="text-xs font-bold text-emerald-400">🛡️ Escrow Protected</p>
                <p className="text-[11px] text-[#8b97b3] mt-1">All sales are securely processed with Choice Microfinance Bank escrow.</p>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

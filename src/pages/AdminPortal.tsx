import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  LayoutDashboard, ShoppingCart, Package, BarChart3, Users, Settings,
  Bell, MessageSquare, Globe, LogOut, Home, ShieldAlert, TrendingUp,
  Search, FileText, CreditCard, Tag, Shield, Activity, Database, CheckCircle, Layers, Wrench
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Inline Store Icon fallback to ensure zero reference errors
const StoreIcon = (props: any) => (
  <svg {...props} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path d="M9 22V12h6v10" />
  </svg>
);

export default function AdminPortal() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState("ecommerce");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Signed out successfully" });
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#131c2e] text-[#e8eefc] flex font-sans select-none">

      {/* LEFT ICON RAIL */}
      <aside className="w-[74px] bg-[#182238] border-r border-[#253252] flex flex-col items-center py-4 gap-2 sticky top-0 h-screen z-30 shrink-0">
        <div className="w-[42px] h-[42px] rounded-xl bg-gradient-to-br from-[#1ea7ff] to-[#0d6efd] flex items-center justify-center font-extrabold text-lg text-white mb-4">
          JM
        </div>
        <button onClick={() => setActiveMenu("ecommerce")} className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${activeMenu === "ecommerce" ? "bg-gradient-to-br from-[#1ea7ff] to-[#0d6efd] text-white shadow-lg" : "text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"}`} title="Dashboard">
          <LayoutDashboard className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/catalogue')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Products">
          <Package className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/market-trends')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Market Scout">
          <TrendingUp className="w-5 h-5" />
        </button>
        <button onClick={() => navigate('/help-support')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="Chats & Support">
          <MessageSquare className="w-5 h-5" />
        </button>
        <div className="flex-1" />
        <button onClick={() => navigate('/')} className="w-11 h-11 rounded-xl flex items-center justify-center text-[#8b97b3] hover:bg-[#1a243b] hover:text-white transition-colors" title="View Storefront">
          <Globe className="w-5 h-5" />
        </button>
        <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-[#7b61ff] to-[#1ea7ff] flex items-center justify-center text-xs font-bold text-white">
          AD
        </div>
      </aside>

      {/* FULL ADMIN SIDEBAR */}
      <aside className={`w-[280px] bg-[#182238] border-r border-[#253252] p-4 sticky top-0 h-screen overflow-y-auto transition-all z-20 shrink-0 custom-scrollbar ${sidebarCollapsed ? "hidden" : ""}`}>
        <div className="flex items-center justify-between mb-4 px-2">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-400">Admin Control</span>
          <Badge className="bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">Super Admin</Badge>
        </div>

        {/* Dashboards */}
        <div className="space-y-1 mb-6">
          <p className="text-[10px] font-black uppercase text-[#8b97b3] px-2 mb-2">Dashboards</p>
          <div onClick={() => setActiveMenu("ecommerce")} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${activeMenu === "ecommerce" ? "bg-blue-500/15 text-[#1ea7ff]" : "text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"}`}>
            <LayoutDashboard className="w-4 h-4" /> eCommerce Dashboard
          </div>
          <div onClick={() => navigate('/market-trends')} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <BarChart3 className="w-4 h-4" /> Analytics & Trends
          </div>
          <div onClick={() => navigate('/vendor-portal')} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <StoreIcon className="w-4 h-4" /> Vendor Center
          </div>
          <div onClick={() => navigate('/buyer-portal')} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <ShoppingCart className="w-4 h-4" /> Buyer Portal
          </div>
        </div>

        {/* Catalog */}
        <div className="space-y-1 mb-6">
          <p className="text-[10px] font-black uppercase text-[#8b97b3] px-2 mb-2">Catalog & Products</p>
          <div onClick={() => navigate('/catalogue')} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Package className="w-4 h-4" /> All Products & Cars
          </div>
          <div onClick={() => navigate('/catalogue')} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Tag className="w-4 h-4" /> Categories & Inventory
          </div>
          <div onClick={() => navigate('/catalogue')} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Layers className="w-4 h-4" /> Digital Products & Software
          </div>
        </div>

        {/* Customers & KYC */}
        <div className="space-y-1 mb-6">
          <p className="text-[10px] font-black uppercase text-[#8b97b3] px-2 mb-2">Customers & KYC</p>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Users className="w-4 h-4" /> Buyers & Vendors
          </div>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <CheckCircle className="w-4 h-4" /> KYC Verification (ID/KRA)
          </div>
        </div>

        {/* System & Administration */}
        <div className="space-y-1 mb-4">
          <p className="text-[10px] font-black uppercase text-[#8b97b3] px-2 mb-2">System & Administration</p>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Settings className="w-4 h-4" /> Global Settings
          </div>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Shield className="w-4 h-4" /> Roles & Permissions
          </div>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Activity className="w-4 h-4" /> Audit Logs & Security
          </div>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white cursor-pointer transition-colors">
            <Database className="w-4 h-4" /> System Health
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="flex-1 min-w-0 flex flex-col bg-[#131c2e]">

        {/* FIXED ADMIN HEADER */}
        <header className="h-[68px] flex items-center gap-3 px-6 border-b border-[#253252] sticky top-0 bg-[#131c2e]/90 backdrop-blur-md z-20 shadow-sm">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white transition-colors" title="Toggle Sidebar">
            <LayoutDashboard className="w-5 h-5" />
          </button>

          {/* Global Search Bar */}
          <div className="hidden md:flex items-center bg-[#1a243b] border border-[#253252] rounded-full px-4 py-1.5 w-72">
            <Search className="w-4 h-4 text-[#8b97b3] mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search orders, users, SKUs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs text-white placeholder-[#8b97b3] focus:outline-none"
            />
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            {/* Home Icon */}
            <button onClick={() => navigate('/')} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white transition-colors flex items-center gap-1.5 text-xs font-bold" title="Go to Homepage">
              <Home className="w-4 h-4" /> <span className="hidden lg:inline">Home</span>
            </button>

            {/* View Storefront Link */}
            <button onClick={() => navigate('/catalogue')} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white transition-colors hidden sm:flex items-center gap-1.5 text-xs font-bold" title="View Storefront">
              <StoreIcon className="w-4 h-4" /> <span className="hidden lg:inline">Storefront</span>
            </button>

            {/* Admin Role Badge */}
            <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-[10px] uppercase px-3 py-1 shadow-sm hidden sm:inline-flex">
              👑 Super Admin
            </Badge>

            {/* Messages Icon */}
            <button onClick={() => navigate('/help-support')} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white transition-colors relative" title="Messages">
              <MessageSquare className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </button>

            {/* Notifications Icon */}
            <button onClick={() => {}} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white transition-colors relative" title="Notifications">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500" />
            </button>

            {/* Settings Icon */}
            <button onClick={() => navigate('/admin-dashboard')} className="p-2.5 rounded-xl hover:bg-[#1a243b] text-[#8b97b3] hover:text-white transition-colors" title="Settings">
              <Settings className="w-5 h-5" />
            </button>

            {/* Sign Out Button */}
            <button onClick={handleSignOut} className="px-3 py-2 rounded-xl hover:bg-rose-500/20 text-rose-400 transition-colors flex items-center gap-1.5 font-bold text-xs" title="Sign Out">
              <LogOut className="w-4 h-4" /> <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* CONTENT */}
        <div className="p-6 space-y-6 overflow-y-auto">

          {/* HERO STATS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-[#1ea7ff] to-[#0b7fe0] rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-xl">
              <div>
                <h2 className="text-xl font-black text-white mb-1">Welcome Admin</h2>
                <p className="text-white/90 text-xs">Justice Markets Kenya Control Panel</p>
              </div>
              <div className="mt-4 flex gap-6">
                <div>
                  <div className="text-xl font-black text-white">1,420</div>
                  <div className="text-[10px] text-white/80 font-bold uppercase">Active Vendors</div>
                </div>
                <div>
                  <div className="text-xl font-black text-white">128</div>
                  <div className="text-[10px] text-white/80 font-bold uppercase">Orders Today</div>
                </div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">📈</div>
                <Badge className="bg-rose-500/20 text-rose-400 border-none text-[10px] font-bold">+23%</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">KSh 12.4M</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Total Platform Sales</div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">🔄</div>
                <Badge className="bg-purple-500/20 text-purple-400 border-none text-[10px] font-bold">KYC Ready</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">434</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Pending Verifications</div>
              </div>
            </div>

            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between shadow-md">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">💰</div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-[10px] font-bold">+8%</Badge>
              </div>
              <div>
                <div className="text-2xl font-black text-white mt-2">KSh 845K</div>
                <div className="text-xs text-[#8b97b3] font-medium mt-1">Escrow Commission</div>
              </div>
            </div>
          </div>

          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Sales Profit Chart Card */}
            <div className="lg:col-span-2 bg-[#1a243b] border border-[#253252] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Platform Revenue & Sales Analytics</h3>
                <div className="flex bg-[#182238] rounded-full p-1 gap-1">
                  <button className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#1ea7ff] text-white">Profit</button>
                  <button className="px-4 py-1.5 rounded-full text-xs font-bold text-[#8b97b3]">Expenses</button>
                </div>
              </div>

              <div className="h-[280px] w-full flex items-end justify-between gap-2 pt-6 px-4 border-b border-[#253252]">
                {[30, 45, 35, 60, 50, 75, 70, 95, 85, 90, 80, 100].map((h, i) => (
                  <div key={i} className="flex-1 bg-gradient-to-t from-[#1ea7ff]/20 to-[#1ea7ff] rounded-t-lg transition-all hover:bg-amber-400" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="flex justify-between text-[11px] text-[#8b97b3] px-2 font-mono">
                <span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span>
              </div>
            </div>

            {/* Product Sales Gauge Card */}
            <div className="bg-[#1a243b] border border-[#253252] rounded-3xl p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Category Sales Share</h3>
                <span className="text-xs text-[#8b97b3]">2026</span>
              </div>

              <div className="text-center py-6">
                <div className="text-4xl font-black text-white">8,364</div>
                <p className="text-xs text-[#8b97b3] mt-1">Total Verified Items Sold</p>
                <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full mt-4">
                  ⚡ Best Seller: Cars & Vehicles
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#253252] text-xs">
                <div>
                  <span className="text-white font-bold">36%</span> <span className="text-[#8b97b3]">Vehicles</span>
                </div>
                <div>
                  <span className="text-white font-bold">24%</span> <span className="text-[#8b97b3]">Electronics</span>
                </div>
                <div>
                  <span className="text-white font-bold">17%</span> <span className="text-[#8b97b3]">Property</span>
                </div>
                <div>
                  <span className="text-white font-bold">23%</span> <span className="text-[#8b97b3]">Others</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

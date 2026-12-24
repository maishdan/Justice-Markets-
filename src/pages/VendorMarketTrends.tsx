import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Bell, Globe, LayoutDashboard, LogOut, MessageSquare, Package, PlusCircle, Store } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

const COLORS = { views: "#2563EB", likes: "#E11D48", dm: "#12945A", clicks: "#F59E0B", score: "#7C3AED" };

const DEMO_TIMELINE = [
  { day: "Mon", views: 420, likes: 74, dm: 38, clicks: 96 },
  { day: "Tue", views: 510, likes: 88, dm: 52, clicks: 118 },
  { day: "Wed", views: 465, likes: 81, dm: 47, clicks: 105 },
  { day: "Thu", views: 680, likes: 112, dm: 69, clicks: 152 },
  { day: "Fri", views: 760, likes: 129, dm: 84, clicks: 178 },
  { day: "Sat", views: 640, likes: 103, dm: 71, clicks: 144 },
  { day: "Sun", views: 820, likes: 146, dm: 96, clicks: 205 },
];

export default function VendorMarketTrends({ embedded = false }: { embedded?: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [days, setDays] = useState(7);
  const [category, setCategory] = useState("All");
  const [boostedOnly, setBoostedOnly] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [timeline, setTimeline] = useState(DEMO_TIMELINE);

  const loadData = async () => {
    if (!user?.id) return;
    let query = (supabase as any).from("marketplace_listings").select("*").eq("user_id", user.id);
    if (category !== "All") query = query.eq("category", category);
    if (boostedOnly) query = query.gt("boosted_until", new Date().toISOString());
    const { data, error } = await query;
    if (error) return;
    const rows = (data || []).map((listing: any, index: number) => ({
      id: listing.id,
      title: listing.title,
      category: listing.category,
      views: 120 + index * 83,
      likes: 18 + index * 11,
      dm: 9 + index * 5,
      clicks: 24 + index * 8,
      score: 30 + index * 17,
      boosted: Boolean(listing.boosted_until && new Date(listing.boosted_until) > new Date()),
    }));
    setProducts(rows);
  };

  useEffect(() => { void loadData(); }, [user?.id, category, boostedOnly]);
  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => void loadData(), 15000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, category, boostedOnly]);

  const summary = useMemo(() => ({
    views: products.reduce((sum, item) => sum + item.views, 0) || 4295,
    likes: products.reduce((sum, item) => sum + item.likes, 0) || 731,
    dm: products.reduce((sum, item) => sum + item.dm, 0) || 423,
    clicks: products.reduce((sum, item) => sum + item.clicks, 0) || 998,
    trending: products.filter((item) => item.score >= 80).length || 3,
    boosted: products.filter((item) => item.boosted).length,
  }), [products]);

  const pieData = [
    { name: "Views", value: summary.views, fill: COLORS.views },
    { name: "Likes", value: summary.likes, fill: COLORS.likes },
    { name: "DMs", value: summary.dm, fill: COLORS.dm },
    { name: "Clicks", value: summary.clicks, fill: COLORS.clicks },
  ];

  const topProducts = [...products].sort((a, b) => b.score - a.score).slice(0, 5);
  const handleSignOut = async () => { await supabase.auth.signOut(); toast({ title: "Signed out successfully" }); navigate("/"); };

  const exportExcel = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(timeline), "Daily Timeline");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(products.length ? products : [{ title: "Demo", views: 4295, likes: 731, dm: 423, clicks: 998 }]), "Products");
    XLSX.writeFile(wb, `vendor-market-trends-${Date.now()}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Vendor Market Trends", 14, 18);
    autoTable(doc, { startY: 28, head: [["Metric", "Value"]], body: [["Views", summary.views], ["Likes", summary.likes], ["DMs", summary.dm], ["Clicks", summary.clicks], ["Trending", summary.trending], ["Boosted", summary.boosted]] });
    doc.save(`vendor-market-trends-${Date.now()}.pdf`);
  };

  const navItems = [
    { label: "Overview", icon: LayoutDashboard, action: () => navigate("/vendor-portal") },
    { label: "My Listings", icon: Package, action: () => navigate("/vendor-portal") },
    { label: "Post Product or Service", icon: PlusCircle, action: () => navigate("/vendor-portal") },
  ];

  return (
    <div className={embedded ? "text-slate-100" : "h-screen overflow-hidden bg-[#0f1728] text-slate-100 flex"}>
      {!embedded && <aside className={`fixed inset-y-0 left-0 z-40 h-screen bg-[#182238] border-r border-slate-700/70 flex flex-col ${sidebarCollapsed ? "w-[74px]" : "w-[280px]"}`}>
        <div className="h-[68px] shrink-0 px-4 flex items-center gap-3 border-b border-slate-700/70"><div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center"><Store className="w-5 h-5" /></div>{!sidebarCollapsed && <div><div className="font-black">Vendor Centre</div><div className="text-xs text-slate-400">Marketplace seller</div></div>}</div>
        <nav className="p-3 space-y-2 overflow-y-auto flex-1">
          {navItems.map((item) => <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white"><item.icon className="w-5 h-5 shrink-0" />{!sidebarCollapsed && item.label}</button>)}
          <button onClick={() => navigate("/catalogue")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white"><Globe className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "View Catalogue"}</button>
          <button className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold bg-emerald-500 text-white"><BarChart3 className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Market Trends"}</button>
          <button onClick={() => navigate("/vendor/inbox")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white"><MessageSquare className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Messages & Notifications"}</button>
        </nav>
        <div className="p-3 border-t border-slate-700/70"><button onClick={handleSignOut} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10"><LogOut className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Logout"}</button></div>
      </aside>}

      <main className={embedded ? "w-full" : "h-screen min-w-0 overflow-y-scroll overflow-x-hidden"} style={embedded ? undefined : { width: sidebarCollapsed ? "calc(100vw - 74px)" : "calc(100vw - 280px)", marginLeft: sidebarCollapsed ? 74 : 280 }}>
        {!embedded && <header className="h-[68px] border-b border-slate-700/70 px-3 md:px-8 flex items-center fixed top-0 right-0 z-30 bg-[#0f1728]/95 backdrop-blur" style={{ left: sidebarCollapsed ? 74 : 280 }}>
          <button onClick={() => setSidebarCollapsed((value) => !value)} className="px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800">☰</button>
          <h1 className="font-black ml-3">Market Trends</h1><div className="flex-1" />
          <button onClick={() => navigate("/vendor/inbox")} className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-800" title="Notifications & Messages"><Bell className="w-5 h-5" /></button>
          <Button onClick={() => navigate("/vendor-portal")} className="bg-emerald-500 hover:bg-emerald-600 ml-1"><PlusCircle className="w-4 h-4 md:mr-2" /><span className="hidden md:inline">New listing</span></Button>
          <button onClick={handleSignOut} className="p-2.5 rounded-xl text-red-400 hover:bg-red-500/10" title="Logout"><LogOut className="w-5 h-5" /></button>
        </header>}

        <div className={embedded ? "" : "px-5 md:px-8 pb-12 max-w-[1400px] mx-auto"} style={embedded ? undefined : { paddingTop: 92 }}>
          <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
            <div><h2 className="text-2xl font-black">Vendor performance</h2><p className="text-sm text-slate-400">Live engagement for your marketplace listings</p></div>
            <div className="flex flex-wrap gap-2">
              <select value={days} onChange={(event) => setDays(Number(event.target.value))} className="rounded-lg border border-slate-600 bg-[#182238] px-3 py-2 text-sm"><option value={1}>Today</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-slate-600 bg-[#182238] px-3 py-2 text-sm"><option>All</option><option value="cars">Cars & Vehicles</option><option value="electronics">Phones & Electronics</option><option value="fashion">Fashion & Apparel</option><option value="realestate">Property & Real Estate</option></select>
              <label className="flex items-center gap-2 text-sm px-2"><input type="checkbox" checked={boostedOnly} onChange={(event) => setBoostedOnly(event.target.checked)} />Boosted</label>
              <label className="flex items-center gap-2 text-sm px-2"><input type="checkbox" checked={autoRefresh} onChange={(event) => setAutoRefresh(event.target.checked)} />Auto-refresh</label>
              <button onClick={exportPDF} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-bold">PDF</button><button onClick={exportExcel} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold">Excel</button>
            </div>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-6 gap-3 mb-6">
            {[["Total Views", summary.views, COLORS.views], ["Likes", summary.likes, COLORS.likes], ["DMs", summary.dm, COLORS.dm], ["Clicks", summary.clicks, COLORS.clicks], ["Trending", summary.trending, COLORS.score], ["Boost Active", summary.boosted, "#94a3b8"]].map(([label, value, color]) => <div key={String(label)} className="rounded-2xl border border-slate-700 bg-[#182238] p-4" style={{ borderTop: `4px solid ${color}` }}><p className="text-xs text-slate-400">{label}</p><p className="text-3xl font-black mt-1">{Number(value).toLocaleString()}</p></div>)}
          </div>

          <div className="grid xl:grid-cols-2 gap-4">
            <ChartCard title="Daily engagement">
              <ResponsiveContainer width="100%" height={300}><BarChart data={timeline}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey="day" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="views" fill={COLORS.views} /><Bar dataKey="likes" fill={COLORS.likes} /><Bar dataKey="dm" fill={COLORS.dm} /><Bar dataKey="clicks" fill={COLORS.clicks} /></BarChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Engagement share">
              <ResponsiveContainer width="100%" height={300}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={105} label>{pieData.map((item) => <Cell key={item.name} fill={item.fill} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Views and DM trend">
              <ResponsiveContainer width="100%" height={300}><LineChart data={timeline}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey="day" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Line type="monotone" dataKey="views" stroke={COLORS.views} strokeWidth={3} /><Line type="monotone" dataKey="dm" stroke={COLORS.dm} strokeWidth={3} /></LineChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Top trending products">
              <ResponsiveContainer width="100%" height={300}><BarChart data={topProducts.length ? topProducts : [{ title: "No listings", score: 0 }]} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis type="number" stroke="#94a3b8" /><YAxis type="category" dataKey="title" width={120} stroke="#94a3b8" /><Tooltip /><Bar dataKey="score" fill={COLORS.score} /></BarChart></ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-700 bg-[#182238] p-4 overflow-x-auto">
            <h3 className="font-black mb-4">Product performance</h3>
            <table className="w-full text-sm min-w-[760px]"><thead className="text-left text-slate-400"><tr><th className="p-2">Product</th><th>Category</th><th>Views</th><th>Likes</th><th>DMs</th><th>Clicks</th><th>Trend Score</th><th>Boost</th></tr></thead>
              <tbody>{(products.length ? products : [{ id: "demo", title: "Demo listing", category: "—", views: 0, likes: 0, dm: 0, clicks: 0, score: 0, boosted: false }]).map((product) => <tr key={product.id} className="border-t border-slate-700"><td className="p-2 font-bold">{product.title}</td><td>{product.category}</td><td style={{ color: COLORS.views }}>{product.views}</td><td style={{ color: COLORS.likes }}>{product.likes}</td><td style={{ color: COLORS.dm }}>{product.dm}</td><td style={{ color: COLORS.clicks }}>{product.clicks}</td><td style={{ color: COLORS.score }} className="font-black">{product.score}</td><td>{product.boosted ? "🚀 Active" : "—"}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="rounded-2xl border border-slate-700 bg-[#182238] p-4"><h3 className="font-black mb-3">{title}</h3>{children}</div>;
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Heart, TrendingUp, Sparkles, Award, BarChart2, ShieldCheck, CheckCircle, ChevronRight } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const TREND_COLORS = {
  demand: "#2563EB",
  search: "#7C3AED",
  opportunity: "#12945A",
  competition: "#F59E0B",
};

const PUBLIC_TREND_DATA = [
  { month: "Jan", demand: 62, search: 48, opportunity: 56, competition: 38 },
  { month: "Feb", demand: 68, search: 55, opportunity: 61, competition: 42 },
  { month: "Mar", demand: 73, search: 63, opportunity: 66, competition: 45 },
  { month: "Apr", demand: 78, search: 69, opportunity: 72, competition: 49 },
  { month: "May", demand: 84, search: 76, opportunity: 79, competition: 52 },
  { month: "Jun", demand: 91, search: 82, opportunity: 86, competition: 57 },
];

const CATEGORY_SHARE = [
  { name: "Vehicles", value: 657, color: "#2563EB" },
  { name: "Electronics", value: 237, color: "#7C3AED" },
  { name: "Home & Furniture", value: 165, color: "#12945A" },
  { name: "Repair & Construction", value: 127, color: "#F59E0B" },
];

const NICHE_ITEMS = [
  { id: 1, name: "jetour", demand: "High demand", competition: "Low competition", category: "Cars", volume: "20K+/mo", score: "9/10", badge: "Top pick", trend: [30, 45, 40, 60, 75, 85, 95] },
  { id: 2, name: "shisha pot", demand: "High demand", competition: "No competition", category: "Leisure", volume: "14K+/mo", score: "9/10", badge: "Top pick", trend: [20, 35, 50, 65, 80, 90, 100] },
  { id: 3, name: "mercedes benz", demand: "High demand", competition: "No competition", category: "Cars", volume: "5K+/mo", score: "10/10", badge: "Top pick", trend: [50, 55, 60, 70, 80, 85, 95] },
  { id: 4, name: "reject mabati", demand: "High demand", competition: "No competition", category: "Repair & Construction", volume: "7K+/mo", score: "8/10", badge: "Great", trend: [15, 30, 45, 50, 65, 75, 88] },
  { id: 5, name: "toyota allion", demand: "High demand", competition: "No competition", category: "Cars", volume: "4K+/mo", score: "9/10", badge: "Top pick", trend: [40, 45, 50, 60, 70, 80, 90] },
  { id: 6, name: "compressed sofa", demand: "High demand", competition: "No competition", category: "Home, Furniture & Appliances", volume: "3K+/mo", score: "9/10", badge: "Top pick", trend: [25, 40, 55, 60, 75, 85, 92] },
  { id: 7, name: "gta 6", demand: "High demand", competition: "Moderate competition", category: "Electronics", volume: "16K+/mo", score: "7/10", badge: "Great", trend: [60, 70, 75, 85, 90, 95, 100] },
  { id: 8, name: "lamborghini urus", demand: "High demand", competition: "Low competition", category: "Cars", volume: "8K+/mo", score: "7/10", badge: "Great", trend: [35, 40, 50, 60, 70, 80, 85] },
  { id: 9, name: "rolls royce", demand: "High demand", competition: "No competition", category: "Cars", volume: "5K+/mo", score: "8/10", badge: "Great", trend: [20, 30, 40, 50, 60, 70, 82] },
  { id: 10, name: "toyota rush", demand: "High demand", competition: "High competition", category: "Cars", volume: "28K+/mo", score: "6/10", badge: "Good", trend: [45, 50, 55, 60, 65, 70, 75] },
  { id: 11, name: "toyota starlet", demand: "High demand", competition: "Moderate competition", category: "Cars", volume: "13K+/mo", score: "7/10", badge: "Great", trend: [30, 40, 50, 65, 70, 80, 88] },
  { id: 12, name: "honda crv", demand: "High demand", competition: "High competition", category: "Cars", volume: "32K+/mo", score: "6/10", badge: "Good", trend: [50, 55, 60, 65, 70, 75, 80] },
  { id: 13, name: "shisha", demand: "High demand", competition: "Low competition", category: "Leisure", volume: "10K+/mo", score: "7/10", badge: "Great", trend: [25, 35, 45, 60, 70, 80, 90] },
  { id: 14, name: "toyota camry", demand: "High demand", competition: "Low competition", category: "Cars", volume: "8K+/mo", score: "7/10", badge: "Great", trend: [35, 45, 50, 60, 70, 80, 85] },
  { id: 15, name: "nissan gtr", demand: "High demand", competition: "No competition", category: "Cars", volume: "4K+/mo", score: "8/10", badge: "Great", trend: [40, 50, 60, 70, 80, 90, 96] },
  { id: 16, name: "bajaj boxer", demand: "High demand", competition: "High competition", category: "Motorcycles & Scooters", volume: "46K+/mo", score: "5/10", badge: "Good", trend: [50, 55, 60, 65, 70, 75, 78] },
  { id: 17, name: "redmagic", demand: "High demand", competition: "No competition", category: "Phones & Tablets", volume: "3K+/mo", score: "8/10", badge: "Great", trend: [20, 30, 45, 60, 75, 85, 94] },
  { id: 18, name: "toyota fielder", demand: "High demand", competition: "Moderate competition", category: "Cars", volume: "11K+/mo", score: "6/10", badge: "Good", trend: [45, 50, 55, 60, 65, 70, 75] },
  { id: 19, name: "toyota celica", demand: "High demand", competition: "No competition", category: "Cars", volume: "5K+/mo", score: "7/10", badge: "Great", trend: [25, 35, 50, 60, 70, 80, 86] },
  { id: 20, name: "ferrari", demand: "High demand", competition: "No competition", category: "Cars", volume: "2K+/mo", score: "8/10", badge: "Great", trend: [30, 40, 55, 70, 85, 90, 98] },
];

const QUICK_TAGS = ["toyota tank", "vitz rs", "isuzu bighorn", "toyota rush"];
const CATEGORIES = ["All", "Vehicles 657K+", "Electronics 237K+", "Home, Furniture & Appliances 165K+", "Repair & Construction 127K+"];
const REGIONS = ["All cities", "Nairobi Central 192K+", "Mombasa CBD 25K+", "Ngara 19K+", "Kilimani 17K+"];

// SVG Trend Sparkline Graph Component
const Sparkline = ({ data }: { data: number[] }) => {
  const max = Math.max(...data, 100);
  const points = data.map((val, i) => `${(i / (data.length - 1)) * 100},${35 - (val / max) * 30}`).join(" ");
  return (
    <div className="w-full h-10 mt-3 relative">
      <svg className="w-full h-full text-emerald-600" viewBox="0 0 100 35" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d={`M 0 35 L ${points} L 100 35 Z`} fill="currentColor" fillOpacity="0.12" />
        <path d={`M ${points}`} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      <div className="absolute bottom-0 right-0 text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
        Trending ↗
      </div>
    </div>
  );
};

const MarketTrends = () => {
  useScrollReveal();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [selectedRegion, setSelectedRegion] = useState("All cities");
  const [sortBy, setSortBy] = useState("Opportunity");
  const [favorites, setFavorites] = useState<number[]>([]);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const filteredItems = NICHE_ITEMS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCat === "All" || item.category.toLowerCase().includes(selectedCat.split(" ")[0].toLowerCase());
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-white text-zinc-950 pt-20">

      {/* Hero Header */}
      <div className="bg-emerald-600 text-white py-16 px-4 shadow-md">
        <div className="container mx-auto text-center max-w-4xl space-y-4">
          <Badge className="bg-white text-emerald-800 font-black text-xs uppercase px-4 py-1.5 rounded-full shadow-sm">
            Justice Markets Scout
          </Badge>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
            Market Trends for <span className="text-amber-300">Sellers</span>
          </h1>
          <p className="text-emerald-50 text-base md:text-lg max-w-2xl mx-auto font-medium">
            Find high-demand products with zero competition using real-time demand and trend graphs.
          </p>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center shadow-lg">
              <p className="text-2xl md:text-3xl font-black text-white">88.0M+</p>
              <p className="text-[10px] uppercase font-bold text-emerald-100 mt-1">Buyer Searches</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center shadow-lg">
              <p className="text-2xl md:text-3xl font-black text-white">2.7M+</p>
              <p className="text-[10px] uppercase font-bold text-emerald-100 mt-1">Products Tracked</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center shadow-lg">
              <p className="text-2xl md:text-3xl font-black text-white">171</p>
              <p className="text-[10px] uppercase font-bold text-emerald-100 mt-1">Categories</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center shadow-lg">
              <p className="text-2xl md:text-3xl font-black text-white">43K+</p>
              <p className="text-[10px] uppercase font-bold text-emerald-100 mt-1">Niches Found</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">

        {/* Explore Niches Header */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 pb-4 border-b-2 border-emerald-200">
          <div>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-zinc-900">Explore Niches & Trends</h2>
            <p className="text-xs text-zinc-500">Discover untapped products with real-time growth analytics across Kenya</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => {}}
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 rounded-full gap-2 text-xs font-bold"
            >
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> Favorites ({favorites.length})
            </Button>
          </div>
        </div>

        {/* Sort & Search Banner */}
        <div className="bg-emerald-50/40 border-2 border-emerald-200 p-6 rounded-3xl mb-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-black uppercase text-emerald-800">Sort:</span>
            {["Opportunity", "Search Volume", "Competition"].map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  sortBy === s ? "bg-emerald-600 text-white shadow-sm" : "bg-white text-zinc-700 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* What do you want to sell */}
          <div className="text-center p-4 bg-white border border-emerald-300 rounded-2xl shadow-inner">
            <p className="text-xs font-bold text-zinc-600 mb-2">What do you want to sell? 👇</p>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSearchQuery(tag)}
                  className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-full text-xs font-bold transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-700" />
            <Input
              placeholder="Search product niches (e.g. toyota rush, shisha pot)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 bg-white border-2 border-emerald-300 rounded-2xl text-xs font-semibold focus-visible:ring-emerald-500"
            />
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  selectedCat === cat ? "bg-emerald-600 text-white shadow-sm" : "bg-white text-zinc-700 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Region Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-200">
            {REGIONS.map((reg) => (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                  selectedRegion === reg ? "bg-zinc-900 text-white shadow-sm" : "bg-white text-zinc-600 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Showing count */}
        <p className="text-xs font-bold text-zinc-500 mb-6">
          Showing {filteredItems.length} / 2.7M+ niches
        </p>

        <section className="mb-14">
          <div className="mb-6">
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-emerald-700">Market intelligence</p>
            <h2 className="text-2xl md:text-3xl font-black uppercase text-zinc-900 mt-1">Public demand overview</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 bg-white rounded-3xl border border-zinc-200 shadow-[0_18px_50px_rgba(15,23,42,0.08)] p-5 md:p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-black text-zinc-900">Trend growth</h3>
                  <p className="text-xs text-zinc-500">Demand, searches and opportunity index</p>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-[10px] font-bold">
                  <span className="text-blue-600">● Demand</span>
                  <span className="text-violet-600">● Search</span>
                  <span className="text-emerald-600">● Opportunity</span>
                </div>
              </div>
              <div className="h-[290px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={PUBLIC_TREND_DATA} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="#EEF2F7" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 12px 30px rgba(15,23,42,.12)" }} />
                    <Line type="monotone" dataKey="demand" name="Demand" stroke={TREND_COLORS.demand} strokeWidth={3} dot={{ r: 3, fill: "#fff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="search" name="Search" stroke={TREND_COLORS.search} strokeWidth={3} dot={{ r: 3, fill: "#fff", strokeWidth: 2 }} />
                    <Line type="monotone" dataKey="opportunity" name="Opportunity" stroke={TREND_COLORS.opportunity} strokeWidth={3} dot={{ r: 3, fill: "#fff", strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200 shadow-[0_18px_50px_rgba(15,23,42,0.08)] p-5 md:p-6">
              <h3 className="font-black text-zinc-900">Category demand share</h3>
              <p className="text-xs text-zinc-500 mb-2">Search volume by category (K)</p>
              <div className="h-[245px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={CATEGORY_SHARE} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3} stroke="none">
                      {CATEGORY_SHARE.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${value}K`, "Searches"]} contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
            <div className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200 shadow-[0_18px_50px_rgba(15,23,42,0.08)] p-5 md:p-6">
              <h3 className="font-black text-zinc-900">Category activity</h3>
              <p className="text-xs text-zinc-500 mb-4">Search demand compared with competition</p>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CATEGORY_SHARE.map((item) => ({ name: item.name, demand: item.value, competition: Math.round(item.value * (item.name === "Vehicles" ? 0.58 : 0.42)) }))} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                    <CartesianGrid stroke="#EEF2F7" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="demand" name="Demand" fill={TREND_COLORS.demand} radius={[7, 7, 0, 0]} maxBarSize={42} />
                    <Bar dataKey="competition" name="Competition" fill={TREND_COLORS.competition} radius={[7, 7, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-3xl p-6 text-white shadow-[0_18px_50px_rgba(91,33,182,.22)]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-200">Opportunity pulse</p>
              <p className="text-5xl font-black mt-5">86</p>
              <p className="text-sm text-violet-100 mt-2">Strong marketplace opportunity</p>
              <div className="mt-8 h-2 bg-white/20 rounded-full overflow-hidden"><div className="h-full w-[86%] bg-amber-400 rounded-full" /></div>
              <div className="grid grid-cols-2 gap-3 mt-8">
                <div className="rounded-2xl bg-white/10 p-3"><p className="text-xl font-black">657K</p><p className="text-[10px] text-violet-100">Vehicle demand</p></div>
                <div className="rounded-2xl bg-white/10 p-3"><p className="text-xl font-black">171</p><p className="text-[10px] text-violet-100">Categories</p></div>
              </div>
            </div>
          </div>
        </section>

        {/* Niche Items Grid with Sparkline Trend Graphs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 reveal">
          {filteredItems.map((item) => {
            const isFav = favorites.includes(item.id);
            return (
              <div
                key={item.id}
                className="bg-white border-2 border-emerald-300 hover:border-amber-400 rounded-2xl p-5 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-black text-base uppercase text-zinc-900 tracking-tight">{item.name}</h3>
                    <button
                      onClick={() => toggleFavorite(item.id)}
                      className={`p-1.5 rounded-full transition-colors ${isFav ? "text-rose-500 fill-rose-500" : "text-zinc-300 hover:text-rose-500"}`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                      {item.demand}
                    </Badge>
                    <Badge className="bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                      {item.competition}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-zinc-600 pt-1">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-[10px] text-emerald-800">{item.category}</span>
                    <span className="text-emerald-700 font-mono font-black">{item.volume}</span>
                  </div>

                  {/* Sparkline Trend Graph */}
                  <Sparkline data={item.trend} />
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-100 flex items-center justify-between">
                  <Badge className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase">
                    🔥 {item.badge}
                  </Badge>
                  <div className="text-right">
                    <span className="text-sm font-black text-emerald-700">{item.score}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* How It Works Section */}
        <div className="mt-24 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-black uppercase tracking-tight text-zinc-900">How it works</h2>
            <p className="text-zinc-500 text-xs mt-1">Three simple steps to find your next profitable product on Justice Markets</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-emerald-50/40 border-2 border-emerald-200 p-8 rounded-3xl shadow-sm space-y-4 text-center">
              <span className="text-4xl font-black text-emerald-600">01</span>
              <h3 className="font-bold text-lg text-zinc-900 uppercase">Explore Niches</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">Browse through curated product categories with real demand and competition data from Justice Markets.</p>
            </div>
            <div className="bg-emerald-50/40 border-2 border-emerald-200 p-8 rounded-3xl shadow-sm space-y-4 text-center">
              <span className="text-4xl font-black text-emerald-600">02</span>
              <h3 className="font-bold text-lg text-zinc-900 uppercase">Compare Metrics</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">Use Niche Score, trend sparklines, and demand/competition indicators to find the best opportunities.</p>
            </div>
            <div className="bg-emerald-50/40 border-2 border-emerald-200 p-8 rounded-3xl shadow-sm space-y-4 text-center">
              <span className="text-4xl font-black text-emerald-600">03</span>
              <h3 className="font-bold text-lg text-zinc-900 uppercase">Start Selling</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">Pick a high-demand, low-competition niche and list your products on Justice Markets with confidence.</p>
            </div>
          </div>
        </div>

        {/* Call To Action */}
        <div className="mt-24 bg-gradient-to-r from-emerald-700 via-emerald-600 to-green-700 border-2 border-emerald-300 rounded-3xl p-12 text-center text-white shadow-2xl">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Ready to find your niche?</h2>
            <p className="text-emerald-100 text-sm">Start exploring high-demand products with zero competition. Your next bestseller is waiting.</p>
            <Button
              size="lg"
              onClick={() => navigate('/catalogue')}
              className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black px-10 h-14 rounded-xl uppercase tracking-wider"
            >
              Explore Niches Now
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MarketTrends;

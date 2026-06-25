import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Search, Phone, Mail, MessageCircle, Car, Gauge, Settings as SettingsIcon, Heart, Shield, MapPin, Clock, CreditCard, Fuel, TrendingUp, Maximize2, X as XIcon, Clock as ClockIcon, BellRing, ChevronLeft, ChevronRight } from "lucide-react";
import { PaymentMethodsModal } from "@/components/PaymentMethodsModal";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { ColorBall } from "@/components/ColorSelector";
import specialOffer from "@/assets/special-offer.png";
import CarLikeButton from "@/components/CarLikeButton";
import CarCommentSection from "@/components/CarCommentSection";
import CarRating from "@/components/CarRating";
import { getCurrentSale } from "@/lib/currentSale";
import { getRecentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } from "@/lib/recentSearches";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import useDisableRightClick from "@/hooks/useDisableRightClick";
import FullscreenImageViewer from "@/components/FullscreenImageViewer";
import { useScrollReveal } from "@/hooks/useScrollReveal";

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  fuel_type: string | null;
  transmission: string | null;
  mileage: string | null;
  status: string | null;
  color: string | null;
  engine: string | null;
  images: any;
  stock_id: string | null;
  is_featured: boolean | null;
  created_at: string | null;
  yard_location: string | null;
}

const Catalogue = () => {
  useDisableRightClick();
  useScrollReveal();
  const sale = getCurrentSale();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    brand: searchParams.get("brand") || "all",
    year: "all",
    availability: "all",
    fuelType: "all",
    priceRange: [0, 50000000],
  });
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [email, setEmail] = useState("");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  const itemsPerPage = 12;
  const [recentSearches, setRecentSearches] = useState<string[]>(() => getRecentSearches("catalogue"));
  const [showRecent, setShowRecent] = useState(false);
  const [fullscreen, setFullscreen] = useState<{ images: string[]; title: string } | null>(null);

  useEffect(() => {
    document.title = "Cars for Sale in Kenya – Buy Affordable Used Cars | Justice Automotive Kenya";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Browse our extensive catalogue of verified cars for sale in Nairobi and across Kenya. From Toyota to Mercedes, we source only the best units with flexible payment plans.");
    }
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;
    const t = setTimeout(() => {
      addRecentSearch(q, "catalogue");
      setRecentSearches(getRecentSearches("catalogue"));
    }, 1200);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      const { data } = await supabase.from("brands").select("*").order("name");
      return data || [];
    },
  });

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async () => {
      if (user) {
        const { data } = await supabase.from("wishlist").select("car_id").eq("user_id", user.id);
        return data?.map(w => w.car_id) || [];
      }
      return JSON.parse(localStorage.getItem("wishlist") || "[]");
    },
  });

  useEffect(() => { if (wishlistData) setWishlist(wishlistData); }, [wishlistData]);

  const buildCarsQuery = () => {
    let query = supabase.from("cars").select("*", { count: 'exact' });
    if (searchQuery) {
      const q = searchQuery.trim().replace(/[,()]/g, " ");
      const conditions = [`make.ilike.%${q}%`, `model.ilike.%${q}%`, `stock_id.ilike.%${q}%`, `description.ilike.%${q}%` ];
      if (/^\d{4}$/.test(q)) conditions.push(`year.eq.${q}`);
      query = query.or(conditions.join(","));
    }
    if (filters.brand !== "all") query = query.eq("make", filters.brand);
    if (filters.year !== "all") query = query.eq("year", parseInt(filters.year));
    if (filters.availability !== "all") query = query.eq("status", filters.availability);
    if (filters.fuelType !== "all") query = query.eq("fuel_type", filters.fuelType);

    // Price range filtering
    query = query.gte("price", filters.priceRange[0]).lte("price", filters.priceRange[1]);

    if (stockFilter === "in-stock") query = query.neq("status", "sold");
    else if (stockFilter === "sold-out") query = query.eq("status", "sold");
    return query;
  };

  const { data: carsData, isLoading } = useQuery({
    queryKey: ['cars', searchQuery, filters, stockFilter, currentPage],
    queryFn: async () => {
      const from = (currentPage - 1) * itemsPerPage;
      const { data, error, count } = await buildCarsQuery().range(from, from + itemsPerPage - 1).order("created_at", { ascending: false });
      if (error) throw error;
      return { cars: data || [], total: count || 0 };
    },
  });

  const cars = carsData?.cars || [];
  const totalPages = Math.ceil((carsData?.total || 0) / itemsPerPage);

  const toggleWishlist = async (e: any, carId: string) => {
    e.preventDefault(); e.stopPropagation();
    try {
      if (wishlist.includes(carId)) {
        if (user) await supabase.from("wishlist").delete().eq("user_id", user.id).eq("car_id", carId);
        else localStorage.setItem("wishlist", JSON.stringify(JSON.parse(localStorage.getItem("wishlist") || "[]").filter((id: string) => id !== carId)));
        setWishlist(wishlist.filter(id => id !== carId));
        toast({ title: "Removed from whitelist" });
      } else {
        if (user) await supabase.from("wishlist").insert({ user_id: user.id, car_id: carId });
        else localStorage.setItem("wishlist", JSON.stringify([...JSON.parse(localStorage.getItem("wishlist") || "[]"), carId]));
        setWishlist([...wishlist, carId]);
        toast({ title: "Added to whitelist" });
      }
    } catch (err: any) { toast({ title: "Error", description: err.message, variant: "destructive" }); }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilters({ brand: "all", year: "all", availability: "all", fuelType: "all", priceRange: "all" });
    setStockFilter("all");
    setCurrentPage(1);
  };

  const getImages = (car: any): string[] => {
    if (car.main_images) {
      if (Array.isArray(car.main_images)) return car.main_images;
      try { const p = JSON.parse(car.main_images); if (Array.isArray(p)) return p; } catch {}
    }
    if (car.images) {
      if (Array.isArray(car.images)) return car.images;
      try { const p = JSON.parse(car.images); return Array.isArray(p) ? p : [p]; } catch { return [car.images]; }
    }
    return [];
  };

  const { data: filterOptions } = useQuery({
    queryKey: ['car-filter-options'],
    queryFn: async () => {
      const { data } = await supabase.from("cars").select("year, make, fuel_type");
      const uniqueYears = Array.from(new Set(data?.map(c => c.year))).filter(Boolean).sort((a, b) => b - a);
      const uniqueMakes = Array.from(new Set(data?.map(c => c.make).filter(m => m))).sort();
      const uniqueFuelTypes = Array.from(new Set(data?.map(c => c.fuel_type).filter(t => t))).sort();
      return { uniqueYears, uniqueMakes, uniqueFuelTypes };
    },
  });

  if (isLoading && !carsData) return <LoadingScreen />;

  return (
    <div className="min-h-screen">
      <div className="relative bg-zinc-50 dark:bg-zinc-900 py-12 border-b border-border mb-8">
        <div className="container mx-auto px-4 text-center">
          <Badge className="bg-red-600 text-white mb-4 rounded-none px-6 py-1.5 uppercase font-bold tracking-widest text-xs">
            {sale.badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">The <span className="text-red-600">Ultimate</span> Collection</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Experience premium automotive acquisition with our verified live archive. Up to 90% asset financing available.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
             <a href="https://wa.me/254722827458" target="_blank" rel="noopener noreferrer">
                <Button className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-8 rounded-none">
                  WhatsApp Specialist
                </Button>
             </a>
             <a href="tel:+254751555544">
                <Button variant="outline" className="border-border font-bold h-12 px-8 rounded-none">
                  Call Now
                </Button>
             </a>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-20">
        <div className="bg-white dark:bg-zinc-900 border border-border p-6 mb-12 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input placeholder="Search Inventory..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-11 bg-zinc-50 dark:bg-zinc-800 border-border" />
            </div>
            <Select value={filters.brand} onValueChange={(v) => setFilters({ ...filters, brand: v })}>
              <SelectTrigger className="h-11 bg-zinc-50 dark:bg-zinc-800 border-border"><SelectValue placeholder="Manufacturer" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Manufacturers</SelectItem>
                {filterOptions?.uniqueMakes.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.year} onValueChange={(v) => setFilters({ ...filters, year: v })}>
              <SelectTrigger className="h-11 bg-zinc-50 dark:bg-zinc-800 border-border"><SelectValue placeholder="Year" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {filterOptions?.uniqueYears.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.fuelType} onValueChange={(v) => setFilters({ ...filters, fuelType: v })}>
              <SelectTrigger className="h-11 bg-zinc-50 dark:bg-zinc-800 border-border"><SelectValue placeholder="Fuel" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fuel Types</SelectItem>
                {filterOptions?.uniqueFuelTypes.map(t => <SelectItem key={t} value={t!}>{t}</SelectItem>)}
              </SelectContent>
            </Select>

            <div className="flex flex-col justify-center space-y-2 px-2">
              <div className="flex justify-between items-center text-[9px] uppercase font-bold text-muted-foreground tracking-widest">
                <span>Price (KSH)</span>
                <span>{filters.priceRange[1].toLocaleString()}</span>
              </div>
              <Slider
                defaultValue={[50000000]}
                max={50000000}
                step={500000}
                onValueChange={(v) => setFilters({ ...filters, priceRange: [0, v[0]] })}
                className="py-2"
              />
            </div>

            <Button onClick={clearFilters} variant="outline" className="h-11 font-bold border-red-600/20 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">Reset</Button>
          </div>
        </div>

        {cars.length === 0 ? (
          <div className="bg-zinc-50 dark:bg-zinc-900 border border-border p-20 text-center">
            <Car className="h-16 w-16 mx-auto mb-6 text-zinc-300" />
            <h3 className="text-2xl font-bold mb-2">No Matches Found</h3>
            <Button onClick={clearFilters} className="bg-red-600 text-white font-bold px-10 h-12 rounded-none mt-4">View All</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 reveal">
            {cars.map((car) => {
              const imgs = getImages(car);
              return (
                <div key={car.id} className="business-card group flex flex-col relative">
                  <Link to={`/car/${car.id}`} className="block relative aspect-[16/11] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img src={imgs[0] || "/placeholder.svg"} alt={car.model} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                    <button
                      onClick={(e) => toggleWishlist(e, car.id)}
                      className={`absolute top-4 left-4 z-20 p-2 rounded-full backdrop-blur-md transition-all ${
                        wishlist.includes(car.id)
                          ? "bg-red-600 text-white shadow-lg scale-110"
                          : "bg-black/20 text-white hover:bg-red-600/80"
                      }`}
                      title={wishlist.includes(car.id) ? "Remove from whitelist" : "Add to whitelist"}
                    >
                      <Heart className={`h-4 w-4 ${wishlist.includes(car.id) ? "fill-current" : ""}`} />
                    </button>

                    <div className="absolute top-4 right-4 z-10">
                      {car.status === "sold" ? <Badge className="bg-zinc-900 text-white border-none rounded-none px-4 py-1 font-bold tracking-widest text-[10px]">SOLD OUT</Badge> : <Badge className="bg-red-600 text-white border-none rounded-none px-4 py-1 font-bold tracking-widest text-[10px]">IN STOCK</Badge>}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                      <div className="flex justify-between items-end">
                         <p className="text-white font-black text-xl tracking-tight">KSH {car.price?.toLocaleString()}</p>
                         <p className="text-white/80 text-xs font-bold uppercase tracking-widest">{car.year}</p>
                      </div>
                    </div>
                  </Link>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-xl uppercase tracking-tight group-hover:text-red-600 transition-colors">{car.make} {car.model}</h3>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1"><MapPin className="w-3 h-3 text-red-600" /> {car.yard_location || "Muthithi Rd, Westlands"}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-y border-border py-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded"><TrendingUp className="w-4 h-4 text-red-600" /></div>
                        <div><p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Mileage</p><p className="text-xs font-bold">{car.mileage || "N/A"}</p></div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded"><SettingsIcon className="w-4 h-4 text-red-600" /></div>
                        <div><p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Gearbox</p><p className="text-xs font-bold uppercase">{car.transmission || "N/A"}</p></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-auto">
                      <Button variant="outline" className="h-11 font-bold text-xs uppercase tracking-widest border-border hover:bg-zinc-50 rounded-none" onClick={() => navigate(`/car/${car.id}`)}>Details</Button>
                      <a href={`https://wa.me/254722827458?text=Interested in ${car.year} ${car.make} ${car.model}`} target="_blank" rel="noopener noreferrer" className="block">
                        <Button className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-none">WhatsApp</Button>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-20 flex justify-center">
            <Pagination>
              <PaginationContent className="gap-3">
                <PaginationItem>
                  <button
                    onClick={() => {
                      setCurrentPage(prev => Math.max(1, prev - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-4 py-2 font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-red-600 disabled:opacity-20 transition-all group"
                  >
                    <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    PREVIOUS
                  </button>
                </PaginationItem>

                <div className="flex items-center gap-2">
                  {[...Array(totalPages)].map((_, i) => {
                    const pageNum = i + 1;
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                    ) {
                      return (
                        <PaginationItem key={pageNum}>
                          <button
                            onClick={() => {
                              setCurrentPage(pageNum);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-12 h-12 flex items-center justify-center font-bold text-sm border-2 transition-all ${
                              currentPage === pageNum
                                ? "bg-red-600 border-red-600 text-white shadow-[0_0_20px_rgba(255,0,0,0.3)]"
                                : "border-border hover:border-red-600/50 hover:text-red-600 bg-white dark:bg-zinc-900"
                            }`}
                          >
                            {pageNum}
                          </button>
                        </PaginationItem>
                      );
                    }
                    if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                      return (
                        <PaginationItem key={pageNum}>
                          <span className="px-2 text-muted-foreground font-bold">...</span>
                        </PaginationItem>
                      );
                    }
                    return null;
                  })}
                </div>

                <PaginationItem>
                  <button
                    onClick={() => {
                      setCurrentPage(prev => Math.min(totalPages, prev + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-4 py-2 font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-red-600 disabled:opacity-20 transition-all group"
                  >
                    NEXT
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}

        {/* VIP Arrival Alerts Section */}
        <section className="mt-32 bg-zinc-950 text-white p-12 md:p-20 relative overflow-hidden border border-white/5">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80')] opacity-10 bg-cover bg-center" />
          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex h-16 w-16 bg-red-600/10 rounded-full items-center justify-center border border-red-600/20 mb-4 animate-pulse">
               <BellRing className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase">VIP <span className="text-red-600">Arrival</span> Alerts</h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Secure priority intelligence. Be the first to receive detailed dossiers on incoming high-performance
              units before they reach the public archive.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 pt-4" onSubmit={(e) => {
              e.preventDefault();
              toast({ title: "Intelligence Logged", description: "You have been added to the VIP priority list." });
              setEmail("");
            }}>
              <Input
                type="email"
                placeholder="Secure Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-14 bg-white/5 border-white/10 rounded-none text-white focus:ring-red-600"
              />
              <Button type="submit" className="h-14 bg-red-600 hover:bg-red-700 text-white font-bold px-12 rounded-none uppercase tracking-widest text-xs shrink-0">
                Initialize Alerts
              </Button>
            </form>
            <p className="text-[9px] uppercase font-bold text-zinc-600 tracking-[0.3em]">
               Restricted Data Handling • End-to-End Encrypted
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Catalogue;

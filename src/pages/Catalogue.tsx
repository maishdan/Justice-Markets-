import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Search, Phone, Mail, MessageCircle, Car, Gauge, Settings as SettingsIcon, Heart, Shield, MapPin, Clock, CreditCard, Fuel } from "lucide-react";
import { PaymentMethodsModal } from "@/components/PaymentMethodsModal";
import { supabase } from "@/integrations/supabase/client";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { ColorBall } from "@/components/ColorSelector";
import christmasGarland from "@/assets/christmas-garland.png";
import specialOffer from "@/assets/special-offer.png";
import CarLikeButton from "@/components/CarLikeButton";
import CarCommentSection from "@/components/CarCommentSection";
import CarRating from "@/components/CarRating";
import { getCurrentSale } from "@/lib/currentSale";
import { getRecentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } from "@/lib/recentSearches";
import { X as XIcon, Clock as ClockIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import useDisableRightClick from "@/hooks/useDisableRightClick";
import FullscreenImageViewer from "@/components/FullscreenImageViewer";
import { Maximize2 } from "lucide-react";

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

interface Brand {
  id: string;
  name: string;
  logo_url: string | null;
}

const Catalogue = () => {
  useDisableRightClick();
  const sale = getCurrentSale();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    brand: searchParams.get("brand") || "all",
    year: "all",
    availability: "all",
    fuelType: "all",
    priceRange: "all",
  });
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  const itemsPerPage = 12;
  const [recentSearches, setRecentSearches] = useState<string[]>(() => getRecentSearches("catalogue"));
  const [showRecent, setShowRecent] = useState(false);
  const [fullscreen, setFullscreen] = useState<{ images: string[]; title: string } | null>(null);

  // Persist search after the user pauses typing (debounced)
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;
    const t = setTimeout(() => {
      addRecentSearch(q, "catalogue");
      setRecentSearches(getRecentSearches("catalogue"));
    }, 1200);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Fetch brands with React Query
  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      const { data } = await supabase
        .from("brands")
        .select("*")
        .order("name");
      return data || [];
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch wishlist with React Query
  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async () => {
      if (user) {
        const { data } = await supabase
          .from("wishlist")
          .select("car_id")
          .eq("user_id", user.id);
        return data?.map(w => w.car_id) || [];
      }
      return JSON.parse(localStorage.getItem("wishlist") || "[]");
    },
    staleTime: 1 * 60 * 1000,
  });

  useEffect(() => {
    if (wishlistData) {
      setWishlist(wishlistData);
    }
  }, [wishlistData]);

  // Build optimized query
  const buildCarsQuery = () => {
    let query = supabase
      .from("cars")
      .select("*", { count: 'exact' });

    // Apply filters at database level
    if (searchQuery) {
      const q = searchQuery.trim();
      const safe = q.replace(/[,()]/g, " ");
      const conditions = [
        `make.ilike.%${safe}%`,
        `model.ilike.%${safe}%`,
        `color.ilike.%${safe}%`,
        `fuel_type.ilike.%${safe}%`,
        `transmission.ilike.%${safe}%`,
        `drive_type.ilike.%${safe}%`,
        `engine.ilike.%${safe}%`,
        `mileage.ilike.%${safe}%`,
        `stock_id.ilike.%${safe}%`,
        `vin.ilike.%${safe}%`,
        `description.ilike.%${safe}%`,
        `notes.ilike.%${safe}%`,
        `status.ilike.%${safe}%`,
      ];
      // Only add year.eq if numeric
      if (/^\d{4}$/.test(q)) conditions.push(`year.eq.${q}`);
      query = query.or(conditions.join(","));
    }

    if (filters.brand !== "all") {
      query = query.eq("make", filters.brand);
    }

    const locationParam = searchParams.get("location");
    if (locationParam) {
      query = query.ilike("yard_location", `%${locationParam}%`);
    }

    if (filters.year !== "all") {
      query = query.eq("year", parseInt(filters.year));
    }

    if (filters.availability !== "all") {
      query = query.eq("status", filters.availability);
    }

    if (filters.fuelType !== "all") {
      query = query.eq("fuel_type", filters.fuelType);
    }

    if (filters.priceRange !== "all") {
      const [min, max] = filters.priceRange.split("-").map(Number);
      if (max) {
        query = query.gte("price", min).lte("price", max);
      } else {
        query = query.gte("price", min);
      }
    }

    if (stockFilter === "in-stock") {
      query = query.neq("status", "sold");
    } else if (stockFilter === "sold-out") {
      query = query.eq("status", "sold");
    }

    return query;
  };

  // Fetch cars with React Query and server-side pagination
  const { data: carsData, isLoading } = useQuery({
    queryKey: ['cars', searchQuery, filters, stockFilter, currentPage],
    queryFn: async () => {
      const from = (currentPage - 1) * itemsPerPage;
      const to = from + itemsPerPage - 1;

      const { data, error, count } = await buildCarsQuery()
        .range(from, to)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return {
        cars: data || [],
        total: count || 0,
      };
    },
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
    placeholderData: (previousData) => previousData, // Keep previous data while loading
  });

  const cars = carsData?.cars || [];
  const totalPages = Math.ceil((carsData?.total || 0) / itemsPerPage);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters, stockFilter]);

  // Check for brand filter from URL
  useEffect(() => {
    const brandParam = searchParams.get("brand");
    if (brandParam) {
      setFilters(prev => ({ ...prev, brand: brandParam }));
    }
  }, [searchParams]);


  const toggleWishlist = async (e: React.MouseEvent, carId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (wishlist.includes(carId)) {
        if (user) {
          await supabase
            .from("wishlist")
            .delete()
            .eq("user_id", user.id)
            .eq("car_id", carId);
        } else {
          const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
          localStorage.setItem("wishlist", JSON.stringify(local.filter((id: string) => id !== carId)));
        }
        setWishlist(wishlist.filter(id => id !== carId));
        toast({ title: "Removed from whitelist" });
      } else {
        if (user) {
          await supabase
            .from("wishlist")
            .insert({ user_id: user.id, car_id: carId });
        } else {
          const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
          localStorage.setItem("wishlist", JSON.stringify([...local, carId]));
        }
        setWishlist([...wishlist, carId]);
        toast({ title: "Added to whitelist" });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };


  const clearFilters = () => {
    setSearchQuery("");
    setFilters({
      brand: "all",
      year: "all",
      availability: "all",
      fuelType: "all",
      priceRange: "all",
    });
    setStockFilter("all");
    setCurrentPage(1);
  };

  const getImages = (car: any): string[] => {
    // Try new image structure first (main_images)
    if (car.main_images) {
      if (Array.isArray(car.main_images) && car.main_images.length > 0) {
        return car.main_images;
      }
      if (typeof car.main_images === 'string') {
        try {
          const parsed = JSON.parse(car.main_images);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {}
      }
    }

    // Fallback to old images field
    if (car.images) {
      if (Array.isArray(car.images)) return car.images;
      if (typeof car.images === 'string') {
        try {
          const parsed = JSON.parse(car.images);
          return Array.isArray(parsed) ? parsed : [parsed];
        } catch {
          return [car.images];
        }
      }
    }
    
    return [];
  };

  const getBrandLogo = (make: string) => {
    const brand = brands.find(b => b.name.toLowerCase() === make.toLowerCase());
    return brand?.logo_url;
  };

  // Fetch filter options separately (cached)
  const { data: filterOptions } = useQuery({
    queryKey: ['car-filter-options'],
    queryFn: async () => {
      const { data } = await supabase
        .from("cars")
        .select("year, make, fuel_type");
      
      const uniqueYears = Array.from(new Set(data?.map((car) => car.year) || []))
        .filter(Boolean)
        .sort((a, b) => b - a);
      
      const uniqueMakes = Array.from(new Set(data?.map((car) => car.make).filter(make => make && make.trim() !== '') || []))
        .sort();
      
      const uniqueFuelTypes = Array.from(new Set(data?.map((car) => car.fuel_type).filter(type => type && type.trim() !== '') || []))
        .sort();

      return { uniqueYears, uniqueMakes, uniqueFuelTypes };
    },
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  });

  const uniqueYears = filterOptions?.uniqueYears || [];
  const uniqueMakes = filterOptions?.uniqueMakes || [];
  const uniqueFuelTypes = filterOptions?.uniqueFuelTypes || [];

  if (isLoading && !carsData) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen">
      {/* SEO Meta Section - Hidden but crawlable */}
      <div className="sr-only" aria-hidden="true">
        <h2>Popular Cars in Kenya 2026</h2>
        <p>Toyota Land Cruiser Prado, Toyota Land Cruiser V8, Toyota Harrier, Toyota RAV4, Toyota Vanguard, Toyota Hilux, Toyota Fortuner, Toyota Premio, Toyota Allion, Toyota Axio, Mazda CX-5, Mazda CX-8, Nissan X-Trail, Nissan Note, Nissan Juke, Subaru Forester, Subaru Outback, Subaru XV, Mercedes-Benz C-Class, Mercedes-Benz E-Class, BMW X3, BMW X5, Lexus RX 350, Lexus NX, Honda CR-V, Mitsubishi Outlander</p>
        <p>Car dealers in Nairobi, best car dealership in Kenya, asset financing Kenya, buy car on loan Kenya, car financing Nairobi, Westlands car yard, used cars for sale Kenya, import cars Kenya, Toyota cars for sale Nairobi, Mazda CX-5 Kenya, Nissan X-Trail Kenya, Subaru Forester Kenya, Lexus RX 350 Kenya, BMW X5 Kenya, Mercedes Benz cars Kenya, buy SUV in Kenya, affordable cars Kenya, Japanese cars Kenya, bank car financing Kenya, hire purchase cars Kenya, car loan Kenya 2026, Nairobi motor dealers, top car dealers Westlands, Ultimate Platinum Cars Ltd, used SUVs Nairobi, family cars Kenya, luxury cars Kenya, car yard Westlands Nairobi, fast car financing Kenya, trusted car dealers Kenya</p>
      </div>

      {/* Hero Banner Section */}
      <div className="relative bg-gradient-to-br from-primary/20 via-background to-secondary/20 py-3 mb-4">
        {/* Dynamic Monthly Sale Badge - Top Center */}
        <div className="flex justify-center mb-2 pt-1">
          <div className="bg-gradient-to-r from-primary via-yellow-500 to-primary px-6 py-2 rounded-full shadow-lg animate-pulse">
            <span className="text-white font-bold text-lg">🎉 {sale.short} - Up to 90% Asset Financing</span>
          </div>
        </div>
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-end gap-3 mb-4">
            <Button
              variant="outline"
              onClick={() => navigate('/asset-finance')}
              className="font-semibold bg-primary/10 border-primary"
            >
              Apply for Asset Finance
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/trade-in-submission')}
              className="font-semibold"
            >
              TRADE IN
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/rental-catalogue')}
              className="font-semibold"
            >
              RENT
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/motorbikes')}
              className="font-semibold"
            >
              MOTORBIKES
            </Button>
          </div>
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-bold mb-2 bg-gradient-accent bg-clip-text text-transparent">
              {sale.tagline}
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mb-2">
              Buy Quality Vehicles with Up to 90% Asset Financing • Fast 3-Day Approval • Nairobi Westlands
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Toyota • Mazda • Nissan • Subaru • BMW • Mercedes • Lexus • Honda & More
            </p>
            
            {/* Contact Buttons */}
            <div className="flex flex-wrap justify-center gap-3 mb-4">
              <a href="https://wa.me/254736464646" target="_blank" rel="noopener noreferrer">
                <Button size="default" className="gap-2 bg-red-600 hover:bg-red-700">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp: 0736 464 646
                </Button>
              </a>
              <a href="tel:+254736464646">
                <Button size="default" variant="outline" className="gap-2">
                  <Phone className="h-4 w-4" />
                  Call Now
                </Button>
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 max-w-4xl mx-auto">
              <div className="glass-strong rounded-lg p-2 flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary flex-shrink-0" />
                <div className="text-left">
                  <p className="font-semibold text-xs">Verified Vehicles</p>
                  <p className="text-xs text-muted-foreground">100% Quality Assured</p>
                </div>
              </div>
            <a href="https://maps.app.goo.gl/92DgyWn62UNSR26p8" target="_blank" rel="noopener noreferrer" className="block">
                <div className="bg-white dark:bg-zinc-900 border border-border p-3 flex items-center gap-3 hover:shadow-md transition-all cursor-pointer">
                  <MapPin className="h-6 w-6 text-red-600 flex-shrink-0" />
                  <div className="text-left">
                    <p className="font-bold text-xs uppercase tracking-tight">Showroom Location</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Muthithi Rd, Westlands</p>
                  </div>
                </div>
              </a>
              <div className="glass-strong rounded-lg p-2 flex items-center gap-2">
                <Clock className="h-6 w-6 text-primary flex-shrink-0" />
                <div className="text-left">
                  <p className="font-semibold text-xs">Quick Processing</p>
                  <p className="text-xs text-muted-foreground">7-21 Days Logbook</p>
                </div>
              </div>
              <button 
                onClick={() => setPaymentModalOpen(true)}
                className="glass-strong rounded-lg p-2 flex items-center gap-2 hover:scale-105 transition-transform cursor-pointer w-full"
              >
                <CreditCard className="h-6 w-6 text-primary flex-shrink-0" />
                <div className="text-left">
                  <p className="font-semibold text-xs">Lipa Mdogo Mdogo</p>
                  <p className="text-xs text-muted-foreground">Flexible Payment Plans</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-8">

        {/* Search and Filters */}
        <div className="bg-white dark:bg-zinc-900 border border-border p-6 mb-12 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input
                placeholder="Search Inventory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 bg-zinc-50 dark:bg-zinc-800 border-border"
              />
            </div>

            <Select value={filters.brand} onValueChange={(v) => setFilters({ ...filters, brand: v })}>
              <SelectTrigger className="h-11 bg-zinc-50 dark:bg-zinc-800 border-border">
                <SelectValue placeholder="Manufacturer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Manufacturers</SelectItem>
                {uniqueMakes.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={filters.year} onValueChange={(v) => setFilters({ ...filters, year: v })}>
              <SelectTrigger className="h-11 bg-zinc-50 dark:bg-zinc-800 border-border">
                <SelectValue placeholder="Model Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {uniqueYears.map((y) => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={filters.fuelType} onValueChange={(v) => setFilters({ ...filters, fuelType: v })}>
              <SelectTrigger className="h-11 bg-zinc-50 dark:bg-zinc-800 border-border">
                <SelectValue placeholder="Fuel Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fuel Types</SelectItem>
                {uniqueFuelTypes.map((t) => <SelectItem key={t} value={t!}>{t}</SelectItem>)}
              </SelectContent>
            </Select>

            <Button onClick={clearFilters} variant="outline" className="h-11 font-bold border-red-600/20 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">
              Reset Filters
            </Button>
          </div>
        </div>

        {/* Cars Grid */}
        {cars.length === 0 ? (
          <div className="bg-zinc-50 dark:bg-zinc-900 border border-border p-20 text-center">
            <Car className="h-16 w-16 mx-auto mb-6 text-zinc-300" />
            <h3 className="text-2xl font-bold mb-2">No Matches Found</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Our specialists can source any vehicle for you. Connect with us via WhatsApp for a personalized quote.
            </p>
            <Button onClick={clearFilters} className="bg-red-600 hover:bg-red-700 text-white font-bold px-10 h-12 rounded-none">
              View All Inventory
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {cars.map((car) => {
                const images = getImages(car);
                const brandLogo = getBrandLogo(car.make);
                
                return (
                  <div
                    key={car.id}
                    className="business-card group flex flex-col relative"
                  >
                    <Link to={`/car/${car.id}`} className="block relative aspect-[16/11] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                      <img
                        src={images[0] || "/placeholder.svg"}
                        alt={car.model}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-4 right-4 z-10">
                        {car.status === "sold" ? (
                          <Badge className="bg-zinc-900 text-white border-none rounded-none px-4 py-1 font-bold tracking-widest text-[10px]">SOLD OUT</Badge>
                        ) : (
                          <Badge className="bg-red-600 text-white border-none rounded-none px-4 py-1 font-bold tracking-widest text-[10px]">IN STOCK</Badge>
                        )}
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
                          <h3 className="font-bold text-xl uppercase tracking-tight group-hover:text-red-600 transition-colors">
                            {car.make} {car.model}
                          </h3>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">
                            <MapPin className="w-3 h-3 text-red-600" />
                            {car.yard_location || "Muthithi Rd, Westlands"}
                          </div>
                        </div>
                        {brandLogo && <img src={brandLogo} alt={car.make} className="h-6 w-auto grayscale opacity-50" />}
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-y border-border py-4 mb-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded">
                            <TrendingUp className="w-4 h-4 text-red-600" />
                          </div>
                          <div>
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Mileage</p>
                            <p className="text-xs font-bold">{car.mileage || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded">
                            <SettingsIcon className="w-4 h-4 text-red-600" />
                          </div>
                          <div>
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Gearbox</p>
                            <p className="text-xs font-bold uppercase">{car.transmission || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded">
                            <Fuel className="w-4 h-4 text-red-600" />
                          </div>
                          <div>
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Energy</p>
                            <p className="text-xs font-bold uppercase">{car.fuel_type || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded">
                             <div className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: car.color?.toLowerCase() || 'transparent' }} />
                          </div>
                          <div>
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Exterior</p>
                            <p className="text-xs font-bold uppercase">{car.color || "N/A"}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-auto">
                        <Button
                          variant="outline"
                          className="h-11 font-bold text-xs uppercase tracking-widest border-border hover:bg-zinc-50 rounded-none"
                          onClick={() => navigate(`/car/${car.id}`)}
                        >
                          Details
                        </Button>
                        <a 
                          href={`https://wa.me/254736464646?text=Interested in ${car.year} ${car.make} ${car.model}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <Button className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-none">
                            WhatsApp
                          </Button>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination className="mt-12">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let page;
                    if (totalPages <= 5) {
                      page = i + 1;
                    } else if (currentPage <= 3) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i;
                    } else {
                      page = currentPage - 2 + i;
                    }
                    return (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => setCurrentPage(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}

        {/* Popular Car Categories SEO Section */}
        <div className="bg-white dark:bg-zinc-900 border border-border p-12 mt-20 shadow-sm">
          <h2 className="text-2xl font-bold mb-8 text-center uppercase tracking-tight">Popular Inventory Segments</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              "Toyota Land Cruiser Prado", "Toyota Land Cruiser V8", "Toyota Harrier", 
              "Toyota RAV4", "Toyota Hilux", "Toyota Fortuner",
              "Toyota Premio", "Toyota Allion", "Toyota Axio",
              "Mazda CX-5", "Mazda CX-8", "Nissan X-Trail",
              "Nissan Note", "Nissan Juke", "Subaru Forester",
              "Subaru Outback", "Subaru XV", "BMW X3",
              "BMW X5", "Mercedes C-Class", "Mercedes E-Class",
              "Lexus RX 350", "Lexus NX", "Honda CR-V"
            ].map((car) => (
              <Button
                key={car}
                variant="outline"
                size="sm"
                className="text-[10px] font-bold uppercase h-auto py-3 px-4 border-zinc-200 dark:border-zinc-800 hover:text-red-600 transition-colors"
                onClick={() => setSearchQuery(car.split(" ").slice(0, 2).join(" "))}
              >
                {car}
              </Button>
            ))}
          </div>
        </div>

        {/* Asset Finance CTA Section */}
        <div className="bg-zinc-950 text-white p-12 md:p-20 mt-12 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-8">
              <CreditCard className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tighter">Strategic Asset Financing</h2>
            <p className="text-zinc-400 mb-12 text-lg max-w-2xl mx-auto">
              Unlock your next acquisition with up to 90% leverage and professional credit structuring.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12 text-left">
              <div className="bg-white/5 border border-white/10 p-8">
                <h3 className="font-bold mb-4 uppercase tracking-widest text-red-500 text-sm">Salaried Professional</h3>
                <ul className="space-y-3 text-sm text-zinc-300">
                  <li className="flex items-center gap-2"><div className="w-1 h-1 bg-red-600" /> 06 Months Bank Ledger</li>
                  <li className="flex items-center gap-2"><div className="w-1 h-1 bg-red-600" /> 03 Recent Remuneration Slips</li>
                  <li className="flex items-center gap-2"><div className="w-1 h-1 bg-red-600" /> Valid Identification & KRA</li>
                </ul>
              </div>
              <div className="bg-white/5 border border-white/10 p-8">
                <h3 className="font-bold mb-4 uppercase tracking-widest text-red-500 text-sm">Enterprise Owner</h3>
                <ul className="space-y-3 text-sm text-zinc-300">
                  <li className="flex items-center gap-2"><div className="w-1 h-1 bg-red-600" /> 12 Months Corporate Ledger</li>
                  <li className="flex items-center gap-2"><div className="w-1 h-1 bg-red-600" /> Mobile Money Business Record</li>
                  <li className="flex items-center gap-2"><div className="w-1 h-1 bg-red-600" /> Statutory Compliance Documents</li>
                </ul>
              </div>
            </div>

            <Button 
              size="lg" 
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-12 h-14 rounded-none shadow-xl"
              onClick={() => navigate('/asset-finance')}
            >
              Initialize Application
            </Button>
            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-6">Decision Window: 72 Working Hours</p>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="bg-white dark:bg-zinc-900 border border-border p-12 md:p-20 mt-12 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Custom Unit <span className="text-red-600">Sourcing</span></h2>
            <p className="text-muted-foreground text-lg">
              Can't find your specific requirement in our live archive? Our international sourcing team can identify and import your preferred unit.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <a href="https://wa.me/254736464646" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white font-bold px-10 h-14 rounded-none">
                  WhatsApp Specialist
                </Button>
              </a>
              <a href="tel:+254736464646">
                <Button size="lg" variant="outline" className="border-border font-bold px-10 h-14 rounded-none">
                  Call Main Office
                </Button>
              </a>
            </div>

            <div className="pt-12 border-t border-border flex flex-col md:flex-row justify-center gap-12 text-xs font-bold uppercase tracking-widest text-muted-foreground">
               <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-red-600" /> Muthithi Rd, Westlands</div>
               <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-red-600" /> support@ultimateplatinumcarsltd.com</div>
               <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-red-600" /> Verified Dealership</div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods Modal */}
      <PaymentMethodsModal open={paymentModalOpen} onOpenChange={setPaymentModalOpen} />

      {/* Fullscreen image viewer */}
      <FullscreenImageViewer
        open={!!fullscreen}
        onOpenChange={(o) => !o && setFullscreen(null)}
        images={fullscreen?.images || []}
        title={fullscreen?.title}
      />
    </div>
  );
};

export default Catalogue;

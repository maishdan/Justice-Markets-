import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Car, Shield, Globe, Award, Users,
  TrendingUp, CheckCircle, Heart, ArrowRight, Star,
  Clock, DollarSign, Phone, Mail, CreditCard, ChevronRight, ChevronLeft,
  Search, Tag, PlusCircle, Sparkles, MapPin, MessageSquare,
  Building, Bike, Smartphone, Wrench, Briefcase, Filter, Check, Zap, Lock, Eye,
  ShoppingBag, Store, UserPlus, LogIn, Laptop, Shirt, Home as HomeIcon
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import BrandMarquee from "@/components/BrandMarquee";
import { getCurrentSale } from "@/lib/currentSale";
import logo from "@/assets/logo.png";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import SmartSearchBox from "@/components/SmartSearchBox";
import { authSupabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ParticleNetwork from "@/components/ParticleNetwork";

const HERO_SLIDES = [
  {
    image: "/Back 1.png",
    title: "Kenya's #1 Multi-Vendor Marketplace",
    subtitle: "Buy & Sell Cars, Electronics, Fashion, Property & Services. Open to All Vendors.",
    tag: "OPEN MARKETPLACE",
  },
  {
    image: "/back 2.png",
    title: "Direct Product Selling & Vendor Hub",
    subtitle: "Buy & Sell Verified Cars, Electronics, Property, Fashion & More Without Middlemen.",
    tag: "DIRECT E-COMMERCE",
  },
];

const MARKETPLACE_DEPARTMENTS = [
  { id: "cars", name: "Cars & Vehicles", icon: Car, count: "500+ Items", link: "/catalogue", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "electronics", name: "Phones & Laptops", icon: Laptop, count: "850+ Items", link: "/catalogue", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "fashion", name: "Fashion & Apparel", icon: Shirt, count: "1.2K+ Items", link: "/catalogue", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "realestate", name: "Property & Houses", icon: HomeIcon, count: "300+ Items", link: "/catalogue", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "spares", name: "Spare Parts & Rims", icon: Wrench, count: "600+ Items", link: "/catalogue", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "services", name: "Professional Services", icon: Briefcase, count: "400+ Providers", link: "/catalogue", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
];

const FLASH_DEALS = [
  {
    id: 1,
    title: "Toyota Fielder 2016 (Mint Condition)",
    price: "1,250,000",
    oldPrice: "1,450,000",
    discount: "14% OFF",
    image: "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80",
    seller: "Justice Motors"
  },
  {
    id: 2,
    title: "Apple MacBook Pro M2 16GB",
    price: "145,000",
    oldPrice: "180,000",
    discount: "19% OFF",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80",
    seller: "TechHub Nairobi"
  },
  {
    id: 3,
    title: "Subaru Forester XT Turbo",
    price: "2,100,000",
    oldPrice: "2,400,000",
    discount: "12% OFF",
    image: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80",
    seller: "Apex Motors"
  },
  {
    id: 4,
    title: "Samsung Galaxy S24 Ultra",
    price: "125,000",
    oldPrice: "155,000",
    discount: "20% OFF",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80",
    seller: "Mobile Plaza"
  },
];

const TYPING_PHRASES = [
  "Sell Your Cars, Phones, Fashion & Property Instantly.",
  "Connect Directly With 60K+ Verified Buyers in Kenya.",
  "100% Secure Vendor Storefronts with Zero Commission.",
  "Browse Thousands of Quality Products on Justice Markets."
];

const useTypewriter = (words: string[], speed = 80, pause = 2500) => {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    if (index === words.length) {
      setIndex(0);
      return;
    }

    if (subIndex === words[index].length + 1 && !reverse) {
      const timeout = setTimeout(() => setReverse(true), pause);
      return () => clearTimeout(timeout);
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
      setText(words[index].substring(0, subIndex));
    }, reverse ? speed / 2 : speed);

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, words, speed, pause]);

  return text;
};

const Home = () => {
  useScrollReveal();
  const sale = getCurrentSale();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Hero carousel state (1-minute interval slide & flip)
  const [activeSlide, setActiveSlide] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [progress, setProgress] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All Kenya");

  // Data state
  const [featuredCars, setFeaturedCars] = useState<any[]>([]);
  const [availableCars, setAvailableCars] = useState<any[]>([]);
  const [greeting, setGreeting] = useState("");

  // Post Ad Modal State
  const [showPostAdModal, setShowPostAdModal] = useState(false);
  const [adForm, setAdForm] = useState({
    title: "",
    category: "cars",
    price: "",
    phone: "",
    location: "Nairobi",
    description: "",
  });

  // Scroll reveal observed pop-up tiles
  const [visibleTiles, setVisibleTiles] = useState<Record<string, boolean>>({});
  const tileRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const typedMarketingMessage = useTypewriter(TYPING_PHRASES);

  useEffect(() => {
    document.title = "Justice Markets Kenya – Multi-Vendor Marketplace & Car Dealership | Built by My World Africa";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Justice Markets Kenya is Kenya's premier open marketplace where anyone can buy, sell, login, and advertise products, electronics, and vehicles. Built by My World Africa.");
    }

    const hours = new Date().getHours();
    if (hours < 12) setGreeting("Good Morning");
    else if (hours < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    fetchAllData();
  }, []);

  // 1-minute slide timer (60 seconds flip and slide left)
  useEffect(() => {
    const duration = 60000;
    const step = 200;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          triggerSlideNext();
          return 0;
        }
        return prev + (step / duration) * 100;
      });
    }, step);

    return () => clearInterval(timer);
  }, [activeSlide]);

  // Pop-up tile scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-tile-id");
            if (id) {
              setVisibleTiles((prev) => ({ ...prev, [id]: true }));
            }
          }
        });
      },
      { threshold: 0.15 }
    );

    Object.values(tileRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const triggerSlideNext = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
      setIsFlipping(false);
      setProgress(0);
    }, 600);
  };

  const triggerSlidePrev = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setActiveSlide((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
      setIsFlipping(false);
      setProgress(0);
    }, 600);
  };

  const fetchAllData = async () => {
    const { data: featuredData } = await supabase
      .from("cars")
      .select("*")
      .eq("is_featured", true)
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .limit(8);
    const { data: marketplaceFeatured } = await (authSupabase as any)
      .from("marketplace_listings")
      .select("*")
      .eq("status", "approved")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(8);

    const normalizedMarketplace = (marketplaceFeatured || []).map((listing: any) => ({
      id: listing.id,
      make: listing.listing_type,
      model: listing.title,
      year: new Date(listing.created_at).getFullYear(),
      price: listing.price,
      yard_location: listing.location,
      images: Array.isArray(listing.images) ? listing.images : [],
      is_featured: listing.is_featured,
      marketplace_category: listing.category,
      contact_whatsapp: listing.contact_whatsapp,
    }));

    setFeaturedCars([...(featuredData || []), ...normalizedMarketplace].slice(0, 8));

    const { data: available } = await supabase
      .from("cars")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .limit(32);
    if (available) setAvailableCars(available);
  };

  const getImageUrl = (images: any) => {
    if (!images) return "/placeholder.svg";
    const imageArray = Array.isArray(images) ? images : [];
    return imageArray[0] || "/placeholder.svg";
  };

  const handleSearchSubmit = (submittedValue = searchQuery) => {
    if (submittedValue.trim()) {
      navigate(`/catalogue?search=${encodeURIComponent(submittedValue)}`);
    } else {
      navigate("/catalogue");
    }
  };

  const handlePostAdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Ad Submitted Successfully! 🎉",
      description: "Your product or vehicle is now live for buyers across Kenya on Justice Markets.",
    });
    setShowPostAdModal(false);
    setAdForm({ title: "", category: "cars", price: "", phone: "", location: "Nairobi", description: "" });
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-zinc-900 overflow-x-hidden pt-16">

      {/* TOP MARKETPLACE UTILITY BAR */}
      <div className="bg-emerald-700 text-white border-b border-emerald-600 text-xs py-2 px-4 shadow-sm">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 font-bold">
              <Phone className="w-3.5 h-3.5" /> Hotline: +254 751 555 544
            </span>
            <span className="hidden sm:inline text-emerald-200">|</span>
            <span className="hidden sm:inline font-medium">🚀 Free Delivery on Selected Orders across Nairobi & Kenya</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth" className="flex items-center gap-1 font-bold hover:text-emerald-100 transition-colors">
              <LogIn className="w-3.5 h-3.5" /> Login
            </Link>
            <span className="text-emerald-200">/</span>
            <Link to="/auth" className="flex items-center gap-1 font-bold hover:text-emerald-100 transition-colors">
              <UserPlus className="w-3.5 h-3.5" /> Register
            </Link>
            <Button
              size="sm"
              onClick={() => setShowPostAdModal(true)}
              className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-[10px] uppercase px-3 py-1 rounded-full shadow-md ml-2"
            >
              + Sell / Post Ad
            </Button>
          </div>
        </div>
      </div>

      {/* HERO SECTION WITH FULL WIDTH FLIP SLIDER & PARTICLE NETWORK */}
      <section className="relative w-full container mx-auto px-4 py-6">
        <div className="relative h-[480px] sm:h-[540px] rounded-2xl overflow-hidden bg-zinc-950 border-2 border-emerald-200 shadow-lg flex items-center justify-center">
          <ParticleNetwork particleCount={90} linkDistance={140} mouseRadius={180} />
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <div
                key={idx}
                className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out transform ${
                  isActive
                    ? isFlipping
                      ? "-translate-x-full rotate-y-90 opacity-0 scale-95"
                      : "translate-x-0 rotate-y-0 opacity-100 scale-100"
                    : "translate-x-full rotate-y--90 opacity-0 scale-95"
                }`}
                style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
              >
                <img src={slide.image} alt={slide.title} className="w-full h-full object-cover filter brightness-[0.8]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* Hero Overlay Content */}
                <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 sm:p-12 text-white max-w-3xl">
                  <Badge className="bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest px-3.5 py-1.5 rounded-full w-max mb-3 shadow-md">
                    {slide.tag}
                  </Badge>
                  <h1 className="text-3xl sm:text-6xl font-black uppercase tracking-tight leading-tight mb-2 drop-shadow-md">
                    {slide.title}
                  </h1>

                  {/* Typing Theme Marketing Message */}
                  <div className="h-10 mb-4 flex items-center">
                    <p className="text-emerald-300 font-bold text-xs sm:text-sm tracking-wide bg-black/60 px-4 py-1.5 rounded-xl border border-emerald-500/30 backdrop-blur-md">
                      <span>{typedMarketingMessage}</span>
                      <span className="animate-pulse ml-1 text-emerald-400 font-black">|</span>
                    </p>
                  </div>

                  <p className="text-zinc-200 text-xs sm:text-sm font-medium mb-6 drop-shadow">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      onClick={() => navigate("/catalogue")}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase px-7 py-3.5 rounded-xl shadow-lg"
                    >
                      Explore Marketplace
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowPostAdModal(true)}
                      className="border-white text-white hover:bg-white/20 font-bold text-xs uppercase px-7 py-3.5 rounded-xl backdrop-blur-md"
                    >
                      + Post Free Ad
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Controls */}
          <button
            onClick={triggerSlidePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/50 hover:bg-emerald-600 text-white border border-white/20 backdrop-blur-md transition-all"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={triggerSlideNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/50 hover:bg-emerald-600 text-white border border-white/20 backdrop-blur-md transition-all"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* SEARCH CONSOLE */}
      <section className="container mx-auto px-4 py-4">
        <div className="p-2 rounded-full bg-white border-2 border-emerald-300 shadow-[0_8px_24px_rgba(16,185,129,0.12)] max-w-xl mx-auto flex flex-col md:flex-row items-center gap-2 w-full">
          <SmartSearchBox
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearchSubmit}
            compact
          />
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full sm:w-auto bg-emerald-50 text-xs font-bold text-zinc-800 border border-emerald-200 rounded-full px-3 py-2 focus:outline-none cursor-pointer"
            >
              <option value="All Kenya">📍 All Kenya</option>
              <option value="Nairobi">Nairobi</option>
              <option value="Mombasa">Mombasa</option>
              <option value="Kisii">Kisii</option>
              <option value="Nyeri">Nyeri</option>
              <option value="Eldoret">Eldoret</option>
            </select>

            <Button
              type="button"
              onClick={handleSearchSubmit}
              className="w-full sm:w-auto h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase px-5 rounded-full shadow-md gap-2 shrink-0"
            >
              <Search className="w-4 h-4" /> Search
            </Button>
          </div>
        </div>
      </section>

      {/* ACTION BUTTONS ROW (Market Trends, Apply for job, How to sell, How to buy) */}
      <section className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          <div onClick={() => navigate('/market-trends')} className="group cursor-pointer bg-indigo-50/80 hover:bg-indigo-100 border-2 border-indigo-200 rounded-2xl p-4 flex items-center gap-3 transition-all shadow-sm">
            <span className="text-2xl p-2 bg-white rounded-xl shadow-sm">📊</span>
            <div>
              <p className="font-extrabold text-sm text-zinc-900 group-hover:text-indigo-700">Market Trends</p>
              <p className="text-[10px] text-zinc-500">Analytics & Insights</p>
            </div>
          </div>
          <div onClick={() => window.open("https://docs.google.com/forms/d/e/1FAIpQLSeCPXZU_cH8AggVhMmRNLg_UXK0GlDxWR822Bw8VJ_NSsQKPw/viewform?usp=publish-editor", "_blank")} className="group cursor-pointer bg-amber-50/80 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl p-4 flex items-center gap-3 transition-all shadow-sm">
            <span className="text-2xl p-2 bg-white rounded-xl shadow-sm">💻</span>
            <div>
              <p className="font-extrabold text-sm text-zinc-900 group-hover:text-amber-700">Apply for job</p>
              <p className="text-[10px] text-zinc-500">Join our team</p>
            </div>
          </div>
          <div onClick={() => navigate('/buy-and-sell-guide?tab=seller')} className="group cursor-pointer bg-emerald-50/80 hover:bg-emerald-100 border-2 border-emerald-200 rounded-2xl p-4 flex items-center gap-3 transition-all shadow-sm">
            <span className="text-2xl p-2 bg-white rounded-xl shadow-sm">💵</span>
            <div>
              <p className="font-extrabold text-sm text-zinc-900 group-hover:text-emerald-700">How to sell</p>
              <p className="text-[10px] text-zinc-500">Vendor guide</p>
            </div>
          </div>
          <div onClick={() => navigate('/buy-and-sell-guide?tab=buyer')} className="group cursor-pointer bg-purple-50/80 hover:bg-purple-100 border-2 border-purple-200 rounded-2xl p-4 flex items-center gap-3 transition-all shadow-sm">
            <span className="text-2xl p-2 bg-white rounded-xl shadow-sm">🛒</span>
            <div>
              <p className="font-extrabold text-sm text-zinc-900 group-hover:text-purple-700">How to buy</p>
              <p className="text-[10px] text-zinc-500">Buyer guide</p>
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING ADS */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6 pb-3 border-b-2 border-emerald-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
              🔥
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900">Trending ads</h2>
              <p className="text-xs text-zinc-500">Most popular listings across Kenya right now</p>
            </div>
          </div>
          <Button variant="link" className="text-emerald-700 font-bold hover:text-emerald-800" onClick={() => navigate("/catalogue")}>
            See All Ads <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FLASH_DEALS.map((deal) => (
            <div
              key={deal.id}
              onClick={() => navigate("/catalogue")}
              className="group cursor-pointer bg-white border-2 border-emerald-300 hover:border-amber-400 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-md hover:shadow-xl flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
                <img src={deal.image} alt={deal.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <Badge className="absolute top-3 left-3 bg-emerald-600 text-white font-black text-[10px] uppercase">
                  {deal.discount}
                </Badge>
                <Badge className="absolute top-3 right-3 bg-white/90 text-emerald-800 text-[9px] font-bold border border-emerald-200">
                  {deal.seller}
                </Badge>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between bg-emerald-50/20">
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 group-hover:text-emerald-700 transition-colors line-clamp-1">{deal.title}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-emerald-700 font-black text-base">KSH {deal.price}</span>
                    <span className="text-zinc-400 text-xs line-through">KSH {deal.oldPrice}</span>
                  </div>
                </div>
                <Button size="sm" className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 rounded-xl shadow-sm">
                  View Deal
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MARKETPLACE DEPARTMENTS GRID */}
      <section className="container mx-auto px-4 py-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase px-4 py-1 mb-2">
            Top Categories
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-900">
            Browse By <span className="text-emerald-700">Department</span>
          </h2>
          <p className="text-zinc-500 text-xs sm:text-sm mt-2">Find everything you need from electronics and cars to fashion and real estate.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {MARKETPLACE_DEPARTMENTS.map((dept) => {
            const Icon = dept.icon;
            return (
              <div
                key={dept.id}
                onClick={() => navigate(dept.link)}
                className="group cursor-pointer bg-white border-2 border-emerald-200 hover:border-emerald-500 rounded-2xl p-5 text-center transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-md"
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Icon className="w-6 h-6 text-emerald-700 group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-bold text-sm text-zinc-900 group-hover:text-emerald-700 transition-colors">{dept.name}</h3>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">{dept.count}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* VERIFIED VEHICLES & PRODUCTS INVENTORY */}
      <section className="container mx-auto px-4 py-16 bg-emerald-50/40 rounded-3xl border-2 border-emerald-200 my-8 shadow-sm">
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-widest mb-1">
                <Sparkles className="w-4 h-4" /> Verified Inventory
              </div>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-900">
                Featured <span className="text-emerald-700">Vehicles & Products</span>
              </h2>
            </div>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl px-6 h-12 shadow-sm"
              onClick={() => navigate("/catalogue")}
            >
              Explore Full Marketplace
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCars.map((car) => (
              <div
                key={car.id}
                onClick={() => car.marketplace_category
                  ? navigate(`/catalogue?category=${encodeURIComponent(car.marketplace_category)}`)
                  : navigate(`/car/${car.id}`)}
                className="group cursor-pointer bg-white border-2 border-emerald-300 hover:border-amber-400 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-2 shadow-md hover:shadow-xl flex flex-col relative"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
                  <img src={getImageUrl(car.images)} alt={car.model} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <Badge className="absolute top-3 left-3 bg-emerald-600 text-white font-black text-[10px] uppercase">
                    Verified Vendor
                  </Badge>
                  <div className="absolute bottom-3 right-3 bg-white/95 border border-emerald-200 text-emerald-700 px-3 py-1 rounded-xl text-sm font-black shadow-sm flex items-center gap-1.5">
                    KSH {car.price?.toLocaleString()}
                    {(car.is_featured || car.is_promoted) && (
                      <span className="text-amber-500 text-base" title="Paid Promoted Ad">👑</span>
                    )}
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3 bg-emerald-50/20">
                  <div>
                    <h3 className="text-base font-black uppercase text-zinc-900 tracking-tight group-hover:text-emerald-700 transition-colors">
                      {car.make} {car.model}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-1">Year {car.year} · {car.yard_location || "Nairobi"}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-emerald-100">
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        const phone = car.contact_whatsapp || "254751555544";
                        window.open(`https://wa.me/${phone}?text=Hi%20Justice%20Markets,%20I'm%20interested%20in%20${encodeURIComponent(car.make + ' ' + car.model)}`, '_blank');
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 rounded-xl"
                    >
                      <MessageSquare className="w-3.5 h-3.5 mr-1" /> WhatsApp Seller
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SCROLL-TRIGGERED POP-UP TILES */}
      <section className="container mx-auto px-4 py-16 bg-emerald-50/30 rounded-3xl my-8 border-2 border-emerald-200">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-black uppercase tracking-widest px-4 py-1 mb-3">
            Open To All Vendors & Buyers
          </Badge>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-zinc-900">
            Why Sell on <span className="text-emerald-700">Justice Markets</span>
          </h2>
          <p className="text-zinc-600 text-base mt-2">
            The ultimate e-commerce and classifieds ecosystem connecting buyers and sellers across Kenya.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              id: "tile-1",
              icon: Store,
              title: "Free Vendor Storefront",
              desc: "Create your online shop in seconds. List unlimited products, vehicles, and services with zero upfront listing fees.",
              badge: "0% COMMISSION",
            },
            {
              id: "tile-2",
              icon: Shield,
              title: "Escrow & Buyer Protection",
              desc: "All transactions are secured by our verified payment gateway. Vendors get paid securely upon confirmed delivery.",
              badge: "100% SECURE",
            },
            {
              id: "tile-3",
              icon: TrendingUp,
              title: "Reach 60K+ Monthly Buyers",
              desc: "Get your products in front of thousands of active shoppers and corporate buyers searching daily across Kenya.",
              badge: "HIGH TRAFFIC",
            },
          ].map((tile) => {
            const Icon = tile.icon;
            const isVisible = visibleTiles[tile.id];

            return (
              <div
                key={tile.id}
                data-tile-id={tile.id}
                ref={(el) => (tileRefs.current[tile.id] = el)}
                className={`bg-white border-2 border-emerald-200 hover:border-emerald-500 rounded-3xl p-8 text-left transition-all duration-700 shadow-md hover:shadow-xl ${
                  isVisible
                    ? "opacity-100 translate-y-0 scale-100"
                    : "opacity-0 translate-y-12 scale-95"
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                    <Icon className="w-7 h-7" />
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase tracking-widest px-2.5 py-1">
                    {tile.badge}
                  </Badge>
                </div>
                <h3 className="text-xl font-black text-zinc-900 uppercase tracking-tight mb-3">
                  {tile.title}
                </h3>
                <p className="text-zinc-600 text-sm leading-relaxed">
                  {tile.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* STATS COUNTER BAR */}
      <section className="bg-white border-y border-emerald-200 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200 shadow-sm">
              <p className="text-4xl sm:text-5xl font-black text-emerald-700">5.0 ★</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mt-2">Vendor Rating</p>
            </div>
            <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200 shadow-sm">
              <p className="text-4xl sm:text-5xl font-black text-emerald-700">60K+</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mt-2">Active Shoppers</p>
            </div>
            <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200 shadow-sm">
              <p className="text-4xl sm:text-5xl font-black text-emerald-700">100%</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold md-2">Secure Escrow</p>
            </div>
            <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200 shadow-sm">
              <p className="text-4xl sm:text-5xl font-black text-emerald-700">24/7</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mt-2">Vendor Support</p>
            </div>
          </div>
        </div>
      </section>

      <div className="py-8 bg-white border-b border-emerald-200"><BrandMarquee /></div>

      {/* CALL TO ACTION */}
      <section className="py-20 container mx-auto px-4">
        <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-green-700 border-2 border-emerald-300 rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <Badge className="bg-white text-emerald-800 border border-emerald-200 text-xs font-black uppercase tracking-widest px-4 py-1">
              Open To Everyone
            </Badge>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-tight">
              Start Selling Your Products on <br />
              <span className="text-amber-300">Justice Markets Kenya Today</span>
            </h2>
            <p className="text-emerald-100 text-lg font-light max-w-xl mx-auto">
              Join thousands of vendors and buyers. Login, register your store, or post free advertisements instantly.
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Button
                size="lg"
                className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black px-10 h-14 text-base rounded-xl shadow-xl uppercase tracking-wider"
                onClick={() => setShowPostAdModal(true)}
              >
                + Post Free Ad / Product
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/20 px-10 h-14 text-base rounded-xl backdrop-blur-md uppercase tracking-wider font-bold"
                onClick={() => navigate("/auth")}
              >
                Login / Register
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* POST AD MODAL */}
      <Dialog open={showPostAdModal} onOpenChange={setShowPostAdModal}>
        <DialogContent className="bg-white border-2 border-emerald-300 text-zinc-900 max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tight text-emerald-700 flex items-center gap-2">
              <PlusCircle className="w-6 h-6" /> Post Product or Vehicle Ad
            </DialogTitle>
            <DialogDescription className="text-zinc-500 text-xs">
              Open to all vendors and individuals. List your items for free on Justice Markets Kenya.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePostAdSubmit} className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700">Product / Vehicle Title *</label>
              <Input
                required
                placeholder="e.g. Toyota Fielder / iPhone 15 / Designer Jacket"
                value={adForm.title}
                onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                className="bg-zinc-50 border-emerald-200 text-zinc-900 focus:border-emerald-500 mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-700">Department *</label>
                <select
                  value={adForm.category}
                  onChange={(e) => setAdForm({ ...adForm, category: e.target.value })}
                  className="w-full bg-zinc-50 border border-emerald-200 rounded-md p-2.5 text-xs text-zinc-900 focus:outline-none focus:border-emerald-500 mt-1"
                >
                  <option value="cars">Cars & Vehicles</option>
                  <option value="electronics">Electronics & Phones</option>
                  <option value="fashion">Fashion & Apparel</option>
                  <option value="realestate">Real Estate & Property</option>
                  <option value="spares">Spare Parts & Rims</option>
                  <option value="services">Professional Services</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-700">Location *</label>
                <select
                  value={adForm.location}
                  onChange={(e) => setAdForm({ ...adForm, location: e.target.value })}
                  className="w-full bg-zinc-50 border border-emerald-200 rounded-md p-2.5 text-xs text-zinc-900 focus:outline-none focus:border-emerald-500 mt-1"
                >
                  <option value="Nairobi">Nairobi</option>
                  <option value="Mombasa">Mombasa</option>
                  <option value="Kisii">Kisii</option>
                  <option value="Nyeri">Nyeri</option>
                  <option value="Eldoret">Eldoret</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-700">Price (KSh) *</label>
                <Input
                  required
                  type="number"
                  placeholder="e.g. 45000"
                  value={adForm.price}
                  onChange={(e) => setAdForm({ ...adForm, price: e.target.value })}
                  className="bg-zinc-50 border-emerald-200 text-zinc-900 focus:border-emerald-500 mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-700">Phone / WhatsApp *</label>
                <input
                  required
                  type="tel"
                  placeholder="e.g. 0712345678"
                  value={adForm.phone}
                  onChange={(e) => setAdForm({ ...adForm, phone: e.target.value })}
                  className="w-full bg-zinc-50 border border-emerald-200 rounded-md p-2 text-xs text-zinc-900 focus:outline-none focus:border-emerald-500 mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700">Description</label>
              <textarea
                rows={3}
                placeholder="Describe condition, features, warranty, or delivery terms..."
                value={adForm.description}
                onChange={(e) => setAdForm({ ...adForm, description: e.target.value })}
                className="w-full bg-zinc-50 border border-emerald-200 rounded-md p-2 text-xs text-zinc-900 focus:outline-none focus:border-emerald-500 mt-1"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowPostAdModal(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                Publish Listing Free
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Home;

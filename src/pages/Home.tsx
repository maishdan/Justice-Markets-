import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Car, Shield, Globe, Award, Users, Search,
  TrendingUp, CheckCircle, Heart, ArrowRight, Star,
  Clock, DollarSign, Phone, Mail, CreditCard, ChevronRight
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import BrandMarquee from "@/components/BrandMarquee";
import { useToast } from "@/hooks/use-toast";
import { getCurrentSale } from "@/lib/currentSale";
import logo from "@/assets/logo.png";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import FinancePartners from "@/components/FinancePartners";

const Home = () => {
  useScrollReveal();
  const sale = getCurrentSale();
  const [featuredCars, setFeaturedCars] = useState<any[]>([]);
  const [availableCars, setAvailableCars] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [brands, setBrands] = useState<any[]>([]);
  const [greeting, setGreeting] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Justice Automotive Kenya – Best Car Dealers in Kenya | Nairobi, Nyeri, Kisii | Rentals, Sales, Trade-Ins";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Justice Automotive Kenya is Kenya's most trusted car dealership offering car rentals, car sales, import services, and up to 90% asset financing. Experience the Ultimate Standard in automotive.");
    }

    const hours = new Date().getHours();
    if (hours < 12) setGreeting("Good Morning");
    else if (hours < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    fetchAllData();
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    const { data: featuredData } = await supabase
      .from("cars")
      .select("*")
      .eq("is_featured", true)
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .limit(6);
    if (featuredData) setFeaturedCars(featuredData);

    const { data: available } = await supabase
      .from("cars")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .limit(8);
    if (available) setAvailableCars(available);

    const { data: brandsData } = await supabase
      .from("brands")
      .select("*")
      .order("name");
    if (brandsData) setBrands(brandsData);
  };

  const handleSearch = () => {
    if (searchQuery.trim() || selectedBrand) {
      navigate(`/catalogue?search=${searchQuery}&brand=${selectedBrand}`);
    } else {
      toast({
        title: "Search Required",
        description: "Please enter a search term or select a brand",
        variant: "destructive"
      });
    }
  };

  const getImageUrl = (images: any) => {
    if (!images) return null;
    const imageArray = Array.isArray(images) ? images : [];
    return imageArray[0] || "/placeholder.svg";
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Carousel Background */}
        <div className="absolute inset-0 z-0">
          {[
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80"
          ].map((url, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === currentSlide ? "opacity-100" : "opacity-0"}`}
            >
              <img src={url} alt="Luxury Car" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20" />
            </div>
          ))}
        </div>

        <div className="container relative z-10 mx-auto px-4 text-center text-white">
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="flex flex-col items-center justify-center gap-4">
              <p className="text-red-500 font-bold uppercase tracking-[0.3em] text-sm animate-pulse">
                {greeting}, Welcome to Justice Automotive Kenya
              </p>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="text-red-500 border-red-500 bg-white/5 backdrop-blur-sm px-4 py-1.5 uppercase tracking-widest text-xs font-bold">
                  {sale.badge}
                </Badge>
                <div className="relative group">
                  <div className="absolute inset-0 rounded-full bg-red-600 opacity-20 animate-ping" />
                  <img
                    src="/logo-brand.png"
                    alt="Logo"
                    className="h-12 w-12 object-contain drop-shadow-[0_0_15px_rgba(255,0,0,0.5)] transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
              Driving Excellence <br/>
              <span className="text-red-600">Justice Automotive Kenya</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto font-light leading-relaxed">
              Experience the pinnacle of automotive acquisition. Premium inventory,
              90% asset financing, and professional logistics at your command.
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white px-10 h-14 text-lg font-semibold rounded-none" onClick={() => navigate("/catalogue")}>
                View Inventory
              </Button>
              <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white text-white px-10 h-14 text-lg font-semibold rounded-none backdrop-blur-md" onClick={() => navigate("/asset-finance")}>
                Asset Finance
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Search */}
      <section className="relative z-20 -mt-16 container mx-auto px-4">
        <div className="bg-white dark:bg-zinc-900 p-8 shadow-xl border border-border">
          <div className="grid md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Search Database</label>
              <Input
                placeholder="Search by make, model, or year..."
                className="h-12 bg-zinc-50 dark:bg-zinc-800"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Manufacturer</label>
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger className="h-12 bg-zinc-50 dark:bg-zinc-800">
                  <SelectValue placeholder="All Brands" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((b) => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button className="h-12 bg-red-600 hover:bg-red-700 text-white font-bold rounded-none" onClick={handleSearch}>
              <Search className="mr-2 w-5 h-5" /> Execute Search
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Inventory */}
      <section className="home-section-padding container mx-auto px-4 reveal">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">The <span className="text-red-600">Featured</span> Collection</h2>
            <p className="text-muted-foreground mt-2 text-lg">Curated selection of our finest available units.</p>
          </div>
          <Button variant="link" className="text-red-600 font-bold p-0 flex items-center" onClick={() => navigate("/catalogue")}>
            Explore Full Archive <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredCars.map((car) => (
            <div
              key={car.id}
              className="business-card group cursor-pointer"
              onClick={() => navigate(`/car/${car.id}`)}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={getImageUrl(car.images)} alt={car.model} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <Badge className="absolute top-4 left-4 bg-red-600 text-white rounded-none uppercase text-[10px] tracking-widest font-bold">Premium</Badge>
                <div className="absolute bottom-4 right-4 bg-black/80 text-white px-3 py-1 text-sm font-bold backdrop-blur-md">KSH {car.price?.toLocaleString()}</div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold uppercase tracking-tight group-hover:text-red-600 transition-colors">{car.make} {car.model}</h3>
                <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground font-bold uppercase tracking-widest">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {car.year}</span>
                  <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> {car.mileage || 0} KM</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Brand Showcase Gallery */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 reveal">
          {[
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80"
          ].map((url, idx) => (
            <div key={idx} className="relative aspect-video overflow-hidden shadow-lg border border-border group">
              <img
                src={url}
                alt={`Premium Vehicle ${idx + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
            </div>
          ))}
        </div>
      </section>

      {/* Stats Counter */}
      <section className="bg-zinc-950 text-white py-20 border-y border-white/5 reveal">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-red-600">5.0</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">Client Satisfaction</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-red-600">60K+</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">Global Impressions</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-red-600">100%</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">Verified History</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl md:text-5xl font-bold text-red-600">24/7</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">Expert Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="home-section-padding bg-zinc-50 dark:bg-zinc-900/30">
        <div className="container mx-auto px-4 text-center">
          <Badge className="bg-red-600/10 text-red-600 mb-4 border-none font-bold">Solutions Portfolio</Badge>
          <h2 className="section-title">Professional Automotive <span className="text-red-600">Services</span></h2>
          <p className="section-subtitle">Comprehensive lifecycle management for elite vehicle owners.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-zinc-900 p-10 border border-border text-left shadow-sm hover:border-red-500/30 transition-all">
              <div className="w-14 h-14 bg-red-600/10 rounded-full flex items-center justify-center mb-6">
                <Globe className="w-7 h-7 text-red-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">Global Sourcing</h3>
              <p className="text-muted-foreground leading-relaxed">Direct access to international inventory with managed shipping and local registration protocols.</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-10 border border-border text-left shadow-sm hover:border-red-500/30 transition-all">
              <div className="w-14 h-14 bg-red-600/10 rounded-full flex items-center justify-center mb-6">
                <CreditCard className="w-7 h-7 text-red-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">Asset Finance</h3>
              <p className="text-muted-foreground leading-relaxed">Strategic capital deployment with up to 90% leverage and accelerated 72-hour decision cycles.</p>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-10 border border-border text-left shadow-sm hover:border-red-500/30 transition-all">
              <div className="w-14 h-14 bg-red-600/10 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-7 h-7 text-red-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">Verified Trade-In</h3>
              <p className="text-muted-foreground leading-relaxed">Transparent evaluation and exchange of existing units for premium upgrades within our ecosystem.</p>
            </div>
          </div>
        </div>
      </section>

      <FinancePartners />

      {/* Call to Action */}
      <section className="py-24 container mx-auto px-4">
        <div className="bg-red-600 p-12 md:p-20 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter">Ready to Experience <br/>The Ultimate Standard?</h2>
            <p className="text-white/80 text-lg">Connect with our specialists today and secure your automotive future.</p>
            <div className="flex flex-wrap gap-4 justify-center pt-6">
              <Button size="lg" className="bg-white text-red-600 hover:bg-zinc-100 px-10 h-14 font-bold rounded-none" onClick={() => navigate("/contact")}>
                Initialize Contact
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-10 h-14 font-bold rounded-none" onClick={() => navigate("/catalogue")}>
                Browse Catalogue
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

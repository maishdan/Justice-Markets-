import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft, ChevronRight, Phone, Mail, MessageCircle,
  ArrowLeft, ArrowRight, Download, ShieldCheck, Gauge, Settings as SettingsIcon,
  Fuel, MapPin, Clock, Zap, Star, Share2, CreditCard, Heart, Play, Pause
} from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";
import { useToast } from "@/hooks/use-toast";
import { downloadImageWithWatermark } from "@/lib/watermark";
import { useAuth } from "@/hooks/useAuth";
import { ColorBall } from "@/components/ColorSelector";

interface Car {
  id: string;
  stock_id: string | null;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: string | null;
  fuel_type: string | null;
  transmission: string | null;
  engine: string | null;
  drive_type: string | null;
  color: string | null;
  description: string | null;
  status: string | null;
  images: any;
  yard_location: string | null;
}

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [car, setCar] = useState<Car | null>(null);
  const [similarCars, setSimilarCars] = useState<Car[]>([]);
  const [recommendedCars, setRecommendedCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [navIds, setNavIds] = useState<{ prev: string | null; next: string | null }>({ prev: null, next: null });

  useEffect(() => {
    fetchCarDetails();
  }, [id]);

  useEffect(() => {
    if (car) {
      fetchNavigation();
    }
  }, [car]);

  const fetchNavigation = async () => {
    if (!car) return;
    try {
      const { data: prevData } = await supabase
        .from("cars")
        .select("id, stock_id")
        .lt("created_at", (car as any).created_at || new Date().toISOString())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: nextData } = await supabase
        .from("cars")
        .select("id, stock_id")
        .gt("created_at", (car as any).created_at || new Date().toISOString())
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      setNavIds({
        prev: prevData ? (prevData.stock_id || prevData.id) : null,
        next: nextData ? (nextData.stock_id || nextData.id) : null
      });
    } catch (err) {
      console.error("Error fetching nav:", err);
    }
  };

  useEffect(() => {
    let interval: any;
    if (isAutoplay && car) {
      const images = getImages(car);
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isAutoplay, car]);

  const fetchCarDetails = async () => {
    try {
      setLoading(true);
      const isUUID = id && id.includes("-");
      let query = supabase.from("cars").select("*");
      
      if (isUUID) {
        query = query.eq("id", id);
      } else {
        query = query.eq("stock_id", id);
      }
      
      const { data, error } = await query.single();
      if (error) throw error;
      if (!data) {
        navigate("/catalogue");
        return;
      }
      setCar(data);

      // Fetch similar cars (same brand)
      const { data: similar } = await supabase
        .from("cars")
        .select("*")
        .eq("make", data.make)
        .neq("id", data.id)
        .eq("status", "available")
        .limit(3);
      setSimilarCars(similar || []);

      // Fetch recommended cars (different brands)
      const { data: recommended } = await supabase
        .from("cars")
        .select("*")
        .neq("make", data.make)
        .eq("status", "available")
        .limit(3);
      setRecommendedCars(recommended || []);

    } catch (error) {
      console.error("Error fetching car:", error);
      toast({ title: "Error", description: "Failed to load vehicle details", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const getImages = (car: any): string[] => {
    if (car?.main_images) {
      if (Array.isArray(car.main_images)) return car.main_images;
      try { const parsed = JSON.parse(car.main_images); if (Array.isArray(parsed)) return parsed; } catch {}
    }
    if (car?.images) {
      if (Array.isArray(car.images)) return car.images;
      try { const parsed = JSON.parse(car.images); return Array.isArray(parsed) ? parsed : [parsed]; } catch { return [car.images]; }
    }
    return ["/placeholder.svg"];
  };

  if (loading) return <LoadingScreen />;
  if (!car) return null;

  const images = getImages(car);

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 relative">
      <div className="container relative z-10 mx-auto px-4 py-12 space-y-12">
        {/* Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate("/catalogue")} className="hover:bg-white/10 group">
              <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to Archive
            </Button>

            <div className="hidden md:flex items-center gap-1 border-l border-border pl-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={!navIds.prev}
                onClick={() => navigate(`/car/${navIds.prev}`)}
                className="font-bold text-[10px] uppercase tracking-widest gap-2"
              >
                <ChevronLeft className="h-3 w-3" /> Prev Unit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!navIds.next}
                onClick={() => navigate(`/car/${navIds.next}`)}
                className="font-bold text-[10px] uppercase tracking-widest gap-2"
              >
                Next Unit <ChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast({ title: "Link Copied", description: "Vehicle URL saved to clipboard." });
            }}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Heart className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Gallery */}
          <div className="space-y-6">
            <div className="relative aspect-[16/11] bg-zinc-100 dark:bg-zinc-900 border border-border shadow-2xl overflow-hidden group">
              <img
                src={images[currentImageIndex]}
                alt={`${car.make} ${car.model}`}
                className="w-full h-full object-cover transition-transform duration-700"
              />
              
              {/* Image Navigation */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => {
                      setIsAutoplay(false);
                      setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length);
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={() => {
                      setIsAutoplay(false);
                      setCurrentImageIndex(prev => (prev + 1) % images.length);
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>

                  {/* Gallery Actions */}
                  <div className="absolute bottom-4 right-4 flex gap-2 z-20">
                    <button
                      onClick={() => downloadImageWithWatermark(images[currentImageIndex], { make: car.make, model: car.model, year: car.year })}
                      className="bg-white/90 hover:bg-white text-zinc-900 p-2 rounded-full shadow-lg transition-all backdrop-blur-sm"
                      title="Download Watermarked Image"
                    >
                      <Download className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setIsAutoplay(!isAutoplay)}
                      className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition-all"
                      title={isAutoplay ? "Pause Slideshow" : "Play Slideshow"}
                    >
                      {isAutoplay ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </button>
                  </div>
                </>
              )}

              {/* Status & Badge */}
              <div className="absolute top-6 left-6 flex flex-col gap-2">
                <Badge className="bg-red-600 text-white border-none rounded-none px-4 py-1.5 font-bold uppercase tracking-widest text-[10px]">
                  {car.status === "available" ? "In Stock" : car.status?.toUpperCase() || "Available"}
                </Badge>
                <Badge variant="outline" className="bg-white/10 backdrop-blur-md text-white border-white/20 rounded-none px-4 py-1.5 font-bold uppercase tracking-widest text-[10px]">
                  Verified Unit
                </Badge>
              </div>

              {/* Counter */}
              <div className="absolute bottom-6 left-6 bg-black/60 text-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-md border border-white/10">
                Unit Detail // {currentImageIndex + 1} OF {images.length}
              </div>
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`aspect-square border-2 transition-all overflow-hidden ${
                    idx === currentImageIndex ? "border-red-600 opacity-100" : "border-transparent opacity-100 hover:opacity-80"
                  }`}
                >
                  <img src={img} className="w-full h-full object-cover" alt={`Thumb ${idx + 1}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Information & Actions */}
          <div className="space-y-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="outline" className="border-red-600 text-red-600 font-bold px-3 py-1 rounded-none uppercase text-[10px] tracking-widest">
                  {car.year} Production
                </Badge>
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-yellow-500" />)}
                  <span className="text-[10px] font-bold text-muted-foreground ml-1 uppercase">Rating: 5.0</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tighter uppercase leading-none">
                {car.make} <span className="text-red-600">{car.model}</span>
              </h1>
              <p className="text-muted-foreground font-bold uppercase tracking-[0.3em] text-[10px] mt-4 flex items-center gap-2">
                <MapPin className="w-3 h-3 text-red-600" /> {car.yard_location || "Muthithi Rd, Westlands, Nairobi"}
              </p>
            </div>

            <div className="bg-zinc-950 text-white p-8 border border-white/5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-red-600/20 transition-colors" />
               <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em] mb-2">Acquisition Cost</p>
               <div className="flex items-baseline gap-2">
                 <span className="text-4xl md:text-5xl font-black tracking-tighter">KSH {car.price?.toLocaleString()}</span>
                 <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Negotiable</span>
               </div>
            </div>

            {/* Core Specs Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-zinc-900 border border-border p-5 shadow-sm hover:border-red-600/30 transition-all">
                <Gauge className="w-5 h-5 text-red-600 mb-3" />
                <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Mileage</p>
                <p className="font-bold text-sm">{car.mileage || "N/A"}</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-border p-5 shadow-sm hover:border-red-600/30 transition-all">
                <SettingsIcon className="w-5 h-5 text-red-600 mb-3" />
                <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Gearbox</p>
                <p className="font-bold text-sm uppercase">{car.transmission || "N/A"}</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-border p-5 shadow-sm hover:border-red-600/30 transition-all">
                <Fuel className="w-5 h-5 text-red-600 mb-3" />
                <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Energy</p>
                <p className="font-bold text-sm uppercase">{car.fuel_type || "N/A"}</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-border p-5 shadow-sm hover:border-red-600/30 transition-all">
                <div className="w-5 h-5 rounded-full border border-border mb-3" style={{ backgroundColor: car.color?.toLowerCase() || 'transparent' }} />
                <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Exterior</p>
                <p className="font-bold text-sm uppercase">{car.color || "N/A"}</p>
              </div>
            </div>

            {/* Description */}
            {car.description && (
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-foreground border-b border-border pb-2">Unit Narrative</h3>
                <p className="text-muted-foreground leading-relaxed text-sm font-medium">
                  {car.description}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-4 pt-6">
              <a
                href={`https://wa.me/254722827458?text=Interested in ${car.year} ${car.make} ${car.model} (Stock ID: ${car.stock_id})`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="lg" className="w-full h-16 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-none shadow-xl gap-3">
                  <MessageCircle className="h-6 w-6" /> WhatsApp Specialist
                </Button>
              </a>
              <div className="grid grid-cols-2 gap-4">
                <a href="tel:+254722827458" className="block">
                  <Button variant="outline" size="lg" className="w-full h-14 font-bold border-border rounded-none gap-2">
                    <Phone className="h-5 w-5 text-red-600" /> Direct Call
                  </Button>
                </a>
                <Button size="lg" className="w-full h-14 bg-zinc-900 text-white font-bold rounded-none gap-2 hover:bg-zinc-800" onClick={() => navigate("/trade-in")}>
                   <Zap className="h-5 w-5 text-red-600" /> Unit Exchange
                </Button>
              </div>

              <div className="bg-zinc-50 dark:bg-zinc-900 p-6 border border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-red-600/10 rounded-full flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-tight">Financing Available</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Up to 90% Leverage</p>
                  </div>
                </div>
                <Button variant="link" className="text-red-600 font-bold p-0 text-xs uppercase tracking-widest" onClick={() => navigate("/asset-finance")}>
                   Learn More <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Technical Parameters */}
            <div className="grid md:grid-cols-2 gap-x-12 gap-y-4 pt-10 border-t border-border">
              {[
                { label: "Engine Intelligence", value: car.engine || "Standard Configuration" },
                { label: "Drivetrain Logic", value: car.drive_type || "AWD System" },
                { label: "Identification ID", value: car.stock_id || "JAK-UNIT-000" },
                { label: "Statutory Status", value: "Verified / Ready for Transfer" }
              ].map((spec, idx) => (
                <div key={idx} className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-2">
                  <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{spec.label}</span>
                  <span className="text-xs font-bold uppercase">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Brand Promise Section */}
        <section className="bg-zinc-950 text-white p-12 md:p-20 text-center relative overflow-hidden mt-20">
           <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-600/10 rounded-full blur-3xl -ml-32 -mb-32" />
           <div className="relative z-10 max-w-4xl mx-auto space-y-8">
              <ShieldCheck className="w-16 h-16 text-red-600 mx-auto mb-8" />
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight">The <span className="text-red-600">Justice</span> Verification Protocol</h2>
              <p className="text-zinc-400 text-lg leading-relaxed">
                Every unit in our archive undergoes a 150-point professional inspection. We guarantee chassis integrity,
                mileage authenticity, and complete statutory documentation for all acquisitions.
              </p>
              <div className="flex flex-wrap justify-center gap-8 pt-6">
                 <div className="text-center">
                   <p className="text-3xl font-black text-white leading-none mb-1">100%</p>
                   <p className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em]">Verified History</p>
                 </div>
                 <div className="text-center">
                   <p className="text-3xl font-black text-white leading-none mb-1">24/7</p>
                   <p className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em]">Specialist Support</p>
                 </div>
                 <div className="text-center">
                   <p className="text-3xl font-black text-white leading-none mb-1">72H</p>
                   <p className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em]">Processing Cycle</p>
                 </div>
              </div>
           </div>
        </section>

        {/* Similar Vehicles from the same brand */}
        {similarCars.length > 0 && (
          <section className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight uppercase">Similar <span className="text-red-600">{car.make}</span> Units</h2>
                <p className="text-muted-foreground mt-2 font-medium">Explore alternative models from this manufacturer.</p>
              </div>
              <Button variant="link" className="text-red-600 font-bold p-0 flex items-center group" onClick={() => navigate(`/catalogue?brand=${car.make}`)}>
                View All {car.make} <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {similarCars.map((item) => (
                <div key={item.id} className="business-card group cursor-pointer" onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  navigate(`/car/${item.id}`);
                }}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img src={getImages(item)[0] || "/placeholder.svg"} alt={item.model} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute bottom-4 right-4 bg-black/80 text-white px-3 py-1 text-sm font-bold backdrop-blur-md">KSH {item.price?.toLocaleString()}</div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold uppercase tracking-tight group-hover:text-red-600 transition-colors">{item.make} {item.model}</h3>
                    <div className="flex items-center gap-4 mt-3 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      <span>{item.year}</span>
                      <span>•</span>
                      <span>{item.transmission}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* You May Also Like Section */}
        {recommendedCars.length > 0 && (
          <section className="space-y-10 pt-10 border-t border-border">
            <div className="text-center space-y-2">
              <Badge variant="outline" className="text-red-600 border-red-600 uppercase font-bold tracking-widest text-[10px] rounded-none">Personalized Sourcing</Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight uppercase">You May <span className="text-red-600">Also Like</span></h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Explore high-performance alternatives from our verified live archive.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {recommendedCars.map((item) => (
                <div key={item.id} className="business-card group cursor-pointer" onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  navigate(`/car/${item.id}`);
                }}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img src={getImages(item)[0] || "/placeholder.svg"} alt={item.model} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute bottom-4 right-4 bg-black/80 text-white px-3 py-1 text-sm font-bold backdrop-blur-md">KSH {item.price?.toLocaleString()}</div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold uppercase tracking-tight group-hover:text-red-600 transition-colors">{item.make} {item.model}</h3>
                    <div className="flex items-center gap-4 mt-3 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      <span>{item.year}</span>
                      <span>•</span>
                      <span>{item.fuel_type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-8">
              <Button size="lg" variant="outline" className="border-border font-bold px-12 h-14 rounded-none uppercase tracking-widest text-xs" onClick={() => navigate("/catalogue")}>
                Explore Full Inventory
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default CarDetails;

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Heart, Trash2, Gauge, Settings as SettingsIcon,
  ShoppingCart, MapPin, TrendingUp, Zap, ChevronRight, Fuel, Clock
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import LoadingScreen from "@/components/LoadingScreen";
import { OrderSubmissionModal } from "@/components/OrderSubmissionModal";
import { getCurrentSale } from "@/lib/currentSale";

const Wishlist = () => {
  const sale = getCurrentSale();
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<any>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchWishlist();
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      let query = supabase
        .from("wishlist")
        .select(`
          id,
          created_at,
          cars (*)
        `)
        .order("created_at", { ascending: false });

      if (user) {
        query = query.eq("user_id", user.id);
      } else {
        const localWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
        if (localWishlist.length > 0) {
          const { data: cars } = await supabase
            .from("cars")
            .select("*")
            .in("id", localWishlist);
          
          setWishlist(cars?.map(car => ({ id: car.id, cars: car })) || []);
          setLoading(false);
          return;
        }
        setWishlist([]);
        setLoading(false);
        return;
      }

      const { data, error } = await query;
      if (error) throw error;
      setWishlist(data || []);
    } catch (error: any) {
      toast({
        title: "Database Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (carId: string, wishlistId?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user && wishlistId) {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("id", wishlistId);
        if (error) throw error;
      } else {
        const localWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
        const updated = localWishlist.filter((id: string) => id !== carId);
        localStorage.setItem("wishlist", JSON.stringify(updated));
      }

      toast({ title: "Unit Removed", description: "The item has been purged from your selection." });
      fetchWishlist();
    } catch (error: any) {
      toast({ title: "Operation Failed", description: error.message, variant: "destructive" });
    }
  };

  const getImages = (car: any): string[] => {
    if (car?.main_images) {
      if (Array.isArray(car.main_images) && car.main_images.length > 0) return car.main_images;
      try {
        const parsed = JSON.parse(car.main_images);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    if (car?.images) {
      if (Array.isArray(car.images)) return car.images;
      try { return JSON.parse(car.images); } catch { return [car.images]; }
    }
    return [];
  };

  const handlePlaceOrder = (car: any) => {
    setSelectedCar({ id: car.id, make: car.make, model: car.model, year: car.year, price: car.price });
    setOrderModalOpen(true);
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 relative">
      <div className="container relative z-10 mx-auto px-4 py-16 space-y-16">
        {/* Header Section */}
        <section className="text-center max-w-4xl mx-auto space-y-6">
          <Button variant="ghost" onClick={() => navigate("/catalogue")} className="mb-4 hover:bg-white/10 group">
            <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to Collection
          </Button>

          <Badge variant="outline" className="text-red-600 border-red-600 bg-red-50 dark:bg-red-950/20 px-4 py-1.5 uppercase tracking-widest text-xs font-bold rounded-none">
            {sale.badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Curated <span className="text-red-600">Selection</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Review and manage your shortlisted units. Proceed to official acquisition or request detailed appraisals for your saved assets.
          </p>
        </section>

        {wishlist.length === 0 ? (
          <div className="max-w-xl mx-auto">
            <div className="bg-white/95 dark:bg-zinc-900/95 border border-border p-12 text-center shadow-2xl backdrop-blur-sm">
              <Heart className="h-16 w-16 mx-auto mb-6 text-zinc-300 animate-pulse" />
              <h3 className="text-2xl font-bold mb-4 uppercase tracking-tight">Archive is Empty</h3>
              <p className="text-muted-foreground mb-8">
                You haven't shortlisted any units yet. Explore our verified archive to find your next automotive investment.
              </p>
              <Button onClick={() => navigate("/catalogue")} className="bg-red-600 hover:bg-red-700 text-white font-bold h-14 px-10 rounded-none shadow-xl">
                Explore Full Collection
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {wishlist.map((item) => {
              const car = item.cars;
              if (!car) return null;

              const images = getImages(car);
              return (
                <div key={item.id} className="business-card group flex flex-col relative bg-white dark:bg-zinc-900 shadow-xl overflow-hidden border border-border">
                  <Link to={`/car/${car.id}`} className="block relative aspect-[16/11] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img
                      src={images[0] || "/placeholder.svg"}
                      alt={`${car.make} ${car.model}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-4 left-4 z-10 flex gap-2">
                       <Badge className="bg-red-600 text-white border-none rounded-none px-3 py-1 font-bold uppercase tracking-widest text-[9px]">
                         {car.year}
                       </Badge>
                       <Badge className="bg-black/60 text-white border-none rounded-none px-3 py-1 font-bold uppercase tracking-widest text-[9px] backdrop-blur-md">
                         Shortlisted
                       </Badge>
                    </div>

                    <button
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFromWishlist(car.id, item.id); }}
                      className="absolute top-4 right-4 z-20 p-2 bg-black/40 hover:bg-red-600 text-white rounded-none backdrop-blur-md transition-all border border-white/10"
                      title="Remove from selection"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                       <p className="text-white font-black text-xl tracking-tight">KSH {car.price.toLocaleString()}</p>
                    </div>
                  </Link>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="mb-4">
                      <h3 className="font-bold text-xl uppercase tracking-tight group-hover:text-red-600 transition-colors">
                        {car.make} {car.model}
                      </h3>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">
                        <MapPin className="w-3 h-3 text-red-600" /> {car.yard_location || "Muthithi Rd, Westlands"}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-border py-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded"><TrendingUp className="w-4 h-4 text-red-600" /></div>
                        <div>
                          <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Mileage</p>
                          <p className="text-xs font-bold">{car.mileage || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded"><SettingsIcon className="w-4 h-4 text-red-600" /></div>
                        <div>
                          <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Gearbox</p>
                          <p className="text-xs font-bold uppercase">{car.transmission || "N/A"}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-auto">
                      <Button
                        onClick={() => handlePlaceOrder(car)}
                        className="h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-none shadow-lg"
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" /> Order Now
                      </Button>
                      <Link to={`/car/${car.id}`} className="block">
                        <Button variant="outline" className="w-full h-11 font-bold text-xs uppercase tracking-widest border-border hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-none">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Support Section */}
        <section className="bg-zinc-950 text-white p-10 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
             <div className="flex items-center gap-6">
                <div className="h-16 w-16 bg-red-600/10 rounded-full flex items-center justify-center border border-red-600/20">
                   <Clock className="h-8 w-8 text-red-600" />
                </div>
                <div>
                   <h3 className="text-xl font-bold uppercase tracking-tight">Need Fast Tracking?</h3>
                   <p className="text-zinc-500 text-sm">Our specialists can fast-track the acquisition of your shortlisted units.</p>
                </div>
             </div>
             <div className="flex gap-4">
                <a href="https://wa.me/254736464646" target="_blank" rel="noopener noreferrer">
                   <Button className="bg-white text-black hover:bg-zinc-200 font-bold rounded-none h-12 px-8 uppercase tracking-widest text-xs">
                     WhatsApp Concierge
                   </Button>
                </a>
             </div>
          </div>
        </section>
      </div>

      {selectedCar && (
        <OrderSubmissionModal
          open={orderModalOpen}
          onOpenChange={setOrderModalOpen}
          car={selectedCar}
        />
      )}
    </div>
  );
};

export default Wishlist;

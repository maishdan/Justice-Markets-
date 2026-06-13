import { useState, useEffect } from "react";
import { Play, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const Videos = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    document.title = "Car Videos Kenya | Vehicle Reviews & Tours | Justice Automotive Kenya";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Watch high-quality video tours and reviews of the latest vehicles in our showroom. See the interior and exterior of your dream car before you buy.");
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background Carousel */}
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
            <img src={url} alt="Background" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20" />
          </div>
        ))}
      </div>

      <div className="container relative z-10 mx-auto px-4 py-24 min-h-[70vh] flex flex-col items-center justify-center">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-8 hover:bg-white/10 self-start md:self-center"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Previous
        </Button>

        <div className="text-center bg-white/95 dark:bg-zinc-900/95 p-12 max-w-2xl mx-auto space-y-8 shadow-2xl border border-border backdrop-blur-sm">
          <div className="relative z-10 space-y-6">
            <div className="inline-flex flex-col items-center gap-2 mb-4">
              <Badge className="bg-red-600 text-white mb-2 rounded-none px-4 py-1 uppercase font-bold tracking-widest text-[10px]">
                Media Archive
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter">
                Cinematic <span className="text-red-600">Showroom</span>
              </h1>
            </div>

            <div className="relative inline-block">
              <div className="p-8 rounded-full bg-red-600/10 border border-red-600/20 animate-pulse">
                <Play className="w-16 h-16 text-red-600 fill-red-600" />
              </div>
            </div>

            <h3 className="text-2xl font-bold uppercase tracking-tight text-foreground">Coming Soon</h3>

            <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed font-medium">
              Our high-definition vehicle walkthroughs and cinematic reviews are currently in post-production for system-wide deployment.
            </p>

            <div className="pt-6">
              <Link to="/">
                <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white font-bold px-12 h-14 rounded-none shadow-xl">
                  Return to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Videos;

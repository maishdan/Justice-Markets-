import { Play } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Videos = () => {
  return (
    <div className="container mx-auto px-4 py-24 min-h-[70vh] flex items-center justify-center">
      <div className="text-center bg-white dark:bg-zinc-900 p-12 max-w-2xl mx-auto space-y-8 relative overflow-hidden border border-border shadow-xl">
        <div className="relative z-10 space-y-6">
          <div className="inline-flex flex-col items-center gap-2 mb-4">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Videos <span className="text-red-600">Coming Soon</span>
            </h1>
          </div>

          <div className="relative inline-block">
            <div className="p-8 rounded-full bg-red-600/10 border border-red-600/20">
              <Play className="w-16 h-16 text-red-600 fill-red-600" />
            </div>
          </div>

          <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
            Our cinematic showroom and vehicle walkthrough database is currently being prepared for site-wide release.
          </p>

          <div className="pt-6">
            <Link to="/">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white font-bold px-12 h-14 rounded-none">
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Videos;

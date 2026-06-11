import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Cookie, ShieldCheck, Info } from "lucide-react";
import { getCookieConsent, setCookieConsent } from "@/lib/cookies";
import { Link } from "react-router-dom";

export const CookieConsentBanner = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if user has already made a decision
    const consent = getCookieConsent();
    if (consent === null) {
      // Small delay to make it feel more deliberate
      const timer = setTimeout(() => setShowBanner(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDecision = async (decision: 'accepted' | 'declined') => {
    setIsLoading(true);
    try {
      await setCookieConsent(decision);
      setShowBanner(false);
      
      // Reload to apply cookie preferences across dashboards
      window.location.reload();
    } catch (error) {
      console.error('Error setting cookie consent:', error);
      setIsLoading(false);
    }
  };

  if (!showBanner) return null;

  return (
    <div 
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-4xl animate-in fade-in slide-in-from-bottom-10 duration-700 ease-out"
      role="dialog"
      aria-label="Privacy preference center"
    >
      <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-white/10 shadow-2xl rounded-2xl overflow-hidden p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Visual Indicator */}
          <div className="hidden md:flex h-16 w-16 bg-red-600/10 rounded-2xl items-center justify-center shrink-0">
            <Cookie className="h-8 w-8 text-red-600" />
          </div>

          {/* Messaging */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-red-600 md:hidden" />
              <h3 className="font-bold text-lg uppercase tracking-tight">Privacy Architecture</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Ultimate Platinum Cars Ltd utilizes standard data telemetry to optimize your asset procurement experience.
              These secure files help us remember your vehicle shortlists and authentication parameters for a seamless professional journey.
              Review our <Link to="/cookie-policy" className="text-red-600 font-bold hover:underline">Cookie Governance</Link> for technical specifics.
            </p>
          </div>

          {/* Action Console */}
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-zinc-100 dark:border-white/5">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                onClick={() => handleDecision('declined')}
                variant="ghost"
                size="lg"
                disabled={isLoading}
                className="flex-1 sm:flex-none h-12 px-8 font-bold uppercase text-[10px] tracking-[0.2em] rounded-none hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Restrict
              </Button>
              <Button
                onClick={() => handleDecision('accepted')}
                size="lg"
                disabled={isLoading}
                className="flex-1 sm:flex-none h-12 px-10 bg-red-600 hover:bg-red-700 text-white font-bold uppercase text-[10px] tracking-[0.2em] rounded-none shadow-xl transition-all hover:scale-105 active:scale-95"
              >
                Accept All
              </Button>
            </div>

            <button
              onClick={() => setShowBanner(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-red-600 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Status Indicator (Subtle background branding) */}
      <div className="absolute -z-10 -bottom-2 -left-2 -right-2 h-full bg-red-600/5 blur-3xl rounded-full pointer-events-none" />
    </div>
  );
};

export default CookieConsentBanner;

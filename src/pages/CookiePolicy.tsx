import { ShieldCheck, Info, Settings, MousePointer2, Fingerprint } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge variant="outline" className="text-red-600 border-red-600 uppercase font-bold tracking-widest text-[10px] rounded-none px-4 py-1">
            Interface Optimization
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight uppercase">
            Cookie <span className="text-red-600">Governance</span>
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Managing localized data transmission to enhance your digital procurement experience.
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-8">
          {/* Top Banner */}
          <div className="bg-zinc-950 text-white p-10 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="flex items-center gap-6 relative z-10">
              <Fingerprint className="w-12 h-12 text-red-600 shrink-0" />
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight mb-1">Session Intelligence</h2>
                <p className="text-zinc-500 text-sm">Small telemetry files are utilized to maintain your authentication state and unit preferences.</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-zinc-900 border border-border p-10 space-y-6 shadow-sm">
              <div className="flex items-center gap-4 border-b border-border pb-6">
                <ShieldCheck className="w-6 h-6 text-red-600" />
                <h3 className="text-xl font-bold uppercase tracking-tight">Essential Telemetry</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Critical for system operation. These manage secure login states, CSRF protection, and high-priority
                interface configurations. Disabling these will result in system failure.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-border p-10 space-y-6 shadow-sm">
              <div className="flex items-center gap-4 border-b border-border pb-6">
                <Settings className="w-6 h-6 text-red-600" />
                <h3 className="text-xl font-bold uppercase tracking-tight">Personalization</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Optimizes your workflow by remembering your search filters, brand preferences, and dark/light
                mode parameters for a seamless return to the platform.
              </p>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900 border border-border p-10 space-y-8">
             <div className="flex items-center gap-4">
               <MousePointer2 className="w-8 h-8 text-red-600" />
               <h2 className="text-2xl font-bold uppercase tracking-tight">Control Mechanisms</h2>
             </div>
             <p className="text-muted-foreground leading-relaxed">
               You can audit and restrict cookie deployment via your hardware's browser configurations.
               Note that total restriction will limit access to premium features like the Whitelist and Order Tracking.
             </p>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {['Chrome', 'Safari', 'Firefox', 'Edge'].map((browser) => (
                  <div key={browser} className="border border-border p-4 text-center">
                    <p className="font-bold text-xs uppercase tracking-widest">{browser}</p>
                  </div>
                ))}
             </div>
          </div>

          <div className="text-center pt-10 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
             Ultimate Platinum Cars Ltd // Muthithi Rd, Westlands // Revision: UPC-COOK-2026
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiePolicy;

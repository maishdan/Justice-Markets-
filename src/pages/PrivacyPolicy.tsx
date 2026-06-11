import { ShieldCheck, Eye, Database, Lock, UserCheck, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge variant="outline" className="text-red-600 border-red-600 uppercase font-bold tracking-widest text-[10px] rounded-none px-4 py-1">
            Data Governance
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight uppercase">
            Privacy <span className="text-red-600">Protocol</span>
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Ensuring the integrity and security of your digital footprint within our corporate ecosystem.
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-8">
          {/* Top Security Banner */}
          <div className="bg-zinc-950 text-white p-10 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="flex items-center gap-6 relative z-10">
              <Lock className="w-12 h-12 text-red-600 shrink-0" />
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight mb-1">Encrypted Intelligence</h2>
                <p className="text-zinc-500 text-sm">All client interactions and financial dossiers are protected by 256-bit AES encryption protocols.</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-zinc-900 border border-border p-10 space-y-6 shadow-sm">
              <div className="flex items-center gap-4 border-b border-border pb-6">
                <Database className="w-6 h-6 text-red-600" />
                <h3 className="text-xl font-bold uppercase tracking-tight">Information Harvesting</h3>
              </div>
              <ul className="space-y-4">
                {[
                  { title: "Identity Metadata", desc: "Full legal names, biometric data (if applicable), and contact hotline credentials." },
                  { title: "Asset Preferences", desc: "Digital tracking of vehicle searches and shortlist archives to optimize sourcing." },
                  { title: "Transaction Logs", desc: "Audited records of financial transmissions and statutory documentation requests." }
                ].map((item, idx) => (
                  <li key={idx} className="space-y-1">
                    <p className="font-bold text-xs uppercase tracking-widest text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-border p-10 space-y-6 shadow-sm">
              <div className="flex items-center gap-4 border-b border-border pb-6">
                <ShieldCheck className="w-6 h-6 text-red-600" />
                <h3 className="text-xl font-bold uppercase tracking-tight">Utilization Matrix</h3>
              </div>
              <ul className="space-y-4">
                {[
                  { title: "System Optimization", desc: "Enhancing digital interface performance based on user interaction analytics." },
                  { title: "Statutory Processing", desc: "Facilitating legal unit transfers with NTSA and KRA regulatory systems." },
                  { title: "Specialist Alerts", desc: "Push notifications for high-performance units matching your procurement profile." }
                ].map((item, idx) => (
                  <li key={idx} className="space-y-1">
                    <p className="font-bold text-xs uppercase tracking-widest text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900 border border-border p-10 space-y-8">
             <div className="flex items-center gap-4">
               <UserCheck className="w-8 h-8 text-red-600" />
               <h2 className="text-2xl font-bold uppercase tracking-tight">Client Prerogatives</h2>
             </div>
             <p className="text-muted-foreground leading-relaxed">
               You maintain full sovereignty over your metadata. This includes the right to request a complete audit of held information,
               rectification of inaccurate technical parameters, or total purging of your digital profile from our active archives.
             </p>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-border">
                <div className="text-center p-4">
                  <p className="font-black text-red-600 text-lg leading-none">100%</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest mt-2">Zero-Sell Guarantee</p>
                </div>
                <div className="text-center p-4">
                  <p className="font-black text-red-600 text-lg leading-none">NTSA</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest mt-2">Certified Compliance</p>
                </div>
                <div className="text-center p-4">
                  <p className="font-black text-red-600 text-lg leading-none">256B</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest mt-2">Encryption Standard</p>
                </div>
             </div>
          </div>

          <div className="text-center pt-10 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
             Ultimate Platinum Cars Ltd // Muthithi Rd, Westlands // Revision: UPC-PRIV-2026
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

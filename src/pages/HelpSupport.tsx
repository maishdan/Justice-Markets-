import { Phone, Mail, MapPin, MessageCircle, Shield, FileText, AlertCircle, ExternalLink, Headphones, HelpCircle, FileCheck, LifeBuoy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

const HelpSupport = () => {
  const navigate = useNavigate();

  const handleCertificateClick = () => {
    navigate("/404");
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge className="bg-emerald-600 text-white uppercase font-bold tracking-widest text-[10px] rounded-full px-4 py-1">
            Support Terminal
          </Badge>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight uppercase">
            Client <span className="text-emerald-700">Support</span>
          </h1>
          <p className="text-zinc-600 text-lg font-medium">
            Professional assistance for elite marketplace acquisitions and vendor support.
          </p>
        </div>

        {/* Rapid Contact Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20 max-w-7xl mx-auto">
          {[
            { icon: Phone, title: "Main Sales Line", value: "0751 555 544", desc: "Available 09:00 - 18:00", href: "tel:+254751555544" },
            { icon: Mail, title: "General Email", value: "info@justiceultimate...", desc: "24-hour response cycle", href: "mailto:info@justiceultimateautomobiles.com" },
            { icon: MessageCircle, title: "WhatsApp Console", value: "Live Transmission", desc: "Instant specialist routing", href: "https://wa.me/254751555544" },
            { icon: MapPin, title: "Headquarters", value: "Muthithi Rd, Westlands", desc: "Nairobi, Kenya", href: "https://maps.app.goo.gl/1v2VTUAFEFXu5eP68" }
          ].map((item, idx) => (
            <a key={idx} href={item.href} target="_blank" rel="noopener noreferrer" className="bg-white border-2 border-emerald-200 hover:border-emerald-500 rounded-2xl p-8 text-center group transition-all shadow-md">
              <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                <item.icon className="w-6 h-6 text-emerald-700" />
              </div>
              <h3 className="font-bold uppercase tracking-widest text-xs text-zinc-500 mb-2">{item.title}</h3>
              <p className="font-bold text-base mb-1 text-zinc-900 truncate">{item.value}</p>
              <p className="text-xs text-emerald-600 uppercase font-bold tracking-tighter">{item.desc}</p>
            </a>
          ))}
        </div>

        {/* Main Content Sections */}
        <div className="grid lg:grid-cols-2 gap-12 max-w-7xl mx-auto">
          {/* Left: Protocols & Verification */}
          <div className="space-y-12">
            <div className="bg-white border-2 border-emerald-200 rounded-3xl p-10 shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-full blur-3xl -mr-16 -mt-16" />
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-4">
                  <Shield className="w-8 h-8 text-emerald-700" />
                  <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900">Corporate Headquarters</h2>
                </div>
                <div className="space-y-2 text-zinc-700 text-sm">
                  <p><strong>Address:</strong> Muthithi Rd, Westlands, Nairobi, Kenya</p>
                  <p><strong>Main Sales Line:</strong> 0751 555 544</p>
                  <p><strong>General Email:</strong> info@justiceultimateautomobiles.com</p>
                </div>
                <Button
                  onClick={handleCertificateClick}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl h-12 px-8 uppercase tracking-widest text-xs"
                >
                  Request Official Credentials
                </Button>
              </div>
            </div>

            <div className="bg-white border-2 border-emerald-200 rounded-3xl p-10 space-y-8 shadow-md">
              <div className="flex items-center gap-4 border-b border-emerald-100 pb-6">
                <FileCheck className="w-6 h-6 text-emerald-700" />
                <h3 className="text-xl font-black uppercase tracking-tight text-zinc-900">Acquisition Guidelines</h3>
              </div>
              <div className="grid gap-6">
                {[
                  { title: "Standard Payment", desc: "Direct wire transfers to audited corporate accounts or verified M-Pesa channels." },
                  { title: "Asset Inspections", desc: "Mandatory technical evaluation at our facility prior to ownership transfer." },
                  { title: "Delivery Protocol", desc: "Coordinated logistics for nationwide unit transit with full insurance coverage." }
                ].map((guide, idx) => (
                  <div key={idx} className="space-y-1">
                    <p className="font-bold text-sm uppercase tracking-tight text-zinc-900">{guide.title}</p>
                    <p className="text-xs text-zinc-600 leading-relaxed">{guide.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Technical Help & Claims */}
          <div className="space-y-12">
            <div className="bg-white border-2 border-emerald-200 rounded-3xl p-10 space-y-8 shadow-md">
              <div className="flex items-center gap-4 border-b border-emerald-100 pb-6">
                <Headphones className="w-6 h-6 text-emerald-700" />
                <h3 className="text-xl font-black uppercase tracking-tight text-zinc-900">Technical Assistance</h3>
              </div>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="h-2 w-2 bg-emerald-600 rounded-full mt-2 shrink-0" />
                  <div>
                    <p className="font-bold text-sm uppercase tracking-tight text-zinc-900">Warranty Intelligence</p>
                    <p className="text-xs text-zinc-600 mt-1">Detailed walkthrough of your unit's specific coverage parameters and claim pathways.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="h-2 w-2 bg-emerald-600 rounded-full mt-2 shrink-0" />
                  <div>
                    <p className="font-bold text-sm uppercase tracking-tight text-zinc-900">Post-Sale Support</p>
                    <p className="text-xs text-zinc-600 mt-1">Direct access to our technical specialists for maintenance scheduling and parts sourcing.</p>
                  </div>
                </div>
              </div>
              <Button variant="outline" className="w-full h-12 rounded-xl border-emerald-300 font-bold uppercase text-[10px] tracking-[0.2em] text-emerald-700 hover:bg-emerald-50" onClick={() => navigate("/faqs")}>
                View Technical Knowledge Base
              </Button>
            </div>

            <div className="bg-emerald-50/50 border-2 border-emerald-200 rounded-3xl p-10 space-y-6 shadow-md">
              <div className="flex items-center gap-4">
                <AlertCircle className="w-8 h-8 text-emerald-700" />
                <h3 className="text-xl font-black uppercase tracking-tight text-zinc-900">Report Intelligence Issue</h3>
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Suspected fraudulent activity or critical service deficiencies must be transmitted immediately to our oversight team for rapid intervention.
              </p>
              <div className="pt-4 border-t border-emerald-200">
                <p className="text-[10px] uppercase font-black text-emerald-700 tracking-widest mb-2">Internal Hotline</p>
                <p className="text-xl font-black text-zinc-900">0751 555 544</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Footer Links */}
        <div className="mt-20 py-10 border-t border-emerald-200 flex flex-wrap justify-center gap-x-12 gap-y-6">
           {['FAQS', 'TERMS OF USE', 'PRIVACY POLICY', 'COOKIE POLICY'].map((link) => (
             <a key={link} href={`/${link.toLowerCase().replace(/ /g, '-')}`} className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 hover:text-emerald-700 transition-colors">
               {link}
             </a>
           ))}
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;

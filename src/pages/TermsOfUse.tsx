import { ExternalLink, ShieldCheck, Scale, FileText, Lock, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TermsOfUse = () => {
  const navigate = useNavigate();

  const handleCertificateClick = () => {
    navigate("/404");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge variant="outline" className="text-red-600 border-red-600 uppercase font-bold tracking-widest text-[10px] rounded-none px-4 py-1">
            Legal Framework
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight uppercase">
            Terms of <span className="text-red-600">Engagement</span>
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Governing the professional relationship between Justice Markets Kenya and our global clientele.
          </p>
        </div>

        <div className="max-w-5xl mx-auto bg-white dark:bg-zinc-900 border border-border shadow-sm overflow-hidden">
          <div className="p-8 md:p-16 space-y-12">

            {/* Section: Introduction */}
            <section className="space-y-6">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <Globe className="w-6 h-6 text-red-600" />
                <h2 className="text-2xl font-bold uppercase tracking-tight">Corporate Introduction</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Welcome to Justice Markets Kenya, a certified marketplace enterprise operating in the Republic of Kenya. Built by My World Africa.
                By accessing this platform, you agree to comply with our professional protocols and statutory guidelines.
                These terms constitute a legally binding agreement between you and the enterprise.
              </p>
            </section>

            {/* Section: Compliance */}
            <section className="space-y-6">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <ShieldCheck className="w-6 h-6 text-red-600" />
                <h2 className="text-2xl font-bold uppercase tracking-tight">Regulatory Compliance</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                We operate under the full authorization of Kenyan regulatory bodies, including the **National Transport and Safety Authority (NTSA)**
                 and the **Kenya Revenue Authority (KRA)**. All units provided are verified for statutory integrity.
              </p>
              <Button
                onClick={handleCertificateClick}
                variant="outline"
                className="rounded-none border-red-600/20 text-red-600 font-bold uppercase text-[10px] tracking-widest h-10 px-6"
              >
                Request Compliance Dossier <ExternalLink className="ml-2 w-3 h-3" />
              </Button>
            </section>

            {/* Section: Service Matrix */}
            <section className="space-y-6">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <FileText className="w-6 h-6 text-red-600" />
                <h2 className="text-2xl font-bold uppercase tracking-tight">Service Provision Matrix</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-8 text-sm">
                <div className="space-y-2">
                  <p className="font-bold uppercase tracking-tight text-foreground">Asset Acquisition</p>
                  <p className="text-muted-foreground">Professional sourcing and sale of high-performance luxury units and commercial assets.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-bold uppercase tracking-tight text-foreground">Trade-In Protocol</p>
                  <p className="text-muted-foreground">Strategic valuation and unit exchange for premium upgrades within our ecosystem.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-bold uppercase tracking-tight text-foreground">Asset Financing</p>
                  <p className="text-muted-foreground">Collaboration with elite financial partners to provide optimized capital deployment.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-bold uppercase tracking-tight text-foreground">Logistics Management</p>
                  <p className="text-muted-foreground">End-to-end unit transit, insurance, and statutory documentation handling.</p>
                </div>
              </div>
            </section>

            {/* Section: Financials */}
            <section className="space-y-6 bg-zinc-50 dark:bg-zinc-800/50 p-8">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <Lock className="w-6 h-6 text-red-600" />
                <h2 className="text-2xl font-bold uppercase tracking-tight">Financial Transmission</h2>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                All transactions must be executed through our audited corporate channels. Prices are subject to market volatility
                until a formal binding offer is generated and accepted. Standard refund policies apply based on the stage
                of asset acquisition (7-14 business days processing).
              </p>
            </section>

            {/* Section: Law */}
            <section className="space-y-6">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <Scale className="w-6 h-6 text-red-600" />
                <h2 className="text-2xl font-bold uppercase tracking-tight">Governing Jurisdiction</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                These terms are governed by the laws of the Republic of Kenya. Any disputes shall be subject to the exclusive
                jurisdiction of the courts of Kenya, though we prioritize good-faith technical resolution.
              </p>
            </section>

            {/* Footer Detail */}
            <div className="pt-16 border-t border-border flex flex-col md:flex-row justify-between gap-8 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
               <div className="space-y-2">
                 <p className="text-red-600">Justice Markets Kenya</p>
                 <p>Muthithi Rd, Westlands, Nairobi</p>
               </div>
               <div className="md:text-right space-y-2">
                 <p>Document Ref: UPC-TOS-2026</p>
                 <p>Last Audited: February 2026</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUse;

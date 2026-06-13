import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ExternalLink, HelpCircle, MessageCircle, Phone, Mail, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FAQs = () => {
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
            Knowledge Base
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight uppercase">
            General <span className="text-red-600">FAQs</span>
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Everything you need to know about our premium automotive acquisition process and corporate protocols.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-12 max-w-7xl mx-auto">
          {/* Main FAQ area */}
          <div className="lg:col-span-2 space-y-8">
            <Accordion type="single" collapsible className="w-full space-y-4">
              <AccordionItem value="certified" className="bg-white dark:bg-zinc-900 border border-border px-6 py-2 shadow-sm rounded-none">
                <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-red-600 transition-colors">
                  Is Justice Automotive Kenya certified?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pt-4 border-t border-border mt-2">
                  <p className="mb-4">
                    Yes. Justice Automotive Kenya is a fully certified automotive enterprise in Kenya, operating under strict regulatory compliance and recognized business standards.
                  </p>
                  <Button
                    onClick={handleCertificateClick}
                    variant="link"
                    className="p-0 h-auto inline-flex items-center gap-2 text-red-600 font-bold uppercase text-[10px] tracking-widest hover:no-underline"
                  >
                    Request Authorization Dossier <ExternalLink className="w-3 h-3" />
                  </Button>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="buying-process" className="bg-white dark:bg-zinc-900 border border-border px-6 py-2 shadow-sm rounded-none">
                <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-red-600 transition-colors">
                  The Acquisition Protocol
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pt-4 border-t border-border mt-2">
                  <ol className="space-y-4 pt-2">
                    <li className="flex gap-4">
                      <span className="font-black text-red-600">01</span>
                      <span>Identify your preferred asset through our verified digital archive.</span>
                    </li>
                    <li className="flex gap-4">
                      <span className="font-black text-red-600">02</span>
                      <span>Initialize a formal inquiry via our specialized team.</span>
                    </li>
                    <li className="flex gap-4">
                      <span className="font-black text-red-600">03</span>
                      <span>Conduct a professional physical appraisal at our Westlands facility.</span>
                    </li>
                    <li className="flex gap-4">
                      <span className="font-black text-red-600">04</span>
                      <span>Execute secure financial transmission and statutory transfer.</span>
                    </li>
                  </ol>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="payment" className="bg-white dark:bg-zinc-900 border border-border px-6 py-2 shadow-sm rounded-none">
                <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-red-600 transition-colors">
                  Financial Transmission Methods
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pt-4 border-t border-border mt-2">
                  <p className="mb-3 font-bold text-foreground">We utilize audited payment channels:</p>
                  <ul className="grid grid-cols-2 gap-4">
                    <li className="flex items-center gap-2 text-sm"><Badge className="bg-red-600 w-2 h-2 p-0 rounded-full" /> Bank Wire Transfer</li>
                    <li className="flex items-center gap-2 text-sm"><Badge className="bg-red-600 w-2 h-2 p-0 rounded-full" /> Verified M-Pesa Business</li>
                    <li className="flex items-center gap-2 text-sm"><Badge className="bg-red-600 w-2 h-2 p-0 rounded-full" /> Corporate Checks</li>
                    <li className="flex items-center gap-2 text-sm"><Badge className="bg-red-600 w-2 h-2 p-0 rounded-full" /> Secured Finance Plans</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="inspection" className="bg-white dark:bg-zinc-900 border border-border px-6 py-2 shadow-sm rounded-none">
                <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-red-600 transition-colors">
                  Asset Verification & Inspection
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pt-4 border-t border-border mt-2">
                  Physical inspections are standard protocol. Visit our corporate showroom at **Muthithi Rd, Westlands** for professional testing and technical evaluation. Schedule your window via support@justiceultimateautomobiles.com.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="financing" className="bg-white dark:bg-zinc-900 border border-border px-6 py-2 shadow-sm rounded-none">
                <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-red-600 transition-colors">
                  Strategic Asset Financing
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pt-4 border-t border-border mt-2">
                  We maintain strategic partnerships with elite financial institutions to offer up to 90% leverage. Decisions are typically reached within 72 working hours of complete dossier submission.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-zinc-950 text-white p-8 space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-tighter border-b border-white/10 pb-4">Direct Support</h3>
              <div className="space-y-4">
                <a href="tel:+254751555544" className="flex items-center gap-4 group">
                  <div className="w-10 h-10 bg-white/10 rounded flex items-center justify-center group-hover:bg-red-600 transition-colors">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Call Specialist</p>
                    <p className="font-bold">+254 751 555 544</p>
                  </div>
                </a>
                <a href="mailto:support@justiceultimateautomobiles.com" className="flex items-center gap-4 group">
                  <div className="w-10 h-10 bg-white/10 rounded flex items-center justify-center group-hover:bg-red-600 transition-colors">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Email Console</p>
                    <p className="font-bold text-sm">support@justiceultimate...</p>
                  </div>
                </a>
                <a href="https://wa.me/254751555544" className="flex items-center gap-4 group">
                  <div className="w-10 h-10 bg-white/10 rounded flex items-center justify-center group-hover:bg-red-600 transition-colors">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">WhatsApp Console</p>
                    <p className="font-bold">Live Transmission</p>
                  </div>
                </a>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-border p-8 text-center space-y-4">
              <div className="h-12 w-12 bg-red-600/10 flex items-center justify-center rounded-full mx-auto">
                <MapPin className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="font-bold uppercase tracking-tight">Visit Our Showroom</h3>
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-[0.2em]">Muthithi Rd, Westlands<br/>Nairobi, Kenya</p>
              <Button
                variant="outline"
                className="w-full rounded-none border-border font-bold uppercase text-[10px] tracking-widest"
                onClick={() => window.open("https://maps.app.goo.gl/1v2VTUAFEFXu5eP68", "_blank")}
              >
                Open Navigation
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQs;

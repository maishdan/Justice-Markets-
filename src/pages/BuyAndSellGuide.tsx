import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Store, ShieldAlert, CheckCircle, UserCheck, AlertTriangle, ArrowRight, HelpCircle } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const BuyAndSellGuide = () => {
  useScrollReveal();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab = (tabParam === "seller" || tabParam === "kyc" || tabParam === "safety") ? tabParam : "buyer";
  const [activeTab, setActiveTab] = useState<"buyer" | "seller" | "kyc" | "safety">(initialTab);

  useEffect(() => {
    if (tabParam === "seller" || tabParam === "buyer" || tabParam === "kyc" || tabParam === "safety") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  return (
    <div className="min-h-screen bg-white text-zinc-950 pt-20">

      {/* Hero Banner */}
      <div className="bg-emerald-600 text-white py-16 px-4 shadow-md">
        <div className="container mx-auto text-center max-w-4xl space-y-4">
          <Badge className="bg-white text-emerald-800 font-black text-xs uppercase px-4 py-1.5 rounded-full shadow-sm">
            Justice Markets Guidelines
          </Badge>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
            Complete <span className="text-amber-300">Buying & Selling</span> Guide
          </h1>
          <p className="text-emerald-50 text-base md:text-lg max-w-2xl mx-auto font-medium">
            Sellers register and post ads for free, buyers search and contact directly. Discover our lightweight, secure marketplace process.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-6">
            <button
              onClick={() => setActiveTab("buyer")}
              className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "buyer" ? "bg-amber-400 text-zinc-950 shadow-lg scale-105" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              🛒 Buyer Process
            </button>
            <button
              onClick={() => setActiveTab("seller")}
              className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "seller" ? "bg-amber-400 text-zinc-950 shadow-lg scale-105" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              💵 Seller Process
            </button>
            <button
              onClick={() => setActiveTab("kyc")}
              className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "kyc" ? "bg-amber-400 text-zinc-950 shadow-lg scale-105" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              🪪 KYC Verification
            </button>
            <button
              onClick={() => setActiveTab("safety")}
              className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "safety" ? "bg-amber-400 text-zinc-950 shadow-lg scale-105" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              ⚠️ Safety Red Lines
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-5xl">

        {/* BUYER SECTION */}
        {(activeTab === "buyer" || activeTab === "all") && (
          <div className="space-y-8 mb-16 animate-fade-in">
            <div className="flex items-center gap-3 border-b-2 border-emerald-200 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-zinc-900">🛒 Buyer Complete Process</h2>
                <p className="text-xs text-zinc-500">Step-by-step instructions for safe and easy purchasing</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { step: "Step 1", title: "Search for Items", desc: "Search for the product you want on Justice Markets, and browse through verified listings." },
                { step: "Step 2", title: "Contact Seller", desc: "Contact the seller through built-in chat or WhatsApp. You can communicate via text, voice, or video." },
                { step: "Step 3", title: "Inspect Goods & Transaction", desc: "Meet in person in a safe public place to inspect the item before paying, or inspect upon delivery. Do not pay in advance." },
                { step: "Step 4", title: "Leave Feedback", desc: "After the transaction is completed, leave a review for the seller. Report any problems to our support team." }
              ].map((s, idx) => (
                <div key={idx} className="bg-blue-50/60 border-2 border-blue-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <Badge className="bg-blue-600 text-white text-[10px] font-bold uppercase mb-3">{s.step}</Badge>
                  <h3 className="text-lg font-black uppercase text-zinc-900 mb-2">{s.title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            {/* Optional Safe Deal Escrow Tile */}
            <div className="bg-purple-50 border-2 border-purple-200 rounded-3xl p-8 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-purple-700 font-black text-sm uppercase">
                <ShieldAlert className="w-5 h-5" /> Optional: Safe Deal (Escrow Protection)
              </div>
              <p className="text-xs text-zinc-700 leading-relaxed">
                If the listing supports Safe Deal, you can pay through our secure checkout. Funds are held by third-party escrow and not released until you confirm receipt. After marking as delivered, you have <strong>24 hours</strong> to inspect goods. If there's an issue, select "There is a problem" before the countdown ends while Support intervenes.
              </p>
            </div>
          </div>
        )}

        {/* SELLER SECTION */}
        {(activeTab === "seller" || activeTab === "all") && (
          <div className="space-y-8 mb-16 animate-fade-in">
            <div className="flex items-center gap-3 border-b-2 border-emerald-200 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-zinc-900">💵 Seller Complete Process</h2>
                <p className="text-xs text-zinc-500">Register and post ads for free to reach thousands of buyers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { step: "Step 1", title: "Register Account", desc: "Register a free account with your name, phone number, and email." },
                { step: "Step 2", title: "Photos & Description", desc: "Take clear product photos and write a detailed description. Pay attention to details and respond quickly." },
                { step: "Step 3", title: "Post an Ad", desc: "Click 'SELL' to post your listing. Individual sellers post products for free." },
                { step: "Step 4", title: "Respond to Buyers", desc: "Reply promptly to buyer messages and calls. Staying online or enabling SMS notifications is recommended." },
                { step: "Step 5", title: "Complete Transaction", desc: "Meet in person or arrange delivery, and collect payment after the buyer inspects the goods." }
              ].map((s, idx) => (
                <div key={idx} className="bg-emerald-50/60 border-2 border-emerald-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <Badge className="bg-emerald-600 text-white text-[10px] font-bold uppercase mb-3">{s.step}</Badge>
                  <h3 className="text-lg font-black uppercase text-zinc-900 mb-2">{s.title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* KYC SECTION */}
        {(activeTab === "kyc" || activeTab === "all") && (
          <div className="space-y-8 mb-16 animate-fade-in">
            <div className="flex items-center gap-3 border-b-2 border-emerald-200 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-zinc-900">🪪 KYC (Identity Verification) Requirements</h2>
                <p className="text-xs text-zinc-500">Optional verification to receive a "Verified ID" badge</p>
              </div>
            </div>

            <div className="bg-amber-50/70 border-2 border-amber-200 rounded-3xl p-8 space-y-6 shadow-sm">
              <p className="text-xs text-zinc-700 leading-relaxed font-medium">
                KYC is <strong>optional</strong> for buyers and sellers. Sellers who complete verification receive a <strong>"Verified ID" badge</strong> displayed on their profile and listings to build buyer trust.
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-2">
                  <h4 className="font-bold text-sm uppercase text-zinc-900">What To Prepare:</h4>
                  <ul className="text-xs text-zinc-600 space-y-1 list-disc pl-4">
                    <li>Government-issued ID (Kenyan ID card, passport, or driver's license)</li>
                    <li>A selfie holding the same ID document</li>
                  </ul>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-2">
                  <h4 className="font-bold text-sm uppercase text-zinc-900">How To Operate:</h4>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Go to profile → Settings → "Verified ID badge", follow instructions to take a selfie and upload ID info. Verified through SmileID.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-2">
                <h4 className="font-bold text-sm uppercase text-zinc-900">Important Notes & Special Categories:</h4>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  The feature appears only after you have posted at least one ad. Posting ads in the <strong>Mobile Phones</strong> category requires ID verification.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SAFETY SECTION */}
        {(activeTab === "safety" || activeTab === "all") && (
          <div className="space-y-8 mb-16 animate-fade-in">
            <div className="flex items-center gap-3 border-b-2 border-emerald-200 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-700">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-zinc-900">⚠️ Safety Red Lines</h2>
                <p className="text-xs text-zinc-500">Crucial rules both buyers and sellers must remember</p>
              </div>
            </div>

            <div className="bg-rose-50/70 border-2 border-rose-200 rounded-3xl p-8 space-y-4 shadow-sm">
              {[
                "1. Do not pay in advance, even for delivery orders.",
                "2. Meet in safe public places.",
                "3. Inspect goods before paying.",
                "4. Do not conduct transactions outside the platform. All communication and payments should be completed within Justice Markets.",
                "5. If you encounter problems, report to our team; we will investigate immediately."
              ].map((rule, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-white p-4 rounded-2xl border border-rose-200">
                  <span className="text-rose-600 font-black text-sm">⚠️</span>
                  <p className="text-xs font-bold text-zinc-800 leading-relaxed">{rule}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Back to Home CTA */}
        <div className="text-center pt-8">
          <Button
            size="lg"
            onClick={() => navigate("/")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-10 h-14 rounded-xl uppercase tracking-wider"
          >
            ← Back to Marketplace Home
          </Button>
        </div>

      </div>
    </div>
  );
};

export default BuyAndSellGuide;

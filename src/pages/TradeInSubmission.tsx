import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Car, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import { getCurrentSale } from "@/lib/currentSale";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const TradeInSubmission = () => {
  useScrollReveal();
  const sale = getCurrentSale();
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    car_make: "",
    car_model: "",
    car_year: "",
    car_mileage: "",
    car_condition: "good",
    description: "",
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to submit a trade-in request",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      const { error } = await supabase
        .from("trade_ins")
        .insert([{
          user_id: session.user.id,
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone,
          car_make: formData.car_make,
          car_model: formData.car_model,
          car_year: parseInt(formData.car_year),
          car_mileage: formData.car_mileage,
          car_condition: formData.car_condition,
          description: formData.description,
          status: "pending",
        }]);

      if (error) throw error;

      toast({
        title: "Submission Successful",
        description: "Your trade-in request has been queued for professional appraisal.",
      });

      navigate("/customer-dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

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
            <img src={url} alt="Luxury Car" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20" />
          </div>
        ))}
      </div>

      <div className="container relative z-10 mx-auto px-4 py-16 space-y-16">
        {/* Header Section */}
        <section className="text-center max-w-4xl mx-auto space-y-6">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4 hover:bg-white/10"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>

          <Badge variant="outline" className="text-red-600 border-red-600 bg-red-50 dark:bg-red-950/20 px-4 py-1.5 uppercase tracking-widest text-xs font-bold rounded-none">
            {sale.badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Seamless <span className="text-red-600">Unit Exchange</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Leverage your current asset for a premium upgrade. Our appraisal team provides market-leading
            valuations for a transparent and efficient trade-in experience.
          </p>
        </section>

        {/* Benefits Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto reveal">
          {[
            { icon: Zap, title: "Rapid Valuation", desc: "Professional appraisal results within 24 hours of submission." },
            { icon: ShieldCheck, title: "Fair Pricing", desc: "Transparent market-driven valuations ensuring maximum value." },
            { icon: CheckCircle2, title: "Zero Paperwork", desc: "We manage the entire transfer and statutory documentation process." }
          ].map((benefit, idx) => (
            <div key={idx} className="bg-white dark:bg-zinc-900 border border-border p-8 shadow-sm hover:shadow-md transition-all">
              <benefit.icon className="w-8 h-8 text-red-600 mb-4" />
              <h3 className="font-bold text-sm uppercase tracking-widest mb-2">{benefit.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{benefit.desc}</p>
            </div>
          ))}
        </div>

        {/* Form Section */}
        <div className="max-w-3xl mx-auto reveal">
          <div className="bg-white dark:bg-zinc-900 border border-border p-8 md:p-12 shadow-2xl">
            <div className="flex items-center gap-4 mb-10 border-b border-border pb-6">
              <div className="h-12 w-12 bg-red-600 rounded flex items-center justify-center">
                <Car className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight uppercase">Appraisal Dossier</h2>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Provide vehicle specifications for evaluation</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Information */}
              <div className="space-y-6">
                <h3 className="text-xs font-black text-red-600 uppercase tracking-[0.2em]">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Legal Name</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder="Full Name"
                      className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Email Address</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      placeholder="name@example.com"
                      className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Phone Number</Label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    placeholder="+254 7XX XXX XXX"
                    className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                  />
                </div>
              </div>

              {/* Vehicle Information */}
              <div className="space-y-6 pt-6 border-t border-border">
                <h3 className="text-xs font-black text-red-600 uppercase tracking-[0.2em]">Asset Specifications</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Manufacturer</Label>
                    <Input
                      value={formData.car_make}
                      onChange={(e) => setFormData({ ...formData, car_make: e.target.value })}
                      placeholder="e.g. Toyota"
                      required
                      className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Model</Label>
                    <Input
                      value={formData.car_model}
                      onChange={(e) => setFormData({ ...formData, car_model: e.target.value })}
                      placeholder="e.g. Land Cruiser"
                      required
                      className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Production Year</Label>
                    <Input
                      type="number"
                      value={formData.car_year}
                      onChange={(e) => setFormData({ ...formData, car_year: e.target.value })}
                      placeholder="e.g. 2018"
                      required
                      className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Current Mileage</Label>
                    <Input
                      value={formData.car_mileage}
                      onChange={(e) => setFormData({ ...formData, car_mileage: e.target.value })}
                      placeholder="e.g. 45,000 KM"
                      required
                      className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Physical Condition</Label>
                  <Select
                    value={formData.car_condition}
                    onValueChange={(value) => setFormData({ ...formData, car_condition: value })}
                  >
                    <SelectTrigger className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12">
                      <SelectValue placeholder="Select Condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Showroom Condition</SelectItem>
                      <SelectItem value="good">Standard (Well Maintained)</SelectItem>
                      <SelectItem value="fair">Aged (Minor Deficiencies)</SelectItem>
                      <SelectItem value="poor">Major Repair Required</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Additional Intelligence</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide details on custom features, recent maintenance, or accident history..."
                    rows={4}
                    className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none resize-none"
                  />
                </div>
              </div>

              <div className="pt-6">
                <Button
                  type="submit"
                  className="w-full h-14 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-none shadow-xl transition-all"
                  disabled={loading}
                >
                  {loading ? "Transmitting..." : "Initialize Appraisal Request"}
                </Button>
                <p className="text-[10px] text-center text-muted-foreground uppercase font-bold tracking-widest mt-6">
                  Standard Response Window: 24 Working Hours
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradeInSubmission;

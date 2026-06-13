import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  FileText, CheckCircle, Clock, Shield,
  Building2, User, Car, CreditCard, Loader2, ArrowLeft,
  Briefcase, TrendingUp
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getCurrentSale } from "@/lib/currentSale";
import FinancePartners from "@/components/FinancePartners";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const formSchema = z.object({
  full_name: z.string().min(3, "Full name must be at least 3 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email address"),
  id_number: z.string().min(6, "Enter a valid ID number"),
  kra_pin: z.string().min(9, "Enter a valid KRA PIN"),
  date_of_birth: z.string().optional(),
  county_town: z.string().optional(),
  employment_type: z.enum(["salaried", "business"]),
  employer_or_business: z.string().optional(),
  job_title: z.string().optional(),
  monthly_income: z.string().optional(),
  employment_duration: z.string().optional(),
  business_type: z.string().optional(),
  years_in_operation: z.string().optional(),
  vehicle_name: z.string().optional(),
  vehicle_price: z.string().optional(),
  deposit_amount: z.string().optional(),
  finance_amount: z.string().optional(),
  repayment_period: z.string().default("36"),
  consent: z.boolean().refine(val => val === true, "You must consent to proceed"),
});

type FormValues = z.infer<typeof formSchema>;

const AssetFinanceApplication = () => {
  useScrollReveal();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [documents, setDocuments] = useState<{ [key: string]: File | null }>({
    national_id: null,
    kra_pin: null,
    bank_statements: null,
    payslips: null,
  });
  const [selectedCar, setSelectedCar] = useState<any>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      phone: "",
      email: "",
      id_number: "",
      kra_pin: "",
      employment_type: "salaried",
      repayment_period: "36",
      consent: false,
    },
  });

  const employmentType = form.watch("employment_type");

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const carId = searchParams.get("car");
    if (carId) fetchCarDetails(carId);
    fetchUserProfile();
  }, [searchParams]);

  const fetchCarDetails = async (carId: string) => {
    const { data: car } = await supabase.from("cars").select("*").eq("id", carId).single();
    if (car) {
      setSelectedCar(car);
      form.setValue("vehicle_name", `${car.year} ${car.make} ${car.model}`);
      form.setValue("vehicle_price", car.price?.toString() || "");
      const minDeposit = Math.ceil(car.price * 0.1);
      form.setValue("deposit_amount", minDeposit.toString());
      form.setValue("finance_amount", (car.price - minDeposit).toString());
    }
  };

  const fetchUserProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      if (profile) {
        form.setValue("full_name", profile.full_name || "");
        form.setValue("phone", profile.phone || "");
        form.setValue("email", profile.email || "");
      }
    }
  };

  const handleFileChange = (docType: string, file: File | null) => {
    if (!file) {
      setDocuments(prev => ({ ...prev, [docType]: null }));
      return;
    }
    setDocuments(prev => ({ ...prev, [docType]: file }));
  };

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Sign In Required", description: "Please access your account to proceed.", variant: "destructive" });
        navigate("/auth");
        return;
      }

      const { data: application, error: appError } = await supabase
        .from("asset_finance_applications")
        .insert({
          user_id: user.id,
          full_name: values.full_name,
          phone: values.phone,
          email: values.email,
          id_number: values.id_number,
          kra_pin: values.kra_pin,
          employment_type: values.employment_type,
          vehicle_name: values.vehicle_name,
          vehicle_price: parseFloat(values.vehicle_price || "0"),
          deposit_amount: parseFloat(values.deposit_amount || "0"),
          finance_amount: parseFloat(values.finance_amount || "0"),
          repayment_period: parseInt(values.repayment_period),
          status: "pending",
        })
        .select().single();

      if (appError) throw appError;

      toast({
        title: "Application Logged",
        description: "Your financing request has been transmitted for verification.",
      });

      navigate("/order-status");
    } catch (error: any) {
      toast({ title: "Transmission Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background Carousel */}
      <div className="absolute inset-0 z-0">
        {[
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80",
          "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80",
          "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80"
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
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 hover:bg-white/10">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Database
          </Button>
          <Badge variant="outline" className="text-red-600 border-red-600 bg-red-50 dark:bg-red-950/20 px-4 py-1.5 uppercase tracking-widest text-xs font-bold rounded-none">
            {getCurrentSale().badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Strategic <span className="text-red-600">Asset Financing</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Acquire your premium unit with optimized capital deployment.
            Up to 90% leverage available with professional credit structuring and rapid 72-hour decision cycles.
          </p>
        </section>

        <div className="grid lg:grid-cols-3 gap-12 max-w-7xl mx-auto reveal">
          {/* Main Application Area */}
          <div className="lg:col-span-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                {/* Section 1: Identity */}
                <div className="bg-white dark:bg-zinc-900 border border-border p-8 md:p-12 shadow-xl">
                  <div className="flex items-center gap-4 mb-8 border-b border-border pb-6">
                    <div className="h-10 w-10 bg-red-600/10 rounded flex items-center justify-center">
                      <User className="h-5 w-5 text-red-600" />
                    </div>
                    <h2 className="text-xl font-bold uppercase tracking-tight">Personal Credentials</h2>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <FormField control={form.control} name="full_name" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Full Legal Name</FormLabel>
                        <FormControl><Input placeholder="As per National ID" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Contact Hotline</FormLabel>
                        <FormControl><Input placeholder="0751 555 544" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Primary Email</FormLabel>
                        <FormControl><Input placeholder="name@company.com" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="id_number" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">National ID Number</FormLabel>
                        <FormControl><Input placeholder="ID Number" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="kra_pin" render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">KRA Digital PIN</FormLabel>
                        <FormControl><Input placeholder="A000000000X" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Section 2: Professional Profile */}
                <div className="bg-white dark:bg-zinc-900 border border-border p-8 md:p-12 shadow-xl">
                  <div className="flex items-center gap-4 mb-8 border-b border-border pb-6">
                    <div className="h-10 w-10 bg-red-600/10 rounded flex items-center justify-center">
                      <Briefcase className="h-5 w-5 text-red-600" />
                    </div>
                    <h2 className="text-xl font-bold uppercase tracking-tight">Professional Standing</h2>
                  </div>

                  <FormField control={form.control} name="employment_type" render={({ field }) => (
                    <FormItem className="mb-8">
                      <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Employment Classification</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="salaried">Salaried Individual (Up to 90% Financing)</SelectItem>
                          <SelectItem value="business">Business / Corporate (Up to 80% Financing)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />

                  <div className="grid md:grid-cols-2 gap-8">
                    <FormField control={form.control} name="employer_or_business" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Organization Name</FormLabel>
                        <FormControl><Input placeholder="Company / Business" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="monthly_income" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Monthly Net Revenue (KES)</FormLabel>
                        <FormControl><Input placeholder="e.g. 250,000" {...field} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none h-12" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Section 3: Document Uploads */}
                <div className="bg-white dark:bg-zinc-900 border border-border p-8 md:p-12 shadow-xl">
                  <div className="flex items-center gap-4 mb-8 border-b border-border pb-6">
                    <div className="h-10 w-10 bg-red-600/10 rounded flex items-center justify-center">
                      <FileText className="h-5 w-5 text-red-600" />
                    </div>
                    <h2 className="text-xl font-bold uppercase tracking-tight">Compliance Documentation</h2>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">National ID Copy</FormLabel>
                      <Input type="file" onChange={(e) => handleFileChange("national_id", e.target.files?.[0] || null)} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none" />
                    </div>
                    <div className="space-y-2">
                      <FormLabel className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Bank Ledger (Recent)</FormLabel>
                      <Input type="file" onChange={(e) => handleFileChange("bank_statements", e.target.files?.[0] || null)} className="bg-zinc-50 dark:bg-zinc-800 border-border rounded-none" />
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-950 text-white p-8 space-y-4">
                  <FormField control={form.control} name="consent" render={({ field }) => (
                    <FormItem className="flex items-start space-x-3 space-y-0">
                      <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} className="border-white/20 data-[state=checked]:bg-red-600" /></FormControl>
                      <div className="leading-tight">
                        <FormLabel className="text-xs text-zinc-400 font-medium">
                          I authorize Justice Automotive Kenya to perform professional credit verification for the purpose of this asset finance application.
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )} />
                </div>

                <Button type="submit" size="lg" className="w-full h-16 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-none shadow-xl" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing Transmission...</> : <><CreditCard className="mr-2 h-5 w-5" /> Execute Finance Application</>}
                </Button>
              </form>
            </Form>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-8">
            <div className="bg-zinc-950 text-white p-10 space-y-8">
              <h3 className="text-xl font-bold uppercase tracking-tighter border-b border-white/10 pb-4">Protocol Requirements</h3>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <Shield className="w-6 h-6 text-red-600 shrink-0" />
                  <div>
                    <p className="font-bold text-sm uppercase tracking-widest">Verified Security</p>
                    <p className="text-[10px] text-zinc-400 mt-1">End-to-end encrypted document handling and statutory verification.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Clock className="w-6 h-6 text-red-600 shrink-0" />
                  <div>
                    <p className="font-bold text-sm uppercase tracking-widest">Rapid Response</p>
                    <p className="text-[10px] text-zinc-400 mt-1">Status notification within 72 working hours of complete submission.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <TrendingUp className="w-6 h-6 text-red-600 shrink-0" />
                  <div>
                    <p className="font-bold text-sm uppercase tracking-widest">Strategic Rates</p>
                    <p className="text-[10px] text-zinc-400 mt-1">Competitive interest structures through our elite banking network.</p>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-white/10">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 mb-4">Direct Concierge</h4>
                <p className="text-lg font-bold">+254 751 555 544</p>
                <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1">support@justiceultimateautomobiles.com</p>
              </div>
            </div>

            {selectedCar && (
              <div className="business-card p-6 bg-white dark:bg-zinc-900">
                <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-red-600 mb-4">Unit Specification</h4>
                <div className="aspect-video mb-4 overflow-hidden">
                  <img src={Array.isArray(selectedCar.images) ? selectedCar.images[0] : "/placeholder.svg"} className="w-full h-full object-cover" alt="Vehicle" />
                </div>
                <p className="font-bold text-lg uppercase tracking-tight">{selectedCar.make} {selectedCar.model}</p>
                <p className="text-red-600 font-black text-xl mt-1">KSH {selectedCar.price?.toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>

        <div className="pt-20 reveal">
          <FinancePartners />
        </div>
      </div>
    </div>
  );
};

export default AssetFinanceApplication;

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, Building2, Headphones, ShoppingBag, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentSale } from "@/lib/currentSale";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const Contact = () => {
  useScrollReveal();
  const sale = getCurrentSale();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Contact Justice Markets Kenya – Nairobi | Nyeri | Kisii | Kiambu";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Get in touch with Justice Markets Kenya for car sales, rentals, trade-ins, financing. Built by My World Africa. Nairobi Showroom at Muthithi Rd, Westlands. Call 0751 555 544.");
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await supabase
        .from("contact_submissions")
        .insert([{
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
        }]);

      if (error) throw error;

      const { data: adminData } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "admin")
        .limit(1)
        .single();

      if (adminData) {
        await supabase.from("notifications").insert({
          user_id: adminData.user_id,
          title: "New Contact Submission",
          message: `${formData.name} sent a message: ${formData.subject}`,
          type: "contact",
        });
      }

      toast({ title: "Message Sent!", description: "We'll get back to you as soon as possible." });
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (error: unknown) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to send message.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const contactCards = [
    {
      icon: Phone,
      title: "Main Sales Line",
      value: "0751 555 544",
      href: "tel:+254751555544",
    },
    {
      icon: User,
      title: "Justice Vincent (CEO)",
      value: "0722 827 458",
      href: "tel:+254722827458",
    },
    {
      icon: User,
      title: "Daniel Maina (Admin)",
      value: "0701 460 110",
      href: "tel:+254701460110",
    },
  ];

  const departments = [
    { icon: Mail, label: "General", email: "info@justiceultimateautomobiles.com", color: "text-blue-500" },
    { icon: Headphones, label: "Support", email: "support@justiceultimateautomobiles.com", color: "text-green-500" },
    { icon: ShoppingBag, label: "Sales", email: "sales@justiceultimateautomobiles.com", color: "text-amber-500" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background relative overflow-hidden">
      {/* Background Carousel Effect */}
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
            <img src={url} alt="Background" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20" />
          </div>
        ))}
      </div>

      <div className="container relative z-10 mx-auto px-4 py-20 space-y-20">
        {/* Hero Header */}
        <section className="text-center max-w-4xl mx-auto space-y-6">
          <Badge variant="outline" className="text-red-600 border-red-600 bg-red-50 dark:bg-red-950/20 px-4 py-1.5 uppercase tracking-widest text-xs font-bold rounded-none">
            {sale.badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white">
            Establish <span className="text-red-600">Direct Contact</span>
          </h1>
          <p className="text-lg text-gray-200 leading-relaxed max-w-2xl mx-auto">
            Our acquisitions and financing specialists are standing by to assist with your next automotive investment.
            Visit our Westlands showroom or reach out via our digital channels.
          </p>
        </section>

        {/* Quick Contact Cards */}
        <section className="grid md:grid-cols-3 gap-6 reveal">
          {contactCards.map((card) => (
            <a
              key={card.title}
              href={card.href}
              className="business-card p-8 flex flex-col items-center text-center group bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm"
            >
              <div className="w-16 h-16 bg-red-50 dark:bg-red-950/20 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform text-red-600">
                <card.icon className="w-8 h-8" />
              </div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">{card.title}</p>
              <p className="text-xl font-bold text-foreground group-hover:text-red-600 transition-colors">{card.value}</p>
            </a>
          ))}
        </section>

        {/* Main Grid: Form + Info */}
        <div className="grid lg:grid-cols-5 gap-12">
          {/* Contact Form (3 cols) */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-zinc-900 border border-border p-8 md:p-12 shadow-sm relative overflow-hidden">
              <div className="relative">
                <div className="flex items-center gap-4 mb-8">
                  <div className="h-12 w-12 bg-red-600/10 flex items-center justify-center rounded">
                    <Send className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight">Direct Inquiry</h2>
                    <p className="text-sm text-muted-foreground">Standard response window: <span className="text-red-600 font-bold">60 Minutes</span></p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Full Name</Label>
                      <Input
                        placeholder="e.g. John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="h-12 bg-zinc-50 dark:bg-zinc-800"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Email Address</Label>
                      <Input
                        type="email"
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="h-12 bg-zinc-50 dark:bg-zinc-800"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Phone Number</Label>
                      <Input
                        type="tel"
                        placeholder="07XX XXX XXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="h-12 bg-zinc-50 dark:bg-zinc-800"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Inquiry Subject</Label>
                      <Input
                        placeholder="Vehicle Sourcing / Financing"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        required
                        className="h-12 bg-zinc-50 dark:bg-zinc-800"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">Your Message</Label>
                    <Textarea
                      placeholder="Provide details about the vehicle or service you are interested in..."
                      rows={6}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      className="bg-zinc-50 dark:bg-zinc-800 resize-none"
                    />
                  </div>
                  <Button className="w-full h-14 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-none shadow-lg" type="submit" disabled={submitting}>
                    {submitting ? "Processing..." : "Transmit Message"}
                  </Button>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column (2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Location */}
            <div className="business-card p-8 bg-white dark:bg-zinc-900 border border-border">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-red-600/10 flex items-center justify-center rounded">
                  <MapPin className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">Corporate HQ</h3>
                  <p className="text-muted-foreground mb-4">Muthithi Rd, Westlands<br />Nairobi, Kenya</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="font-bold text-xs uppercase tracking-widest rounded-none border-red-600/20 text-red-600 hover:bg-red-50"
                    onClick={() => window.open("https://maps.app.goo.gl/1v2VTUAFEFXu5eP68", "_blank")}
                  >
                    Open Navigation Map
                  </Button>
                </div>
              </div>
            </div>

            {/* Quick Reach */}
            <div className="bg-zinc-950 text-white p-8 space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-tight">Rapid Communications</h3>
              <a href="https://wa.me/254722827458" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group">
                <div className="w-10 h-10 bg-white/10 rounded flex items-center justify-center group-hover:bg-red-600 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">WhatsApp Console</p>
                  <p className="font-bold text-lg group-hover:text-red-500 transition-colors">+254 722 827 458</p>
                </div>
              </a>
              <a href="tel:+254751555544" className="flex items-center gap-4 group">
                <div className="w-10 h-10 bg-white/10 rounded flex items-center justify-center group-hover:bg-red-600 transition-colors">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Voice Terminal</p>
                  <p className="font-bold text-lg group-hover:text-red-500 transition-colors">+254 751 555 544</p>
                </div>
              </a>
            </div>

            {/* Office Hours */}
            <div className="bg-white dark:bg-zinc-900 border border-border p-8">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center rounded">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">Hours of Operation</h3>
                  <div className="space-y-2 text-sm">
                     <p className="flex justify-between gap-8"><span className="text-muted-foreground">Mon — Sat</span> <span className="font-bold">09:00 – 18:00</span></p>
                     <p className="flex justify-between gap-8"><span className="text-muted-foreground">Sunday</span> <span className="font-bold">11:00 – 16:00</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Departments Section */}
        <section className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm p-8 md:p-16 border border-border">
          <div className="text-center mb-12">
            <Badge className="bg-red-600 text-white mb-4 border-none rounded-none uppercase font-bold text-[10px] tracking-widest">Team Channels</Badge>
            <h2 className="text-3xl font-bold tracking-tight">Specialized Team Contacts</h2>
            <p className="text-muted-foreground mt-2">Direct routing for faster request processing.</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {departments.map((dept) => (
              <a
                key={dept.email}
                href={`mailto:${dept.email}`}
                className="bg-white dark:bg-zinc-900 border border-border p-8 flex flex-col items-center text-center hover:border-red-600/30 transition-all shadow-sm"
              >
                <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded flex items-center justify-center mb-6">
                  <dept.icon className={`h-6 w-6 ${dept.color}`} />
                </div>
                <p className="font-bold text-sm uppercase tracking-tight mb-2">{dept.label}</p>
                <p className="text-xs text-muted-foreground break-all hover:text-red-600 transition-colors">{dept.email}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contact;

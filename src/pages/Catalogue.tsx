import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Phone, Mail, MessageCircle, Car, Gauge, Settings as SettingsIcon, Heart, Shield, MapPin, Clock, CreditCard, Fuel, TrendingUp, Filter, Check, ShoppingBag, Store } from "lucide-react";
import { authSupabase, supabase } from "@/integrations/supabase/client";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { getCurrentSale } from "@/lib/currentSale";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import BrandMarquee from "@/components/BrandMarquee";
import SmartSearchBox from "@/components/SmartSearchBox";

const CATEGORY_TABS = [
  { id: "all", label: "All Categories" },
  { id: "cars", label: "Cars & Vehicles" },
  { id: "electronics", label: "Phones & Electronics" },
  { id: "fashion", label: "Fashion & Apparel" },
  { id: "realestate", label: "Property & Real Estate" },
  { id: "spares", label: "Spare Parts & Rims" },
  { id: "services", label: "Professional Services" },
  { id: "home", label: "Home, Furniture & Appliances" },
  { id: "agriculture", label: "Agriculture & Farm Produce" },
  { id: "beauty", label: "Health, Beauty & Personal Care" },
  { id: "baby", label: "Baby & Kids" },
  { id: "sports", label: "Sports, Outdoor & Fitness" },
  { id: "books", label: "Books, Stationery & Office Supplies" },
  { id: "food", label: "Food, Beverages & Catering" },
  { id: "software", label: "Software & Digital Products" },
  { id: "industrial", label: "Industrial, Tools & Machinery" },
  { id: "travel", label: "Travel, Tourism & Events" },
  { id: "music", label: "Music, Art & Entertainment" },
  { id: "pets", label: "Pet Supplies & Services" },
  { id: "security", label: "Security & Safety" },
  { id: "solar", label: "Solar, Energy & Green Tech" },
  { id: "education", label: "Education, Training & Coaching" },
  { id: "religious", label: "Religious & Cultural Items" },
  { id: "opportunities", label: "Networking & Business Opportunities" },
  { id: "other", label: "Miscellaneous / Others" },
];

const DEMO_PRODUCTS: Record<string, any[]> = {
  electronics: [
    { id: "el-1", make: "Apple", model: "MacBook Pro M2 16GB", year: 2023, price: 145000, yard_location: "Nairobi, CBD", images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80"], is_featured: true },
    { id: "el-2", make: "Samsung", model: "Galaxy S24 Ultra 5G", year: 2024, price: 125000, yard_location: "Westlands, Nairobi", images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80"], is_promoted: true },
    { id: "el-3", make: "Sony", model: "Bravia 65\" 4K HDR Smart TV", year: 2023, price: 98000, yard_location: "Mombasa, Nyali", images: ["https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80"], is_featured: false },
    { id: "el-4", make: "Dell", model: "Latitude 7420 Core i7", year: 2022, price: 78000, yard_location: "Nakuru, CBD", images: ["https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80"], is_featured: false }
  ],
  fashion: [
    { id: "fa-1", make: "Nike", model: "Air Jordan 1 Retro High OG", year: 2024, price: 18500, yard_location: "Nairobi, CBD", images: ["https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80"], is_featured: true },
    { id: "fa-2", make: "Gucci", model: "Designer Leather Handbag", year: 2023, price: 45000, yard_location: "Westlands, Nairobi", images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80"], is_promoted: true },
    { id: "fa-3", make: "Rolex", model: "Submariner Automatic Watch", year: 2023, price: 1200000, yard_location: "Karen, Nairobi", images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80"], is_featured: true }
  ],
  realestate: [
    { id: "re-1", make: "Modern", model: "4 Bedroom Luxury Villa in Runda", year: 2024, price: 45000000, yard_location: "Runda, Nairobi", images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80"], is_featured: true },
    { id: "re-2", make: "Prime", model: "50x100 Residential Plot in Kitengela", year: 2024, price: 1850000, yard_location: "Kitengela, Kajiado", images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80"], is_promoted: true },
    { id: "re-3", make: "Executive", model: "3 Bedroom Apartment in Kilimani", year: 2023, price: 14500000, yard_location: "Kilimani, Nairobi", images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80"], is_featured: false }
  ],
  spares: [
    { id: "sp-1", make: "Michelin", model: "All-Season Tyres Set (205/55R16)", year: 2024, price: 48000, yard_location: "Industrial Area, Nairobi", images: ["https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80"], is_featured: true },
    { id: "sp-2", make: "Brembo", model: "Performance Brake Pads & Rotors", year: 2024, price: 25000, yard_location: "Muthithi Rd, Westlands", images: ["https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80"], is_promoted: false }
  ],
  services: [
    { id: "srv-1", make: "Express", model: "Professional Moving & Logistics Service", year: 2026, price: 15000, yard_location: "Nairobi County", images: ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80"], is_featured: true },
    { id: "srv-2", make: "Elite", model: "Mobile Car Diagnostics & Repair", year: 2026, price: 5000, yard_location: "Nairobi & Kiambu", images: ["https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80"], is_promoted: false }
  ]
};

const Catalogue = () => {
  useScrollReveal();
  const sale = getCurrentSale();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [selectedLocation, setSelectedLocation] = useState("All Kenya");
  const [priceSort, setPriceSort] = useState("newest");

  const [wishlist, setWishlist] = useState<string[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Marketplace & All Ads | Justice Markets Kenya";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", "Browse all verified vehicles, electronics, property, and vendor ads on one single continuous page on Justice Markets Kenya.");
    }
  }, []);

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async () => {
      if (user) {
        const { data } = await supabase.from("wishlist").select("car_id").eq("user_id", user.id);
        return data?.map(w => w.car_id) || [];
      }
      return JSON.parse(localStorage.getItem("wishlist") || "[]");
    },
  });

  useEffect(() => { if (wishlistData) setWishlist(wishlistData); }, [wishlistData]);

  const { data: marketData, isLoading } = useQuery({
    queryKey: ['market-items', searchQuery, selectedCategory, selectedLocation, priceSort],
    queryFn: async () => {
      let query = supabase.from("cars").select("*", { count: 'exact' });

      if (searchQuery) {
        const q = searchQuery.trim().replace(/[,()]/g, " ");
        query = query.or(`make.ilike.%${q}%,model.ilike.%${q}%,description.ilike.%${q}%,yard_location.ilike.%${q}%`);
      }

      if (selectedLocation !== "All Kenya") {
        query = query.ilike("yard_location", `%${selectedLocation}%`);
      }

      if (priceSort === "price-asc") query = query.order("price", { ascending: true });
      else if (priceSort === "price-desc") query = query.order("price", { ascending: false });
      else query = query.order("created_at", { ascending: false });

      const { data, error, count } = await query.limit(500);
      if (error) throw error;

      let items = data || [];

      let listingsQuery = (authSupabase as any)
        .from("marketplace_listings")
        .select("*")
        .eq("status", "approved");

      if (selectedCategory !== "all") {
        listingsQuery = listingsQuery.eq("category", selectedCategory);
      }
      if (searchQuery) {
        const q = searchQuery.trim();
        listingsQuery = listingsQuery.or(
          `title.ilike.%${q}%,listing_type.ilike.%${q}%,description.ilike.%${q}%,location.ilike.%${q}%,category.ilike.%${q}%`
        );
      }
      if (selectedLocation !== "All Kenya") {
        listingsQuery = listingsQuery.ilike("location", `%${selectedLocation}%`);
      }
      listingsQuery = listingsQuery
        .order("boost_tier", { ascending: false })
        .order("boosted_until", { ascending: false })
        .order("created_at", { ascending: false });

      const { data: listings, error: listingsError } = await listingsQuery;
      if (listingsError && listingsError.code !== "PGRST205") {
        throw listingsError;
      }

      const normalizedListings = (listings || []).map((listing: any) => ({
        id: listing.id,
        make: listing.listing_type,
        model: listing.title,
        year: new Date(listing.created_at).getFullYear(),
        price: listing.price,
        yard_location: listing.location,
        images: listing.images || [],
        description: listing.description,
        marketplace_category: listing.category,
        website_url: listing.website_url,
        contact_phone: listing.contact_phone,
        contact_whatsapp: listing.contact_whatsapp,
        is_featured: false,
      }));

      if (selectedCategory === "all") {
        const demos = Object.values(DEMO_PRODUCTS).flat();
        return { items: [...items, ...normalizedListings, ...demos], total: (count || 0) + normalizedListings.length + demos.length };
      }
      if (selectedCategory === "cars") {
        return { items: [...items, ...normalizedListings], total: (count || 0) + normalizedListings.length };
      }

      const demos = DEMO_PRODUCTS[selectedCategory] || [];
      return { items: [...normalizedListings, ...demos], total: normalizedListings.length + demos.length };
    },
  });

  const items = marketData?.items || [];

  const trackListingEvent = async (item: any, eventType: "view" | "dm_click" | "phone_click" | "whatsapp_click" | "website_click") => {
    if (!item.marketplace_category) return;
    await (supabase as any).from("marketplace_listing_events").insert({
      listing_id: item.id,
      event_type: eventType,
    });
  };

  const toggleWishlist = async (e: any, itemId: string) => {
    e.preventDefault(); e.stopPropagation();
    try {
      if (wishlist.includes(itemId)) {
        if (user) await supabase.from("wishlist").delete().eq("user_id", user.id).eq("car_id", itemId);
        else localStorage.setItem("wishlist", JSON.stringify(JSON.parse(localStorage.getItem("wishlist") || "[]").filter((id: string) => id !== itemId)));
        setWishlist(wishlist.filter(id => id !== itemId));
        toast({ title: "Removed from whitelist" });
      } else {
        if (user) await supabase.from("wishlist").insert({ user_id: user.id, car_id: itemId });
        else localStorage.setItem("wishlist", JSON.stringify([...JSON.parse(localStorage.getItem("wishlist") || "[]"), itemId]));
        setWishlist([...wishlist, itemId]);
        toast({ title: "Added to whitelist" });
      }
    } catch (err: any) { toast({ title: "Error", description: err.message, variant: "destructive" }); }
  };

  const getImages = (item: any): string[] => {
    if (item.images) {
      if (Array.isArray(item.images)) return item.images;
      try { const p = JSON.parse(item.images); return Array.isArray(p) ? p : [p]; } catch { return [item.images]; }
    }
    return ["/placeholder.svg"];
  };

  const activeCategoryLabel = CATEGORY_TABS.find(t => t.id === selectedCategory)?.label || selectedCategory;

  return (
    <div className="min-h-screen bg-white text-zinc-950 pt-20">

      {/* Market Header Banner */}
      <div className="bg-emerald-50 border-b-2 border-emerald-200 py-12 mb-8">
        <div className="container mx-auto px-4 text-center">
          <Badge className="bg-emerald-600 text-white mb-4 rounded-full px-6 py-1.5 uppercase font-bold tracking-widest text-xs shadow-sm">
            {sale.badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 uppercase text-zinc-900">
            Justice Markets <span className="text-emerald-700">All Products & Ads</span>
          </h1>
          <p className="text-zinc-600 text-base max-w-2xl mx-auto mb-8 font-medium">
            Browse all verified vehicles, electronics, property, and vendor ads on one single continuous page.
          </p>

          {/* Search Console */}
          <div className="max-w-xl mx-auto bg-white border-2 border-emerald-300 rounded-3xl md:rounded-full p-2 shadow-lg flex flex-col md:flex-row items-center gap-2 w-full">
            <SmartSearchBox
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search anything: cars, phones, property, services..."
              compact
            />
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full sm:w-auto bg-emerald-50 text-xs font-bold text-zinc-800 border border-emerald-200 rounded-full px-3 py-2 focus:outline-none cursor-pointer"
              >
                <option value="All Kenya">📍 All Kenya</option>
                <option value="Nairobi">Nairobi</option>
                <option value="Mombasa">Mombasa</option>
                <option value="Kisii">Kisii</option>
                <option value="Nyeri">Nyeri</option>
              </select>
              <Button type="button" onClick={() => setSearchQuery(searchQuery.trim())} className="w-full sm:w-auto h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase px-5 rounded-full shadow-sm shrink-0">
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-20">

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 custom-scrollbar">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase whitespace-nowrap transition-all ${
                selectedCategory === tab.id
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                  : "bg-emerald-50 text-zinc-700 hover:bg-emerald-100 border border-emerald-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Car Brands Marquee Effect when viewing Cars or All */}
        {(selectedCategory === "cars" || selectedCategory === "all") && (
          <div className="mb-8 py-3 bg-emerald-50/50 border border-emerald-200 rounded-2xl overflow-hidden shadow-sm">
            <BrandMarquee />
          </div>
        )}

        {/* Filter & Sort Bar */}
        <div className="bg-emerald-50/40 border-2 border-emerald-200 p-4 rounded-2xl mb-10 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-emerald-600" /> Showing {items.length} verified listings in {activeCategoryLabel}
          </div>
          <div className="flex items-center gap-3">
            <select
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value)}
              className="bg-white text-xs font-bold text-zinc-800 border-2 border-emerald-200 rounded-xl px-4 py-2 focus:outline-none"
            >
              <option value="newest">Sort by: Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {isLoading && !marketData ? (
          <LoadingScreen />
        ) : items.length === 0 ? (
          <div className="bg-emerald-50/30 border-2 border-emerald-200 p-16 rounded-3xl text-center">
            <Store className="h-16 w-16 mx-auto mb-4 text-emerald-600" />
            <h3 className="text-2xl font-black uppercase text-zinc-900 mb-2">
              {activeCategoryLabel.toUpperCase()} PRODUCTS COMING SOON
            </h3>
            <p className="text-zinc-500 text-xs mb-6">Our verified vendors are currently stocking this department. Check back soon or post your ad!</p>
            <Button onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }} className="bg-emerald-600 text-white font-bold px-8 h-11 rounded-xl">
              View All Marketplace Ads
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 reveal">
            {items.map((item) => {
              const imgs = getImages(item);
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => void trackListingEvent(item, "view")}
                  onClick={() => {
                    if (!item.marketplace_category) navigate(`/car/${item.id}`);
                  }}
                  className="group cursor-pointer bg-white border-2 border-emerald-300 hover:border-amber-400 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-2 shadow-md hover:shadow-xl flex flex-col relative"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-zinc-100">
                    <img src={imgs[0]} alt={item.model} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                    <button
                      onClick={(e) => toggleWishlist(e, item.id)}
                      className={`absolute top-3 left-3 z-20 p-2 rounded-full backdrop-blur-md transition-all ${
                        wishlist.includes(item.id)
                          ? "bg-emerald-600 text-white shadow-lg scale-110"
                          : "bg-black/30 text-white hover:bg-emerald-600"
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${wishlist.includes(item.id) ? "fill-current" : ""}`} />
                    </button>

                    <div className="absolute top-3 right-3 z-10">
                      <Badge className="bg-emerald-600 text-white border-none rounded-md px-3 py-1 font-black text-[9px] uppercase tracking-wider">
                        Verified
                      </Badge>
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                      <div className="flex justify-between items-end">
                        <p className="text-white font-black text-lg tracking-tight flex items-center gap-1.5">
                          KSH {item.price?.toLocaleString()}
                          {(item.is_featured || item.is_promoted) && (
                            <span className="text-amber-400 text-base" title="Paid Promoted Ad">👑</span>
                          )}
                        </p>
                        <p className="text-white/80 text-xs font-bold">{item.year}</p>
                      </div>
                    </div>
                  </div>

                  {imgs.length > 1 && (
                    <div className="grid grid-cols-5 gap-1 p-1.5 bg-white border-t border-emerald-100">
                      {imgs.slice(0, 5).map((image, imageIndex) => (
                        <img
                          key={`${item.id}-${imageIndex}`}
                          src={image}
                          alt={`${item.model} image ${imageIndex + 1}`}
                          className="w-full aspect-square object-cover rounded-md border border-emerald-100"
                        />
                      ))}
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4 bg-emerald-50/20">
                    <div>
                      <h3 className="font-black text-base uppercase text-zinc-900 tracking-tight group-hover:text-emerald-700 transition-colors">
                        {item.make} {item.model}
                      </h3>
                      <p className="text-[11px] text-zinc-500 flex items-center gap-1 mt-1 font-medium">
                        <MapPin className="w-3 h-3 text-emerald-600" /> {item.yard_location || "Westlands, Nairobi"}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-emerald-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" /> Verified Deal
                      </span>
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          void trackListingEvent(item, "whatsapp_click");
                          window.open(`https://wa.me/254751555544?text=Hi%20Justice%20Markets,%20I'm%20interested%20in%20${encodeURIComponent(item.make + ' ' + item.model)}`, '_blank');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8 px-3 rounded-xl"
                      >
                        <MessageCircle className="w-3.5 h-3.5 mr-1" /> WhatsApp
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Catalogue;

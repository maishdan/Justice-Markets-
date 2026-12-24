import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { authSupabase, supabase } from "@/integrations/supabase/client";
import { AvatarUpload } from "@/components/AvatarUpload";
import VendorInbox from "@/pages/VendorInbox";
import VendorMarketTrends from "@/pages/VendorMarketTrends";
import { LogoutConfirmModal } from "@/components/LogoutConfirmModal";
import { BarChart3, Bell, ChevronDown, Globe, LayoutDashboard, LogOut, MessageSquare, Package, PlusCircle, Settings, ShoppingCart, Store, Trash2, Upload, User } from "lucide-react";

const CATEGORIES = [
  { value: "cars", label: "Cars & Vehicles", types: ["Sedan","SUV","Pickup / Double Cab","Hatchback","Crossover","Coupe","Convertible","Station Wagon","Van / Minivan","Electric Vehicles (EV)","Hybrid Vehicles","Luxury Cars","Classic / Vintage Cars","Commercial Trucks","Lorries / Trailers","Tippers","Prime Movers","Buses","Matatus / Minibuses","School Buses","Motorbikes / Boda Boda","Scooters","Tricycles (Tuk Tuk)","Bicycles","E-Bikes","Boats / Speed Boats","Yachts","Canoes","Tractors","Harvesters","Construction Machinery","Car Hire / Rental Vehicles","Driving School Cars","Vehicle Spare Parts & Accessories","Car Audio","Rims & Tyres","Car Care"] },
  { value: "electronics", label: "Phones & Electronics", types: ["Smartphones","Feature Phones","Tablets","iPads","Laptops","Desktop Computers","Monitors","PC Accessories","TVs","Home Theatres","Soundbars","Speakers","Subwoofers","Amplifiers","Cameras","Drones","Gimbals","Camera Lenses","Smartwatches","Fitness Trackers","Gaming Consoles","Video Games","Gaming PCs","Controllers","VR Headsets","Printers","Scanners","Projectors","Routers","Wi-Fi Extenders","Networking Equipment","Power Banks","Chargers","Cables","Phone Cases & Screen Protectors","Headphones","Earbuds","Microphones","Podcast Equipment","Smart Home Devices","Solar Electronics","Inverters","Batteries"] },
  { value: "fashion", label: "Fashion & Apparel", types: ["Men's Shirts","Men's T-Shirts","Men's Trousers","Men's Jeans","Men's Suits","Men's Jackets","Men's Hoodies","Men's Shorts","Men's Underwear","Women's Dresses","Women's Tops","Women's Blouses","Women's Skirts","Women's Jeans","Women's Suits","Women's Activewear","Women's Lingerie","Kids & Baby Clothing","Men's Shoes","Women's Shoes","Kids Shoes","Sneakers","Heels","Sandals","Boots","Official Shoes","Bags & Backpacks","Handbags","Clutches","Travel Luggage","Watches","Sunglasses","Jewellery","Earrings","Necklaces","Bracelets","Hats","Caps","Belts","Ties","Scarves","Traditional / African Wear","Kitenge","Maasai Shuka","Wedding Dresses & Bridal Wear","Sportswear & Uniforms","Second-Hand (Mitumba) Clothing"] },
  { value: "realestate", label: "Property & Real Estate", types: ["Bungalow","Maisonette","Villa","Mansion","Townhouse","Duplex","Apartments for Sale","Houses for Rent","Apartments for Rent","Airbnb / Short-Term Rentals","Holiday Homes","Commercial Property for Sale","Commercial Property for Rent","Shops","Malls","Office Space","Warehouses","Go-Downs","Residential Land","Commercial Land","Agricultural Land","Industrial Land","Farmland","Ranches","Hostels & Student Accommodation","Event Venues","Wedding Grounds","Conference Halls","Real Estate Agents","Property Management Services"] },
  { value: "spares", label: "Spare Parts & Rims", types: ["Engine Parts","Gearboxes","Suspension","Brakes","Exhaust Systems","Bumpers","Doors","Bonnets","Mirrors","Lights","Tyres","Alloy Rims","Steel Rims","Off-Road Tyres","Car Batteries","Alternators","Starters","Filters","Lubricants & Oils","Motorcycle Spare Parts","Truck & Bus Spare Parts","Tractor & Machinery Parts","Boat Spare Parts"] },
  { value: "services", label: "Professional Services", types: ["Legal Services","Advocates","Conveyancing","Company Registration","Accounting","Auditing","Tax Services","Insurance Services","SACCO & Loan Services","Banking & Financial Advisory","IT & Tech Services","Web Design","App Development","SEO","Digital Marketing","Cyber Security","Networking","Graphic Design","Branding & Printing","Photography","Videography","Drone Services","Event Planning","MCs","DJs","Catering","Decor","Construction & Engineering","Architects","Quantity Surveyors","Contractors","Plumbers","Electricians","Painters","Cleaning & Laundry","Pest Control","Mowing","Transportation & Logistics","Courier","Moving Company","Car Hire","Health & Wellness","Clinics","Lab","Physiotherapy","Counselling","Fitness Trainers","Beauty & Grooming","Salon","Barber","Makeup","Spa","Nails","Education & Tutoring","Driving Schools","Language Classes","Travel & Tours","Visa Processing","Hotel Booking","Security Services","CCTV Installation","Guard Services","Agriculture Services","Vet","Farm Consultancy","Agronomists","Recruitment & HR","Phone Repair","Laptop Repair","TV Repair","Car Repair","Appliance Repair"] },
  { value: "home", label: "Home, Furniture & Appliances", types: ["Beds","Mattresses","Wardrobes","Dressing Tables","Sofas","Seats","Couches","Coffee Tables","TV Stands","Dining Tables & Chairs","Kitchen Cabinets","Office Furniture","Fridges","Freezers","Cookers","Microwaves","Ovens","Dishwashers","Washing Machines","Dryers","Irons","Vacuum Cleaners","Blenders","Kettles","Toasters","Air Fryers","Cookware","Curtains","Carpets","Rugs","Bedsheets","Towels","Home Decor","Mirrors","Wall Art","Vases","Clocks","Generators","Water Pumps","Water Tanks","Borehole Equipment","Lighting"] },
  { value: "agriculture", label: "Agriculture & Farm Produce", types: ["Cattle","Goats","Sheep","Pigs","Poultry","Chicks","Rabbits","Camels","Fish","Animal Feeds","Hay","Silage","Supplements","Seeds","Seedlings","Fertilizers","Pesticides","Herbicides","Farm Machinery","Tools","Fresh Produce","Coffee","Tea","Nuts","Spices","Dairy Products","Eggs","Honey","Aquaculture Equipment","Greenhouses","Irrigation Kits","Drip Lines","Agro-Processing Equipment"] },
  { value: "beauty", label: "Health, Beauty & Personal Care", types: ["Skincare","Lotions","Soaps","Creams","Sunscreen","Wigs","Weaves","Hair Extensions","Shampoo","Conditioners","Hair Dyes","Makeup","Cosmetics","Lipstick","Foundation","Palettes","Brushes","Fragrances","Perfumes","Body Sprays","Deodorants","Nail Care","Medical Equipment","Wheelchairs","Crutches","Supplements","Vitamins","Herbal Products","Sexual Wellness","Salon Equipment","Barber Equipment"] },
  { value: "baby", label: "Baby & Kids", types: ["Baby Clothing","Baby Shoes","Baby Hats","Socks","Diapers","Wipes","Baby Lotions","Bath Products","Baby Food","Formula","Feeding Bottles","Breast Pumps","Strollers","Car Seats","Baby Carriers","Cots/Cribs","Toys","Educational Toys","Puzzles","Dolls","Action Figures","Kids Bicycles","Tricycles","Scooters","Ride-On Cars","School Bags","Lunch Boxes","Water Bottles","Kids Furniture","High Chairs","Playpens","Baby Monitors"] },
  { value: "sports", label: "Sports, Outdoor & Fitness", types: ["Gym Equipment","Dumbbells","Treadmills","Exercise Bikes","Weight Plates","Fitness Accessories","Yoga Mats","Resistance Bands","Jump Ropes","Football","Basketball","Netball","Volleyball","Rugby","Tennis","Badminton","Squash","Table Tennis","Swimming Gear","Cycling Gear","Camping & Hiking","Fishing Gear","Hunting & Outdoor","Athletic Wear","Running Shoes","Sports Jerseys","Kayaks","Paddleboards"] },
  { value: "books", label: "Books, Stationery & Office Supplies", types: ["Textbooks","Novels","Biographies","Religious Books","Children's Books","Exercise Books","Notebooks","Pens","Pencils","Markers","Printer Paper","Toner","Ink Cartridges","Files","Folders","Staplers","Punch Machines","Whiteboards","Flipcharts","Notice Boards","Calculators","Rulers","Geometry Sets","Desk Organizers","Office Chairs","Laptop Stands","School Uniforms","School Shoes","School Bags"] },
  { value: "food", label: "Food, Beverages & Catering", types: ["Restaurant Meals","Fast Food","Snacks","Cakes","Pastries","Catering Services","Juices","Soft Drinks","Water","Energy Drinks","Alcoholic Drinks","Coffee","Tea","Hot Chocolate","Cooking Ingredients","Spices","Cooking Oil","Flour","Rice","Sugar","Frozen Foods","Meat","Fish","Chicken","Organic & Health Foods","Vegan Meals","Food Delivery","Cloud Kitchens"] },
  { value: "software", label: "Software & Digital Products", types: ["Operating Systems","Office & Productivity Software","Antivirus & Security Software","Design Software","Video & Audio Editing Software","Accounting & POS Software","ERP & CRM Software","Web Hosting & Domains","SSL Certificates","VPN Subscriptions","Cloud Storage","Mobile Apps","Video Games & Game Keys","E-Books","PDF Guides","Online Courses","Digital Templates","Stock Photos","Video Templates","Fonts","3D Models","Scripts & Source Code","AI Tools & Subscriptions","POS & Business Systems","Custom Software Development","Website Templates","WordPress Themes & Plugins","Digital Marketing Tools"] },
  { value: "industrial", label: "Industrial, Tools & Machinery", types: ["Power Tools","Drills","Grinders","Saws","Welders","Hand Tools","Construction Equipment","Generators","Compressors","Water Pumps","Welding Machines","Cutting Machines","Lathe Machines","Milling Machines","Packaging Machines","Labeling Machines","Printing Press Equipment","Sewing Machines","Embroidery Machines","Workshop Equipment"] },
  { value: "travel", label: "Travel, Tourism & Events", types: ["Tour Packages","Safaris","Beach Holidays","Mountain Climbing","Hotel & Lodge Bookings","Flight Booking","Bus Ticket Booking","Car Hire & Airport Transfers","Visa Processing","Travel Insurance","Event Tickets","Event Equipment Hire","Wedding Services"] },
  { value: "music", label: "Music, Art & Entertainment", types: ["Musical Instruments","Guitars","Keyboards","Drums","Violins","Saxophones","Music Production Equipment","Art & Paintings","Sculptures","Crafts","Carvings","DJ Equipment","Turntables","Lighting","Party Supplies","Balloons","Costumes","Karaoke Systems","Entertainment Services"] },
  { value: "pets", label: "Pet Supplies & Services", types: ["Pet Food","Dog Food","Cat Food","Bird Food","Fish Food","Pet Accessories","Collars","Leashes","Cages","Beds","Toys","Aquariums & Fish Tanks","Pet Grooming","Pet Training","Veterinary Services","Pet Boarding","Pet Sitting"] },
  { value: "security", label: "Security & Safety", types: ["CCTV Cameras","DVR/NVR Systems","IP Cameras","Alarm Systems","Motion Sensors","Door Sensors","Electric Fences","Razor Wire","Gate Automation","Security Doors","Burglar Proofing","Fire Safety Equipment","Guard Services","Security Consultancy","Personal Safety","Safes & Lockboxes"] },
  { value: "solar", label: "Solar, Energy & Green Tech", types: ["Solar Panels","Solar Inverters","Solar Batteries","Solar Water Heaters","Solar Pumps","Charge Controllers","Solar Street Lights","Wind Turbines","Biogas Systems","Energy-Efficient Appliances","EV Chargers & Accessories"] },
  { value: "education", label: "Education, Training & Coaching", types: ["Online Courses","Certificate Programs","Diploma Programs","Tutoring Services","Driving Schools","Computer Training","Professional Exams","International Language Classes","Life Coaching","Career Coaching","Business Coaching"] },
  { value: "religious", label: "Religious & Cultural Items", types: ["Bibles","Qurans","Religious Books","Devotionals","Church Equipment","Prayer Mats","Rosaries","Crosses","Traditional Attire","Cultural Artifacts","Christian Music & Media"] },
  { value: "opportunities", label: "Networking & Business Opportunities", types: ["Franchise Opportunities","Distributorship","Dealership Opportunities","Business Partnerships","Joint Ventures","Investment Opportunities","Side Hustle Kits","Online Business Kits"] },
  { value: "other", label: "Miscellaneous / Others", types: ["Custom Type","Lost & Found","Free Giveaways","Donations","Community Announcements","Wanted Ads"] },
];

const BOOST_OPTIONS = [
  { hours: 24, price: 130, tier: 1, label: "24 hours", views: "300–500 views" },
  { hours: 72, price: 300, tier: 2, label: "3 days", views: "900–1,500 views" },
  { hours: 168, price: 600, tier: 3, label: "7 days", views: "2,100–3,500 views" },
  { hours: 336, price: 1000, tier: 4, label: "14 days", views: "4,200–7,000 views" },
  { hours: 720, price: 1800, tier: 5, label: "30 days", views: "9,000–15,000 views" },
];

type Listing = {
  id: string;
  title: string;
  category: string;
  listing_type: string;
  description: string | null;
  price: number | null;
  location: string | null;
  images: string[];
  status: string;
  boost_hours?: number | null;
  payment_status?: string;
};

const emptyForm = {
  title: "",
  category: "",
  listingType: "",
  description: "",
  price: "",
  location: "",
  websiteUrl: "",
  contactPhone: "",
  contactWhatsapp: "",
  contactDmEnabled: true,
  boostHours: "",
  stockQuantity: "1",
  downPayment: "",
  condition: "",
};

export default function VendorPortal() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [view, setView] = useState<"dashboard" | "listings" | "post" | "profile" | "settings" | "inbox" | "trends">(
    location.pathname.endsWith("/inbox") ? "inbox" : location.pathname.endsWith("/trends") ? "trends" : "dashboard"
  );

  useEffect(() => {
    if (location.pathname.endsWith("/inbox")) setView("inbox");
    if (location.pathname.endsWith("/trends")) setView("trends");
  }, [location.pathname]);
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const [promoteHours, setPromoteHours] = useState<Record<string, number>>({});
  const [attributes, setAttributes] = useState<Record<string, string>>({});
  const [customType, setCustomType] = useState("");
  const [requestCustomType, setRequestCustomType] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [vendorProfile, setVendorProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    county: "",
    sub_county: "",
    ward: "",
    business_name: "",
    account_type: "vendor",
    avatar_url: "" as string | null,
  });

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return;
      const { data } = await authSupabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setVendorProfile({
          full_name: data.full_name || "",
          email: data.email || user.email || "",
          phone: data.phone || "",
          county: data.county || data.county_city || "",
          sub_county: data.sub_county || data.exact_location || "",
          ward: data.ward || "",
          business_name: data.business_name || "",
          account_type: data.account_type || "vendor",
          avatar_url: data.avatar_url || null,
        });
      } else {
        setVendorProfile((current) => ({ ...current, email: user.email || "" }));
      }
    };
    void loadProfile();
  }, [user?.id, user?.email]);

  const selectedCategory = CATEGORIES.find((category) => category.value === form.category);

  const fetchListings = async () => {
    if (!user?.id) return;
    setLoadingListings(true);
    const { data, error } = await (authSupabase as any)
      .from("marketplace_listings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Listings unavailable", description: error.message, variant: "destructive" });
    } else {
      setListings((data || []).map((listing: any) => ({
        ...listing,
        images: Array.isArray(listing.images) ? listing.images : [],
      })));
    }
    setLoadingListings(false);
  };

  useEffect(() => {
    void fetchListings();
  }, [user?.id]);

  const handleImages = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    if (imageFiles.length + files.length > 5) {
      toast({ title: "Image limit", description: "You can upload up to 5 images." });
      return;
    }
    setImageFiles((current) => [...current, ...files]);
    setImagePreviews((current) => [...current, ...files.map((file) => URL.createObjectURL(file))]);
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles((current) => current.filter((_, imageIndex) => imageIndex !== index));
    setImagePreviews((current) => current.filter((_, imageIndex) => imageIndex !== index));
  };

  const promoteListing = async (listingId: string) => {
    const hours = promoteHours[listingId];
    if (!hours) {
      toast({ title: "Select a boost", description: "Choose a boost duration first." });
      return;
    }
    const { error } = await (authSupabase as any)
      .from("marketplace_listings")
      .update({
        boost_hours: hours,
        boost_tier: 0,
        payment_status: "pending",
        updated_at: new Date().toISOString(),
      })
      .eq("id", listingId)
      .eq("user_id", user?.id);
    if (error) {
      toast({ title: "Could not request boost", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Boost requested", description: "Payment activation is pending M-Pesa/Daraja configuration." });
    await fetchListings();
  };

  const submitListing = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      toast({ title: "Sign in required", description: "Sign in before posting a listing.", variant: "destructive" });
      navigate("/auth");
      return;
    }
    if (!form.title || !form.category || !form.listingType || imageFiles.length === 0) {
      toast({ title: "Complete required fields", description: "Title, category, product/service type and at least one image are required.", variant: "destructive" });
      return;
    }
    if (form.websiteUrl && !/^https?:\/\//i.test(form.websiteUrl)) {
      toast({ title: "Invalid website link", description: "Website links must start with http:// or https://", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const uploadedUrls: string[] = [];
      const storage = (authSupabase as any).storage.from("marketplace-images");
      for (const [index, file] of imageFiles.entries()) {
        const extension = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${crypto.randomUUID()}-${index}.${extension}`;
        const { error: uploadError } = await storage.upload(path, file, { upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        const { data } = storage.getPublicUrl(path);
        uploadedUrls.push(data.publicUrl);
      }

      const { error } = await (authSupabase as any).from("marketplace_listings").insert({
        user_id: user.id,
        title: form.title,
        category: form.category,
        listing_type: form.listingType,
        description: form.description || null,
        price: form.price ? Number(form.price) : null,
        location: form.location || null,
        images: uploadedUrls,
        website_url: form.websiteUrl || null,
        contact_phone: form.contactPhone || null,
        contact_whatsapp: form.contactWhatsapp || null,
        contact_dm_enabled: form.contactDmEnabled,
        boost_hours: form.boostHours ? Number(form.boostHours) : null,
        boost_tier: 0,
        payment_status: form.boostHours ? "pending" : "not_requested",
        attributes,
        stock_quantity: Number(form.stockQuantity || 1),
        down_payment: form.downPayment ? Number(form.downPayment) : null,
        condition_label: form.condition || null,
        is_featured: false,
        status: "pending",
      });
      if (error) throw error;

      toast({ title: "Listing submitted", description: "Your ad is pending admin approval." });
      setForm(emptyForm);
      setImageFiles([]);
      setImagePreviews([]);
      setView("listings");
      await fetchListings();
    } catch (error: any) {
      toast({ title: "Could not post listing", description: error.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const navItems = [
    { id: "dashboard" as const, label: "Overview", icon: LayoutDashboard },
    { id: "listings" as const, label: "My Listings", icon: Package },
    { id: "post" as const, label: "Post Product or Service", icon: PlusCircle },
    { id: "profile" as const, label: "Profile", icon: User },
    { id: "settings" as const, label: "Settings", icon: Settings },
  ];

  const handleSignOut = async () => {
    await authSupabase.auth.signOut();
    await supabase.auth.signOut();
    toast({ title: "Signed out successfully" });
    setShowLogoutModal(false);
    navigate("/");
  };

  const saveVendorSettings = async () => {
    if (!user?.id) return;
    const { county, sub_county, ward, ...safeFields } = vendorProfile;
    const { error } = await authSupabase
      .from("profiles")
      .update({
        ...safeFields,
        county,
        sub_county,
        ward,
        delivery_address: sub_county || ward,
      })
      .eq("user_id", user.id);
    if (error) {
      toast({ title: "Could not save settings", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Settings saved" });
  };

  return (
    <div className="h-screen overflow-hidden bg-[#0f1728] text-slate-100 flex">
      <aside className={`fixed inset-y-0 left-0 z-40 h-screen bg-[#182238] border-r border-slate-700/70 flex flex-col ${sidebarCollapsed ? "w-[74px]" : "w-[280px]"}`}>
        <div className="h-[68px] shrink-0 px-4 flex items-center gap-3 border-b border-slate-700/70">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center"><Store className="w-5 h-5" /></div>
          {!sidebarCollapsed && <div><div className="font-black">Vendor Centre</div><div className="text-xs text-slate-400">Marketplace seller</div></div>}
        </div>
        <nav className="p-3 space-y-2 overflow-y-auto flex-1">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setView(item.id)} className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold ${view === item.id ? "bg-emerald-500 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`} title={item.label}>
              <item.icon className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && item.label}
            </button>
          ))}
          <button onClick={() => navigate("/catalogue")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white">
            <Globe className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "View Catalogue"}
          </button>
          <button onClick={() => setView("trends")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white">
            <BarChart3 className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "Market Trends"}
          </button>
          <button onClick={() => setView("inbox")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white" title="Messages & Notifications">
            <MessageSquare className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "Messages & Notifications"}
          </button>
        </nav>
        <div className="p-3 border-t border-slate-700/70 space-y-2">
          <button onClick={() => setView("profile")} className="w-full flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-bold text-slate-300 hover:bg-slate-800" title="Profile">
            {vendorProfile.avatar_url ? <img src={vendorProfile.avatar_url} alt={vendorProfile.full_name} className="w-9 h-9 rounded-full object-cover" /> : <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center"><User className="w-4 h-4" /></div>}
            {!sidebarCollapsed && <div className="text-left min-w-0"><div className="truncate">{vendorProfile.full_name || "Vendor"}</div><div className="text-[10px] text-slate-400">View profile</div></div>}
          </button>
          <button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10" title="Logout">
            <LogOut className="w-5 h-5 shrink-0" /> {!sidebarCollapsed && "Logout"}
          </button>
        </div>
      </aside>

      <main
        className="h-screen min-w-0 overflow-y-scroll overflow-x-hidden"
        style={{
          width: sidebarCollapsed ? "calc(100vw - 74px)" : "calc(100vw - 280px)",
          marginLeft: sidebarCollapsed ? 74 : 280,
        }}
      >
        <header
          className="h-[68px] border-b border-slate-700/70 px-3 md:px-8 flex items-center fixed top-0 right-0 z-30 bg-[#0f1728]/95 backdrop-blur"
          style={{ left: sidebarCollapsed ? 74 : 280 }}
        >
          <button onClick={() => setSidebarCollapsed((value) => !value)} className="px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800">☰</button>
          <h1 className="font-black ml-3 truncate">
            {view === "post" ? "Post a product or service" : view === "listings" ? "My listings" : view === "profile" ? "Vendor profile" : view === "settings" ? "Vendor settings" : "Vendor overview"}
          </h1>
          <div className="flex-1" />
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={() => setView("inbox")} className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white" title="Notifications & Messages"><Bell className="w-5 h-5" /></button>
            <Button onClick={() => navigate("/catalogue")} className="bg-blue-600 hover:bg-blue-700"><ShoppingCart className="w-4 h-4 md:mr-2" /><span className="hidden md:inline">Buy</span></Button>
            <Button onClick={() => setView("post")} className="bg-emerald-500 hover:bg-emerald-600"><PlusCircle className="w-4 h-4 md:mr-2" /><span className="hidden md:inline">New listing</span></Button>
            <div className="relative">
              <button onClick={() => setProfileMenuOpen((open) => !open)} className="flex items-center gap-1 p-1 rounded-xl hover:bg-slate-800" title="Vendor profile menu">
                {vendorProfile.avatar_url ? <img src={vendorProfile.avatar_url} alt={vendorProfile.full_name} className="w-9 h-9 rounded-full object-cover" /> : <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center"><User className="w-4 h-4" /></div>}
                <ChevronDown className={`w-4 h-4 text-slate-400 ${profileMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-700 bg-[#182238] shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-700 mb-1"><p className="text-xs font-bold">{vendorProfile.full_name || "Vendor"}</p><p className="text-[10px] text-slate-400 truncate">{vendorProfile.email}</p></div>
                  <button onClick={() => { setProfileMenuOpen(false); setView("profile"); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-slate-800"><User className="w-4 h-4" /> Profile</button>
                  <button onClick={() => { setProfileMenuOpen(false); setView("settings"); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-slate-800"><Settings className="w-4 h-4" /> Settings</button>
                  <button onClick={() => { setProfileMenuOpen(false); setShowLogoutModal(true); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10"><LogOut className="w-4 h-4" /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="px-5 md:px-8 pb-10" style={{ paddingTop: 92 }}>
          {view === "dashboard" && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-emerald-500 p-6"><div className="text-sm text-emerald-100">Total listings</div><div className="text-4xl font-black mt-2">{listings.length}</div></div>
                <div className="rounded-2xl border border-slate-700 bg-[#182238] p-6"><div className="text-sm text-slate-400">Approved</div><div className="text-4xl font-black mt-2">{listings.filter((listing) => listing.status === "approved").length}</div></div>
                <div className="rounded-2xl border border-slate-700 bg-[#182238] p-6"><div className="text-sm text-slate-400">Pending review</div><div className="text-4xl font-black mt-2">{listings.filter((listing) => listing.status === "pending").length}</div></div>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-[#182238] p-6">
                <h2 className="font-black text-lg">Create your next ad</h2>
                <p className="text-sm text-slate-400 mt-2">Select a marketplace category, choose the exact product or service type, add details and upload images.</p>
                <Button onClick={() => setView("post")} className="mt-5 bg-emerald-500 hover:bg-emerald-600">Start posting</Button>
              </div>
            </div>
          )}

          {view === "post" && (
            <form onSubmit={submitListing} className="grid xl:grid-cols-[1fr_380px] gap-6 max-w-6xl">
              <section className="rounded-2xl border border-slate-700 bg-[#182238] p-5 md:p-7 space-y-5">
                <div><h2 className="text-xl font-black">Listing details</h2><p className="text-sm text-slate-400">All fields marked * are required.</p></div>
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="md:col-span-2 text-sm font-bold">Listing title *
                    <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="Example: Toyota Fielder 2018" />
                  </label>
                  <label className="text-sm font-bold">Marketplace category *
                    <select required value={form.category} onChange={(event) => { setAttributes({}); setForm({ ...form, category: event.target.value, listingType: "" }); }} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500">
                      <option value="">Select category</option>
                      {CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-bold">Product or service *
                    <select required value={form.listingType} onChange={(event) => setForm({ ...form, listingType: event.target.value })} disabled={!selectedCategory} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500 disabled:opacity-50">
                      <option value="">Select type</option>
                      {selectedCategory?.types.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </label>
                  <div className="md:col-span-2 rounded-xl border border-slate-700 p-3 flex flex-wrap items-center gap-3">
                    <span className="text-sm text-slate-400">Can't find the exact product or service type?</span>
                    <Button type="button" variant="outline" onClick={() => setRequestCustomType((value) => !value)}>Request a custom type</Button>
                    {requestCustomType && (
                      <>
                        <input value={customType} onChange={(event) => setCustomType(event.target.value)} placeholder="Proposed type name" className="flex-1 min-w-48 rounded-xl border border-slate-600 bg-[#111827] px-3 py-2" />
                        <Button type="button" onClick={async () => {
                          if (!user || !form.category || !customType.trim()) return;
                          const { error } = await (authSupabase as any).from("custom_subcategory_requests").insert({ vendor_id: user.id, category: form.category, proposed_name: customType.trim() });
                          if (error) toast({ title: "Request failed", description: error.message, variant: "destructive" });
                          else { toast({ title: "Custom type requested", description: "Sent for admin review." }); setCustomType(""); setRequestCustomType(false); }
                        }}>Send request</Button>
                      </>
                    )}
                  </div>
                  <label className="text-sm font-bold">Price (KSh)
                    <input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="0" />
                  </label>
                  <label className="text-sm font-bold">Location
                    <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="Nairobi" />
                  </label>
                  <label className="text-sm font-bold">Stock / availability
                    <input type="number" min="1" value={form.stockQuantity} onChange={(event) => setForm({ ...form, stockQuantity: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" />
                  </label>
                  <label className="text-sm font-bold">Down payment / deposit (KSh)
                    <input type="number" min="0" value={form.downPayment} onChange={(event) => setForm({ ...form, downPayment: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" />
                  </label>
                  <label className="text-sm font-bold">Condition
                    <select value={form.condition} onChange={(event) => setForm({ ...form, condition: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3">
                      <option value="">Select condition</option>
                      <option>New</option><option>Used</option><option>Refurbished</option><option>Local Used</option><option>Foreign Used</option><option>Not Applicable</option>
                    </select>
                  </label>
                  <label className="md:col-span-2 text-sm font-bold">Description
                    <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={6} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="Describe condition, features, availability or service details..." />
                  </label>
                  {(form.category === "cars" || form.category === "electronics" || form.category === "realestate" || form.category === "software") && (
                    <div className="md:col-span-2 grid md:grid-cols-2 gap-4 rounded-xl border border-slate-700 p-4">
                      <p className="md:col-span-2 font-black">Category details</p>
                      {["Brand","Model","Year","Mileage","Color","Storage","RAM","Bedrooms","Bathrooms","Size","Furnished","Tenure","License Type","Platform","Version","Delivery Method"].map((field) => (
                        ["Brand","Model","Year","Mileage","Color"].includes(field) && form.category !== "cars" ||
                        ["Storage","RAM"].includes(field) && form.category !== "electronics" ||
                        ["Bedrooms","Bathrooms","Size","Furnished","Tenure"].includes(field) && form.category !== "realestate" ||
                        ["License Type","Platform","Version","Delivery Method"].includes(field) && form.category !== "software"
                          ? null
                          : (
                            <label key={field} className="text-sm font-bold">{field}
                              {["Furnished","Tenure","License Type","Platform","Delivery Method","Condition"].includes(field) ? (
                                <input value={attributes[field] || ""} onChange={(event) => setAttributes({ ...attributes, [field]: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3" />
                              ) : (
                                <input value={attributes[field] || ""} onChange={(event) => setAttributes({ ...attributes, [field]: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3" />
                              )}
                            </label>
                          )
                      ))}
                    </div>
                  )}
                  <label className="md:col-span-2 text-sm font-bold">Website link (optional)
                    <input type="url" value={form.websiteUrl} onChange={(event) => setForm({ ...form, websiteUrl: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="https://yourbusiness.co.ke" />
                  </label>
                  <label className="text-sm font-bold">Phone number
                    <input value={form.contactPhone} onChange={(event) => setForm({ ...form, contactPhone: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="07XXXXXXXX" />
                  </label>
                  <label className="text-sm font-bold">WhatsApp number
                    <input value={form.contactWhatsapp} onChange={(event) => setForm({ ...form, contactWhatsapp: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 outline-none focus:border-emerald-500" placeholder="2547XXXXXXXX" />
                  </label>
                  <label className="md:col-span-2 flex items-center gap-3 text-sm font-bold">
                    <input type="checkbox" checked={form.contactDmEnabled} onChange={(event) => setForm({ ...form, contactDmEnabled: event.target.checked })} />
                    Allow buyers to DM me on the platform
                  </label>
                </div>
                <div className="border-t border-slate-700 pt-5">
                  <h3 className="text-lg font-black">Boost this ad (optional)</h3>
                  <p className="text-sm text-slate-400 mt-1">Boosted ads are ranked above normal listings. Payment activation requires M-Pesa/Daraja configuration.</p>
                  <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    <label className={`rounded-xl border p-3 cursor-pointer ${form.boostHours === "" ? "border-emerald-500 bg-emerald-500/10" : "border-slate-600"}`}>
                      <input type="radio" name="boost" checked={form.boostHours === ""} onChange={() => setForm({ ...form, boostHours: "" })} className="mr-2" />
                      No boost (free)
                    </label>
                    {BOOST_OPTIONS.map((option) => (
                      <label key={option.hours} className={`rounded-xl border p-3 cursor-pointer ${Number(form.boostHours) === option.hours ? "border-emerald-500 bg-emerald-500/10" : "border-slate-600"}`}>
                        <input type="radio" name="boost" checked={Number(form.boostHours) === option.hours} onChange={() => setForm({ ...form, boostHours: String(option.hours) })} className="mr-2" />
                        <span className="font-black">KES {option.price}</span> – {option.label}<br />
                        <span className="text-xs text-slate-400">{option.views}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-700 bg-[#182238] p-5 md:p-6 h-fit space-y-4">
                <div><h2 className="text-lg font-black">Listing images *</h2><p className="text-sm text-slate-400">Select up to 5 JPG, PNG or WebP images.</p></div>
                <label className="border-2 border-dashed border-emerald-500/60 rounded-2xl min-h-44 flex flex-col items-center justify-center cursor-pointer hover:bg-emerald-500/5">
                  <Upload className="w-8 h-8 text-emerald-400" />
                  <span className="mt-3 font-bold">Choose images</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImages} className="hidden" />
                </label>
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {imagePreviews.map((preview, index) => (
                      <div key={preview} className="relative aspect-square rounded-xl overflow-hidden">
                        <img src={preview} alt={`Listing preview ${index + 1}`} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-red-600 rounded-full p-1"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}
                <Button type="submit" disabled={submitting} className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 font-black">{submitting ? "Publishing…" : "Submit for approval"}</Button>
              </section>
            </form>
          )}

          {view === "listings" && (
            <section className="space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-xl font-black">My listings</h2><Button onClick={() => setView("post")} className="bg-emerald-500 hover:bg-emerald-600"><PlusCircle className="w-4 h-4 mr-2" /> Post listing</Button></div>
              {loadingListings ? <div className="text-slate-400">Loading listings…</div> : listings.length === 0 ? (
                <div className="rounded-2xl border border-slate-700 bg-[#182238] p-10 text-center"><Package className="w-10 h-10 mx-auto text-slate-500" /><p className="mt-3 font-bold">No listings yet</p><Button onClick={() => setView("post")} className="mt-4 bg-emerald-500">Create first listing</Button></div>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {listings.map((listing) => (
                    <article key={listing.id} className="rounded-2xl border border-slate-700 bg-[#182238] overflow-hidden">
                      <div className="aspect-video bg-slate-900">{listing.images[0] ? <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" /> : null}</div>
                      <div className="p-4">
                        <div className="flex gap-2 items-start"><h3 className="font-black flex-1">{listing.title}</h3><Badge className={listing.status === "approved" ? "bg-emerald-500" : "bg-amber-500"}>{listing.status}</Badge></div>
                        <p className="text-sm text-slate-400 mt-2">{CATEGORIES.find((category) => category.value === listing.category)?.label} · {listing.listing_type}</p>
                        {listing.price != null && <p className="font-black text-emerald-400 mt-3">KSh {Number(listing.price).toLocaleString()}</p>}
                        {listing.payment_status === "pending" && (
                          <p className="text-xs text-amber-400 mt-3">Boost payment pending</p>
                        )}
                        <div className="grid grid-cols-[1fr_auto] gap-2 mt-4">
                          <select
                            value={promoteHours[listing.id] || ""}
                            onChange={(event) => setPromoteHours((current) => ({ ...current, [listing.id]: Number(event.target.value) }))}
                            className="rounded-lg border border-slate-600 bg-[#111827] px-2 text-sm"
                          >
                            <option value="">Promote duration</option>
                            {BOOST_OPTIONS.map((option) => (
                              <option key={option.hours} value={option.hours}>{option.label} – KES {option.price}</option>
                            ))}
                          </select>
                          <Button type="button" onClick={() => void promoteListing(listing.id)} className="bg-amber-500 hover:bg-amber-600 text-slate-950">Promote</Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
          {view === "inbox" && <VendorInbox embedded />}
          {view === "trends" && <VendorMarketTrends embedded />}
          {(view === "profile" || view === "settings") && (
            <section className="grid lg:grid-cols-[280px_1fr] gap-6 max-w-5xl">
              <div className="rounded-2xl border border-slate-700 bg-[#182238] p-5 h-fit">
                {user?.id && (
                  <AvatarUpload
                    currentAvatarUrl={vendorProfile.avatar_url}
                    userId={user.id}
                    userName={vendorProfile.full_name || "Vendor"}
                    onUploadComplete={(url) => setVendorProfile((current) => ({ ...current, avatar_url: url }))}
                  />
                )}
                <h2 className="font-black text-center mt-4">{vendorProfile.full_name || "Vendor"}</h2>
                <p className="text-xs text-slate-400 text-center mt-1">{vendorProfile.business_name || "Vendor account"}</p>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-[#182238] p-5 md:p-7 space-y-5">
                <div>
                  <h2 className="text-xl font-black">{view === "profile" ? "Vendor profile" : "Vendor settings"}</h2>
                  <p className="text-sm text-slate-400">Details loaded from your Supabase account.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="text-sm font-bold">Full name
                    <input disabled={view === "profile"} value={vendorProfile.full_name} onChange={(event) => setVendorProfile({ ...vendorProfile, full_name: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Email
                    <input disabled value={vendorProfile.email} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Phone
                    <input disabled={view === "profile"} value={vendorProfile.phone} onChange={(event) => setVendorProfile({ ...vendorProfile, phone: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Business name
                    <input disabled={view === "profile"} value={vendorProfile.business_name} onChange={(event) => setVendorProfile({ ...vendorProfile, business_name: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">County
                    <input disabled={view === "profile"} value={vendorProfile.county} onChange={(event) => setVendorProfile({ ...vendorProfile, county: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 disabled:opacity-70" />
                  </label>
                  <label className="text-sm font-bold">Town / Sub-county
                    <input disabled={view === "profile"} value={vendorProfile.sub_county} onChange={(event) => setVendorProfile({ ...vendorProfile, sub_county: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3 disabled:opacity-70" />
                  </label>
                </div>
                {view === "settings" && <Button onClick={() => void saveVendorSettings()} className="bg-emerald-500 hover:bg-emerald-600">Save changes</Button>}
              </div>
            </section>
          )}
        </div>
      </main>
      <LogoutConfirmModal isOpen={showLogoutModal} onConfirm={handleSignOut} onCancel={() => setShowLogoutModal(false)} />
    </div>
  );
}

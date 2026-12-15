import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Copy, CheckCircle2, XCircle, Store, ShoppingCart } from "lucide-react";
import { calculatePasswordStrength } from "@/lib/passwordStrength";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authSupabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import kenyaLocations from "@/data/kenya-locations.json";
import { Combobox } from "@/components/ui/combobox";
import { PhoneInputWithCountryCode } from "@/components/PhoneInputWithCountryCode";
import useDisableRightClick from "@/hooks/useDisableRightClick";

const SUB_COUNTIES_BY_COUNTY: Record<string, string[]> = {
  "Nairobi": ["Westlands", "Dagoretti North", "Dagoretti South", "Lang'ata", "Kibra", "Roysambu", "Kasarani", "Ruaraka", "Embakasi South", "Embakasi North", "Embakasi Central", "Embakasi East", "Embakasi West", "Makadara", "Kamukunji", "Starehe", "Mathare"],
  "Mombasa": ["Changamwe", "Jomvu", "Kisauni", "Nyali", "Likoni", "Mvita"],
  "Kiambu": ["Githunguri", "Kiambu Town", "Kabete", "Kikuyu", "Limuru", "Lari", "Gatundu South", "Gatundu North", "Ruiru", "Juja", "Thika Town"],
  "Kajiado": ["Kajiado Central", "Kajiado North", "Kajiado South", "Kajiado East", "Kajiado West"],
  "Machakos": ["Masinga", "Yatta", "Kangundo", "Matungulu", "Kathiani", "Mavoko", "Machakos Town", "Mwala"],
  "Nakuru": ["Subukia", "Njoro", "Gilgil", "Naivasha", "Nakuru Town West", "Nakuru Town East", "Kuresoi South", "Kuresoi North", "Molo", "Rongai", "Bahati"],
  "Uasin Gishu": ["Ainabkoi", "Kapseret", "Kesses", "Moiben", "Soy", "Turbo"],
  "Kisumu": ["Kisumu Central", "Kisumu East", "Kisumu West", "Seme", "Nyando", "Muhoroni", "Nyakach"],
  "Kilifi": ["Kilifi North", "Kilifi South", "Kaloleni", "Rabai", "Ganze", "Malindi", "Magarini"],
  "Kericho": ["Ainamoi", "Belgut", "Bureti", "Kipkelion East", "Kipkelion West", "Soin/Sigowet"],
  "Meru": ["Imenti South", "Imenti Central", "Imenti North", "Tigania East", "Tigania West", "Igembe South", "Igembe Central", "Igembe North", "Buuri"]
};

const BUSINESS_CATEGORIES = [
  "Software (Office, Antivirus, Accounting, Licenses, SaaS)",
  "Digital Products (Ebooks, Templates, Themes, House Plans, Downloads)",
  "Computing & Accessories (Laptops, Desktops, Printers, Peripherals)",
  "Mobile Phones & Tablets",
  "Cameras, TVs & Audio",
  "Gaming & Consoles",
  "Fashion & Apparel (Men, Women, Kids, Shoes, Bags, Accessories)",
  "Home, Furniture & Living",
  "Health & Beauty (Skincare, Supplements, Haircare)",
  "Grocery & Supermarket",
  "Baby & Kids Products",
  "Sports & Outdoors",
  "Automotive (Car Parts, Motorcycles, Car Electronics)",
  "Office & School Supplies",
  "Industrial & Scientific",
  "Home & Commercial Appliances",
  "Services & Repair"
];

const Auth = () => {
  useDisableRightClick();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const mode = searchParams.get("mode") || searchParams.get("tab") || searchParams.get("action");
    if (mode === "register" || mode === "signup" || mode === "registration" || searchParams.get("register") === "true") {
      setIsSignUp(true);
    }
  }, [searchParams]);

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Common Registration form
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+254");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regAccountType, setRegAccountType] = useState("buyer"); // "buyer" or "vendor"
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Buyer Specific Dynamic Fields
  const [buyerGender, setBuyerGender] = useState("male");
  const [countyCity, setCountyCity] = useState("");
  const [subCounty, setSubCounty] = useState("");
  const [ward, setWard] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Seller / Vendor Specific Dynamic Fields
  const [vendorGender, setVendorGender] = useState("male");
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState("");
  const [hasRegisteredBusiness, setHasRegisteredBusiness] = useState("no"); // "yes" | "no"

  // Seller Individual fields
  const [nationalId, setNationalId] = useState("");
  const [kraPin, setKraPin] = useState("");
  const [mpesaNumber, setMpesaNumber] = useState("");

  // Seller Registered Business fields
  const [companyRegistrationNo, setCompanyRegistrationNo] = useState("");
  const [companyKraPin, setCompanyKraPin] = useState("");
  const [responsibleNationalId, setResponsibleNationalId] = useState("");
  const [settlementAccount, setSettlementAccount] = useState("");

  // Linked Sub-counties calculation
  const availableSubCounties = countyCity ? SUB_COUNTIES_BY_COUNTY[countyCity] || ["Central", "North", "South", "East", "West"] : [];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authSupabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      toast({
        title: "Welcome Back! 👋",
        description: "Successfully signed in to Justice Markets Kenya.",
      });
      navigate("/");
    } catch (err: any) {
      toast({
        title: "Sign In Error",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== regConfirmPassword) {
      toast({ title: "Error", description: "Passwords do not match. Please check and try again.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const isVendor = regAccountType === "vendor";
      const { error } = await authSupabase.auth.signUp({
        email: regEmail,
        password: regPassword,
        options: {
          data: {
            full_name: regFullName,
            phone: `${countryCode} ${regPhone}`,
            account_type: regAccountType,
            county: countyCity,
            sub_county: subCounty,
            ward: ward,
            delivery_address: deliveryAddress,
            postal_code: postalCode,
            gender: isVendor ? vendorGender : buyerGender,
            business_name: businessName,
            business_category: businessCategory,
            has_registered_business: hasRegisteredBusiness,
            national_id: nationalId || responsibleNationalId,
            kra_pin: kraPin || companyKraPin,
            company_registration_no: companyRegistrationNo,
            settlement_info: mpesaNumber || settlementAccount
          }
        }
      });
      if (error) throw error;

      toast({
        title: "Account Created! 🎉",
        description: "Registration successful. Welcome to Justice Markets Kenya!",
      });
      setIsSignUp(false);
    } catch (err: any) {
      toast({
        title: "Registration Error",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-64px)] flex items-center justify-center p-3 sm:p-6 bg-cover bg-center relative"
      style={{ backgroundImage: `url('/Back 1.png')` }}
    >
      <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" />

      <div
        className={`rounded-3xl border-2 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.35)] backdrop-blur-2xl bg-white/95 max-w-4xl w-full h-auto md:min-h-[600px] md:max-h-[92vh] overflow-hidden relative transition-all duration-700 z-10 my-auto ${
          isSignUp ? "auth-panel-active" : ""
        }`}
      >
        {/* Sign In Form */}
        <div className="auth-form-container sign-in-container absolute top-0 left-0 w-full md:w-1/2 h-full flex items-center justify-center z-20 transition-all duration-700 overflow-y-auto py-3 md:py-0">
          <form onSubmit={handleLogin} className="bg-transparent rounded-3xl p-4 sm:p-6 flex flex-col items-center justify-center text-center space-y-2.5 w-full max-w-md mx-auto my-auto">
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-emerald-700 mb-1">Sign In</h1>

            <Input
              type="email"
              name="username"
              id="login-username"
              autoComplete="username"
              placeholder="Email Address"
              className="h-10 px-3 bg-white border-2 border-emerald-300 focus:border-emerald-600 text-zinc-950 font-bold placeholder:text-zinc-500 text-xs rounded-xl shadow-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="relative w-full">
              <Input
                type={showLoginPassword ? "text" : "password"}
                name="password"
                id="current-password"
                autoComplete="current-password"
                placeholder="Password"
                className="h-10 px-3 bg-white border-2 border-emerald-300 focus:border-emerald-600 text-zinc-950 font-bold placeholder:text-zinc-500 text-xs rounded-xl pr-10 shadow-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword(!showLoginPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800 transition-colors"
                aria-label={showLoginPassword ? "Hide password" : "Show password"}
              >
                {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <Link to="/reset-password" id="forgot-password-link" className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 transition-colors">
              Forgot Password?
            </Link>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-4 rounded-xl shadow-md uppercase tracking-wider transition-all duration-200"
            >
              Access Portal
            </Button>

            {/* Developer Quick-Access Portals */}
            <div className="w-full pt-2 border-t border-emerald-200 mt-1 space-y-1.5">
              <p className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Developer Direct Portal Access</p>
              <div className="grid grid-cols-3 gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/admin-portal')}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px] font-black uppercase rounded-lg py-1 h-7"
                >
                  Admin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/vendor-portal')}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-300 text-[10px] font-black uppercase rounded-lg py-1 h-7"
                >
                  Vendor
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/buyer-portal')}
                  className="bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-300 text-[10px] font-black uppercase rounded-lg py-1 h-7"
                >
                  Buyer
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* Sign Up Form */}
        <div className="auth-form-container sign-up-container absolute top-0 left-0 w-full md:w-1/2 h-full z-10 md:opacity-0 transition-all duration-700 overflow-y-auto bg-white/95">
          <form onSubmit={handleRegister} className="p-4 sm:p-8 md:p-10 flex flex-col text-center space-y-3 w-full max-w-md my-auto mx-auto">
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-emerald-700">Create Account</h1>

            <Input
              type="text"
              name="name"
              id="reg-name"
              autoComplete="name"
              placeholder="Full Name *"
              className="h-12 bg-white border-2 border-emerald-300 text-zinc-950 font-bold placeholder:text-zinc-500 text-sm rounded-xl px-4 shadow-sm"
              value={regFullName}
              onChange={(e) => setRegFullName(e.target.value)}
              required
            />

            <Input
              type="email"
              name="username"
              id="reg-email"
              autoComplete="username"
              placeholder="Email Address *"
              className="h-12 bg-white border-2 border-emerald-300 text-zinc-950 font-bold placeholder:text-zinc-500 text-sm rounded-xl px-4 shadow-sm"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
            />

            <PhoneInputWithCountryCode
              value={regPhone}
              onChange={setRegPhone}
              countryCode={countryCode}
              onCountryCodeChange={setCountryCode}
              placeholder="Phone number *"
              required
            />

            {/* Create Password Input with Copy and Eye Toggle */}
            <div className="w-full space-y-1">
              <div className="relative">
                <Input
                  type={showRegPassword ? "text" : "password"}
                  name="new-password"
                  id="new-password"
                  autoComplete="new-password"
                  placeholder="Create Password *"
                  className="h-12 bg-white border-2 border-emerald-300 text-zinc-950 font-bold placeholder:text-zinc-500 text-sm rounded-xl px-4 pr-20 shadow-sm"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  {regPassword && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(regPassword);
                        toast({ title: "Copied! 📋", description: "Password copied to clipboard." });
                      }}
                      title="Copy Password"
                      className="text-zinc-500 hover:text-emerald-700 p-1"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="text-zinc-500 hover:text-zinc-800 p-1"
                  >
                    {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Password Strength Bar */}
              {regPassword && (
                <div className="w-full space-y-1 text-left pt-1">
                  <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full transition-all duration-300 ${
                        calculatePasswordStrength(regPassword).level === "weak"
                          ? "w-1/3 bg-rose-500"
                          : calculatePasswordStrength(regPassword).level === "fair"
                          ? "w-2/3 bg-amber-500"
                          : "w-full bg-emerald-500"
                      }`}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className={
                      calculatePasswordStrength(regPassword).level === "weak"
                        ? "text-rose-600 uppercase"
                        : calculatePasswordStrength(regPassword).level === "fair"
                        ? "text-amber-600 uppercase"
                        : "text-emerald-600 uppercase"
                    }>
                      Strength: {calculatePasswordStrength(regPassword).level}
                    </span>
                    <span className="text-zinc-500 font-medium">Google Suggestion Ready</span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Input */}
            <div className="w-full space-y-1">
              <div className="relative">
                <Input 
                  type={showRegConfirmPassword ? "text" : "password"}
                  name="confirm-password"
                  id="confirm-password"
                  autoComplete="new-password"
                  placeholder="Confirm Password *"
                  className="h-12 bg-white border-2 border-emerald-300 text-zinc-950 font-bold placeholder:text-zinc-500 text-sm rounded-xl px-4 pr-10 shadow-sm"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800"
                >
                  {showRegConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {regConfirmPassword && (
                <div className="w-full text-left flex items-center gap-1 text-[11px] font-bold pt-0.5">
                  {regPassword === regConfirmPassword ? (
                    <span className="text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
                    </span>
                  ) : (
                    <span className="text-rose-600 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Passwords do not match
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Account Type Selector */}
            <div className="w-full text-left space-y-1 mt-2">
              <Label className="text-xs text-zinc-700 uppercase font-extrabold">I Want To Register As *</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setRegAccountType("buyer")}
                  className={`py-3 px-3 rounded-xl text-xs font-black uppercase border-2 transition-all flex items-center justify-center gap-1.5 ${
                    regAccountType === "buyer"
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-md"
                      : "bg-white border-emerald-200 text-zinc-800 hover:bg-emerald-50"
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" /> Buyer (Shopper)
                </button>
                <button
                  type="button"
                  onClick={() => setRegAccountType("vendor")}
                  className={`py-3 px-3 rounded-xl text-xs font-black uppercase border-2 transition-all flex items-center justify-center gap-1.5 ${
                    regAccountType === "vendor"
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-md"
                      : "bg-white border-emerald-200 text-zinc-800 hover:bg-emerald-50"
                  }`}
                >
                  <Store className="w-4 h-4" /> Seller / Vendor
                </button>
              </div>
            </div>

            {/* DYNAMIC BUYER FIELDS */}
            {regAccountType === "buyer" && (
              <div className="space-y-3 pt-2 text-left animate-fade-in bg-emerald-50/50 p-4 rounded-2xl border-2 border-emerald-200">
                <div>
                  <Label className="text-[11px] font-black uppercase text-zinc-700">Gender *</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setBuyerGender("male")}
                      className={`py-2.5 text-xs font-bold rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                        buyerGender === "male" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-zinc-800 border-emerald-200"
                      }`}
                    >
                      <span></span> Male
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuyerGender("female")}
                      className={`py-2.5 text-xs font-bold rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                        buyerGender === "female" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-zinc-800 border-emerald-200"
                      }`}
                    >
                      <span></span> Female
                    </button>
                  </div>
                </div>

                <div>
                  <Label className="text-[11px] font-black uppercase text-zinc-700">County *</Label>
                  <Combobox
                    options={kenyaLocations.counties.map((c: any) => c.name)}
                    value={countyCity}
                    onValueChange={(val) => { setCountyCity(val); setSubCounty(""); }}
                    placeholder="Select County *"
                  />
                </div>

                {countyCity && (
                  <div>
                    <Label className="text-[11px] font-black uppercase text-zinc-700">Sub-County / Constituency *</Label>
                    <Combobox
                      options={availableSubCounties}
                      value={subCounty}
                      onValueChange={setSubCounty}
                      placeholder="Select Sub-County *"
                    />
                  </div>
                )}

                <Input
                  type="text"
                  placeholder="Ward (Optional)"
                  className="h-10 bg-white border-2 border-emerald-200 text-zinc-950 font-bold text-xs rounded-xl px-3"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                />

                <Input
                  type="text"
                  placeholder="Physical Delivery Address (Street / Building / House No.) *"
                  className="h-11 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />

                <Input
                  type="text"
                  placeholder="Postal Code (Optional)"
                  className="h-10 bg-white border-2 border-emerald-200 text-zinc-950 font-bold text-xs rounded-xl px-3"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            )}

            {/* DYNAMIC SELLER / VENDOR FIELDS */}
            {regAccountType === "vendor" && (
              <div className="space-y-3 pt-2 text-left animate-fade-in bg-emerald-50/50 p-4 rounded-2xl border-2 border-emerald-200">
                <div>
                  <Label className="text-[11px] font-black uppercase text-zinc-700">Gender *</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setVendorGender("male")}
                      className={`py-2.5 text-xs font-bold rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                        vendorGender === "male" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-zinc-800 border-emerald-200"
                      }`}
                    >
                      <span></span> Male
                    </button>
                    <button
                      type="button"
                      onClick={() => setVendorGender("female")}
                      className={`py-2.5 text-xs font-bold rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                        vendorGender === "female" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-zinc-800 border-emerald-200"
                      }`}
                    >
                      <span></span> Female
                    </button>
                  </div>
                </div>

                <Input
                  type="text"
                  placeholder="Business / Trading Name *"
                  className="h-11 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />

                <div>
                  <Label className="text-[11px] font-black uppercase text-zinc-700">Business Category *</Label>
                  <Combobox
                    options={BUSINESS_CATEGORIES}
                    value={businessCategory}
                    onValueChange={setBusinessCategory}
                    placeholder="Search Business Category..."
                  />
                </div>

                <div>
                  <Label className="text-[11px] font-black uppercase text-zinc-700">Do you have a registered business? *</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setHasRegisteredBusiness("no")}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                        hasRegisteredBusiness === "no" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-zinc-800 border-emerald-200"
                      }`}
                    >
                      No (Individual)
                    </button>
                    <button
                      type="button"
                      onClick={() => setHasRegisteredBusiness("yes")}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                        hasRegisteredBusiness === "yes" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-zinc-800 border-emerald-200"
                      }`}
                    >
                      Yes (Company/Registered)
                    </button>
                  </div>
                </div>

                {/* Individual Seller Inputs */}
                {hasRegisteredBusiness === "no" ? (
                  <div className="space-y-2 pt-1 border-t border-emerald-200">
                    <Input
                      type="text"
                      placeholder="National ID Number *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      required
                    />
                    <Input
                      type="text"
                      placeholder="KRA PIN Number *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3 uppercase"
                      value={kraPin}
                      onChange={(e) => setKraPin(e.target.value)}
                      required
                    />
                    <Input
                      type="tel"
                      placeholder="M-Pesa Settlement Number *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                      value={mpesaNumber}
                      onChange={(e) => setMpesaNumber(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  /* Registered Business Inputs */
                  <div className="space-y-2 pt-1 border-t border-emerald-200">
                    <Input
                      type="text"
                      placeholder="Company Registration No. (CR12/CR13) *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                      value={companyRegistrationNo}
                      onChange={(e) => setCompanyRegistrationNo(e.target.value)}
                      required
                    />
                    <Input
                      type="text"
                      placeholder="Company KRA PIN *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3 uppercase"
                      value={companyKraPin}
                      onChange={(e) => setCompanyKraPin(e.target.value)}
                      required
                    />
                    <Input
                      type="text"
                      placeholder="Director National ID Number *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                      value={responsibleNationalId}
                      onChange={(e) => setResponsibleNationalId(e.target.value)}
                      required
                    />
                    <Input
                      type="text"
                      placeholder="Bank Account or M-Pesa Settlement Details *"
                      className="h-10 bg-white border-2 border-emerald-300 text-zinc-950 font-bold text-xs rounded-xl px-3"
                      value={settlementAccount}
                      onChange={(e) => setSettlementAccount(e.target.value)}
                      required
                    />
                  </div>
                )}
              </div>
            )}

            <div className="w-full flex items-start space-x-2 pt-2">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                required
              />
              <Label htmlFor="terms" className="text-[10px] text-zinc-600 cursor-pointer leading-tight text-left font-bold">
                By registering, I agree to the <a href="/terms" className="text-emerald-700 font-black hover:underline">Terms of Use</a> and <a href="/privacy" className="text-emerald-700 font-black hover:underline">Privacy Policy</a>.
              </Label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base py-6 rounded-xl shadow-lg uppercase tracking-wider transition-all duration-200 mt-2"
            >
              Complete Registration
            </Button>
          </form>
        </div>

        {/* Overlay Container - Hidden on Mobile */}
        <div className="overlay-container hidden md:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-700 z-30">
          <div className="overlay relative left-[-100%] h-full w-[200%] transform transition-transform duration-700 flex">
            {/* Left Overlay - Shows on Register */}
            <div
              className="overlay-panel overlay-left absolute flex items-center justify-center flex-col px-12 text-center top-0 h-full w-1/2 transform transition-transform duration-700 bg-cover bg-center"
              style={{ backgroundImage: `url('/back 2.png')` }}
            >
              <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-sm" />
              <div className="relative z-10">
                <h1 className="text-4xl font-black text-white mb-6 uppercase tracking-tight">
                  Justice Markets Portal
                </h1>
                <p className="text-base text-emerald-100 mb-8 font-medium">
                  Already registered? Sign in to access your vendor storefront, buyer dashboard, and orders.
                </p>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white text-emerald-800 border-white hover:bg-emerald-50 font-black px-10 py-6 text-base rounded-xl uppercase tracking-wider shadow-lg"
                  onClick={() => setIsSignUp(false)}
                  type="button"
                >
                  Sign In
                </Button>
              </div>
            </div>

            {/* Right Overlay - Shows on Login */}
            <div
              className="overlay-panel overlay-right absolute right-0 flex items-center justify-center flex-col px-12 text-center top-0 h-full w-1/2 transform transition-transform duration-700 bg-cover bg-center"
              style={{ backgroundImage: `url('/Back 1.png')` }}
            >
              <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-sm" />
              <div className="relative z-10">
                <h1 className="text-4xl font-black text-white mb-6 uppercase tracking-tight">
                  Join Justice Markets
                </h1>
                <p className="text-base text-emerald-100 mb-8 font-medium">
                  Create a free account to start buying and selling verified products across Kenya today.
                </p>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-amber-400 text-zinc-950 border-amber-400 hover:bg-amber-300 font-black px-10 py-6 text-base rounded-xl uppercase tracking-wider shadow-lg"
                  onClick={() => setIsSignUp(true)}
                  type="button"
                >
                  Register Account
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Toggle Buttons */}
        <div className="md:hidden absolute top-4 right-4 z-50 flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={!isSignUp ? "default" : "outline"}
            onClick={() => setIsSignUp(false)}
            className="text-xs shadow-md"
          >
            Sign In
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isSignUp ? "default" : "outline"}
            onClick={() => setIsSignUp(true)}
            className="text-xs shadow-md"
          >
            Register
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Auth;

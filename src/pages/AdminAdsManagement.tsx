import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BarChart3, Bell, Edit3, LayoutDashboard, LogOut, MessageSquare, Package, Settings, Store, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoutConfirmModal } from "@/components/LogoutConfirmModal";

const BOOST_PRICES: Record<number, number> = { 24: 130, 72: 300, 168: 600, 336: 1000, 720: 1800 };

type Listing = {
  id: string;
  title: string;
  category: string;
  listing_type: string;
  price: number | null;
  location: string | null;
  images: string[];
  status: string;
  boost_hours: number | null;
  payment_status: string;
  payment_amount: number | null;
  paid_at: string | null;
};

export default function AdminAdsManagement({ embedded = false }: { embedded?: boolean }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const fetchListings = async () => {
    setLoading(true);
    const { data, error } = await (supabase as any).from("marketplace_listings").select("*").order("created_at", { ascending: false });
    if (error) toast({ title: "Could not load ads", description: error.message, variant: "destructive" });
    setListings((data || []).map((item: any) => ({ ...item, images: Array.isArray(item.images) ? item.images : [] })));
    setLoading(false);
  };

  useEffect(() => { void fetchListings(); }, []);

  const updateListing = async (id: string, updates: Record<string, any>) => {
    const { error } = await (supabase as any).from("marketplace_listings").update({ ...updates, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return false;
    }
    await fetchListings();
    return true;
  };

  const approve = async (listing: Listing) => {
    if (await updateListing(listing.id, { status: "approved", suspension_reason: null })) toast({ title: "Ad approved" });
  };

  const suspend = async (listing: Listing) => {
    const reason = window.prompt("Suspension reason", "Policy or payment review");
    if (reason === null) return;
    if (await updateListing(listing.id, { status: "suspended", suspension_reason: reason })) toast({ title: "Ad suspended" });
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (await updateListing(editing.id, {
      title: editing.title,
      category: editing.category,
      listing_type: editing.listing_type,
      price: editing.price,
      location: editing.location,
      boost_hours: editing.boost_hours,
    })) {
      toast({ title: "Ad updated" });
      setEditing(null);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setShowLogoutModal(false);
    navigate("/");
  };

  const paidListings = listings.filter((listing) => listing.payment_status === "paid");
  const visibleListings = listings.filter((listing) => {
    if (filter === "paid") return listing.payment_status === "paid";
    if (filter === "boosted") return listing.boost_hours && listing.payment_status === "paid";
    if (filter === "suspended") return listing.status === "suspended";
    if (filter === "pending") return listing.status === "pending";
    return true;
  });

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, action: () => navigate("/admin-dashboard") },
    { label: "Customers", icon: Users, action: () => navigate("/admin/customers") },
    { label: "Ads Management", icon: Package, action: () => undefined },
  ];

  return (
    <div className={embedded ? "text-[#e8eefc]" : "h-screen overflow-hidden bg-[#131c2e] text-[#e8eefc] flex"}>
      {!embedded && <aside className={`fixed inset-y-0 left-0 z-40 h-screen bg-[#182238] border-r border-[#253252] flex flex-col ${sidebarCollapsed ? "w-[74px]" : "w-[280px]"}`}>
        <div className="h-[68px] shrink-0 px-4 flex items-center gap-3 border-b border-[#253252]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1ea7ff] to-[#0d6efd] flex items-center justify-center font-black">JM</div>
          {!sidebarCollapsed && <div><div className="font-black">Admin Control</div><div className="text-xs text-[#8b97b3]">Justice Markets</div></div>}
        </div>
        <nav className="p-3 space-y-2 overflow-y-auto flex-1">
          {navItems.map((item) => <button key={item.label} onClick={item.action} className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold ${item.label === "Ads Management" ? "bg-blue-600 text-white" : "text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"}`}><item.icon className="w-5 h-5 shrink-0" />{!sidebarCollapsed && item.label}</button>)}
          <button onClick={() => navigate("/admin/inbox")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"><MessageSquare className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Messages & Notifications"}</button>
          <button onClick={() => navigate("/admin/settings")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"><Settings className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Settings"}</button>
          <button onClick={() => navigate("/catalogue")} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#8b97b3] hover:bg-[#1a243b] hover:text-white"><Store className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Storefront"}</button>
        </nav>
        <div className="p-3 border-t border-[#253252]"><button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-rose-400 hover:bg-rose-500/10"><LogOut className="w-5 h-5 shrink-0" />{!sidebarCollapsed && "Logout"}</button></div>
      </aside>}

      <main className={embedded ? "w-full" : "h-screen min-w-0 overflow-y-scroll overflow-x-hidden"} style={embedded ? undefined : { width: sidebarCollapsed ? "calc(100vw - 74px)" : "calc(100vw - 280px)", marginLeft: sidebarCollapsed ? 74 : 280 }}>
        {!embedded && <header className="h-[68px] border-b border-[#253252] px-3 md:px-8 flex items-center fixed top-0 right-0 z-30 bg-[#131c2e]/95 backdrop-blur" style={{ left: sidebarCollapsed ? 74 : 280 }}>
          <button onClick={() => setSidebarCollapsed((value) => !value)} className="px-3 py-2 rounded-lg text-[#8b97b3] hover:bg-[#1a243b]">☰</button>
          <h1 className="font-black ml-3">Ads Management</h1><div className="flex-1" />
          <button onClick={() => navigate("/admin/inbox")} className="p-2.5 rounded-xl text-[#8b97b3] hover:bg-[#1a243b]" title="Messages & Notifications"><Bell className="w-5 h-5" /></button>
        </header>}

        <div className={embedded ? "" : "px-5 md:px-8 pb-10"} style={embedded ? undefined : { paddingTop: 92 }}>
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Kpi label="Total Ads" value={listings.length} />
            <Kpi label="Paid Boosts" value={paidListings.length} />
            <Kpi label="Pending" value={listings.filter((item) => item.status === "pending").length} />
            <Kpi label="Suspended" value={listings.filter((item) => item.status === "suspended").length} />
          </div>
          <div className="flex flex-wrap gap-2 mb-5">
            {[["all", "All Ads"], ["paid", "Paid Boosts"], ["boosted", "Active Boosts"], ["pending", "Pending"], ["suspended", "Suspended"]].map(([value, label]) => (
              <button key={value} onClick={() => setFilter(value)} className={`px-4 py-2 rounded-full text-xs font-bold ${filter === value ? "bg-blue-600 text-white" : "bg-[#182238] text-[#8b97b3] border border-[#253252]"}`}>{label}</button>
            ))}
          </div>

          {loading ? <p className="text-[#8b97b3]">Loading ads…</p> : (
            <div className="space-y-3">
              {visibleListings.map((listing) => {
                const hours = listing.boost_hours || 0;
                const amount = listing.payment_amount || (hours ? BOOST_PRICES[hours] : 0);
                return (
                  <article key={listing.id} className="rounded-2xl border border-[#253252] bg-[#182238] p-4 grid md:grid-cols-[72px_1fr_auto] gap-4 items-center">
                    <div className="w-[72px] h-[72px] rounded-xl overflow-hidden bg-[#131c2e]">{listing.images[0] ? <img src={listing.images[0]} alt="" className="w-full h-full object-cover" /> : null}</div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2"><h3 className="font-black">{listing.title}</h3><Status status={listing.status} /></div>
                      <p className="text-xs text-[#8b97b3] mt-1">{listing.category} · {listing.listing_type} · {listing.location || "Location not set"}</p>
                      <div className="flex flex-wrap gap-4 mt-3 text-xs">
                        <span>Payment: <b className={listing.payment_status === "paid" ? "text-emerald-400" : "text-amber-400"}>{listing.payment_status}</b></span>
                        <span>Duration: <b>{hours ? `${hours} hours` : "No boost"}</b></span>
                        <span>Amount: <b className="text-emerald-400">{amount ? `KSh ${Number(amount).toLocaleString()}` : "—"}</b></span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <Button onClick={() => setEditing(listing)} variant="outline" className="border-[#253252]"><Edit3 className="w-4 h-4 mr-2" />Edit</Button>
                      {listing.status !== "approved" && <Button onClick={() => void approve(listing)} className="bg-emerald-600 hover:bg-emerald-700">Approve</Button>}
                      {listing.status !== "suspended" && <Button onClick={() => void suspend(listing)} variant="outline" className="border-rose-500/50 text-rose-400">Suspend</Button>}
                    </div>
                  </article>
                );
              })}
              {visibleListings.length === 0 && <div className="rounded-2xl border border-[#253252] p-10 text-center text-[#8b97b3]">No ads match this filter.</div>}
            </div>
          )}
        </div>
      </main>

      {editing && (
        <div className="fixed inset-0 z-[70] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#253252] bg-[#182238] p-5 space-y-3">
            <h2 className="text-xl font-black">Edit ad</h2>
            <input value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input type="number" value={editing.price || ""} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input value={editing.location || ""} onChange={(event) => setEditing({ ...editing, location: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <select value={editing.boost_hours || ""} onChange={(event) => setEditing({ ...editing, boost_hours: event.target.value ? Number(event.target.value) : null })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3">
              <option value="">No boost</option>{Object.keys(BOOST_PRICES).map((hours) => <option key={hours} value={hours}>{hours} hours</option>)}
            </select>
            <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={() => void saveEdit()} className="bg-blue-600">Save changes</Button></div>
          </div>
        </div>
      )}
      {!embedded && <LogoutConfirmModal isOpen={showLogoutModal} onConfirm={handleSignOut} onCancel={() => setShowLogoutModal(false)} />}
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-[#253252] bg-[#182238] p-5"><p className="text-xs text-[#8b97b3]">{label}</p><p className="text-3xl font-black mt-1">{value}</p></div>;
}

function Status({ status }: { status: string }) {
  const style = status === "approved" ? "bg-emerald-500/20 text-emerald-400" : status === "suspended" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400";
  return <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${style}`}>{status}</span>;
}

import { useEffect, useState } from "react";
import { authSupabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Edit3, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Listing = {
  id: string;
  title: string;
  category: string;
  listing_type: string;
  price: number | null;
  location: string | null;
  images: string[];
  status: string;
};

export default function AdminProducts({ embedded = false }: { embedded?: boolean }) {
  const { toast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Listing | null>(null);

  const fetchListings = async () => {
    const { data, error } = await (authSupabase as any)
      .from("marketplace_listings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Could not load products", description: error.message, variant: "destructive" });
      return;
    }
    setListings((data || []).map((item: any) => ({ ...item, images: Array.isArray(item.images) ? item.images : [] })));
  };

  useEffect(() => {
    void fetchListings();
    const channel = (authSupabase as any)
      .channel("admin-marketplace-products")
      .on("postgres_changes", { event: "*", schema: "public", table: "marketplace_listings" }, fetchListings)
      .subscribe();
    return () => { void (authSupabase as any).removeChannel(channel); };
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await (authSupabase as any).from("marketplace_listings").update({ status }).eq("id", id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else {
      toast({ title: status === "approved" ? "Product approved" : "Product rejected" });
      await fetchListings();
    }
  };

  const deleteListing = async (id: string) => {
    if (!window.confirm("Delete this product permanently?")) return;
    const { error } = await (authSupabase as any).from("marketplace_listings").delete().eq("id", id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else await fetchListings();
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { error } = await (authSupabase as any)
      .from("marketplace_listings")
      .update({ title: editing.title, category: editing.category, listing_type: editing.listing_type, price: editing.price, location: editing.location })
      .eq("id", editing.id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else {
      setEditing(null);
      await fetchListings();
    }
  };

  const visible = listings.filter((item) => filter === "all" || item.status === filter);

  return (
    <div className={embedded ? "text-white" : "min-h-screen bg-[#131c2e] text-white p-5"}>
      <div className="flex flex-wrap gap-2 mb-5">
        {["all", "pending", "approved", "rejected", "suspended"].map((status) => (
          <button key={status} onClick={() => setFilter(status)} className={`px-4 py-2 rounded-full text-xs font-bold ${filter === status ? "bg-blue-600" : "bg-[#182238] border border-[#253252]"}`}>{status}</button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((listing) => (
          <article key={listing.id} className="rounded-2xl border border-[#253252] bg-[#182238] overflow-hidden">
            <div className="aspect-video bg-[#131c2e]">{listing.images[0] && <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />}</div>
            <div className="p-4">
              <h3 className="font-black">{listing.title}</h3>
              <p className="text-xs text-[#8b97b3] mt-1">{listing.category} · {listing.listing_type}</p>
              <p className="text-sm font-bold text-emerald-400 mt-2">{listing.price != null ? `KSh ${Number(listing.price).toLocaleString()}` : "Price not set"}</p>
              <p className="text-xs text-[#8b97b3] mt-1">{listing.location || "No location"}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Button onClick={() => setEditing(listing)} variant="outline"><Edit3 className="w-4 h-4 mr-1" />Edit</Button>
                {listing.status !== "approved" && <Button onClick={() => void updateStatus(listing.id, "approved")} className="bg-emerald-600">Approve</Button>}
                {listing.status !== "rejected" && <Button onClick={() => void updateStatus(listing.id, "rejected")} variant="outline" className="text-rose-400 border-rose-500/50">Reject</Button>}
                <Button onClick={() => void deleteListing(listing.id)} variant="outline" className="text-rose-400"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#253252] bg-[#182238] p-5 space-y-3">
            <h2 className="text-xl font-black">Edit product</h2>
            <input value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input value={editing.listing_type} onChange={(event) => setEditing({ ...editing, listing_type: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input type="number" value={editing.price || ""} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <input value={editing.location || ""} onChange={(event) => setEditing({ ...editing, location: event.target.value })} className="w-full rounded-xl border border-[#253252] bg-[#131c2e] px-3 py-3" />
            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={() => void saveEdit()} className="bg-blue-600">Save</Button></div>
          </div>
        </div>
      )}
    </div>
  );
}

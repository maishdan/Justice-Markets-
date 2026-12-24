import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { authSupabase, supabase } from "@/integrations/supabase/client";

type Suggestion = { label: string; category?: string };

interface SmartSearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  compact?: boolean;
}

const STARTER_SUGGESTIONS = [
  "Toyota Prado", "Toyota Fielder", "iPhone", "MacBook", "Samsung",
  "House for rent", "Land for sale", "Car spare parts", "Solar panels",
];

export default function SmartSearchBox({
  value,
  onChange,
  onSubmit,
  placeholder = "Search products, cars, electronics, services...",
  compact = false,
}: SmartSearchBoxProps) {
  const [open, setOpen] = useState(false);
  const [dataSuggestions, setDataSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [cars, listings] = await Promise.all([
        supabase.from("cars").select("make, model, yard_location").limit(120),
        (authSupabase as any).from("marketplace_listings").select("title, category, listing_type, location").eq("status", "approved").limit(120),
      ]);
      if (!active) return;
      const suggestions: Suggestion[] = [];
      (cars.data || []).forEach((car: any) => {
        if (car.make) suggestions.push({ label: car.make, category: "Vehicles" });
        if (car.make && car.model) suggestions.push({ label: `${car.make} ${car.model}`, category: "Vehicles" });
        if (car.yard_location) suggestions.push({ label: car.yard_location, category: "Location" });
      });
      (listings.data || []).forEach((listing: any) => {
        if (listing.title) suggestions.push({ label: listing.title, category: listing.category });
        if (listing.listing_type) suggestions.push({ label: listing.listing_type, category: listing.category });
        if (listing.location) suggestions.push({ label: listing.location, category: "Location" });
      });
      setDataSuggestions(suggestions);
    };
    void load();
    return () => { active = false; };
  }, []);

  const suggestions = useMemo(() => {
    const query = value.trim().toLowerCase();
    const combined = [
      ...dataSuggestions,
      ...STARTER_SUGGESTIONS.map((label) => ({ label })),
    ];
    const matches = combined.filter((item) =>
      !query || item.label.toLowerCase().includes(query)
    );
    return [...new Map(matches.map((item) => [item.label.toLowerCase(), item])).values()].slice(0, 8);
  }, [value, dataSuggestions]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setOpen(false);
    onSubmit?.(value);
  };

  return (
    <form onSubmit={submit} className={`relative flex-1 w-full ${compact ? "max-w-md" : ""}`}>
      <div className={`flex items-center rounded-full bg-white border border-emerald-300 ${compact ? "h-9 px-3" : "h-11 px-4"}`}>
        <Search className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} text-emerald-600 mr-2 shrink-0`} />
        <input
          value={value}
          onChange={(event) => { onChange(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-zinc-900 placeholder-zinc-400 outline-none"
        />
      </div>
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-emerald-200 bg-white shadow-xl z-[80] overflow-hidden">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50">Smart suggestions</div>
          {suggestions.map((suggestion) => (
            <button
              type="button"
              key={`${suggestion.category}-${suggestion.label}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => { onChange(suggestion.label); setOpen(false); onSubmit?.(suggestion.label); }}
              className="w-full px-3 py-2.5 text-left hover:bg-emerald-50 flex items-center justify-between gap-3"
            >
              <span className="text-sm text-zinc-800">{suggestion.label}</span>
              {suggestion.category && <span className="text-[10px] text-zinc-400">{suggestion.category}</span>}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

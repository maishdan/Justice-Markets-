import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import {
  Car, Building, Smartphone, Laptop, Home as HomeIcon,
  Shirt, Sparkles, Wrench, Hammer, Briefcase,
  Smile, Baby, Tractor, Dog, BriefcaseBusiness, Store, ChevronRight, X
} from "lucide-react";

export const CATEGORIES_DATA = [
  {
    id: "vehicles",
    name: "Vehicles",
    icon: Car,
    count: "281,088 ads",
    color: "bg-emerald-500/20 text-emerald-400",
    subcategories: [
      "Vehicle Parts & Accessories",
      "Cars",
      "Motorcycles & Scooters",
      "Buses & Microbuses"
    ],
    filters: {
      makes: ["Toyota", "Mazda", "Nissan", "Mercedes-Benz", "Subaru", "Honda", "Volkswagen", "Ford", "BMW", "Audi", "Mitsubishi", "Isuzu"],
      body: ["Wagon", "SUV", "Station Wagon", "Sedan", "Pickup", "Hatchback", "Crossover", "Coupe", "Convertible"],
      condition: ["Brand New", "Foreign Used", "Local Used"],
      transmission: ["Automatic", "Manual", "CVT", "AMT"],
      fuel: ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"],
      priceGroups: ["< KSh 840 K", "KSh 840 K - 1.4 M", "KSh 1.4 - 2.5 M", "> KSh 2.5 M"]
    }
  },
  {
    id: "property",
    name: "Property",
    icon: Building,
    count: "26,414 ads",
    color: "bg-amber-500/20 text-amber-400",
    subcategories: [
      "New Builds",
      "Houses & Apartments For Rent",
      "Houses & Apartments For Sale",
      "Short Let",
      "Land & Plots for Rent",
      "Land & Plots For Sale",
      "Event Centres, Venues & Workstations",
      "Commercial Property For Rent"
    ]
  },
  {
    id: "phones",
    name: "Phones & Tablets",
    icon: Smartphone,
    count: "94,557 ads",
    color: "bg-blue-500/20 text-blue-400",
    subcategories: ["Smartphones", "Tablets", "Smart Watches", "Phone Accessories", "Spare Parts"]
  },
  {
    id: "electronics",
    name: "Electronics",
    icon: Laptop,
    count: "295,336 ads",
    color: "bg-indigo-500/20 text-indigo-400",
    subcategories: ["Laptops & Computers", "TVs & Audio", "Gaming Consoles", "Cameras & Drones", "Networking Equipment"]
  },
  {
    id: "home",
    name: "Home, Furniture & Appliances",
    icon: HomeIcon,
    count: "447,580 ads",
    color: "bg-orange-500/20 text-orange-400",
    subcategories: ["Furniture", "Kitchenware & Cookware", "Bedding", "Lighting", "Garden Equipment"]
  },
  {
    id: "fashion",
    name: "Fashion",
    icon: Shirt,
    count: "62,546 ads",
    color: "bg-purple-500/20 text-purple-400",
    subcategories: ["Clothing", "Shoes", "Bags", "Accessories", "Jewelry & Watches"]
  },
  {
    id: "beauty",
    name: "Beauty & Personal Care",
    icon: Sparkles,
    count: "20,283 ads",
    color: "bg-pink-500/20 text-pink-400",
    subcategories: ["Skincare", "Hair Care", "Makeup", "Fragrances", "Grooming"]
  },
  {
    id: "services",
    name: "Services",
    icon: Wrench,
    count: "24,856 ads",
    color: "bg-cyan-500/20 text-cyan-400",
    subcategories: ["Cleaning", "Catering", "Events", "Photography", "Legal & Financial"]
  },
  {
    id: "repair",
    name: "Repair & Construction",
    icon: Hammer,
    count: "192,246 ads",
    color: "bg-yellow-500/20 text-yellow-400",
    subcategories: ["Building Materials", "Plumbing", "Electrical", "Tools", "Hardware"]
  },
  {
    id: "commercial",
    name: "Commercial Equipment & Tools",
    icon: Store,
    count: "15,200 ads",
    color: "bg-red-500/20 text-red-400",
    subcategories: ["Industrial Machinery", "Generators", "Agricultural Equipment", "Office Equipment"]
  },
  {
    id: "leisure",
    name: "Leisure & Activities",
    icon: Smile,
    count: "8,400 ads",
    color: "bg-teal-500/20 text-teal-400",
    subcategories: ["Sports Equipment", "Musical Instruments", "Camping & Outdoor", "Books & Games"]
  },
  {
    id: "babies",
    name: "Babies & Kids",
    icon: Baby,
    count: "12,100 ads",
    color: "bg-rose-500/20 text-rose-400",
    subcategories: ["Toys", "Strollers", "Car Seats", "Baby Care", "Feeding"]
  },
  {
    id: "agriculture",
    name: "Food, Agriculture & Farming",
    icon: Tractor,
    count: "19,800 ads",
    color: "bg-lime-500/20 text-lime-400",
    subcategories: ["Fresh Produce", "Livestock", "Seeds & Feeds", "Farming Tools"]
  },
  {
    id: "animals",
    name: "Animals & Pets",
    icon: Dog,
    count: "6,900 ads",
    color: "bg-emerald-600/20 text-emerald-300",
    subcategories: ["Dogs", "Cats", "Birds", "Pet Food & Accessories"]
  },
  {
    id: "jobs",
    name: "Jobs & Seeking Work - CVs",
    icon: BriefcaseBusiness,
    count: "14,500 ads",
    color: "bg-violet-500/20 text-violet-400",
    subcategories: ["Full Time Jobs", "Part Time Jobs", "Remote Jobs", "Seeking Work - CVs"]
  }
];

interface CategoryDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CategoryDropdown = ({ isOpen, onClose }: CategoryDropdownProps) => {
  const navigate = useNavigate();
  const [hoveredCategory, setHoveredCategory] = useState(CATEGORIES_DATA[0]);

  if (!isOpen) return null;

  return (
    <div className="absolute top-full left-0 z-50 w-full sm:w-[750px] md:w-[850px] bg-zinc-950/95 backdrop-blur-2xl border border-emerald-500/30 shadow-2xl rounded-b-2xl overflow-hidden flex flex-col md:flex-row text-white animate-fade-in">

      {/* Left Column: Main Categories with Real Colored Icons */}
      <div className="w-full md:w-5/12 max-h-[500px] overflow-y-auto border-r border-emerald-500/20 p-2 space-y-1 custom-scrollbar">
        <div className="flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-wider text-emerald-400 border-b border-emerald-500/20">
          <span>Categories</span>
          <button onClick={onClose} className="md:hidden text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {CATEGORIES_DATA.map((cat) => {
          const Icon = cat.icon;
          const isSelected = hoveredCategory.id === cat.id;
          return (
            <div
              key={cat.id}
              onMouseEnter={() => setHoveredCategory(cat)}
              onClick={() => {
                navigate(`/catalogue?category=${cat.id}`);
                onClose();
              }}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                isSelected ? "bg-emerald-600 text-white font-bold" : "hover:bg-emerald-500/10 text-zinc-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${cat.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold leading-tight">{cat.name}</p>
                  <p className="text-[10px] text-zinc-400">{cat.count}</p>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
            </div>
          );
        })}
      </div>

      {/* Right Column: Subcategories & Filters */}
      <div className="w-full md:w-7/12 max-h-[500px] overflow-y-auto p-6 space-y-6 bg-zinc-900/60">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-2">
            <span>{hoveredCategory.name} Subcategories</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {hoveredCategory.subcategories.map((sub, idx) => (
              <div
                key={idx}
                onClick={() => {
                  navigate(`/catalogue?search=${encodeURIComponent(sub)}`);
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-zinc-900 border border-emerald-500/20 hover:border-emerald-400 hover:bg-emerald-500/10 text-xs font-medium text-zinc-200 cursor-pointer transition-all"
              >
                {sub}
              </div>
            ))}
          </div>
        </div>

        {hoveredCategory.filters && (
          <div className="space-y-4 pt-4 border-t border-emerald-500/20">
            {hoveredCategory.filters.makes && (
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Popular Makes</h4>
                <div className="flex flex-wrap gap-1.5">
                  {hoveredCategory.filters.makes.slice(0, 10).map((make, idx) => (
                    <span
                      key={idx}
                      onClick={() => { navigate(`/catalogue?make=${make}`); onClose(); }}
                      className="px-2.5 py-1 rounded-full bg-zinc-800 hover:bg-emerald-600 text-[10px] font-bold text-zinc-200 cursor-pointer transition-colors"
                    >
                      {make}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="pt-2">
          <Button
            onClick={() => { navigate(`/catalogue?category=${hoveredCategory.id}`); onClose(); }}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase py-2.5 rounded-xl"
          >
            View All {hoveredCategory.name} Ads →
          </Button>
        </div>
      </div>

    </div>
  );
};

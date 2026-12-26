import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Phone, Mail, MessageCircle, Car, Gauge, Settings as SettingsIcon, Heart, Shield, MapPin, Clock, CreditCard, Fuel, Navigation, ChevronRight, ChevronLeft, Star, Activity, Zap, Globe, Headphones, Maximize2, ShieldCheck, Trophy, Bike, Key, ArrowUpRight, Flame, Eye, ArrowRight } from "lucide-react";
import { PaymentMethodsModal } from "@/components/PaymentMethodsModal";
import { supabase } from "@/integrations/supabase/client";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { getCurrentSale } from "@/lib/currentSale";
import { getRecentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } from "@/lib/recentSearches";
import { X as XIcon, Clock as ClockIcon } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import useDisableRightClick from "@/hooks/useDisableRightClick";
import FullscreenImageViewer from "@/components/FullscreenImageViewer";
import QuickViewModal from "@/components/QuickViewModal";
import { LiveViewers, StockUrgency } from "@/components/SocialProof";
import { CarCard } from "@/components/CarCard";
import WhatsAppCarRequest from "@/components/WhatsAppCarRequest";
import { applyCarSearchFilter } from "@/lib/carSearch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import SEO from "@/components/SEO";

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  fuel_type: string | null;
  transmission: string | null;
  mileage: string | null;
  status: string | null;
  color: string | null;
  engine: string | null;
  images: any;
  stock_id: string | null;
  is_featured: boolean | null;
  created_at: string | null;
  yard_location: string | null;
  units_available?: number | null;
}

const Catalogue = () => {
  useDisableRightClick();
  const sale = getCurrentSale();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    brand: searchParams.get("brand") || "all",
    year: "all",
    availability: "all",
    fuelType: "all",
    priceRange: "all",
  });
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  const itemsPerPage = 24;
  const [recentSearches, setRecentSearches] = useState<string[]>(() => getRecentSearches("catalogue"));
  const [showRecent, setShowRecent] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState<{ images: string[]; title: string } | null>(null);

  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedQuickCar, setSelectedQuickCar] = useState<any>(null);

  // Instant scroll-to-top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Sync URL query params when navigating from Home / Footer search
  useEffect(() => {
    const paramSearch = searchParams.get("search") || "";
    const paramBrand = searchParams.get("brand") || "all";
    setSearchQuery(paramSearch);
    setDebouncedSearch(paramSearch);
    setFilters((prev) => ({ ...prev, brand: paramBrand || "all" }));
  }, [searchParams]);

  // Close search suggestions on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowRecent(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Debounce search input to avoid firing a query on every keystroke
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const q = debouncedSearch.trim();
    if (!q) return;
    addRecentSearch(q, "catalogue");
    setRecentSearches(getRecentSearches("catalogue"));
  }, [debouncedSearch]);

  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      const { data } = await supabase.from("brands").select("*").order("name");
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async () => {
      if (user) {
        const { data } = await supabase.from("wishlist").select("car_id").eq("user_id", user.id);
        return data?.map(w => w.car_id) || [];
      }
      return JSON.parse(localStorage.getItem("wishlist") || "[]");
    },
    staleTime: 1 * 60 * 1000,
  });

  useEffect(() => {
    if (wishlistData) setWishlist(wishlistData);
  }, [wishlistData]);

  const buildCarsQuery = () => {
    let query = supabase.from("cars").select("*", { count: 'exact' });
    if (debouncedSearch) {
      query = applyCarSearchFilter(query, debouncedSearch);
    }
    if (filters.brand !== "all") query = query.eq("make", filters.brand);
    const locationParam = searchParams.get("location");
    if (locationParam) query = query.ilike("yard_location", `%${locationParam}%`);
    if (filters.year !== "all") query = query.eq("year", parseInt(filters.year));
    if (filters.availability !== "all") query = query.eq("status", filters.availability);
    if (filters.fuelType !== "all") query = query.eq("fuel_type", filters.fuelType);
    if (filters.priceRange !== "all") {
      const [min, max] = filters.priceRange.split("-").map(Number);
      if (!isNaN(min)) query = query.gte("price", min);
      if (!isNaN(max) && max > 0) query = query.lte("price", max);
    }
    if (stockFilter === "in-stock") query = query.neq("status", "sold");
    else if (stockFilter === "sold-out") query = query.eq("status", "sold");
    return query;
  };

  const {
    data: carsPages,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['cars', debouncedSearch, filters, stockFilter],
    initialPageParam: 0,
    queryFn: async ({ pageParam = 0 }) => {
      const from = pageParam * itemsPerPage;
      const to = from + itemsPerPage - 1;
      const { data, error, count } = await buildCarsQuery().range(from, to).order("created_at", { ascending: false });
      if (error) throw error;
      return { cars: data || [], total: count || 0, page: pageParam };
    },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.cars.length, 0);
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
    staleTime: 3 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const cars = carsPages?.pages.flatMap((p) => p.cars) || [];
  const totalCarsCount = carsPages?.pages[0]?.total || 0;
  const carsData = carsPages ? { total: totalCarsCount } : undefined;
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, cars.length]);

  const toggleWishlist = useCallback(async (e: React.MouseEvent, carId: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (wishlist.includes(carId)) {
        if (user) await supabase.from("wishlist").delete().eq("user_id", user.id).eq("car_id", carId);
        else {
          const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
          localStorage.setItem("wishlist", JSON.stringify(local.filter((id: string) => id !== carId)));
        }
        setWishlist(prev => prev.filter(id => id !== carId));
        toast({ title: "Removed from wishlist" });
      } else {
        if (user) await supabase.from("wishlist").insert({ user_id: user.id, car_id: carId });
        else {
          const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
          localStorage.setItem("wishlist", JSON.stringify([...local, carId]));
        }
        setWishlist(prev => [...prev, carId]);
        toast({ title: "Added to wishlist" });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  }, [user, wishlist, toast]);

  const handleQuickView = useCallback((e: React.MouseEvent, c: any) => {
    setSelectedQuickCar(c);
    setQuickViewOpen(true);
  }, []);

  const handleZoom = useCallback((imgs: string[], t: string) => {
    setFullscreen({ images: imgs, title: t });
  }, []);

  const clearFilters = () => {
    setSearchQuery("");
    setFilters({ brand: "all", year: "all", availability: "all", fuelType: "all", priceRange: "all" });
    setStockFilter("all");
    setCurrentPage(1);
  };

  const getImages = (car: any): string[] => {
    if (car.main_images) {
      const parsed = typeof car.main_images === 'string' ? JSON.parse(car.main_images) : car.main_images;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    if (car.images) {
      const parsed = typeof car.images === 'string' ? JSON.parse(car.images) : car.images;
      return Array.isArray(parsed) ? parsed : [parsed];
    }
    return [];
  };

  const { data: filterOptions } = useQuery({
    queryKey: ['car-filter-options'],
    queryFn: async () => {
      const { data } = await supabase.from("cars").select("year, make, fuel_type");
      const uniqueYears = Array.from(new Set(data?.map((car) => car.year) || [])).filter(Boolean).sort((a, b) => b - a);
      const uniqueMakes = Array.from(new Set(data?.map((car) => car.make).filter(make => make && make.trim() !== '') || [])).sort();
      const uniqueFuelTypes = Array.from(new Set(data?.map((car) => car.fuel_type).filter(type => type && type.trim() !== '') || [])).sort();
      return { uniqueYears, uniqueMakes, uniqueFuelTypes };
    },
    staleTime: 10 * 60 * 1000,
  });

  const uniqueYears = filterOptions?.uniqueYears || [];
  const uniqueMakes = filterOptions?.uniqueMakes || [];
  const uniqueFuelTypes = filterOptions?.uniqueFuelTypes || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-brand-red selection:text-white font-sans antialiased overflow-x-hidden pb-20 text-slate-900 dark:text-slate-100">
      <SEO
        title="Cars for Sale in Kenya | Toyota, Mazda, Mercedes Stock"
        description="Browse our wide collection of high-quality Japanese and European cars for sale in Nairobi. Flexible financing and trade-in options available."
        keywords="cars for sale Kenya, car bazaar Nairobi, Toyota Vitz price Kenya, Subaru for sale Nairobi"
      />
      {/* Background Overlays - Subtle & Official */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(200,210,255,0.15),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
      </div>

      {/* Professional Marquee - Institutional Branding */}
      <div className="bg-primary/80 backdrop-blur-md text-white py-2 overflow-hidden border-b border-white/5 relative z-30">
        <div className="flex whitespace-nowrap animate-marquee-professional">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center shrink-0">
              <span className="mx-12 flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em]">
                <ShieldCheck className="h-3 w-3 text-brand-red" />
                NTSA Verification
              </span>
              <span className="mx-12 flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em]">
                <Globe className="h-3 w-3 text-brand-red" />
                Direct Logistics
              </span>
              <span className="mx-12 flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em]">
                <Trophy className="h-3 w-3 text-brand-red" />
                Asset Scaling
              </span>
              <span className="mx-12 flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em]">
                <Shield className="h-3 w-3 text-brand-red" />
                Unit Validation
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marquee-professional {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-professional {
          animation: marquee-professional 40s linear infinite;
        }
        @keyframes car-move-large {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(10px); }
        }
        .animate-car-move-large {
          animation: car-move-large 3s infinite ease-in-out;
        }
        @keyframes image-flash {
          0% { opacity: 1; filter: brightness(1); }
          50% { opacity: 0.9; filter: brightness(1.5); }
          100% { opacity: 1; filter: brightness(1); }
        }
        .group:hover .animate-flash {
          animation: image-flash 0.6s ease-in-out;
        }
        .glass-clear {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(4px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        @keyframes hazard-border-move {
          0% { background-position: 0 0; }
          100% { background-position: 32px 32px; }
        }
        .animate-hazard-border {
          animation: hazard-border-move 1s linear infinite;
        }
      `}</style>

      {/* Clean Compact Catalogue Header */}
      <section className="relative w-full bg-slate-950 overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div className="absolute inset-0 z-0">
          <img
            src="/catalogue.png"
            alt="Justice Ultimate Automobiles Stock"
            decoding="async"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60" />
        </div>

        <div className="container mx-auto px-4 py-10 sm:py-14 relative z-10">
          <div className="max-w-5xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-red/20 border border-brand-red/40 text-red-200 text-xs font-bold">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-red" />
                150-Point Inspected • NTSA &amp; KEBS Verified
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Car <span className="text-brand-red">Catalogue</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Clean Japanese &amp; European imports and locally used cars from{" "}
                <strong className="text-white">KSh 500,000</strong>. Deposits from{" "}
                <strong className="text-white">KSh 100,000</strong>, up to 90% financing, and 7-day countrywide delivery.
              </p>
            </div>

            {/* Clear Direct Contact Details Card */}
            <div className="bg-slate-900/90 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 text-white space-y-2.5 shrink-0 lg:min-w-[300px] shadow-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-red">Talk to Sales Directly</p>
              <a href="tel:+254722827458" className="flex items-center gap-2.5 text-sm font-bold hover:text-brand-red transition-colors">
                <Phone className="h-4 w-4 text-brand-red shrink-0" />
                +254 722 827 458 / +254 751 555 544
              </a>
              <a href="mailto:info@justiceultimateautomobiles.com" className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-white transition-colors break-all">
                <Mail className="h-4 w-4 text-brand-red shrink-0" />
                info@justiceultimateautomobiles.com
              </a>
              <div className="flex items-center gap-2.5 text-xs text-slate-300">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                Mpesi Lane 11, Westlands, Nairobi
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Search and Filter Bar */}
      <section className="relative z-20 -mt-5 sm:-mt-6">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="max-w-6xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xl flex flex-col gap-3.5 rounded-2xl">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative group" ref={searchBoxRef}>
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-brand-red" />
                <Input
                  placeholder="Search any car (e.g. Toyota Prado, Mazda CX-5, 2019)..."
                  value={searchQuery}
                  onFocus={() => setShowRecent(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowRecent(true);
                  }}
                  className="h-10 sm:h-12 pl-10 sm:pl-12 rounded-lg bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-brand-red/50 focus:ring-brand-red/20 text-[11px] sm:text-[12px] font-bold uppercase tracking-widest text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                {showRecent && (searchQuery.trim().length > 0 || recentSearches.length > 0) && (
                  <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden">
                    {searchQuery.trim().length === 0 && recentSearches.length > 0 && (
                      <div className="p-3 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <span className="flex items-center gap-1"><ClockIcon className="h-3 w-3" /> Recent Searches</span>
                          <button
                            type="button"
                            onClick={() => {
                              clearRecentSearches("catalogue");
                              setRecentSearches([]);
                            }}
                            className="text-brand-red hover:underline"
                          >
                            Clear
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {recentSearches.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                setSearchQuery(term);
                                setDebouncedSearch(term);
                                setShowRecent(false);
                              }}
                              className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-red hover:text-white transition-colors"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {searchQuery.trim().length > 0 && cars.length > 0 && (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                        {cars.slice(0, 5).map((item: any) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setShowRecent(false);
                              navigate(`/car/${item.id}`);
                            }}
                            className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {item.year} {item.make} {item.model}
                            </span>
                            <span className="text-xs font-extrabold text-brand-red">
                              KSh {item.price?.toLocaleString()}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60">
                      <WhatsAppCarRequest searchTerm={searchQuery} compact />
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg overflow-x-auto no-scrollbar">
                {["all", "in-stock", "sold-out"].map((s) => (
                  <Button
                    key={s}
                    variant={stockFilter === s ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setStockFilter(s)}
                    className={`rounded-md text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-4 sm:px-6 h-8 sm:h-10 whitespace-nowrap ${stockFilter === s ? "bg-slate-900 dark:bg-brand-red text-white shadow-lg" : "text-slate-500 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"}`}
                  >
                    {s === 'all' ? 'All' : s === 'in-stock' ? 'In Stock' : 'Sold'}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
              {[
                { key: 'brand', label: 'Brand', options: uniqueMakes.map((m: any) => ({ value: m.toString(), label: m.toString() })) },
                { key: 'year', label: 'Year', options: uniqueYears.map((y: any) => ({ value: y.toString(), label: y.toString() })) },
                { key: 'fuelType', label: 'Fuel Type', options: uniqueFuelTypes.map((ft: any) => ({ value: ft.toString(), label: ft.toString() })) },
                {
                  key: 'priceRange',
                  label: 'Price Range',
                  options: [
                    { value: '0-1000000', label: 'Under 1M' },
                    { value: '1000000-3000000', label: '1M - 3M' },
                    { value: '3000000-5000000', label: '3M - 5M' },
                    { value: '5000000-10000000', label: '5M - 10M' },
                    { value: '10000000-', label: '10M+' },
                  ],
                },
              ].map((f) => (
                <Select key={f.key} value={(filters as any)[f.key]} onValueChange={(val) => setFilters({ ...filters, [f.key]: val })}>
                  <SelectTrigger className="h-10 sm:h-12 rounded-lg bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-slate-700 dark:text-slate-200">
                    <SelectValue placeholder={f.label} />
                  </SelectTrigger>
                  <SelectContent className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    <SelectItem value="all" className="text-[10px] sm:text-[11px] font-bold uppercase">All {f.label}s</SelectItem>
                    {f.options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-[10px] sm:text-[11px] font-bold uppercase">{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Showing <span className="text-slate-900 dark:text-white">{carsData?.total || 0}</span> vehicles
              </p>
              <Button variant="link" size="sm" onClick={clearFilters} className="h-auto p-0 text-xs font-bold text-brand-red hover:no-underline hover:text-slate-900 dark:hover:text-white transition-colors">
                Reset Filters
              </Button>
            </div>
            <WhatsAppCarRequest searchTerm={searchQuery} compact />
          </div>
        </div>
      </section>

      {/* Our Car Collection */}
      <section className="py-8 sm:py-12 relative z-10">
        <div className="container max-w-[2400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Available Vehicles</span>
              <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {carsData?.total || 0}
              </span>
            </div>
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 dark:text-slate-400">
              Lipa Mdogo Mdogo • 7-Day Countrywide Delivery
            </span>
          </div>

          {isLoading && !carsData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 4xl:grid-cols-8 gap-4 sm:gap-6 lg:gap-8 xl:gap-10">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm animate-pulse">
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800" />
                  <div className="p-4 space-y-3 bg-slate-900">
                    <div className="h-3 w-24 bg-slate-700 rounded" />
                    <div className="h-5 w-3/4 bg-slate-700 rounded" />
                    <div className="flex gap-2">
                      <div className="h-5 w-14 bg-slate-800 rounded" />
                      <div className="h-5 w-14 bg-slate-800 rounded" />
                    </div>
                    <div className="h-11 w-full bg-slate-800 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : cars.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-8 sm:p-16 text-center max-w-4xl mx-auto shadow-2xl space-y-6">
              <Car className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-brand-red opacity-40" />
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-black tracking-tighter uppercase text-slate-900 dark:text-white">No Matching Cars Found</h3>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  We couldn&apos;t find any cars matching your search. Tell us what you&apos;re looking for and we&apos;ll source it directly for you.
                </p>
              </div>
              <div className="text-left">
                <WhatsAppCarRequest searchTerm={searchQuery} />
              </div>
              <Button onClick={clearFilters} className="bg-slate-900 dark:bg-brand-red text-white font-black text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.3em] px-8 sm:px-12 h-12 sm:h-14 rounded-xl shadow-xl hover:bg-brand-red transition-all duration-500">
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 4xl:grid-cols-8 gap-4 sm:gap-6 lg:gap-8 xl:gap-10">
                {cars.map((car) => (
                  <CarCard
                    key={car.id}
                    car={car}
                    isWhitelisted={wishlist.includes(car.id)}
                    onToggleWishlist={toggleWishlist}
                    onQuickView={handleQuickView}
                    onZoom={handleZoom}
                  />
                ))}
              </div>

              {/* Endless scroll sentinel */}
              <div ref={loadMoreRef} className="mt-8 flex justify-center py-4">
                {isFetchingNextPage && (
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-brand-red animate-ping" />
                    Loading more cars...
                  </div>
                )}
              </div>

              <div className="mt-12 max-w-4xl mx-auto">
                <WhatsAppCarRequest searchTerm={searchQuery} />
              </div>
            </>
          )}
        </div>
      </section>

      {/* Our Services */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-2 gap-8">
           <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 rounded-2xl flex flex-col items-center text-center space-y-6 shadow-lg hover:shadow-2xl hover:border-primary/30 transition-all group">
              <div className="h-16 w-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                 <CreditCard className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                 <h4 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Easy Car Financing</h4>
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest max-w-sm leading-relaxed">Get up to 90% financing from top banks. Fast approval in 48 hours.</p>
              </div>
              <Button size="lg" className="px-12 h-14 rounded-xl bg-slate-900 dark:bg-brand-red hover:bg-brand-red text-white font-black text-[11px] uppercase tracking-[0.3em] transition-all duration-500" onClick={() => navigate("/asset-finance")}>
                Apply for a Car Loan
              </Button>
           </div>
           <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 rounded-2xl flex flex-col items-center text-center space-y-6 shadow-lg hover:shadow-2xl hover:border-brand-red/30 transition-all group">
              <div className="h-16 w-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white group-hover:bg-brand-red group-hover:text-white transition-all duration-500 shadow-inner">
                 <Headphones className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                 <h4 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Need Help?</h4>
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest max-w-sm leading-relaxed">Call our support team directly. We respond in less than 15 minutes.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <Button size="lg" variant="outline" className="px-12 h-14 rounded-xl border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-black text-[11px] uppercase tracking-[0.3em] group-hover:bg-slate-900 group-hover:text-white transition-all duration-500 flex-1 sm:flex-none shadow-md" onClick={() => navigate("/contact")}>
                  Contact Us
                </Button>
                <Button size="lg" variant="outline" className="px-12 h-14 rounded-xl border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-black text-[11px] uppercase tracking-[0.3em] hover:bg-primary hover:text-white transition-all duration-500 flex-1 sm:flex-none shadow-md" onClick={() => window.open("https://maps.app.goo.gl/7x51yn7VHwHfpEpV8")}>
                  <MapPin className="h-4 w-4 mr-2" />
                  View Location
                </Button>
              </div>
           </div>
        </div>
      </section>

      <QuickViewModal
        open={quickViewOpen}
        onOpenChange={setQuickViewOpen}
        car={selectedQuickCar}
      />

      <FullscreenImageViewer
        open={!!fullscreen}
        onOpenChange={(o) => !o && setFullscreen(null)}
        images={fullscreen?.images || []}
        title={fullscreen?.title}
      />
    </div>
  );
};

export default Catalogue;

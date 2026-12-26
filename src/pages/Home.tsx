import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Car, Search, ArrowRight, Clock, Phone, ShieldCheck,
  MapPin, Star, CreditCard, RefreshCw, Sparkles, Tag,
  CheckCircle2, Gift, Truck, FileCheck, BellRing, MessageCircle, Globe
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getCurrentSale } from "@/lib/currentSale";
import specialOffer from "@/assets/special-offer.png";
import QuickViewModal from "@/components/QuickViewModal";
import BrandMarquee from "@/components/BrandMarquee";
import { useAuth } from "@/hooks/useAuth";
import { CarCard } from "@/components/CarCard";
import SEO from "@/components/SEO";
import WhatsAppCarRequest from "@/components/WhatsAppCarRequest";
import { applyCarSearchFilter } from "@/lib/carSearch";

const QUICK_SEARCH_TAGS = [
  { label: "Toyota", query: "Toyota", brand: "Toyota" },
  { label: "Mazda", query: "Mazda", brand: "Mazda" },
  { label: "Subaru", query: "Subaru", brand: "Subaru" },
  { label: "Mercedes-Benz", query: "Mercedes", brand: "" },
  { label: "Nissan", query: "Nissan", brand: "Nissan" },
  { label: "SUVs & 4x4", query: "SUV", brand: "" },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    icon: Car,
    title: "Choose Your Car Online",
    desc: "Browse our verified catalogue and pick your vehicle—for yourself or as a surprise gift.",
  },
  {
    step: "02",
    icon: FileCheck,
    title: "We Handle All Paperwork",
    desc: "Registration, logbook transfer, NTSA plates, and service records done remotely.",
  },
  {
    step: "03",
    icon: BellRing,
    title: "Track Live Updates",
    desc: "Follow real-time progress on registration, logbook processing, and plate assignment.",
  },
  {
    step: "04",
    icon: Truck,
    title: "Delivered to Your Doorstep",
    desc: "Delivered anywhere in Kenya within 7 working days for a small, transparent fee.",
  },
];

const PLATE_MARQUEE_ITEMS = [
  {
    src: "/images/kd.jpg",
    title: "KD Showroom Trade Plates",
    subtitle: "Dealer & Showroom Transit Plates",
    badge: "Showroom Ready",
  },
  {
    src: "/images/ke.jfif",
    title: "NTSA KE Series Plates",
    subtitle: "Official Private Vehicle Registration",
    badge: "NTSA Verified",
  },
  {
    src: "/images/kd.jpg",
    title: "KD / Parastatal & Fleet",
    subtitle: "Full Registration & Logbook Handling",
    badge: "Fast Processing",
  },
  {
    src: "/images/ke.jfif",
    title: "Live Plate Tracking",
    subtitle: "Real-Time Updates Until Doorstep Delivery",
    badge: "7 Working Days",
  },
];

const PARTNER_BANKS = [
  "Kingdom Bank",
  "Absa Bank",
  "I&M Bank",
  "KCB Bank",
  "NCBA Bank",
  "Co-operative Bank",
  "Stanbic & More",
];

const CUSTOMER_WITNESSES = [
  {
    image: "/images/testimonials/customer-first-car.jpg",
    tag: "First Car Buyer",
    name: "Faith Wanjiku",
    location: "Nairobi",
    quote:
      "I bought my very first car with a deposit of KSh 100,000 and easy monthly installments. The team walked me through every step without any hidden fees.",
  },
  {
    image: "/images/testimonials/customer-upgrade.jpg",
    tag: "Trade-In & Upgrade",
    name: "Brian Ochieng",
    location: "Westlands, Nairobi",
    quote:
      "Traded in my old car and got 80% business financing through their partner bank. I drove out in my SUV upgrade in less than 48 hours.",
  },
  {
    image: "/images/testimonials/customer-service.jpg",
    tag: "Customer Service & Delivery",
    name: "Grace & Peter Kamau",
    location: "Kiambu",
    quote:
      "We ordered from home and received live updates on our logbook and NTSA plates. The car arrived right at our doorstep within 7 working days.",
  },
  {
    image: "/images/testimonials/customer-aftersales.jpg",
    tag: "After-Sales Service",
    name: "Hassan Bakari",
    location: "Mombasa",
    quote:
      "Even months after delivery, their after-sales support team checks in and helps with service reminders. Truly professional and trustworthy.",
  },
];

const AdvertCarTile = ({ car, onSelect }: { car: any; onSelect: () => void }) => {
  const allImages: string[] = Array.from(
    new Set(
      [
        car.image_url,
        ...(Array.isArray(car.images) ? car.images : []),
        ...(Array.isArray(car.main_images) ? car.main_images : []),
        ...(Array.isArray(car.additional_images) ? car.additional_images : []),
      ].filter(
        (src): src is string => typeof src === "string" && src.trim().length > 0
      )
    )
  );
  const images = allImages.length > 0 ? allImages : ["/placeholder.svg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered || images.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [isHovered, images.length]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (images.length > 1) {
      setActiveIndex(1);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setActiveIndex(0);
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group min-w-0 w-full rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 hover:border-brand-red/70 shadow-lg hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-800">
        {images.map((src, idx) => (
          <img
            key={`${car.id}-img-${idx}`}
            src={src}
            alt={`${car.make} ${car.model}`}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              idx === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        {images.length > 1 && (
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
            {images.slice(0, 5).map((_, idx) => (
              <span
                key={idx}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === activeIndex % Math.min(images.length, 5)
                    ? "w-2.5 bg-white"
                    : "w-1 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-1 p-2.5 sm:p-3">
        <div className="flex items-center justify-between gap-1.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-red/10 text-brand-red">
            Hot Deal
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 truncate">
            {car.year}
          </span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-brand-red transition-colors">
          {car.make} {car.model}
        </p>
        <p className="text-xs sm:text-sm font-extrabold text-red-400 truncate">
          KSh {Number(car.price || 0).toLocaleString()}
        </p>
        <p className="text-[10px] text-slate-400 truncate">
          From KSh 20,000/mo • View →
        </p>
      </div>
    </button>
  );
};

const Home = () => {
  const sale = getCurrentSale();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedHomeSearch, setDebouncedHomeSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const [selectedBrand, setSelectedBrand] = useState("");

  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<any>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [trendSlot, setTrendSlot] = useState(() => Math.floor(Date.now() / (30 * 60 * 1000)));

  useEffect(() => {
    const interval = setInterval(() => {
      const nextSlot = Math.floor(Date.now() / (30 * 60 * 1000));
      setTrendSlot((prev) => (prev !== nextSlot ? nextSlot : prev));
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const { data: trendingPool = [] } = useQuery({
    queryKey: ["home-trending-pool"],
    queryFn: async () => {
      const { data } = await supabase
        .from("cars")
        .select("id, make, model, year, price, images, status, created_at")
        .order("created_at", { ascending: false })
        .limit(40);
      return (data || []).filter(
        (car) => !["sold", "draft", "cancelled"].includes(car.status || "")
      );
    },
    staleTime: 5 * 60 * 1000,
  });

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: featuredCars = [] } = useQuery({
    queryKey: ["home-featured-cars"],
    queryFn: async () => {
      const { data: featuredData } = await supabase
        .from("cars")
        .select("*")
        .eq("is_featured", true)
        .eq("status", "available")
        .order("created_at", { ascending: false })
        .limit(12);

      if (featuredData && featuredData.length > 0) {
        return featuredData;
      }

      const { data: latestData } = await supabase
        .from("cars")
        .select("*")
        .eq("status", "available")
        .order("created_at", { ascending: false })
        .limit(8);
      return latestData || [];
    },
    staleTime: 2 * 60 * 1000,
  });

  const topFourTrendingCars = (() => {
    const showcasePool = trendingPool.length > 0 ? trendingPool : featuredCars;
    if (showcasePool.length <= 4) return showcasePool;

    const pool = [...showcasePool];
    // Deterministic shuffle per 30-minute slot so 4 market-trend cars rotate silently
    let seed = trendSlot + 1337;
    for (let i = pool.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      const j = seed % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 4);
  })();

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const { data } = await supabase
        .from("brands")
        .select("*")
        .order("name");
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    const loadWishlist = async () => {
      if (user) {
        const { data } = await supabase.from("wishlist").select("car_id").eq("user_id", user.id);
        setWishlist(data?.map(w => w.car_id) || []);
      } else {
        setWishlist(JSON.parse(localStorage.getItem("wishlist") || "[]"));
      }
    };
    loadWishlist();
  }, [user]);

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

  const openQuickView = useCallback((e: React.MouseEvent, car: any) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedCar(car);
    setQuickViewOpen(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedHomeSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const { data: searchSuggestions = [], isFetching: isSearchingSuggestions } = useQuery({
    queryKey: ["home-search-suggestions", debouncedHomeSearch, selectedBrand],
    enabled: debouncedHomeSearch.length >= 1,
    queryFn: async () => {
      let q = supabase
        .from("cars")
        .select("id, make, model, year, price, status")
        .order("created_at", { ascending: false })
        .limit(6);

      if (selectedBrand && selectedBrand !== "all") {
        q = q.eq("make", selectedBrand);
      }
      q = applyCarSearchFilter(q, debouncedHomeSearch);
      const { data } = await q;
      return data || [];
    },
    staleTime: 60 * 1000,
  });

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    const brandParam = selectedBrand && selectedBrand !== "all" ? selectedBrand : "";
    if (searchQuery.trim() || brandParam) {
      navigate(`/catalogue?search=${encodeURIComponent(searchQuery.trim())}&brand=${encodeURIComponent(brandParam)}`);
    } else {
      navigate("/catalogue");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 selection:bg-brand-red selection:text-white overflow-x-hidden font-sans antialiased text-slate-900 dark:text-slate-100">
      <SEO
        title="Buy Your Car From Home | Countrywide Delivery in Kenya"
        description="Buy your next car from Justice Ultimate Automobiles from the comfort of your home—in Kenya or abroad. We handle all paperwork, registration, logbook & deliver to your doorstep in 7 working days."
        keywords="buy car from home Kenya, countrywide car delivery Kenya, gift car Kenya diaspora, Lipa Mdogo Mdogo cars, car dealers Nairobi"
      />

      {/* LocalBusiness Schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AutoDealer",
          "name": "Justice Ultimate Automobiles",
          "image": "https://www.justiceultimateautomobiles.com/images/company-logo.png",
          "url": "https://www.justiceultimateautomobiles.com",
          "telephone": "+254722827458",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Muthithi Road, Westlands",
            "addressLocality": "Nairobi",
            "addressRegion": "Nairobi County",
            "addressCountry": "KE"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": -1.286389,
            "longitude": 36.817223
          },
          "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            "opens": "08:00",
            "closes": "18:00"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "reviewCount": "650"
          }
        })}
      </script>

      {/* Top Countrywide & Gift Delivery Banner */}
      <div className="bg-slate-950 text-white py-2.5 overflow-hidden border-b border-white/10 relative z-30">
        <div className="flex whitespace-nowrap animate-marquee-professional">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center shrink-0">
              <span className="mx-8 flex items-center gap-2 text-xs font-bold tracking-wide text-amber-400">
                <Truck className="h-3.5 w-3.5 text-brand-red" />
                Countrywide Delivery in 7 Working Days
              </span>
              <span className="mx-8 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-200">
                <Gift className="h-3.5 w-3.5 text-emerald-400" />
                Surprise a Relative or Friend — Even From Outside Kenya
              </span>
              <span className="mx-8 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-200">
                <Sparkles className="h-3.5 w-3.5 text-brand-red" />
                {sale.banner}
              </span>
              <span className="mx-8 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-200">
                <CreditCard className="h-3.5 w-3.5 text-brand-red" />
                Up to 90% Asset Financing &amp; Lipa Mdogo Mdogo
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
          animation: marquee-professional 34s linear infinite;
        }
        @keyframes marquee-plates {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-plates {
          animation: marquee-plates 26s linear infinite;
        }
        .group-marquee:hover .animate-marquee-plates {
          animation-play-state: paused;
        }
      `}</style>

      {/* 1. HERO SECTION (Clean, Opaque Horizontal Card + 4 Market-Trend Cars) */}
      <section className="relative w-full bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/home im.png"
            alt="Justice Ultimate Automobiles Nationwide Delivery"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/45 to-slate-950/75 z-10" />
        </div>

        <div className="container mx-auto px-4 py-4 sm:py-6 relative z-20">
          {topFourTrendingCars.length > 0 && (
            <div className="mb-4 sm:mb-6">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-2">
                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                  Featured right now
                </p>
                <span className="text-[10px] sm:text-xs font-semibold text-white/60">
                  Live rotation · every 30 min
                </span>
              </div>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {topFourTrendingCars.map((car: any) => (
                  <AdvertCarTile
                    key={car.id}
                    car={car}
                    onSelect={() => navigate(`/car/${car.id}`)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Horizontal Opaque Clear Hero Tile */}
          <div className="w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-2xl animate-in slide-in-from-bottom-6 fade-in duration-700">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-3.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-brand-red hover:bg-brand-red text-white px-3.5 py-1 text-xs font-bold rounded-full border-none shadow flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 shrink-0" />
                    Countrywide Delivery • All 47 Counties
                  </Badge>
                  <Badge className="bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 px-3.5 py-1 text-xs font-semibold rounded-full border border-amber-300 dark:border-amber-500/40 flex items-center gap-1.5">
                    <Gift className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    Surprise a Loved One From Anywhere
                  </Badge>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                  Buy Your Car From Home —{" "}
                  <span className="text-brand-red">We Deliver Nationwide.</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  We sell <strong className="text-slate-900 dark:text-white">imported &amp; locally used cars from KSh 500,000</strong>, offer{" "}
                  <strong className="text-slate-900 dark:text-white">rentals &amp; trade-ins</strong>, and provide{" "}
                  <strong className="text-slate-900 dark:text-white">up to 90% financing</strong> (employed) &amp;{" "}
                  <strong className="text-slate-900 dark:text-white">80%</strong> (business owners)—with deposits from{" "}
                  <strong className="text-slate-900 dark:text-white">KSh 100,000</strong> and installments from{" "}
                  <strong className="text-slate-900 dark:text-white">KSh 20,000/month</strong>. Surprise a loved one even from outside Kenya!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 shrink-0 lg:min-w-[230px]">
                <Button
                  size="lg"
                  className="rounded-xl px-7 h-12 bg-brand-red hover:bg-brand-red/90 text-white font-bold text-sm tracking-wide transition-all shadow-lg border-none active:scale-95 flex items-center justify-center gap-2"
                  onClick={() => navigate("/catalogue")}
                >
                  Browse Cars
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl px-7 h-12 border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-sm tracking-wide transition-all active:scale-95"
                  onClick={() => navigate("/asset-finance")}
                >
                  Apply for 90% Financing
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Car Search Bar */}
      <section className="relative z-30 -mt-8 sm:-mt-10 pb-6">
        <div className="container mx-auto px-4">
          <form
            onSubmit={handleSearch}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xl rounded-2xl space-y-4"
          >
            <div className="flex flex-col md:flex-row gap-3 items-stretch">
              <div className="flex-1 relative" ref={searchBoxRef}>
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  placeholder="Search make or model (e.g. Toyota Prado, Mazda CX-5, Vitz)..."
                  value={searchQuery}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  className="h-12 pl-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-brand-red focus:ring-brand-red/20 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400"
                />

                {/* Live Search Suggestions Dropdown */}
                {showSuggestions && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden">
                    {isSearchingSuggestions ? (
                      <div className="p-4 text-xs text-slate-500 dark:text-slate-400">Searching available cars...</div>
                    ) : searchSuggestions.length > 0 ? (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {searchSuggestions.map((item: any) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setShowSuggestions(false);
                              navigate(`/car/${item.id}`);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {item.year} {item.make} {item.model}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{item.status || "available"}</p>
                            </div>
                            <span className="text-xs font-extrabold text-brand-red whitespace-nowrap">
                              KSh {item.price?.toLocaleString()}
                            </span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleSearch()}
                          className="w-full px-4 py-2.5 text-center text-xs font-bold text-brand-red hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          View all results for &ldquo;{searchQuery.trim()}&rdquo; →
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 space-y-2">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          No exact match found for &ldquo;{searchQuery.trim()}&rdquo;.
                        </p>
                        <WhatsAppCarRequest searchTerm={searchQuery} compact />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="w-full md:w-64">
                <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <SelectValue placeholder="All Car Brands" />
                  </SelectTrigger>
                  <SelectContent className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    <SelectItem value="all" className="text-sm font-medium">All Brands</SelectItem>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.name} className="text-sm font-medium">
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                size="lg"
                className="h-12 px-8 rounded-xl bg-slate-900 dark:bg-brand-red hover:bg-brand-red dark:hover:bg-brand-red/90 transition-colors duration-200 text-sm font-bold text-white shadow-md"
              >
                Find Cars
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">Popular:</span>
              {QUICK_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() =>
                    navigate(
                      `/catalogue?search=${encodeURIComponent(tag.query)}&brand=${encodeURIComponent(tag.brand)}`
                    )
                  }
                  className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-brand-red dark:hover:bg-brand-red hover:text-white text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                >
                  {tag.label}
                </button>
              ))}
            </div>

            <WhatsAppCarRequest searchTerm={searchQuery} compact />
          </form>
        </div>
      </section>

      {/* Executive Key Offers Strip */}
      <section className="py-8 bg-slate-900 text-white border-b border-slate-800">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-red">Cars Starting From</p>
              <p className="text-xl sm:text-2xl font-extrabold mt-1">KSh 500,000</p>
              <p className="text-xs text-slate-300 mt-1">Imported &amp; Locally Used</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Deposit As Low As</p>
              <p className="text-xl sm:text-2xl font-extrabold mt-1">KSh 100,000</p>
              <p className="text-xs text-slate-300 mt-1">Drive Away With Ease</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Monthly Installments</p>
              <p className="text-xl sm:text-2xl font-extrabold mt-1">From KSh 20,000</p>
              <p className="text-xs text-slate-300 mt-1">Flexible Lipa Mdogo Mdogo</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-400">Asset Financing</p>
              <p className="text-xl sm:text-2xl font-extrabold mt-1">90% / 80%</p>
              <p className="text-xs text-slate-300 mt-1">90% Employed • 80% Business</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS (4 Simple Steps) */}
      <section className="py-16 md:py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-red">Simple 4-Step Process</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              How Buying From Home Works
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No showroom visit required—we handle everything from selection to doorstep delivery.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <Card
                key={item.step}
                className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-3 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="h-11 w-11 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-black text-slate-300 dark:text-slate-700">{item.step}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3. NATIONWIDE & DIASPORA GIFT DELIVERY */}
      <section className="py-16 md:py-20 bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-red/10 text-brand-red text-xs font-bold">
                <Globe className="h-3.5 w-3.5" />
                Kenya &amp; Diaspora Doorstep Delivery
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Outside Kenya? Or Anywhere in Kenya?{" "}
                <span className="text-brand-red">We Bring the Car to You.</span>
              </h2>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Whether you&apos;re buying for yourself from home or surprising a relative or friend in Kenya while living abroad, you never need to visit the yard. We deliver to who you want, right at their doorstep.
              </p>

              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200 font-medium">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>No showroom visit needed</strong> — Buy or gift a car 100% remotely</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Complete paperwork handled</strong> — Registration, transfer, logbook &amp; plates</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Live updates</strong> — Real-time status on registration, logbook &amp; delivery</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>7 working days delivery</strong> — Across all 47 counties for a small delivery fee</span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  size="lg"
                  className="bg-brand-red hover:bg-brand-red/90 text-white font-bold rounded-xl h-12 px-7"
                  onClick={() => navigate("/catalogue")}
                >
                  Start Your Order
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold rounded-xl h-12 px-7"
                  onClick={() => navigate("/track-order")}
                >
                  Track an Order
                </Button>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-900">
              <img
                src="/home im.png"
                alt="Countrywide Car Delivery Across Kenya"
                loading="lazy"
                decoding="async"
                className="w-full aspect-[4/3] object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">All 47 Counties Covered</p>
                  <p className="text-sm font-bold">Delivered to Your Doorstep in 7 Working Days</p>
                </div>
                <Badge className="bg-brand-red text-white border-none w-fit">Small Delivery Fee</Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED CARS & HOT DEALS */}
      <section className="py-16 md:py-20 bg-white dark:bg-slate-950" aria-label="Featured Cars">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-red">
                <Tag className="h-4 w-4" />
                {sale.short}
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Featured Cars &amp; Hot Deals
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                Ready for nationwide delivery, cash purchase, gift delivery, or up to 90% Lipa Mdogo Mdogo financing.
              </p>
            </div>

            <Button
              variant="outline"
              className="border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-sm h-11 px-6 rounded-xl hover:bg-slate-900 dark:hover:bg-brand-red hover:text-white transition-all w-fit"
              onClick={() => navigate("/catalogue")}
            >
              View All Inventory
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {featuredCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredCars.map((car) => (
                <CarCard
                  key={car.id}
                  car={car}
                  isWhitelisted={wishlist.includes(car.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickView={openQuickView}
                />
              ))}
            </div>
          ) : (
            <Card className="p-10 text-center bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
              <Car className="h-10 w-10 text-brand-red mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Explore Our Full Car Catalogue</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Browse all available Japanese and European imports ready for countrywide delivery.
              </p>
              <Button onClick={() => navigate("/catalogue")} className="bg-brand-red hover:bg-brand-red/90 text-white rounded-xl px-8 h-11 font-bold">
                Open Catalogue
              </Button>
            </Card>
          )}
        </div>
      </section>

      {/* 5. NUMBER PLATES & REGISTRATION + MARQUEE SHOWCASE TILE */}
      <section className="py-16 md:py-20 bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-6xl space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-red">Registration &amp; Plates</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              We Handle All Registration Types
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Live updates at every step—you&apos;ll know exactly when your plates and logbook are ready.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Private Vehicles (KE / KD)</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Complete NTSA private registration (KE / KD series) and logbook transfer handled end-to-end.
              </p>
            </Card>
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">KD Showroom &amp; Parastatal</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Showroom KD green trade plates for transit &amp; institutional / parastatal registration support.
              </p>
            </Card>
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Live Plate &amp; Logbook Updates</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Real-time notifications on registration progress, plate issuance, and dispatch to your doorstep.
              </p>
            </Card>
          </div>

          {/* Marquee Tile Showing KD & NTSA Plate Images */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md overflow-hidden group-marquee">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-brand-red" />
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Showroom KD &amp; NTSA Number Plate Gallery
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Hover to pause
              </span>
            </div>

            <div className="overflow-hidden">
              <div className="flex gap-5 w-max animate-marquee-plates">
                {[...PLATE_MARQUEE_ITEMS, ...PLATE_MARQUEE_ITEMS].map((plate, idx) => (
                  <div
                    key={idx}
                    className="w-64 sm:w-80 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shadow-sm"
                  >
                    <div className="relative h-44 bg-slate-900 overflow-hidden">
                      <img
                        src={plate.src}
                        alt={plate.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <Badge className="absolute top-3 left-3 bg-slate-950/85 text-white border border-white/15 text-[11px] font-bold">
                        {plate.badge}
                      </Badge>
                    </div>
                    <div className="p-4 space-y-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{plate.title}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{plate.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPLETE SERVICES, FINANCING & PARTNER BANKS */}
      <section className="py-16 md:py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-6xl space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge className="bg-brand-red/10 text-brand-red border-brand-red/20 px-3 py-1 text-xs font-bold">
              Complete Automotive Solutions
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Buy, Rent, Finance or Trade-In
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Whether you&apos;re buying your first car from KSh 500,000, upgrading via trade-in, or renting a vehicle—we have a plan built for you.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-2xl flex flex-col">
              <div className="relative h-40 bg-slate-900 overflow-hidden">
                <img
                  src={specialOffer}
                  alt="Car Sales"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-85"
                />
                <Badge className="absolute top-3 left-3 bg-brand-red text-white border-none text-xs font-bold">
                  From KSh 500,000
                </Badge>
              </div>
              <div className="p-5 flex flex-col flex-1 space-y-2.5">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Car Sales (New &amp; Used)</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex-1 leading-relaxed">
                  Clean second-hand imported &amp; locally used cars, inspected and delivered countrywide.
                </p>
                <Button
                  className="w-full bg-slate-900 dark:bg-brand-red hover:bg-brand-red text-white font-bold rounded-xl h-10 text-xs"
                  onClick={() => navigate("/catalogue")}
                >
                  Browse Cars
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-2xl flex flex-col">
              <div className="relative h-40 bg-slate-900 overflow-hidden">
                <img
                  src="/home/fhome.png"
                  alt="Asset Financing"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-90"
                />
                <Badge className="absolute top-3 left-3 bg-emerald-600 text-white border-none text-xs font-bold">
                  90% Employed • 80% Biz
                </Badge>
              </div>
              <div className="p-5 flex flex-col flex-1 space-y-2.5">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Asset Financing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex-1 leading-relaxed">
                  Deposits from KSh 100,000 and monthly installments as low as KSh 20,000/month.
                </p>
                <Button
                  className="w-full bg-slate-900 dark:bg-brand-red hover:bg-brand-red text-white font-bold rounded-xl h-10 text-xs"
                  onClick={() => navigate("/asset-finance")}
                >
                  Apply for Financing
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-2xl flex flex-col">
              <div className="relative h-40 bg-slate-900 overflow-hidden">
                <img
                  src="/home/thome.png"
                  alt="Car Trade-In"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-90"
                />
                <Badge className="absolute top-3 left-3 bg-amber-500 text-slate-950 border-none text-xs font-extrabold">
                  Instant Valuation
                </Badge>
              </div>
              <div className="p-5 flex flex-col flex-1 space-y-2.5">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Trade-In &amp; Upgrade</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex-1 leading-relaxed">
                  Use your current vehicle as part or full deposit toward your next car upgrade.
                </p>
                <Button
                  className="w-full bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-600 text-white font-bold rounded-xl h-10 text-xs"
                  onClick={() => navigate("/trade-in")}
                >
                  Value Your Car
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-2xl flex flex-col">
              <div className="relative h-40 bg-slate-900 overflow-hidden">
                <img
                  src="/home im.png"
                  alt="Car Rentals"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-85"
                />
                <Badge className="absolute top-3 left-3 bg-sky-600 text-white border-none text-xs font-bold">
                  Daily &amp; Executive Hire
                </Badge>
              </div>
              <div className="p-5 flex flex-col flex-1 space-y-2.5">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Car Rentals</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex-1 leading-relaxed">
                  Need a reliable car for business, events, or personal travel? Rent from our clean fleet.
                </p>
                <Button
                  className="w-full bg-slate-900 dark:bg-sky-600 hover:bg-sky-600 text-white font-bold rounded-xl h-10 text-xs"
                  onClick={() => navigate("/rentals")}
                >
                  View Rental Fleet
                </Button>
              </div>
            </Card>
          </div>

          {/* Partner Banks Strip */}
          <div className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-red">Banking Financing Partners</p>
              <h3 className="text-xl sm:text-2xl font-extrabold">
                Approved Financing With Kenya&apos;s Leading Banks
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Up to 90% financing for employed applicants and up to 80% for business owners—fast 48-hour approvals.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {PARTNER_BANKS.map((bank) => (
                  <span
                    key={bank}
                    className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-white"
                  >
                    {bank}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Button
                size="lg"
                className="bg-brand-red hover:bg-brand-red/90 text-white font-bold rounded-xl h-12 px-7"
                onClick={() => navigate("/asset-finance")}
              >
                Apply for Bank Financing
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Brands We Stock */}
      <section className="py-12 bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 space-y-6">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Top Brands Available in Stock &amp; Direct Import
          </p>
          <BrandMarquee />
        </div>
      </section>

      {/* 7. TRUST SIGNALS + REVIEWS */}
      <section className="py-16 md:py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-6xl space-y-12">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Clock, title: "7 Working Days Delivery", desc: "Reliable doorstep delivery across Kenya once your order is confirmed." },
              { icon: BellRing, title: "Live Tracking", desc: "Real-time updates on registration, logbook, plates, and dispatch." },
              { icon: MapPin, title: "All 47 Counties", desc: "From Nairobi & Mombasa to Kisumu, Eldoret, Nakuru, and beyond." },
            ].map((trust, i) => (
              <Card key={i} className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-start gap-4">
                <div className="h-11 w-11 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center shrink-0">
                  <trust.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{trust.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{trust.desc}</p>
                </div>
              </Card>
            ))}
          </div>

          <div className="space-y-4">
            <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-red">Real Customer Witnesses</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                First Cars, Upgrades &amp; Happy Doorstep Deliveries
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Hear from real drivers across Kenya about our customer service, financing, and after-sales care.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CUSTOMER_WITNESSES.map((w, i) => (
                <Card key={i} className="overflow-hidden bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col shadow-sm hover:shadow-xl transition-all">
                  <div className="relative h-52 bg-slate-900 overflow-hidden">
                    <img
                      src={w.image}
                      alt={`${w.name} - ${w.tag}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                    <Badge className="absolute top-3 left-3 bg-slate-950/85 text-white border border-white/15 text-[11px] font-bold">
                      {w.tag}
                    </Badge>
                  </div>
                  <div className="p-5 flex flex-col flex-1 space-y-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-brand-red text-brand-red" />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                      &ldquo;{w.quote}&rdquo;
                    </p>
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{w.name}</p>
                      <p className="text-xs font-semibold text-brand-red">{w.location}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="py-16 bg-slate-950 text-white border-t-4 border-brand-red">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Ready to Buy Your Car From Home?
          </h2>
          <p className="text-slate-300 text-base max-w-2xl mx-auto">
            Order for yourself or surprise someone special in Kenya. We handle the paperwork and deliver to the doorstep in 7 working days.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button
              size="lg"
              className="rounded-xl h-12 sm:h-14 px-8 bg-brand-red hover:bg-brand-red/90 text-white font-bold text-sm shadow-xl"
              onClick={() => navigate("/catalogue")}
            >
              Browse Cars
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              className="rounded-xl h-12 sm:h-14 px-8 bg-[#25D366] hover:bg-[#20ba54] text-white font-bold text-sm shadow-xl"
              asChild
            >
              <a
                href="https://wa.me/254722827458?text=Hello%20Justice%20Ultimate%20Automobiles,%20I%20would%20like%20to%20order%20a%20car%20for%20delivery."
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Contact Us on WhatsApp
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-xl h-12 sm:h-14 px-8 border-white/30 bg-white/10 hover:bg-white hover:text-slate-900 text-white font-bold text-sm"
              onClick={() => navigate("/contact")}
            >
              <Phone className="mr-2 h-4 w-4" />
              Contact Page
            </Button>
          </div>
        </div>
      </section>

      <QuickViewModal
        open={quickViewOpen}
        onOpenChange={setQuickViewOpen}
        car={selectedCar}
      />
    </div>
  );
};

export default Home;

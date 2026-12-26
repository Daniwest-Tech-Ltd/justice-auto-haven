import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ChevronLeft, ChevronRight, Phone, ArrowLeft, Download, ShieldCheck,
  Gauge, Settings, Zap, Calendar, Wallet, CheckCircle2, ArrowRight,
  MapPin, Heart, CreditCard, RefreshCw, Truck, Maximize2, Fuel
} from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";
import { useToast } from "@/hooks/use-toast";
import { downloadImageWithWatermark } from "@/lib/watermark";
import { trackVehicleView } from "@/hooks/useVehicleAnalytics";
import { useAuth } from "@/hooks/useAuth";
import ContactExpertModal from "@/components/ContactExpertModal";
import QuickViewModal from "@/components/QuickViewModal";
import FullscreenImageViewer from "@/components/FullscreenImageViewer";
import { CarCard } from "@/components/CarCard";
import SEO from "@/components/SEO";

interface Car {
  id: string;
  stock_id: string | null;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: string | null;
  fuel_type: string | null;
  transmission: string | null;
  engine: string | null;
  drive_type: string | null;
  color: string | null;
  vin?: string | null;
  description: string | null;
  status: string | null;
  images: any;
  available_colors?: string[] | null;
  units_available?: number | null;
  yard_location?: string | null;
  is_featured?: boolean | null;
  created_at?: string | null;
}

const PARTNER_BANKS = ["Kingdom Bank", "Absa Bank", "I&M Bank", "KCB Bank", "NCBA Bank", "Co-operative Bank"];

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [similarCars, setSimilarCars] = useState<Car[]>([]);
  const [recommendedCars, setRecommendedCars] = useState<Car[]>([]);
  const [sameModelCars, setSameModelCars] = useState<Car[]>([]);
  const [expertModalOpen, setExpertModalOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedQuickCar, setSelectedQuickCar] = useState<any>(null);
  const [fullscreen, setFullscreen] = useState<{ images: string[]; title: string } | null>(null);

  useEffect(() => {
    setCurrentImageIndex(0);
    fetchCarDetails();
    loadWishlist();
  }, [id, user]);

  const loadWishlist = async () => {
    if (user) {
      const { data } = await supabase.from("wishlist").select("car_id").eq("user_id", user.id);
      setWishlist(data?.map((w) => w.car_id) || []);
    } else {
      setWishlist(JSON.parse(localStorage.getItem("wishlist") || "[]"));
    }
  };

  const toggleWishlist = useCallback(async (e: React.MouseEvent, carId: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (wishlist.includes(carId)) {
        if (user) await supabase.from("wishlist").delete().eq("user_id", user.id).eq("car_id", carId);
        else {
          const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
          localStorage.setItem("wishlist", JSON.stringify(local.filter((itemId: string) => itemId !== carId)));
        }
        setWishlist((prev) => prev.filter((itemId) => itemId !== carId));
        toast({ title: "Removed from wishlist" });
      } else {
        if (user) await supabase.from("wishlist").insert({ user_id: user.id, car_id: carId });
        else {
          const local = JSON.parse(localStorage.getItem("wishlist") || "[]");
          localStorage.setItem("wishlist", JSON.stringify([...local, carId]));
        }
        setWishlist((prev) => [...prev, carId]);
        toast({ title: "Added to wishlist" });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  }, [user, wishlist, toast]);

  useEffect(() => {
    if (car?.id) {
      trackVehicleView(car.id, user?.id);
    }
  }, [car?.id, user?.id]);

  const fetchCarDetails = async () => {
    try {
      setLoading(true);
      let query = supabase.from("cars").select("*");
      const isUUID = id && id.length >= 32 && id.includes("-");
      if (isUUID) {
        query = query.eq("id", id);
      } else {
        query = query.eq("stock_id", id);
      }

      const { data: rows, error } = await query.limit(1);
      const data = rows && rows.length > 0 ? rows[0] : null;

      if (error) throw error;

      if (!data) {
        toast({
          title: "Car not found",
          description: "This vehicle is no longer available",
          variant: "destructive",
        });
        navigate("/catalogue");
        return;
      }

      setCar(data);

      const [{ data: sameModel }, { data: similar }, { data: recommended }] = await Promise.all([
        supabase
          .from("cars")
          .select("*")
          .eq("make", data.make)
          .eq("model", data.model)
          .neq("id", data.id)
          .eq("status", "available")
          .limit(4),
        supabase
          .from("cars")
          .select("*")
          .eq("make", data.make)
          .neq("model", data.model)
          .neq("id", data.id)
          .eq("status", "available")
          .limit(4),
        supabase
          .from("cars")
          .select("*")
          .neq("make", data.make)
          .eq("status", "available")
          .limit(4),
      ]);

      setSameModelCars(sameModel || []);
      setSimilarCars(similar || []);
      setRecommendedCars(recommended || []);
    } catch (error) {
      console.error("Error fetching car:", error);
      toast({
        title: "Error",
        description: "Failed to load car details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getImages = (item: any): string[] => {
    if (item?.main_images) {
      if (Array.isArray(item.main_images) && item.main_images.length > 0) return item.main_images;
      if (typeof item.main_images === "string") {
        try {
          const parsed = JSON.parse(item.main_images);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {}
      }
    }
    if (item?.images) {
      if (Array.isArray(item.images)) return item.images;
      if (typeof item.images === "string") {
        try {
          return JSON.parse(item.images);
        } catch {
          return [item.images];
        }
      }
    }
    return [];
  };

  const handleQuickView = useCallback((_e: React.MouseEvent, c: any) => {
    setSelectedQuickCar(c);
    setQuickViewOpen(true);
  }, []);

  const handleZoom = useCallback((imgs: string[], title: string) => {
    setFullscreen({ images: imgs, title });
  }, []);

  const handleDownloadImage = async () => {
    if (!car) return;
    const imgs = getImages(car);
    const current = imgs[currentImageIndex];
    if (!current) return;
    try {
      await downloadImageWithWatermark(
        current,
        { make: car.make, model: car.model, year: car.year },
        `${car.stock_id || car.id}_image_${currentImageIndex + 1}.jpg`
      );
      toast({ title: "Image Downloaded", description: "Saved with Justice Ultimate Automobiles watermark." });
    } catch {
      toast({ title: "Download Failed", description: "Could not download image. Please try again.", variant: "destructive" });
    }
  };

  if (loading) return <LoadingScreen />;
  if (!car) return null;

  const images = getImages(car);
  const currentImage = images[currentImageIndex] || "/placeholder.svg";
  const stockCode = car.stock_id || car.id.slice(0, 8).toUpperCase();
  const yardName = car.yard_location?.split(",")[0] || "Westlands, Nairobi";
  const whatsappLink = `https://wa.me/254722827458?text=${encodeURIComponent(
    `Hello Justice Ultimate Automobiles, I'd like more details on the ${car.year} ${car.make} ${car.model} (Price: KSh ${car.price.toLocaleString()}). Please share the VIN, verified mileage, car registration status, and options to book a viewing, visit your showroom, or arrange doorstep delivery.`
  )}`;

  const employedDeposit = Math.round(car.price * 0.1);
  const employedMonthly = Math.round((car.price * 0.9) / 48);
  const lipaMdogoWeekly = Math.round(employedMonthly / 4);
  const descriptionLines = car.description
    ? car.description
        .split(/\r?\n|•/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  const carTitle = `${car.year} ${car.make} ${car.model} for Sale | Justice Ultimate Automobiles`;
  const carPrice = car.price.toLocaleString();
  const seoDescription = `Buy this ${car.year} ${car.make} ${car.model} for KSh ${carPrice} at Justice Ultimate Automobiles. ${car.engine || ""} ${car.transmission || ""} ${car.fuel_type || ""}. Up to 90% asset financing, Lipa Mdogo Mdogo, trade-in & 7-day countrywide delivery.`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${car.year} ${car.make} ${car.model}`,
    brand: { "@type": "Brand", name: car.make },
    model: car.model,
    vehicleModelDate: car.year.toString(),
    itemCondition: "https://schema.org/UsedCondition",
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: car.mileage ? parseInt(car.mileage.replace(/\D/g, "")) || 0 : 0,
      unitCode: "KMT",
    },
    vehicleIdentificationNumber: stockCode,
    image: images[0] || "https://www.justiceultimateautomobiles.com/images/company-logo.png",
    description: seoDescription,
    offers: {
      "@type": "Offer",
      price: car.price,
      priceCurrency: "KES",
      availability: car.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "AutoDealer", name: "Justice Ultimate Automobiles" },
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-brand-red selection:text-white font-sans antialiased overflow-x-hidden text-slate-900 dark:text-slate-100 pb-20">
      <SEO
        title={carTitle}
        description={seoDescription}
        keywords={`${car.make} for sale Kenya, ${car.model} price Nairobi, Lipa Mdogo Mdogo ${car.make}`}
        image={images[0]}
        url={window.location.href}
      />

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>

      <div className="container max-w-7xl mx-auto px-4 pt-6 sm:pt-8 space-y-10">
        {/* Top Navigation & Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-brand-red transition-colors">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/catalogue" className="hover:text-brand-red transition-colors">Catalogue</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-900 dark:text-white font-semibold truncate max-w-[200px] sm:max-w-none">
              {car.year} {car.make} {car.model}
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/catalogue")}
            className="rounded-xl border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs h-9 px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Back to Catalogue
          </Button>
        </div>

        {/* Vehicle Title Header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {car.status === "sold" ? (
                <Badge className="bg-red-600 text-white border-none text-xs font-bold">Sold Out</Badge>
              ) : (
                <Badge className="bg-emerald-600 text-white border-none text-xs font-bold">In Stock</Badge>
              )}
              <Badge variant="outline" className="border-slate-300 dark:border-slate-700 text-xs font-semibold">
                Stock #{stockCode}
              </Badge>
              <Badge variant="outline" className="border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1">
                <MapPin className="h-3 w-3 text-brand-red" />
                {yardName}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {car.year} {car.make} {car.model}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={(e) => toggleWishlist(e, car.id)}
              className={`rounded-xl h-11 px-4 font-bold text-xs ${
                wishlist.includes(car.id)
                  ? "border-brand-red text-brand-red bg-brand-red/5"
                  : "border-slate-300 dark:border-slate-700"
              }`}
            >
              <Heart className={`h-4 w-4 mr-1.5 ${wishlist.includes(car.id) ? "fill-brand-red text-brand-red" : ""}`} />
              {wishlist.includes(car.id) ? "Saved" : "Save Car"}
            </Button>
            <Button
              variant="outline"
              onClick={handleDownloadImage}
              className="rounded-xl h-11 px-4 border-slate-300 dark:border-slate-700 font-bold text-xs"
            >
              <Download className="h-4 w-4 mr-1.5" />
              Save Photo
            </Button>
          </div>
        </div>

        {/* Main Gallery + Pricing & Financing Column */}
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* LEFT: Gallery (Span 7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative group rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md">
              <div
                className="aspect-[16/10] relative cursor-zoom-in"
                onClick={() => handleZoom(images, `${car.year} ${car.make} ${car.model}`)}
              >
                <img
                  src={currentImage}
                  alt={`${car.year} ${car.make} ${car.model}`}
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleZoom(images, `${car.year} ${car.make} ${car.model}`);
                  }}
                  aria-label="Fullscreen view"
                  className="absolute top-3 right-3 h-9 w-9 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center transition-colors z-20"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-slate-950/60 hover:bg-slate-950 text-white flex items-center justify-center transition-all z-20"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex((prev) => (prev + 1) % images.length);
                      }}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-slate-950/60 hover:bg-slate-950 text-white flex items-center justify-center transition-all z-20"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                <div className="absolute bottom-3 left-3 bg-slate-950/75 text-white text-xs font-bold px-3 py-1 rounded-lg">
                  {currentImageIndex + 1} / {images.length || 1}
                </div>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`relative w-20 sm:w-24 aspect-[4/3] shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                      idx === currentImageIndex
                        ? "border-brand-red shadow-md"
                        : "border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={img} loading="lazy" decoding="async" alt={`View ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Quick 4-Card Spec Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { label: "Year", val: car.year, icon: Calendar, color: "text-brand-red" },
                { label: "Mileage", val: car.mileage || "0 km", icon: Gauge, color: "text-sky-500" },
                { label: "Transmission", val: car.transmission || "Automatic", icon: Settings, color: "text-emerald-500" },
                { label: "Fuel Type", val: car.fuel_type || "Petrol", icon: Fuel, color: "text-amber-500" },
              ].map((item, i) => (
                <Card key={i} className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-4 rounded-xl text-center space-y-1">
                  <item.icon className={`h-5 w-5 mx-auto ${item.color}`} />
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{item.val}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* RIGHT: Price, Lipa Mdogo Mdogo, Asset Financing & Trade-In (Span 5) */}
          <div className="lg:col-span-5 space-y-5">
            <Card className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-brand-red" />
                  Cash Price
                </span>
                <Badge className="bg-emerald-600 text-white border-none text-[11px] font-bold">
                  150-Point Inspected
                </Badge>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold text-slate-400">KSh</span>
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {carPrice}
                </span>
              </div>

              {/* 3 Clear Payment Tiles: Deposit Amount, Monthly Installment & Lipa Mdogo Mdogo */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-white/10 border border-white/15 rounded-xl p-3 text-center space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Deposit Amount
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-white whitespace-nowrap">
                    KSh {employedDeposit.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-300">10% Employed • 20% Biz</p>
                </div>

                <div className="bg-white/10 border border-white/15 rounded-xl p-3 text-center space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    Monthly Installment
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-white whitespace-nowrap">
                    KSh {employedMonthly.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-300">Per Month (48 Mos)</p>
                </div>

                <div className="bg-emerald-500/15 border border-emerald-400/35 rounded-xl p-3 text-center space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Lipa Mdogo Mdogo
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-emerald-300 whitespace-nowrap">
                    KSh {lipaMdogoWeekly.toLocaleString()}/wk
                  </p>
                  <p className="text-[10px] text-slate-200">Flexible Plan</p>
                </div>
              </div>

              {/* Small Note Tile Pointing to WhatsApp Icon (Number Hidden in Background) */}
              <div className="bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-3.5 flex items-center justify-between gap-3 group/wa hover:bg-emerald-500/15 transition-colors">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    Need VIN, mileage, registration, viewing or delivery?
                  </p>
                  <p className="text-[11px] text-emerald-200/90 flex items-center gap-1">
                    <span>Tap the WhatsApp icon for instant vehicle details</span>
                    <ArrowRight className="h-3 w-3 text-emerald-400 group-hover/wa:translate-x-1 transition-transform shrink-0" />
                  </p>
                </div>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Get VIN, mileage, registration, book viewing or delivery on WhatsApp"
                  aria-label="Inquire on WhatsApp"
                  className="h-11 w-11 rounded-full overflow-hidden shrink-0 ring-2 ring-emerald-400/70 shadow-lg transition-all duration-300 hover:scale-110 hover:ring-emerald-300 hover:shadow-[0_0_20px_rgba(37,211,102,0.65)] active:scale-95"
                >
                  <img
                    src="/images/wicon.jfif"
                    alt="WhatsApp"
                    className="h-full w-full object-cover"
                  />
                </a>
              </div>

              {/* Primary Customer Conversion CTAs */}
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    className="h-11 bg-brand-red hover:bg-brand-red/90 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
                    onClick={() => navigate("/asset-finance")}
                  >
                    <CreditCard className="h-4 w-4" />
                    Apply Financing
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 border-white/25 bg-white/10 hover:bg-white hover:text-slate-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
                    onClick={() => navigate("/trade-in")}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Trade-In Car
                  </Button>
                </div>

                <Button
                  variant="outline"
                  className="w-full h-10 border-white/20 bg-transparent hover:bg-white/10 text-white font-semibold text-xs rounded-xl"
                  onClick={() => navigate("/appoint")}
                >
                  Book Yard Viewing / Showroom Visit
                </Button>
              </div>

              {/* Countrywide Delivery & Paperwork Assurance */}
              <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-red shrink-0" />
                  <span>Countrywide doorstep delivery in <strong className="text-white">7 working days</strong> (Kenya &amp; Diaspora orders).</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>NTSA registration, logbook &amp; number plates handled end-to-end.</span>
                </div>
              </div>
            </Card>

            {/* Quick Vehicle Summary Card */}
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Vehicle Specifications</h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {[
                  { label: "Engine", val: car.engine || "N/A" },
                  { label: "Drive Type", val: car.drive_type || "2WD" },
                  { label: "Color", val: car.color || "Standard" },
                  { label: "Steering", val: "Right-Hand Drive" },
                  { label: "Location", val: yardName },
                ].map((detail, i) => (
                  <div key={i} className="py-2.5 flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">{detail.label}</span>
                    <span className="text-slate-900 dark:text-white font-bold">{detail.val}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Description & Banking Partners Strip */}
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                About This {car.year} {car.make} {car.model}
              </h2>
              <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                Verified Listing
              </Badge>
            </div>

            {descriptionLines.length > 1 ? (
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {descriptionLines.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {car.description ||
                  `Clean ${car.year} ${car.make} ${car.model} featuring a reliable ${car.engine || "performance"} engine and smooth ${car.transmission || "automatic"} transmission. Inspected through our 150-point quality audit and ready for cash purchase, Lipa Mdogo Mdogo financing, trade-in upgrade, or 7-day countrywide doorstep delivery.`}
              </p>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Want full inspection sheet, VIN, registration details, or to schedule a visit?
              </p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                title="Ask on WhatsApp"
                aria-label="Ask for full vehicle details on WhatsApp"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:scale-105 transition-transform"
              >
                <img src="/images/wicon.jfif" alt="WhatsApp" className="h-5 w-5 rounded-full object-cover" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </Card>

          <Card className="lg:col-span-5 bg-slate-900 text-white border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-red">Banking &amp; Trade-In Partners</p>
              <h3 className="text-lg font-extrabold">Finance Through Leading Kenyan Banks</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {PARTNER_BANKS.map((bank) => (
                <span key={bank} className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-xs font-semibold">
                  {bank}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Use your current car as a trade-in deposit toward this vehicle.</span>
            </div>
          </Card>
        </div>

        {/* More Options - Same Model */}
        {sameModelCars.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                More {car.make} {car.model} Options
              </h2>
              <Button variant="link" onClick={() => navigate(`/catalogue?search=${encodeURIComponent(car.model)}`)} className="text-brand-red font-bold text-xs p-0">
                View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {sameModelCars.map((smCar) => (
                <CarCard
                  key={smCar.id}
                  car={smCar}
                  isWhitelisted={wishlist.includes(smCar.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickView={handleQuickView}
                  onZoom={handleZoom}
                />
              ))}
            </div>
          </section>
        )}

        {/* Similar Cars - Same Brand */}
        {similarCars.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                Similar {car.make} Vehicles
              </h2>
              <Button variant="link" onClick={() => navigate(`/catalogue?brand=${encodeURIComponent(car.make)}`)} className="text-brand-red font-bold text-xs p-0">
                All {car.make} <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarCars.map((similarCar) => (
                <CarCard
                  key={similarCar.id}
                  car={similarCar}
                  isWhitelisted={wishlist.includes(similarCar.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickView={handleQuickView}
                  onZoom={handleZoom}
                />
              ))}
            </div>
          </section>
        )}

        {/* You May Also Like */}
        {recommendedCars.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                You May Also Like
              </h2>
              <Button variant="link" onClick={() => navigate("/catalogue")} className="text-brand-red font-bold text-xs p-0">
                Browse All <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedCars.map((recCar) => (
                <CarCard
                  key={recCar.id}
                  car={recCar}
                  isWhitelisted={wishlist.includes(recCar.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickView={handleQuickView}
                  onZoom={handleZoom}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <ContactExpertModal
        open={expertModalOpen}
        onOpenChange={setExpertModalOpen}
        carInfo={`${car.year} ${car.make} ${car.model}`}
        carId={car.id}
      />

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

export default CarDetails;

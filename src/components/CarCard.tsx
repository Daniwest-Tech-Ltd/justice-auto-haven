import { memo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MapPin, ChevronLeft, ChevronRight, ArrowRight, Eye } from "lucide-react";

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
  is_featured?: boolean | null;
  created_at?: string | null;
  yard_location?: string | null;
  units_available?: number | null;
}

export const CarCard = memo(({ car, isWhitelisted, onToggleWishlist, onQuickView, onZoom }: {
  car: Car;
  isWhitelisted: boolean;
  onToggleWishlist: (e: React.MouseEvent, id: string) => void;
  onQuickView: (e: React.MouseEvent, car: Car) => void;
  onZoom?: (images: string[], title: string) => void;
}) => {
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const getImages = (item: any): string[] => {
    const imageSources = [item.main_images, item.images, item.additional_images].flatMap((source) => {
      if (!source) return [];
      try {
        const parsed = typeof source === "string" ? JSON.parse(source) : source;
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    });

    const validImages = Array.from(
      new Set(imageSources.filter((src): src is string => typeof src === "string" && src.trim().length > 0))
    );

    return validImages.length > 0 ? validImages : ["/placeholder.svg"];
  };

  const images = getImages(car);

  useEffect(() => {
    if (!isHovered || images.length <= 1) return;

    const timer = window.setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % images.length);
    }, 1800);

    return () => window.clearInterval(timer);
  }, [isHovered, images.length]);

  const nextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev + 1) % images.length);
  };

  const prevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleZoom = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onZoom) {
      onZoom(images, `${car.make} ${car.model}`);
    } else {
      navigate(`/car/${car.id}`);
    }
  };

  const whatsappLink = `https://wa.me/254722827458?text=${encodeURIComponent(
    `Hello Justice Ultimate Automobiles, I'm interested in the ${car.year} ${car.make} ${car.model} (Price: KSh ${car.price?.toLocaleString()}). Is it still available, and what are the Lipa Mdogo Mdogo / financing options?`
  )}`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full group border border-slate-200 dark:border-slate-800">
      {/* Image Container */}
      <div
        className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800"
        onClick={handleZoom}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <img
          src={images[currentIdx]}
          alt={`${car.year} ${car.make} ${car.model}`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Badge className="bg-white/95 text-slate-900 border-none rounded-full px-3 py-1 font-bold shadow text-xs">
            {car.year}
          </Badge>
          {car.status === "sold" ? (
            <Badge className="bg-red-600 text-white border-none rounded-full px-3 py-1 font-bold shadow text-[11px]">
              Sold Out
            </Badge>
          ) : (
            <Badge className="bg-emerald-600/95 text-white border-none rounded-full px-3 py-1 font-bold shadow text-[11px] flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              In Stock
            </Badge>
          )}
        </div>

        {/* Top Right Action Icons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            onClick={(e) => onToggleWishlist(e, car.id)}
            aria-label="Save to wishlist"
            className={`h-8 w-8 rounded-full flex items-center justify-center transition-all shadow backdrop-blur-md ${
              isWhitelisted
                ? "bg-brand-red text-white"
                : "bg-slate-950/60 text-white hover:bg-white hover:text-slate-900"
            }`}
          >
            <Heart className={`h-4 w-4 ${isWhitelisted ? "fill-white" : ""}`} />
          </button>
          <button
            onClick={(e) => onQuickView(e, car)}
            aria-label="Quick view"
            title="Quick View"
            className="h-8 w-8 rounded-full bg-slate-950/60 text-white hover:bg-white hover:text-slate-900 flex items-center justify-center transition-all shadow backdrop-blur-md"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom Location & Image Counter */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="bg-slate-950/70 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-md flex items-center gap-1">
            <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
            <span className="truncate max-w-[120px]">{car.yard_location?.split(",")[0] || "Nairobi"}</span>
          </div>
          {images.length > 1 && (
            <div className="bg-slate-950/70 backdrop-blur-md text-white text-[11px] font-semibold px-2 py-0.5 rounded-md">
              {currentIdx + 1}/{images.length}
            </div>
          )}
        </div>

        {/* Nav Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImg}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-slate-950/50 hover:bg-slate-950/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextImg}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-slate-950/50 hover:bg-slate-950/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 space-y-3.5 text-slate-900 dark:text-slate-100">
        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {images.slice(0, 4).map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrentIdx(i)}
                className={`h-9 w-12 rounded-md overflow-hidden border-2 transition-all shrink-0 ${
                  currentIdx === i ? "border-brand-red" : "border-slate-200 dark:border-slate-700 opacity-75 hover:opacity-100"
                }`}
              >
                <img src={img} loading="lazy" decoding="async" className="h-full w-full object-cover" alt="" />
              </button>
            ))}
          </div>
        )}

        {/* Title & Price */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                onClick={() => navigate(`/car/${car.id}`)}
                className="text-base font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-1 cursor-pointer group-hover:text-brand-red transition-colors"
              >
                {car.make} {car.model}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <p className="text-base sm:text-lg font-extrabold text-brand-red leading-tight whitespace-nowrap">
                KSh {car.price?.toLocaleString()}
              </p>
              <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                Lipa Mdogo Mdogo
              </p>
            </div>
          </div>
        </div>

        {/* Clean Spec Chips */}
        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
          <div className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md truncate">
            {car.mileage || "0 km"}
          </div>
          <div className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md truncate">
            {car.transmission || "Automatic"}
          </div>
          <div className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md truncate">
            {car.engine || "N/A"}
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 px-2.5 py-1 rounded-md truncate">
            {car.fuel_type || "Petrol"}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-1 grid grid-cols-2 gap-2 mt-auto">
          <Button
            className="w-full bg-[#25D366] hover:bg-[#20ba54] text-white font-bold rounded-xl h-10 text-xs shadow-sm flex items-center justify-center gap-1.5 border-none px-2"
            asChild
          >
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <img
                src="/images/wicon.jfif"
                alt="WhatsApp"
                className="h-4 w-4 rounded-full object-cover shrink-0"
              />
              <span>Inquire Price</span>
            </a>
          </Button>
          <Button
            className="w-full bg-slate-900 dark:bg-brand-red hover:bg-brand-red dark:hover:bg-brand-red/90 text-white font-bold rounded-xl h-10 text-xs transition-colors flex items-center justify-center gap-1 px-2"
            onClick={() => navigate(`/car/${car.id}`)}
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Button>
        </div>
      </div>
    </div>
  );
});

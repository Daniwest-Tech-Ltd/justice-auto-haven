import { useEffect, useState } from "react";
import { ShieldCheck, Truck, CreditCard, Phone, Mail, MapPin } from "lucide-react";
import logo from "@/assets/logo.png";

const LoadingScreen = () => {
  const [statusIndex, setStatusIndex] = useState(0);
  const messages = [
    "Loading verified vehicles...",
    "Checking latest financing & Lipa Mdogo Mdogo deals...",
    "Preparing your showroom experience...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % messages.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950 text-white p-4 select-none overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900/95 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl text-center space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-3">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-white/5 border border-white/10 p-2.5 flex items-center justify-center shadow-lg">
            <img src={logo} alt="Justice Ultimate Automobiles" className="h-full w-full object-contain" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Justice Ultimate <span className="text-brand-red">Automobiles</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-300">
              Kenya&apos;s Trusted Car Importer, Dealer &amp; Financing Partner
            </p>
          </div>
        </div>

        {/* Trust & Marketing Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-200">150-Point Inspected</span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <CreditCard className="h-4 w-4 text-brand-red shrink-0" />
            <span className="text-xs font-semibold text-slate-200">Up to 90% Financing</span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <Truck className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-200">7-Day Delivery</span>
          </div>
        </div>

        {/* Clean Progress Bar */}
        <div className="space-y-2.5 max-w-xs mx-auto">
          <div className="relative h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-brand-red animate-loading-bar w-1/2 rounded-full" />
          </div>
          <p className="text-xs font-medium text-slate-300">{messages[statusIndex]}</p>
        </div>

        {/* Clear Contact Details */}
        <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-slate-300">
          <p className="font-bold text-white">Need immediate assistance? Contact us anytime:</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            <a href="tel:+254722827458" className="inline-flex items-center gap-1.5 hover:text-white">
              <Phone className="h-3.5 w-3.5 text-brand-red" />
              +254 722 827 458
            </a>
            <a href="tel:+254751555544" className="inline-flex items-center gap-1.5 hover:text-white">
              <Phone className="h-3.5 w-3.5 text-brand-red" />
              +254 751 555 544
            </a>
            <a
              href="https://wa.me/254701460110"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <img src="/images/wicon.jfif" alt="WhatsApp" className="h-4 w-4 rounded-full object-cover" />
              WhatsApp
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-brand-red" />
              info@justiceultimateautomobiles.com
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              Mpesi Lane 11, Westlands, Nairobi
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes loading-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-loading-bar {
          animation: loading-bar 1.3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;

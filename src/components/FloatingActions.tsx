import { useState, useEffect } from "react";
import { ArrowUp, Share2, Facebook, Instagram, Youtube, Twitter, MessageCircle, X } from "lucide-react";
import { Button } from "./ui/button";

const FloatingActions = () => {
  const [isVisible, setIsOpen] = useState(false);
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      if (window.scrollY > 50) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };

    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const socialLinks = [
    { icon: Facebook, href: "https://www.facebook.com/justiceultimateautomobiles", label: "Facebook" },
    { icon: Instagram, href: "https://www.instagram.com/justiceultimateautomobiles", label: "Instagram" },
    { icon: Youtube, href: "https://www.youtube.com/@justiceultimateautomobiles", label: "YouTube" },
    { icon: Twitter, href: "https://twitter.com/justiceultimate", label: "Twitter" },
    { icon: MessageCircle, href: "https://wa.me/254722827458", label: "WhatsApp" },
  ];

  return (
    <div className="fixed bottom-20 right-4 z-[9999] flex flex-col items-center gap-2 pointer-events-none">
      <style>{`
        @keyframes bounce-up-down {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .animate-bounce-up-down {
          animation: bounce-up-down 2s infinite ease-in-out;
        }
      `}</style>

      {/* Scroll to Top Button - Compact */}
      <div className={`transition-all duration-500 transform pointer-events-auto ${showScroll ? 'scale-100 opacity-100 translate-y-0' : 'scale-0 opacity-0 translate-y-6 pointer-events-none'}`}>
        <Button
          size="icon"
          onClick={scrollToTop}
          className="h-9 w-9 rounded-full bg-gradient-to-br from-[#FFD700] via-[#B8860B] to-[#FFD700] text-white shadow-md border-none animate-bounce-up-down hover:brightness-110 transition-all active:scale-95 group relative overflow-hidden"
          title="Return to Top"
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <ArrowUp className="h-4 w-4 drop-shadow" />
        </Button>
      </div>

      {/* Share Container */}
      <div className="relative pointer-events-auto flex flex-col items-center gap-2">
        {isVisible && (
          <div className="absolute right-full mr-3 bottom-0 flex flex-col gap-2 p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 animate-in slide-in-from-right-4 fade-in duration-300 min-w-[44px]">
             <p className="text-[8px] font-black uppercase tracking-[0.2em] text-brand-red text-center pb-1.5 border-b border-slate-100 dark:border-slate-800">Direct</p>
             {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="h-8 w-8 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-red hover:text-white transition-all flex items-center justify-center group/item shadow-sm active:scale-90"
                  title={social.label}
                >
                   <social.icon className="h-4 w-4 transition-transform group-hover/item:scale-110" />
                </a>
             ))}
          </div>
        )}
        <div className="pointer-events-auto group relative">
          <a
            href="https://wa.me/254722827458?text=Hello%20Justice%20Ultimate%20Automobiles,%20I'm%20inquiring%20from%20your%20website"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp 0722827458"
            className="flex items-center justify-center h-9 w-9 rounded-full overflow-hidden shadow-md ring-1 ring-emerald-500/40 hover:scale-110 transition-transform duration-300 relative"
          >
            <img
              src="/images/wicon.jfif"
              alt="WhatsApp"
              className="h-full w-full object-cover"
            />
          </a>

          {/* Tooltip */}
          <div className="absolute top-1/2 -translate-y-1/2 right-[115%] w-max bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg shadow-xl border border-slate-700 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 pointer-events-none">
            Instant Response
          </div>
        </div>

        <Button
          size="icon"
          onClick={() => setIsOpen(!isVisible)}
          aria-label="Share"
          className={`h-9 w-9 rounded-full shadow-md transition-all duration-300 border ${isVisible ? 'bg-slate-900 text-white border-white/10 rotate-90' : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
        >
          {isVisible ? <X className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
};

export default FloatingActions;

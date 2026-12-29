import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Search, Clock, X, Headphones, Smartphone, Mail, Globe, ArrowRight, Shield, Download, Trophy, Activity, Send } from "lucide-react";
import BrandMarquee from "./BrandMarquee";
import ParticleNetwork from "./ParticleNetwork";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import logo from "@/assets/logo.png";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  getRecentSearches,
  addRecentSearch,
} from "@/lib/recentSearches";

const Footer = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [footerSearch, setFooterSearch] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>(() => getRecentSearches("catalogue"));

  const submitSearch = (term: string) => {
    const q = term.trim();
    if (q) {
      addRecentSearch(q, "catalogue");
    }
    navigate(q ? `/catalogue?search=${encodeURIComponent(q)}` : "/catalogue");
  };

  const handleFooterSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(footerSearch);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("mailing_list")
        .insert([{ email }]);

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Already Subscribed",
            description: "You are already on our mailing list.",
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "Successfully Subscribed",
          description: "You will now receive our car updates.",
        });
        setEmail("");
      }
    } catch (error: any) {
      toast({
        title: "Subscription Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <TooltipProvider>
    <footer className="bg-slate-900 border-t border-border relative z-10 overflow-hidden text-white dark:bg-slate-950">
      {/* Network Effect */}
      <div className="absolute inset-0 z-0 opacity-100 block">
        <ParticleNetwork />
      </div>

      <div className="relative pointer-events-auto z-10">
        {/* Background patterns */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, hsl(var(--foreground)) 1px, transparent 0)', backgroundSize: '40px 40px' }}
      />

      {/* Brand & Market Partners Strip */}
      <div className="border-b border-slate-800 bg-slate-950/60">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-10">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-red">Our Certifications</h3>
              <p className="text-2xl font-black tracking-tighter uppercase text-white">We Work With the Best</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="outline" className="px-5 py-2 border-brand-red/40 bg-brand-red/10 text-red-400 text-[10px] font-black uppercase tracking-widest">NTSA Verified</Badge>
              <Badge variant="outline" className="px-5 py-2 border-sky-500/40 bg-sky-500/10 text-sky-400 text-[10px] font-black uppercase tracking-widest">KRA Compliant</Badge>
              <Badge variant="outline" className="px-5 py-2 border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest">KEBS Certified</Badge>
            </div>
          </div>
          <BrandMarquee />
        </div>
      </div>

      {/* Main Professional Grid */}
        <div className="container mx-auto max-w-7xl px-4 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">

          {/* Brand Identity & Newsletter */}
          <div className="lg:col-span-4 space-y-8 lg:space-y-10">
            <div className="space-y-4">
              <Link to="/" className="flex items-center gap-3 group">
                <img src={logo} alt="Justice Ultimate" className="h-14 w-14 object-contain transition-transform duration-500 group-hover:scale-110" />
                <div className="flex flex-col">
                  <span className="text-2xl font-black tracking-tighter leading-none text-white">JUSTICE ULTIMATE</span>
                  <span className="text-[10px] font-black tracking-[0.5em] uppercase text-brand-red">Automobiles</span>
                </div>
              </Link>
              <p className="text-[11px] text-slate-300 leading-loose font-bold uppercase tracking-wider max-w-sm">
                Kenya's trusted car dealer. We import quality cars from Japan and Europe and offer easy financing and fast delivery.
              </p>
            </div>

            <div className="space-y-6">
              <form onSubmit={handleFooterSearch} className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-sky-400">Search for a Car</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-red" />
                    <Input
                      type="search"
                      placeholder="SEARCH BY MAKE OR MODEL..."
                      className="h-12 pl-12 rounded-sm bg-slate-800/80 border-slate-700 focus:border-brand-red/50 text-[10px] font-black uppercase tracking-widest text-white placeholder:text-slate-400"
                      value={footerSearch}
                      onChange={(e) => setFooterSearch(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="h-12 w-full sm:w-auto px-8 rounded-sm font-black text-[10px] uppercase tracking-[0.3em] bg-brand-red hover:bg-brand-red/90 shadow-xl transition-all text-white border-none">Query</Button>
                </div>
              </form>

              <form onSubmit={handleSubscribe} className="space-y-4 pt-6 border-t border-slate-800">
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-red">Join Our Mailing List</p>
                  <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest italic">
                    Subscribe for real-time car updates and arrivals.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-red" />
                    <Input
                      type="email"
                      placeholder="ENTER EMAIL FOR UPDATES..."
                      required
                      className="h-12 pl-12 rounded-sm bg-slate-800/80 border-slate-700 focus:border-brand-red/50 text-[10px] font-black uppercase tracking-widest text-white placeholder:text-slate-400"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <Button
                    disabled={loading}
                    type="submit"
                    className="h-12 w-full sm:w-auto px-6 rounded-sm font-black text-[10px] uppercase tracking-[0.3em] bg-slate-800 hover:bg-brand-red text-white shadow-xl transition-all duration-500 group border border-slate-700"
                  >
                    {loading ? "..." : <Send className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-8">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-red">Quick Links</h4>
            <ul className="space-y-4">
              {[
                { to: "/catalogue", label: "All Cars" },
                { to: "/asset-finance", label: "Car Loans" },
                { to: "/trade-in", label: "Exchange Your Car" },
                { to: "/motorbikes", label: "Motorbikes" },
                { to: "/videos", label: "Car Videos" },
                { to: "/market", label: "Market Intelligence" }
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-[11px] font-black text-slate-300 hover:text-brand-red transition-all flex items-center group uppercase tracking-widest">
                    <ArrowRight className="h-3 w-3 mr-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-brand-red" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Locations */}
          <div className="lg:col-span-2 space-y-8">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-red">Our Locations</h4>
            <ul className="space-y-4">
              {["Nairobi", "Mombasa", "Kisumu", "Eldoret", "Nyeri", "Kisii"].map((loc) => (
                <li key={loc}>
                  <Link to={`/catalogue?location=${loc}`} className="text-[11px] font-black text-slate-300 hover:text-brand-red transition-all flex items-center group uppercase tracking-widest">
                    <MapPin className="h-3 w-3 mr-2 text-slate-500 group-hover:text-brand-red transition-colors" />
                    {loc} Yard
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-4 space-y-10">
            <div className="bg-slate-950/70 p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-32 w-32 bg-brand-red/5 rounded-full blur-3xl pointer-events-none group-hover:bg-brand-red/10 transition-colors" />
              <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-red">Contact Us</h4>

              <div className="space-y-6">
                <a href="tel:+254722827458" className="flex items-center gap-5 group/item cursor-pointer">
                  <div className="h-12 w-12 rounded bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 shadow-sm group-hover/item:border-brand-red/50 group-hover/item:bg-brand-red/10 transition-all">
                    <Phone className="h-5 w-5 text-brand-red" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Call Us Anytime</p>
                    <p className="text-base font-black tracking-tighter text-white group-hover/item:text-brand-red transition-colors">+254 722 827 458</p>
                  </div>
                </a>

                <a href="mailto:info@justiceultimateautomobiles.com" className="flex items-center gap-5 group/item cursor-pointer">
                  <div className="h-12 w-12 rounded bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 shadow-sm group-hover/item:border-brand-red/50 group-hover/item:bg-brand-red/10 transition-all">
                    <Mail className="h-5 w-5 text-brand-red" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Email Us</p>
                    <p className="text-[11px] font-black uppercase tracking-tighter truncate max-w-[200px] text-white group-hover/item:text-brand-red transition-colors">info@justiceultimateautomobiles.com</p>
                  </div>
                </a>

                <a href="https://maps.app.goo.gl/7x51yn7VHwHfpEpV8" target="_blank" rel="noopener noreferrer" className="flex items-center gap-5 group/item cursor-pointer">
                  <div className="h-12 w-12 rounded bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 shadow-sm group-hover/item:border-brand-red/50 group-hover/item:bg-brand-red/10 transition-all">
                    <MapPin className="h-5 w-5 text-brand-red" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Our Office</p>
                    <p className="text-[11px] font-black uppercase tracking-tighter text-white group-hover/item:text-brand-red transition-colors">Westlands, Nairobi, Kenya</p>
                  </div>
                </a>
              </div>

              <div className="flex gap-4 pt-2">
                {[
                  { icon: Facebook, href: "https://www.facebook.com/justiceultimateautomobiles" },
                  { icon: Instagram, href: "https://www.instagram.com/justiceultimateautomobiles" },
                  { icon: Twitter, href: "https://twitter.com/justiceultimate" },
                  { icon: Youtube, href: "https://www.youtube.com/@justiceultimateautomobiles" }
                ].map((social, i) => (
                  <a key={i} href={social.href} target="_blank" rel="noreferrer" className="h-11 w-11 rounded bg-slate-900 text-slate-200 hover:bg-brand-red hover:text-white transition-all flex items-center justify-center border border-slate-700 shadow-sm group/social">
                    <social.icon className="h-4 w-4 transition-transform group-hover/social:scale-110" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Compliance & Mobile Bar */}
      <div className="border-t border-slate-800 bg-slate-950/50">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex flex-wrap justify-center lg:justify-start gap-x-8 sm:gap-x-10 gap-y-4 sm:gap-y-6">
              {[
                { label: "Our Story", path: "/about" },
                { label: "Terms of Use", path: "/terms" },
                { label: "Privacy Policy", path: "/privacy" },
                { label: "Help & Support", path: "/support" },
                { label: "Help Center", path: "/help-center" },
                { label: "Book Appointment", path: "/appoint" },
                { label: "Compliance", path: "/compliance-hub" },
                { label: "FAQs", path: "/faqs" }
              ].map((item) => (
                <Link key={item.label} to={item.path} className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 hover:text-brand-red transition-colors">
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="flex flex-col items-center lg:items-end gap-2 relative">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => window.open("https://loadly.io/justice-auto-app", "_blank")}
                  className="relative h-12 px-8 rounded-md bg-slate-900 text-white border-brand-red/50 hover:bg-brand-red hover:text-white transition-all gap-3 shadow-xl animate-vertical-bounce overflow-visible group"
                >
                  <Download className="h-5 w-5 text-brand-red group-hover:text-white transition-colors" />
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">v2.1.0 Mobile Download</span>

                  {/* Signal Effects */}
                  <span className="absolute inset-0 rounded-md animate-ping-slow border border-brand-red/30 pointer-events-none" />
                  <span className="absolute -inset-1 rounded-md animate-ping border border-brand-red/20 pointer-events-none" />
                </Button>
                <div className="flex items-center gap-2">
                   <p className="text-[9px] font-black text-brand-red italic tracking-[0.3em] uppercase">V 3.1.0 Status: Active</p>
                   <Trophy className="h-3 w-3 text-brand-red fill-brand-red animate-pulse" />
                </div>
              </div>

              <div className="flex flex-col items-center lg:items-end">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 italic flex items-center gap-1">
                   <Globe className="h-2.5 w-2.5" /> Powered by My World Africa
                </p>
                <div className="flex items-center gap-3">
                  <a href="https://myworldafric.vercel.app" target="_blank" rel="noopener noreferrer" className="group">
                     <p className="text-[11px] font-black text-white hover:text-brand-red transition-colors uppercase tracking-widest italic">My World Africa</p>
                     <div className="h-0.5 w-0 group-hover:w-full bg-brand-red transition-all duration-500" />
                  </a>
                  <a href="https://github.com/maishdan" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors" title="GitHub">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Companies Hub - Glassmorphism Integration */}
      <div className="bg-slate-950 py-6 border-t border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent opacity-30" />
        <div className="container mx-auto px-4 relative z-10 flex justify-center">
          <div className="p-4 px-8 rounded-2xl bg-slate-900/90 border border-white/10 shadow-2xl flex flex-col items-center gap-4 transition-all hover:border-brand-red/30 group">
             <div className="flex items-center gap-3">
                <div className="h-[1px] w-4 bg-slate-600" />
                <h4 className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-300 group-hover:text-brand-red transition-colors">Our Companies</h4>
                <div className="h-[1px] w-4 bg-slate-600" />
             </div>
                <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a href="https://www.justiceautomotive.co.ke" target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-all duration-500 opacity-85 hover:opacity-100">
                       <img src="/companies/Justice Automotive Kenya.png" alt="Justice Automotive Kenya" className="h-8 md:h-10 object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-[10px] uppercase font-bold">Justice Automotive Kenya</p>
                  </TooltipContent>
                </Tooltip>

                <div className="h-8 w-[1px] bg-slate-700 rotate-12" />

                <Tooltip>
                  <TooltipTrigger asChild>
                    <a href="https://www.justicecorporatelogistics.co.ke" target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-all duration-500 opacity-85 hover:opacity-100">
                       <img src="/companies/Justice Corporate Kenya.png" alt="Justice Corporate Logistics Kenya" className="h-8 md:h-10 object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-[10px] uppercase font-bold">Justice Corporate Logistics Kenya</p>
                  </TooltipContent>
                </Tooltip>
             </div>
          </div>
        </div>
      </div>

      {/* Corporate Copyright Bar */}
      <div className="bg-slate-950 py-8 border-t border-slate-800 relative group">
        {/* Hazard Pattern Border - Background layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden animate-hazard-border opacity-40 group-hover:opacity-100 transition-opacity duration-500"
             style={{
               backgroundImage: 'repeating-linear-gradient(-45deg, #ef4444, #ef4444 8px, #fbbf24 8px, #fbbf24 16px)'
             }}
        />

        {/* Inner Content Surface */}
        <div className="absolute inset-[1.5px] bg-slate-950 pointer-events-none" />

        <div className="container mx-auto max-w-7xl px-4 flex flex-col md:flex-row justify-between items-center gap-5 sm:gap-6 text-center md:text-left text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 relative z-10">
          <div className="flex items-center gap-3">
             <Shield className="h-4 w-4 text-brand-red" />
             <p>© 2026 Justice Ultimate Automobiles. Official Car Dealer.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-900 rounded-full border border-slate-700 text-slate-200">
            <Activity className="h-3 w-3 text-brand-red animate-pulse" />
            <span className="text-[8px] tracking-[0.2em]">Secure Site</span>
          </div>
        </div>
      </div>

      </div>
      <style>{`
        @keyframes hazard-border-move {
          0% { background-position: 0 0; }
          100% { background-position: 32px 32px; }
        }
        .animate-hazard-border {
          animation: hazard-border-move 1s linear infinite;
        }
        @keyframes vertical-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-vertical-bounce {
          animation: vertical-bounce 2s infinite ease-in-out;
        }
        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 1; }
          70%, 100% { transform: scale(1.3); opacity: 0; }
        }
        .animate-ping-slow {
          animation: ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </footer>
    </TooltipProvider>
  );
};

export default Footer;

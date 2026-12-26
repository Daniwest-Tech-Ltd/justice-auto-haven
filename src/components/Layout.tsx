import { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import BottomNav from "./BottomNav";
import MouseTracker from "./MouseTracker";
import HolidayBanner from "./HolidayBanner";
import SubscriptionPopup from "./SubscriptionPopup";
import FloatingActions from "./FloatingActions";
import { Snowfall } from "./SeasonalEffects";
import { ShieldCheck, Globe, Trophy } from "lucide-react";
import heroCar from "@/assets/hero-car.jpg";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen relative pb-16 lg:pb-0">
      <MouseTracker />
      
      {/* Background Image - GPU-friendly fixed layer without background-attachment: fixed repaint lag */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={heroCar}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-background/60"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <Header />
        <div className="pt-[132px] md:pt-20">
          <HolidayBanner />
          <main>{children}</main>
        </div>
        <Footer />
      </div>

      {/* Mobile-Only Bottom Navigation Terminal */}
      <BottomNav />

      {/* Global Institutional Subscription Popup */}
      <SubscriptionPopup />

      {/* Floating Action Terminal - Share & Scroll */}
      <FloatingActions />
    </div>
  );
};

export default Layout;

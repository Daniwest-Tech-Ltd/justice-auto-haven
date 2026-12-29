import { Suspense, lazy, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import AdminLayout from "./components/admin/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { installGlobalSecurityGuard } from "./lib/securityGuard";
import { useActivityTracker } from "./hooks/useActivityTracker";
import { useSessionTimeout } from "./hooks/useSessionTimeout";
import SessionTimeoutModal from "./components/SessionTimeoutModal";
import LoadingScreen from "./components/LoadingScreen";
import { applyTheme } from "./lib/theme";
import type { Theme } from "./lib/theme";
import { supabase } from "@/integrations/supabase/client";
import KillSwitchOverlay from "./components/KillSwitchOverlay";
import CookieConsentBanner from "./components/CookieConsentBanner";
import TruecallerAlert from "./components/TruecallerAlert";
import { checkAppUpdate, AppVersion } from './services/UpdateService';


// NATIVE MOBILE IMPORTS
import { App as CapacitorApp } from "@capacitor/app";
import { PushNotifications } from "@capacitor/push-notifications";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";

// Lazy load pages with retry logic for chunk loading failures
const lazyWithRetry = (componentImport: () => Promise<any>) =>
  lazy(async () => {
    try {
      return await componentImport();
    } catch (error) {
      console.log('Chunk loading failed, refreshing...');
      window.location.reload();
      return { default: () => null };
    }
  });

const Home = lazyWithRetry(() => import("./pages/Home"));
const Contact = lazyWithRetry(() => import("./pages/Contact"));
const Services = lazyWithRetry(() => import("./pages/Services"));
const Catalogue = lazyWithRetry(() => import("./pages/Catalogue"));
const Videos = lazyWithRetry(() => import("./pages/Videos"));
const Blogs = lazyWithRetry(() => import("./pages/Blogs"));
const TermsOfUse = lazyWithRetry(() => import("./pages/TermsOfUse"));
const PrivacyPolicy = lazyWithRetry(() => import("./pages/PrivacyPolicy"));
const CookiePolicy = lazyWithRetry(() => import("./pages/CookiePolicy"));
const RentalBooking = lazyWithRetry(() => import("./pages/RentalBooking"));
const RentalsManagement = lazyWithRetry(() => import("./pages/RentalsManagement"));
const TradeInSubmission = lazyWithRetry(() => import("./pages/TradeInSubmission"));
const TradeInsManagement = lazyWithRetry(() => import("./pages/TradeInsManagement"));
const RentalCatalogue = lazyWithRetry(() => import("./pages/RentalCatalogue"));
const RentalCarDetails = lazyWithRetry(() => import("./pages/RentalCarDetails"));
const AddRentalCar = lazyWithRetry(() => import("./pages/AddRentalCar"));
const RentalManagement = lazyWithRetry(() => import("./pages/RentalManagement"));
const AdminSettings = lazyWithRetry(() => import("./pages/AdminSettings"));
const Auth = lazyWithRetry(() => import("./pages/Auth"));
const ResetPassword = lazyWithRetry(() => import("./pages/ResetPassword"));
const AdminDashboard = lazyWithRetry(() => import("./pages/AdminDashboard"));
const AdminProjects = lazyWithRetry(() => import("./pages/AdminProjects"));
const CustomerDashboard = lazyWithRetry(() => import("./pages/CustomerDashboard"));
const CustomerVehicles = lazyWithRetry(() => import("./pages/CustomerVehicles"));
const CustomerBookings = lazyWithRetry(() => import("./pages/CustomerBookings"));
const CustomerSettings = lazyWithRetry(() => import("./pages/CustomerSettings"));
const CarManagement = lazyWithRetry(() => import("./pages/CarManagement"));
const AddCar = lazyWithRetry(() => import("./pages/AddCar"));
const EditCar = lazyWithRetry(() => import("./pages/EditCar"));
const VehicleAnalytics = lazyWithRetry(() => import("./pages/VehicleAnalytics"));
const AdminCustomers = lazyWithRetry(() => import("./pages/AdminCustomers"));
const CustomerBadge = lazyWithRetry(() => import("./pages/CustomerBadge"));
const BrandManagement = lazyWithRetry(() => import("./pages/BrandManagement"));
const VideoManagement = lazyWithRetry(() => import("./pages/VideoManagement"));
const BlogManagement = lazyWithRetry(() => import("./pages/BlogManagement"));
const SalesAnalytics = lazyWithRetry(() => import("./pages/SalesAnalytics"));
const NotFound = lazyWithRetry(() => import("./pages/NotFound"));
const CarDetails = lazyWithRetry(() => import("./pages/CarDetails"));
const Unauthorized = lazyWithRetry(() => import("./pages/Unauthorized"));
const Forbidden = lazyWithRetry(() => import("./pages/Forbidden"));
const ServerError = lazyWithRetry(() => import("./pages/ServerError"));
const HRManagement = lazyWithRetry(() => import("./pages/HRManagement"));
const AddStaff = lazyWithRetry(() => import("./pages/AddStaff"));
const StaffManagement = lazyWithRetry(() => import("./pages/StaffManagement"));
const StaffBadge = lazyWithRetry(() => import("./pages/StaffBadge"));
const PayrollManagement = lazyWithRetry(() => import("./pages/PayrollManagement"));
const AttendanceManagement = lazyWithRetry(() => import("./pages/AttendanceManagement"));
const BusinessCard = lazyWithRetry(() => import("./pages/BusinessCard"));
const AdminMessages = lazyWithRetry(() => import("./pages/AdminMessages"));
const CustomerMessages = lazyWithRetry(() => import("./pages/CustomerMessages"));
const CRMManagement = lazyWithRetry(() => import("./pages/CRMManagement"));
const CustomerProfile = lazyWithRetry(() => import("./pages/CustomerProfile"));
const CustomerNotifications = lazyWithRetry(() => import("./pages/CustomerNotifications"));
const Wishlist = lazyWithRetry(() => import("./pages/Wishlist"));
const DailyReports = lazyWithRetry(() => import("./pages/DailyReports"));
const ActivityAnalytics = lazyWithRetry(() => import("./pages/ActivityAnalytics"));
const StaffPerformance = lazyWithRetry(() => import("./pages/StaffPerformance"));
const LiveAttendanceMonitor = lazyWithRetry(() => import("./pages/LiveAttendanceMonitor"));
const Compare = lazyWithRetry(() => import("./pages/Compare"));
const SalesForecasting = lazyWithRetry(() => import("./pages/SalesForecasting"));
const AISecurityDashboard = lazyWithRetry(() => import("./pages/AISecurityDashboard"));
const Orders = lazyWithRetry(() => import("./pages/Orders"));
const CustomerOrderStatus = lazyWithRetry(() => import("./pages/CustomerOrderStatus"));
const VIPAnalytics = lazyWithRetry(() => import("./pages/VIPAnalytics"));
const OTPManagement = lazyWithRetry(() => import("./pages/OTPManagement"));
const TrackOrder = lazyWithRetry(() => import("./pages/TrackOrder"));
const FAQs = lazyWithRetry(() => import("./pages/FAQs"));
const ComplianceHub = lazyWithRetry(() => import("./pages/ComplianceHub"));
const HelpSupport = lazyWithRetry(() => import("./pages/HelpSupport"));
const SystemHealth = lazyWithRetry(() => import("./pages/SystemHealth"));
const SystemAuthDetails = lazyWithRetry(() => import("./pages/SystemAuthDetails"));
const SystemDatabaseDetails = lazyWithRetry(() => import("./pages/SystemDatabaseDetails"));
const AISalesIntelligence = lazyWithRetry(() => import("./pages/AISalesIntelligence"));
const SystemStorageDetails = lazyWithRetry(() => import("./pages/SystemStorageDetails"));
const SystemSecurityDetails = lazyWithRetry(() => import("./pages/SystemSecurityDetails"));
const CookieManagement = lazyWithRetry(() => import("./pages/CookieManagement"));
const SMSManagement = lazyWithRetry(() => import("./pages/SMSManagement")); // note: preserved path matching yours
const AdminTruecallerSimulator = lazyWithRetry(() => import("./pages/AdminTruecallerSimulator"));
const AdminNotes = lazyWithRetry(() => import("./pages/AdminNotes"));
const BackupRecovery = lazyWithRetry(() => import("./pages/BackupRecovery"));
const PaymentsManagement = lazyWithRetry(() => import("./pages/PaymentsManagement"));
const AssetFinanceApplication = lazyWithRetry(() => import("./pages/AssetFinanceApplication"));
const AssetFinanceManagement = lazyWithRetry(() => import("./pages/AssetFinanceManagement"));
const AdminSocialEngagement = lazyWithRetry(() => import("./pages/AdminSocialEngagement"));
const StaffDashboard = lazyWithRetry(() => import("./pages/StaffDashboard"));
const HRDashboard = lazyWithRetry(() => import("./pages/HRDashboard"));
const SalesDashboard = lazyWithRetry(() => import("./pages/SalesDashboard"));
const SalesManagement = lazyWithRetry(() => import("./pages/SalesManagement"));
const CustomerDocuments = lazyWithRetry(() => import("./pages/CustomerDocuments"));
const MyOrders = lazyWithRetry(() => import("./pages/MyOrders"));
const OrderTracking = lazyWithRetry(() => import("./pages/OrderTracking"));
const SalesOrderManagement = lazyWithRetry(() => import("./pages/SalesOrderManagement"));
const CarDrafts = lazyWithRetry(() => import("./pages/CarDrafts"));
const SalesProspects = lazyWithRetry(() => import("./pages/SalesProspects"));
const CompanyDocuments = lazyWithRetry(() => import("./pages/CompanyDocuments"));
const MotorbikeCatalogue = lazyWithRetry(() => import("./pages/MotorbikeCatalogue"));
const MotorbikeManagement = lazyWithRetry(() => import("./pages/MotorbikeManagement"));
const MotorbikeDetails = lazyWithRetry(() => import("./pages/MotorbikeDetails"));
const Support = lazyWithRetry(() => import("./pages/Support"));
const HelpCenter = lazyWithRetry(() => import("./pages/HelpCenter"));
const BookAppointment = lazyWithRetry(() => import("./pages/BookAppointment"));
const About = lazyWithRetry(() => import("./pages/About"));
const Market = lazyWithRetry(() => import("./pages/Market"));
const MarketShell = lazyWithRetry(() => import("./pages/MarketShell"));
const MarketBuyers = lazyWithRetry(() => import("./pages/MarketBuyers"));
const MarketSellers = lazyWithRetry(() => import("./pages/MarketSellers"));
const MarketWeekly = lazyWithRetry(() => import("./pages/MarketWeekly"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: (failureCount, error: any) => {
        const status = error?.status ?? error?.code;
        if (status === 401 || status === 403 || status === 429) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthPage = location.pathname === '/auth' || location.pathname === '/reset-password';
  
  const { logActivity } = useActivityTracker(!isAuthPage);
  const { showWarning, timeLeft, extendSession, handleLogout } = useSessionTimeout(!isAuthPage);

  // 🛡️ NATIVE HARDWARE BACK BUTTON INTERCEPTION ROUTINE
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const backButtonListener = CapacitorApp.addListener("backButton", () => {
      if (window.location.pathname === "/" || window.location.pathname === "/auth" || window.location.pathname === "/customer-dashboard" || window.location.pathname === "/admin-dashboard") {
        CapacitorApp.exitApp();
      } else {
        navigate(-1);
      }
    });

    return () => {
      backButtonListener.then((listener) => listener.remove());
    };
  }, [navigate]);

  const [updateInfo, setUpdateInfo] = useState<AppVersion | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const runUpdateCheck = async () => {
      const result = await checkAppUpdate();
      if (result.updateAvailable) {
        setUpdateInfo(result.data || null);
      }
    };
    runUpdateCheck();
  }, []);

  // 🔥 FIREBASE PUSH NOTIFICATIONS PERMISSION & REGISTRATION GATEWAY
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const initializePushNotifications = async () => {
      let permStatus = await PushNotifications.checkPermissions();

      if (permStatus.receive === "prompt") {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== "granted") {
        console.log("Push notification permissions missing or explicitly rejected.");
        return;
      }

      await PushNotifications.register();

      await PushNotifications.addListener("registration", async (token) => {
        console.log("FCM Registration Target Token Generated:", token.value);
        
        const session = (await supabase.auth.getSession()).data.session;
        if (session?.user) {
          await supabase
  .from("profiles")
  .update({ ["fcm_token" as any]: token.value })
  .eq("user_id", session.user.id);
        }
      });

      await PushNotifications.addListener("registrationError", (err) => {
        console.error("FCM Hardware Registration Error Details:", err.error);
      });
    };

    initializePushNotifications();
  }, []);

  // 🔄 AUTO-UPDATE CHECK
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const checkAppUpdate = async () => {
      try {
        const response = await fetch('https://[ccsfhblxkmyqdqqcgitt].supabase.co/storage/v1/object/public/mobile-app/version.json');
        const data = await response.json();
        
        const info = await CapacitorApp.getInfo();
        
        if (data.version > info.version) {
           await Browser.open({ url: data.url });
        }
      } catch (err) {
        console.error("Update check failed:", err);
      }
    };

    checkAppUpdate();
  }, []);

  useEffect(() => {
    installGlobalSecurityGuard();
  }, []);
  useEffect(() => {
    if (isAuthPage) {
      const savedTheme = localStorage.getItem("theme") as Theme | null;
      if (savedTheme) {
        applyTheme(savedTheme);
      }
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        const savedTheme = localStorage.getItem("theme") as Theme | null;
        if (savedTheme) {
          applyTheme(savedTheme);
        }
        return;
      }

      if (event !== "SIGNED_IN" && event !== "INITIAL_SESSION") {
        return;
      }

      setTimeout(async () => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("theme, avatar_url")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (profile?.theme) {
          applyTheme(profile.theme as Theme);
        }

        const googleAvatar = session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture;
        if (googleAvatar && (!profile?.avatar_url || profile.avatar_url !== googleAvatar)) {
          await supabase
            .from("profiles")
            .update({ avatar_url: googleAvatar })
            .eq("user_id", session.user.id);
        }
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, [isAuthPage]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const isInitialLoad = sessionStorage.getItem('initialLoadComplete') !== 'true';
    if (isInitialLoad && location.pathname === '/') {
      sessionStorage.setItem('initialLoadComplete', 'true');
    }
  }, [location.pathname]);

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
          {/* Public Routes with Layout */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/contact" element={<Layout><Contact /></Layout>} />
          <Route path="/services" element={<Layout><Services /></Layout>} />
          <Route path="/catalogue" element={<Layout><Catalogue /></Layout>} />
          <Route path="/motorbikes" element={<Layout><MotorbikeCatalogue /></Layout>} />
          <Route path="/motorbike-catalogue" element={<Layout><MotorbikeCatalogue /></Layout>} />
          <Route path="/motorbike/:id" element={<Layout><MotorbikeDetails /></Layout>} />
          <Route path="/videos" element={<Layout><Videos /></Layout>} />
          <Route path="/blogs" element={<Layout><Blogs /></Layout>} />
          <Route path="/about" element={<Layout><About /></Layout>} />
          <Route path="/market" element={<Layout><MarketShell /></Layout>}>
            <Route index element={<Market />} />
            <Route path="buyers" element={<MarketBuyers />} />
            <Route path="sellers" element={<MarketSellers />} />
            <Route path="weekly" element={<MarketWeekly />} />
          </Route>
          <Route path="/terms" element={<Layout><TermsOfUse /></Layout>} />
          <Route path="/terms-of-use" element={<Layout><TermsOfUse /></Layout>} />
          <Route path="/privacy" element={<Layout><PrivacyPolicy /></Layout>} />
          <Route path="/privacy-policy" element={<Layout><PrivacyPolicy /></Layout>} />
          <Route path="/cookies" element={<Layout><CookiePolicy /></Layout>} />
          <Route path="/cookie-policy" element={<Layout><CookiePolicy /></Layout>} />
          <Route path="/faqs" element={<Layout><FAQs /></Layout>} />
          <Route path="/compliance-hub" element={<Layout><ComplianceHub /></Layout>} />
          <Route path="/help-support" element={<Layout><HelpSupport /></Layout>} />
          <Route path="/support" element={<Layout><Support /></Layout>} />
          <Route path="/help-center" element={<Layout><HelpCenter /></Layout>} />
          <Route path="/appoint" element={<Layout><BookAppointment /></Layout>} />
          <Route path="/rental-booking" element={<Layout><RentalBooking /></Layout>} />
          <Route path="/rentals" element={<Layout><RentalCatalogue /></Layout>} />
          <Route path="/rental-catalogue" element={<Layout><RentalCatalogue /></Layout>} />
          <Route path="/rental/:id" element={<Layout><RentalCarDetails /></Layout>} />
          <Route path="/trade-in" element={<Layout><TradeInSubmission /></Layout>} />
          <Route path="/trade-in-submission" element={<Layout><TradeInSubmission /></Layout>} />
          <Route path="/track-order" element={<Layout><TrackOrder /></Layout>} />
          <Route path="/asset-finance" element={<Layout><AssetFinanceApplication /></Layout>} />
          <Route path="/apply-finance" element={<Layout><AssetFinanceApplication /></Layout>} />

          <Route path="/car/:id" element={<Layout><CarDetails /></Layout>} />

          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-dashboard"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/customer/notifications" element={<CustomerNotifications />} />
          <Route path="/customer/messages" element={<CustomerMessages />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/order-status" element={<CustomerOrderStatus />} />

          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Daily Reports"><DailyReports /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/daily-reports"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Daily Reports"><DailyReports /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Activity Analytics"><ActivityAnalytics /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/performance"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Staff Performance"><StaffPerformance /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/live-attendance"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Live Attendance Monitor"><LiveAttendanceMonitor /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Orders Management"><Orders /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vip-analytics"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="VIP Analytics"><VIPAnalytics /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ai-sales"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="AI Sales Intelligence"><AISalesIntelligence /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/otp-management"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="OTP Management"><OTPManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/cars"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Vehicles Inventory"><CarManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/motorbikes"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Motorbikes Inventory"><MotorbikeManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/projects"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Projects & Work Done"><AdminProjects /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cars/add"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Add New Vehicle"><AddCar /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cars/edit/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Edit Vehicle"><EditCar /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vehicle-analytics"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Vehicle Analytics"><VehicleAnalytics /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Customers Management"><AdminCustomers /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/brands"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Brand Management"><BrandManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/videos"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Video Management"><VideoManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/blogs"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Blog Management"><BlogManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sales"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Sales Analytics"><SalesAnalytics /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sales/forecasting"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Sales Forecasting"><SalesForecasting /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/security"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="AI Security Guard"><AISecurityDashboard /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rentals"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Rentals Overview"><RentalsManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rental-management"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Rental Bookings"><RentalManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-rental-car"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Add Rental Vehicle"><AddRentalCar /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/trade-ins"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Trade-Ins Management"><TradeInsManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="System Settings"><AdminSettings /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/social-engagement"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Social Engagement"><AdminSocialEngagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/system-health"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="System Health"><SystemHealth /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cookie-management"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Cookie Management"><CookieManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sms"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="SMS Management"><SMSManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/truecaller-simulator"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Truecaller Simulator"><AdminTruecallerSimulator /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/messages"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Messages & Communications"><AdminMessages /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notes"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Admin Notes"><AdminNotes /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/backup"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Backup & Recovery"><BackupRecovery /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Payments Management"><PaymentsManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/asset-finance"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Asset Finance Management"><AssetFinanceManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/customer/badge"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerBadge />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/vehicles"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerVehicles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/bookings"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/settings"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerSettings />
              </ProtectedRoute>
            }
          />

          <Route path="/staff-dashboard" element={<ProtectedRoute requiredRole="staff"><AdminLayout title="Staff Portal"><StaffDashboard /></AdminLayout></ProtectedRoute>} />
          <Route path="/hr-dashboard" element={<ProtectedRoute requiredRole="staff"><AdminLayout title="HR Dashboard"><HRDashboard /></AdminLayout></ProtectedRoute>} />
          <Route path="/sales-dashboard" element={<ProtectedRoute requiredRole="staff"><AdminLayout title="Sales Dashboard"><SalesDashboard /></AdminLayout></ProtectedRoute>} />

          <Route
            path="/admin/sales-management"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Sales Management"><SalesManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/hr/documents"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Customer Documents"><CustomerDocuments /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/sales-orders"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Sales Orders"><SalesOrderManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route path="/my-orders" element={<ProtectedRoute requiredRole="customer"><MyOrders /></ProtectedRoute>} />
          <Route path="/my-orders/:id" element={<ProtectedRoute requiredRole="customer"><OrderTracking /></ProtectedRoute>} />

          <Route path="/admin/cars/drafts" element={<ProtectedRoute requiredRole="admin"><AdminLayout title="Vehicle Drafts"><CarDrafts /></AdminLayout></ProtectedRoute>} />

          <Route path="/admin/sales-prospects" element={<ProtectedRoute requiredRole="admin"><AdminLayout title="Sales Prospects"><SalesProspects /></AdminLayout></ProtectedRoute>} />

          <Route path="/admin/company-documents" element={<ProtectedRoute requiredRole="admin"><AdminLayout title="Company Documents"><CompanyDocuments /></AdminLayout></ProtectedRoute>} />

          <Route
            path="/admin/hr"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="HR Management"><HRManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Staff Directory"><StaffManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/hr/add-staff"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Add Staff Member"><AddStaff /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/hr/staff-badge/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Staff Badge"><StaffBadge /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/hr/payroll"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Payroll Management"><PayrollManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/hr/attendance"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Attendance Logs"><AttendanceManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/hr/business-card/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="Staff Business Card"><BusinessCard /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/crm"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="CRM Pipeline"><CRMManagement /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/system-auth-details"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="System Auth Details"><SystemAuthDetails /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/system-database-details"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="System Database Details"><SystemDatabaseDetails /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/system-storage-details"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="System Storage Details"><SystemStorageDetails /></AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/system-security-details"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout title="System Security Details"><SystemSecurityDetails /></AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route path="/401" element={<Unauthorized />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="/500" element={<ServerError />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
        <CookieConsentBanner />
        <TruecallerAlert />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

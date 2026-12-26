import { ReactNode, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  BookOpen,
  Brain,
  Briefcase,
  Car,
  ChevronRight,
  Clock,
  Cookie,
  CreditCard,
  Database,
  DollarSign,
  FileText,
  FolderOpen,
  Grid3x3,
  Home,
  Key,
  LogOut,
  MessageSquare,
  Moon,
  Package,
  Phone,
  Plus,
  Search,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sun,
  ThumbsUp,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
  Video,
  Award,
  Layers,
  HardDrive,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NotificationsPanel from "@/components/NotificationsPanel";
import { LogoutConfirmModal } from "@/components/LogoutConfirmModal";
import DashboardHolidayBanner from "@/components/DashboardHolidayBanner";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { setTheme, Theme } from "@/lib/theme";
import { getLiveSecurityFeed } from "@/lib/securityGuard";
import logo from "@/assets/logo.png";

export interface AdminNavItem {
  title: string;
  icon: any;
  path: string;
  badge?: string;
}

export interface AdminNavGroup {
  name: string;
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_MENU_GROUPS: AdminNavGroup[] = [
  {
    name: "overview",
    label: "Overview & Portals",
    items: [
      { title: "Admin Overview", icon: Home, path: "/admin-dashboard" },
      { title: "Staff Portal", icon: UserCheck, path: "/staff-dashboard" },
      { title: "HR Dashboard", icon: Users, path: "/hr-dashboard" },
      { title: "Sales Dashboard", icon: TrendingUp, path: "/sales-dashboard" },
      { title: "Projects (Work Done)", icon: Briefcase, path: "/admin/projects" },
    ],
  },
  {
    name: "messages-crm",
    label: "Messages & CRM",
    items: [
      { title: "Messages & Inquiries", icon: MessageSquare, path: "/admin/messages" },
      { title: "CRM Pipeline", icon: Activity, path: "/admin/crm" },
      { title: "Customers", icon: Users, path: "/admin/customers" },
      { title: "SMS Management", icon: Phone, path: "/admin/sms" },
      { title: "Truecaller Simulator", icon: Smartphone, path: "/admin/truecaller-simulator" },
    ],
  },
  {
    name: "vehicles",
    label: "Vehicles & Fleet",
    items: [
      { title: "All Vehicles", icon: Car, path: "/admin/cars" },
      { title: "Add Vehicle", icon: Plus, path: "/admin/cars/add" },
      { title: "Vehicle Drafts", icon: Layers, path: "/admin/cars/drafts" },
      { title: "Motorbikes", icon: Car, path: "/admin/motorbikes" },
      { title: "Brands", icon: Grid3x3, path: "/admin/brands" },
      { title: "Vehicle Analytics", icon: BarChart3, path: "/admin/vehicle-analytics" },
      { title: "Trade-Ins", icon: Package, path: "/admin/trade-ins" },
    ],
  },
  {
    name: "rentals",
    label: "Rentals",
    items: [
      { title: "Rental Bookings", icon: Clock, path: "/admin/rental-management" },
      { title: "Add Rental Car", icon: Plus, path: "/admin/add-rental-car" },
      { title: "Rentals Overview", icon: Car, path: "/admin/rentals" },
    ],
  },
  {
    name: "sales-orders",
    label: "Sales & Orders",
    items: [
      { title: "Orders", icon: Package, path: "/admin/orders" },
      { title: "Sales Management", icon: DollarSign, path: "/admin/sales-management" },
      { title: "Sales Orders", icon: FileText, path: "/admin/sales-orders" },
      { title: "Sales Prospects", icon: Users, path: "/admin/sales-prospects" },
      { title: "Sales Analytics", icon: BarChart3, path: "/admin/sales" },
      { title: "Sales Forecasting", icon: TrendingUp, path: "/admin/sales/forecasting" },
      { title: "AI Sales Intelligence", icon: Brain, path: "/admin/ai-sales", badge: "AI" },
      { title: "VIP Analytics", icon: Award, path: "/admin/vip-analytics" },
    ],
  },
  {
    name: "finance",
    label: "Finance & Payments",
    items: [
      { title: "Payments", icon: CreditCard, path: "/admin/payments" },
      { title: "Asset Finance", icon: DollarSign, path: "/admin/asset-finance" },
    ],
  },
  {
    name: "hr-staff",
    label: "HR & Staff",
    items: [
      { title: "HR Management", icon: UserCog, path: "/admin/hr" },
      { title: "Staff Directory", icon: Users, path: "/admin/staff" },
      { title: "Add Staff", icon: Plus, path: "/admin/hr/add-staff" },
      { title: "Live Attendance", icon: Clock, path: "/admin/live-attendance" },
      { title: "Attendance Logs", icon: FileText, path: "/admin/hr/attendance" },
      { title: "Payroll", icon: DollarSign, path: "/admin/hr/payroll" },
      { title: "Staff Performance", icon: TrendingUp, path: "/admin/performance" },
      { title: "Customer Documents", icon: FolderOpen, path: "/admin/hr/documents" },
      { title: "Company Documents", icon: FileText, path: "/admin/company-documents" },
    ],
  },
  {
    name: "content-system",
    label: "Content, Reports & Security",
    items: [
      { title: "Daily Reports", icon: FileText, path: "/admin/reports" },
      { title: "Activity Analytics", icon: Activity, path: "/admin/analytics" },
      { title: "Videos", icon: Video, path: "/admin/videos" },
      { title: "Blogs", icon: BookOpen, path: "/admin/blogs" },
      { title: "Notes", icon: FileText, path: "/admin/notes" },
      { title: "Social Engagement", icon: ThumbsUp, path: "/admin/social-engagement" },
      { title: "AI Security Guard", icon: Shield, path: "/admin/security", badge: "Live" },
      { title: "OTP Management", icon: Key, path: "/admin/otp-management" },
      { title: "Cookie Management", icon: Cookie, path: "/admin/cookie-management" },
      { title: "Backup & Recovery", icon: HardDrive, path: "/admin/backup" },
      { title: "System Health", icon: Server, path: "/system-health" },
      { title: "Auth Details", icon: Key, path: "/system-auth-details" },
      { title: "Database Details", icon: Database, path: "/system-database-details" },
      { title: "Storage Details", icon: Server, path: "/system-storage-details" },
      { title: "Security Details", icon: ShieldCheck, path: "/system-security-details" },
      { title: "System Settings", icon: Settings, path: "/admin/settings" },
    ],
  },
];

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerActions?: ReactNode;
}

export function AdminLayout({ children, title, subtitle, headerActions }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [recentThreatCount, setRecentThreatCount] = useState(() => getLiveSecurityFeed().length);
  const [currentTheme, setCurrentTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme") as Theme;
    return saved || "dark";
  });

  // Determine which group owns the current route so it starts expanded
  const activeGroupName = useMemo(() => {
    const found = ADMIN_MENU_GROUPS.find((g) =>
      g.items.some((item) => location.pathname === item.path || (item.path !== "/admin-dashboard" && location.pathname.startsWith(item.path + "/")))
    );
    return found?.name || "overview";
  }, [location.pathname]);

  const [openGroups, setOpenGroups] = useState<string[]>([activeGroupName, "overview"]);

  useEffect(() => {
    setOpenGroups((prev) => (prev.includes(activeGroupName) ? prev : [...prev, activeGroupName]));
  }, [activeGroupName]);

  useEffect(() => {
    const onThreat = () => {
      setRecentThreatCount(getLiveSecurityFeed().length);
    };
    window.addEventListener("jua-security-event", onThreat);
    return () => window.removeEventListener("jua-security-event", onThreat);
  }, []);

  const toggleGroup = (name: string) => {
    setOpenGroups((prev) => (prev.includes(name) ? prev.filter((g) => g !== name) : [...prev, name]));
  };

  const allPages = useMemo(
    () => ADMIN_MENU_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item, groupLabel: group.label }))),
    []
  );

  const currentPageTitle = useMemo(() => {
    if (title) return title;
    const match = allPages.find((p) => p.path === location.pathname);
    return match?.title || "Admin Console";
  }, [title, allPages, location.pathname]);

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allPages.filter(
      (page) => page.title.toLowerCase().includes(q) || page.groupLabel.toLowerCase().includes(q)
    );
  }, [allPages, searchQuery]);

  const handleLogout = async () => {
    await signOut();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
    navigate("/");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Sidebar
          collapsible="icon"
          className="z-30 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <SidebarContent className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <div className="px-3 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
              <img src={logo} alt="JUA" className="h-8 w-8 object-contain shrink-0 rounded" />
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="text-sm font-bold tracking-tight truncate text-slate-900 dark:text-white">
                  JUA Admin
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Operations & Security
                </p>
              </div>
            </div>

            <div className="py-2 space-y-1">
              {ADMIN_MENU_GROUPS.map((group) => (
                <Collapsible
                  key={group.name}
                  open={openGroups.includes(group.name)}
                  onOpenChange={() => toggleGroup(group.name)}
                >
                  <SidebarGroup className="py-0.5">
                    <CollapsibleTrigger className="w-full">
                      <SidebarGroupLabel className="flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md px-2 py-1.5 cursor-pointer text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        <span>{group.label}</span>
                        <ChevronRight
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            openGroups.includes(group.name) ? "rotate-90" : ""
                          }`}
                        />
                      </SidebarGroupLabel>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarGroupContent>
                        <SidebarMenu>
                          {group.items.map((item) => {
                            const isActive =
                              location.pathname === item.path ||
                              (item.path !== "/admin-dashboard" && location.pathname.startsWith(item.path + "/"));
                            return (
                              <SidebarMenuItem key={item.path}>
                                <SidebarMenuButton
                                  isActive={isActive}
                                  tooltip={item.title}
                                  onClick={() => navigate(item.path)}
                                  className={
                                    isActive
                                      ? "bg-primary/15 text-primary dark:bg-primary/25 dark:text-primary-foreground font-semibold"
                                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  }
                                >
                                  <item.icon className="h-4 w-4 shrink-0" />
                                  <span className="truncate flex-1">{item.title}</span>
                                  {item.badge && (
                                    <Badge
                                      variant="secondary"
                                      className="ml-auto text-[10px] px-1.5 py-0 h-4 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                                    >
                                      {item.badge}
                                    </Badge>
                                  )}
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          })}
                        </SidebarMenu>
                      </SidebarGroupContent>
                    </CollapsibleContent>
                  </SidebarGroup>
                </Collapsible>
              ))}
            </div>

            <SidebarGroup className="mt-auto border-t border-slate-200 dark:border-slate-800 pt-2">
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => setShowLogoutModal(true)}
                      className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
            <div className="px-3 sm:px-6 py-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <SidebarTrigger className="text-slate-700 dark:text-slate-200" />
                  <img
                    src={logo}
                    alt="Justice Ultimate Automobiles"
                    className="h-8 w-auto shrink-0 cursor-pointer"
                    onClick={() => navigate("/admin-dashboard")}
                  />
                  <div className="min-w-0">
                    <h1 className="text-sm sm:text-lg font-bold truncate text-slate-900 dark:text-white">
                      {currentPageTitle}
                    </h1>
                    {subtitle && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/admin/security")}
                    className="hidden lg:inline-flex items-center gap-1.5 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                    title="AI Security Guard Status"
                  >
                    {recentThreatCount > 0 ? (
                      <ShieldAlert className="h-4 w-4 text-amber-500" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    )}
                    <span className="text-xs font-medium">
                      AI Guard: Active {recentThreatCount > 0 ? `(${recentThreatCount} mitigated)` : ""}
                    </span>
                  </Button>

                  {headerActions}

                  <Button variant="ghost" size="icon" onClick={() => navigate("/")} title="Public Home">
                    <Home className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    title={currentTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    onClick={async () => {
                      const newTheme: Theme = currentTheme === "dark" ? "light" : "dark";
                      setCurrentTheme(newTheme);
                      await setTheme(newTheme, user?.id);
                    }}
                  >
                    {currentTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </Button>

                  <NotificationsPanel />

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate("/admin/messages")}
                    title="Admin Messages"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>

                  <Button
                    onClick={() => navigate("/admin/cars/add")}
                    size="sm"
                    className="hidden sm:inline-flex"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Vehicle
                  </Button>

                  <Avatar
                    className="h-8 w-8 border border-slate-300 dark:border-slate-700 cursor-pointer"
                    onClick={() => navigate("/admin/settings")}
                    title={profile?.full_name || "Admin Profile"}
                  >
                    <AvatarImage src={profile?.avatar_url || undefined} />
                    <AvatarFallback className="text-xs bg-primary/15 text-primary font-semibold">
                      {profile?.full_name
                        ?.split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2) || "AD"}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 min-w-[200px] max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="search"
                    placeholder="Jump to any admin, HR, sales, or system page..."
                    className="pl-9 h-9 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSearchResults(e.target.value.length > 0);
                    }}
                    onFocus={() => searchQuery.length > 0 && setShowSearchResults(true)}
                    onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
                  />
                  {showSearchResults && searchQuery.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-50 max-h-80 overflow-y-auto">
                      {filteredPages.length === 0 ? (
                        <div className="p-3 text-sm text-slate-500 dark:text-slate-400 text-center">
                          No pages found for "{searchQuery}"
                        </div>
                      ) : (
                        filteredPages.map((page) => (
                          <button
                            key={page.path}
                            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                            onClick={() => {
                              navigate(page.path);
                              setSearchQuery("");
                              setShowSearchResults(false);
                            }}
                          >
                            <page.icon className="h-4 w-4 text-primary shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {page.title}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {page.groupLabel}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <DashboardHolidayBanner />
              </div>
            </div>
          </header>

          <main className="flex-1 w-full min-w-0 p-3 sm:p-6 overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>

      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </SidebarProvider>
  );
}

export default AdminLayout;

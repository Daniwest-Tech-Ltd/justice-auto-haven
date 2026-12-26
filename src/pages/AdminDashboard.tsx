import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { BarChart3, Car, Users, DollarSign, Ban, Trash2, Search, FileText, Eye, EyeOff, RefreshCw, Shield, Activity, Package, MessageSquare } from "lucide-react";
import { useAuth, getGreeting } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import LoadingScreen from "@/components/LoadingScreen";
import AdminLayout from "@/components/admin/AdminLayout";

const AdminDashboard = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);
  const { user, profile, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isGeneratingReports, setIsGeneratingReports] = useState(false);
  const [showAccountDetails, setShowAccountDetails] = useState(false);

  const handleGenerateDailyReports = async () => {
    try {
      setIsGeneratingReports(true);
      toast({
        title: "Generating Reports",
        description: "Please wait while we generate daily reports for all staff...",
      });

      const { data, error } = await supabase.functions.invoke('generate-daily-reports');

      if (error) throw error;

      toast({
        title: "Success",
        description: data.message || "Daily reports generated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsGeneratingReports(false);
    }
  };

  useEffect(() => {
    if (!loading && (!user || role?.role !== "admin")) {
      navigate("/auth");
    }
  }, [loading, user, role, navigate]);

  const [stats, setStats] = useState({
    totalVehicles: 0,
    activeCustomers: 0,
    monthlySales: 0,
    whitelistOrders: 0,
  });

  useEffect(() => {
    if (user && role?.role === "admin") {
      fetchCustomers();
      fetchRealStats();
    }
  }, [user, role]);

  const fetchCustomers = async () => {
    try {
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (profilesError) throw profilesError;

      const { data: rolesData, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (rolesError) throw rolesError;

      const customersWithRoles = (profilesData || []).map(profile => ({
        ...profile,
        user_roles: rolesData?.filter(role => role.user_id === profile.user_id) || []
      }));

      setCustomers(customersWithRoles);
      setFilteredCustomers(customersWithRoles);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredCustomers(customers);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = customers.filter(customer => 
        customer.full_name?.toLowerCase().includes(query) ||
        customer.email?.toLowerCase().includes(query) ||
        customer.phone?.includes(query) ||
        customer.county_city?.toLowerCase().includes(query)
      );
      setFilteredCustomers(filtered);
    }
  }, [searchQuery, customers]);

  const toggleGroup = (groupName: string) => {
    setOpenGroups(prev => 
      prev.includes(groupName) 
        ? prev.filter(g => g !== groupName)
        : [...prev, groupName]
    );
  };

  const fetchRealStats = async () => {
    const { data: carsData } = await supabase.from("cars").select("*");
    const { data: profilesData } = await supabase.from("profiles").select("*");
    
    // Get current month's start and end dates
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    
    // Fetch sales for current month only
    const { data: salesData } = await supabase
      .from("sales")
      .select("*")
      .gte("sale_date", startOfMonth.toISOString().split('T')[0])
      .lte("sale_date", endOfMonth.toISOString().split('T')[0]);
    
    const { data: whitelistData } = await supabase.from("whitelist_orders").select("*").eq("status", "pending");

    setStats({
      totalVehicles: carsData?.length || 0,
      activeCustomers: profilesData?.length || 0,
      monthlySales: salesData?.reduce((sum, s) => sum + (typeof s.sale_price === 'string' ? parseFloat(s.sale_price) : s.sale_price), 0) || 0,
      whitelistOrders: whitelistData?.length || 0,
    });
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user || !profile || role?.role !== "admin") return null;

  return (
    <AdminLayout
      title="Admin Overview"
      subtitle="Justice Ultimate Automobiles Command Center"
      headerActions={
        <>
          <Button onClick={handleGenerateDailyReports} size="sm" disabled={isGeneratingReports} className="hidden md:inline-flex">
            <FileText className="h-4 w-4 mr-2" />
            {isGeneratingReports ? "Generating..." : "Generate Reports"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              fetchCustomers();
              fetchRealStats();
              toast({ title: "Refreshed", description: "Dashboard data has been refreshed" });
            }}
            title="Refresh Dashboard"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <Avatar className="h-12 w-12 sm:h-16 sm:w-16 border-2 border-primary/20 shrink-0">
                <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "Admin"} />
                <AvatarFallback className="text-base sm:text-lg bg-primary/10">
                  {profile?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || "AD"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-3xl font-bold truncate">{getGreeting(profile.full_name)}</h1>
                <p className="text-xs sm:text-base text-muted-foreground">Admin Dashboard — {new Date().toLocaleDateString("en-KE", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
              </div>
            </div>


            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Account Overview</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAccountDetails(!showAccountDetails)}
                className="flex items-center gap-2"
              >
                {showAccountDetails ? (
                  <>
                    <EyeOff className="h-4 w-4" />
                    Hide Details
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    Show Details
                  </>
                )}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800"
                onClick={() => navigate("/admin/cars")}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Total Vehicles</p>
                      <h3 className="text-2xl sm:text-4xl font-bold mt-2 text-orange-900 dark:text-orange-100">
                        {showAccountDetails ? stats.totalVehicles : "•••"}
                      </h3>
                      <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">In inventory</p>
                    </div>
                    <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-orange-200 dark:bg-orange-800 flex items-center justify-center">
                      <Car className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 dark:text-orange-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-lg transition-all bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800"
                onClick={() => navigate("/admin/customers")}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Active Customers</p>
                      <h3 className="text-2xl sm:text-4xl font-bold mt-2 text-blue-900 dark:text-blue-100">
                        {showAccountDetails ? stats.activeCustomers : "•••"}
                      </h3>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Registered users</p>
                    </div>
                    <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                      <Users className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 dark:text-blue-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-lg transition-all bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800"
                onClick={() => navigate("/admin/sales")}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">Monthly Sales</p>
                      <h3 className="text-xl sm:text-2xl font-bold mt-2 text-green-900 dark:text-green-100">
                        {showAccountDetails ? `KSh ${stats.monthlySales.toLocaleString('en-KE')}` : "KSh •••••"}
                      </h3>
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1">Total revenue</p>
                    </div>
                    <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-green-200 dark:bg-green-800 flex items-center justify-center">
                      <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 dark:text-green-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-lg transition-all bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-950 dark:to-pink-900 border-pink-200 dark:border-pink-800"
                onClick={() => navigate("/admin/orders")}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-pink-600 dark:text-pink-400">Pending Orders</p>
                      <h3 className="text-2xl sm:text-4xl font-bold mt-2 text-pink-900 dark:text-pink-100">
                        {showAccountDetails ? stats.whitelistOrders : "•••"}
                      </h3>
                      <p className="text-xs text-pink-600 dark:text-pink-400 mt-1">Awaiting review</p>
                    </div>
                    <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-pink-200 dark:bg-pink-800 flex items-center justify-center">
                      <Package className="h-6 w-6 sm:h-8 sm:w-8 text-pink-600 dark:text-pink-300" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="vehicles" className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <TabsList className="glass-strong">
                  <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
                  <TabsTrigger value="customers">Customers</TabsTrigger>
                  <TabsTrigger value="sales">Sales</TabsTrigger>
                </TabsList>

                <Button
                  onClick={() => navigate("/admin/truecaller-simulator")}
                  variant="outline"
                  className="gap-2 border-blue-500 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                >
                  <MessageSquare className="h-4 w-4" />
                  Truecaller SMS Simulator
                </Button>
              </div>

              <TabsContent value="vehicles" className="space-y-4">
                <Card className="glass-strong">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Recent Vehicles</CardTitle>
                      <Button onClick={() => navigate("/admin/cars")}>View All</Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Stock ID</TableHead>
                            <TableHead>Make & Model</TableHead>
                            <TableHead>Year</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {stats.totalVehicles > 0 ? (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center">
                                <Button variant="link" onClick={() => navigate("/admin/cars")}>
                                  Click to view all vehicles
                                </Button>
                              </TableCell>
                            </TableRow>
                          ) : (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center text-muted-foreground">
                                No vehicles yet. Add your first vehicle.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="customers" className="space-y-4">
                <Card className="glass-strong">
                  <CardHeader>
                    <CardTitle>Customer Management</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredCustomers.length === 0 && searchQuery ? (
                            <TableRow>
                              <TableCell colSpan={7} className="text-center text-muted-foreground">
                                No customers found matching "{searchQuery}"
                              </TableCell>
                            </TableRow>
                          ) : (
                            filteredCustomers.map((customer) => (
                              <TableRow key={customer.id}>
                                <TableCell className="font-medium">{customer.full_name}</TableCell>
                                <TableCell>{customer.email}</TableCell>
                                <TableCell>{customer.phone}</TableCell>
                                <TableCell>{customer.county_city || "N/A"}</TableCell>
                                <TableCell>
                                  <Badge variant={customer.user_roles?.[0]?.role === "admin" ? "default" : "secondary"}>
                                    {customer.user_roles?.[0]?.role || "customer"}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {new Date(customer.created_at).toLocaleDateString()}
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <Ban className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="destructive">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="sales" className="space-y-4">
                <Card className="glass-strong">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Sales Overview</CardTitle>
                      <Button onClick={() => navigate("/admin/sales")}>View Analytics</Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="glass p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Revenue</p>
                        <p className="text-2xl font-bold">KSh {stats.monthlySales.toLocaleString()}</p>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => navigate("/admin/sales")}
                      >
                        View Detailed Analytics
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;

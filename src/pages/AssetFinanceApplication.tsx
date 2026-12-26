import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FileText, CheckCircle2, ShieldCheck, Building2, User, Car,
  Phone, Briefcase, CreditCard, Loader2, ArrowLeft, Truck
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import SEO from "@/components/SEO";

const PARTNER_BANKS = [
  "Kingdom Bank",
  "Absa Bank",
  "I&M Bank",
  "KCB Bank",
  "NCBA Bank",
  "Co-operative Bank",
];

const formSchema = z.object({
  full_name: z.string().min(3, "Full name must be at least 3 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email address"),
  id_number: z.string().min(6, "Enter a valid ID or Passport number"),
  kra_pin: z.string().min(9, "Enter a valid KRA PIN"),
  date_of_birth: z.string().optional(),
  county_town: z.string().optional(),
  employment_type: z.enum(["salaried", "business"]),
  employer_or_business: z.string().optional(),
  job_title: z.string().optional(),
  monthly_income: z.string().optional(),
  employment_duration: z.string().optional(),
  business_type: z.string().optional(),
  years_in_operation: z.string().optional(),
  vehicle_name: z.string().optional(),
  vehicle_price: z.string().optional(),
  deposit_amount: z.string().optional(),
  finance_amount: z.string().optional(),
  repayment_period: z.string().default("36"),
  consent: z.boolean().refine((val) => val === true, "You must consent to proceed"),
});

type FormValues = z.infer<typeof formSchema>;

const AssetFinanceApplication = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [documents, setDocuments] = useState<{ [key: string]: File | null }>({
    national_id: null,
    kra_pin: null,
    bank_statements: null,
    payslips: null,
  });
  const [selectedCar, setSelectedCar] = useState<any>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      phone: "",
      email: "",
      id_number: "",
      kra_pin: "",
      county_town: "",
      employment_type: "salaried",
      employer_or_business: "",
      monthly_income: "",
      vehicle_name: "",
      vehicle_price: "",
      deposit_amount: "",
      finance_amount: "",
      repayment_period: "36",
      consent: false,
    },
  });

  useEffect(() => {
    const carId = searchParams.get("car");
    if (carId) fetchCarDetails(carId);
    fetchUserProfile();
  }, [searchParams]);

  const fetchCarDetails = async (carId: string) => {
    const { data: car } = await supabase.from("cars").select("*").eq("id", carId).single();
    if (car) {
      setSelectedCar(car);
      form.setValue("vehicle_name", `${car.year} ${car.make} ${car.model}`);
      form.setValue("vehicle_price", car.price?.toString() || "");
      const minDeposit = Math.ceil(car.price * 0.1);
      form.setValue("deposit_amount", minDeposit.toString());
      form.setValue("finance_amount", (car.price - minDeposit).toString());
    }
  };

  const fetchUserProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      if (profile) {
        form.setValue("full_name", profile.full_name || "");
        form.setValue("phone", profile.phone || "");
        form.setValue("email", profile.email || "");
      }
    }
  };

  const handleFileChange = (docType: string, file: File | null) => {
    setDocuments((prev) => ({ ...prev, [docType]: file }));
  };

  const uploadDocument = async (userId: string, applicationId: string, docType: string, file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${userId}/${applicationId}/${docType}_${Date.now()}.${fileExt}`;
    await supabase.storage.from("finance-documents").upload(fileName, file, { upsert: true });
    await supabase.from("application_documents").insert({
      application_id: applicationId,
      document_type: docType,
      file_path: fileName,
      file_name: file.name,
      file_size: file.size,
    });
  };

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Save to Supabase database & upload documents if signed in
      if (user) {
        const { data: application, error: appError } = await supabase
          .from("asset_finance_applications")
          .insert({
            user_id: user.id,
            full_name: values.full_name,
            phone: values.phone,
            email: values.email,
            id_number: values.id_number,
            kra_pin: values.kra_pin,
            date_of_birth: values.date_of_birth || null,
            county_town: values.county_town || null,
            employment_type: values.employment_type,
            employer_or_business: values.employer_or_business || null,
            job_title: values.job_title || null,
            monthly_income: values.monthly_income ? parseFloat(values.monthly_income) : null,
            employment_duration: values.employment_duration || null,
            business_type: values.business_type || null,
            years_in_operation: values.years_in_operation ? parseInt(values.years_in_operation, 10) : null,
            vehicle_name: values.vehicle_name || null,
            vehicle_id: selectedCar?.id || null,
            vehicle_price: values.vehicle_price ? parseFloat(values.vehicle_price) : null,
            deposit_amount: values.deposit_amount ? parseFloat(values.deposit_amount) : 0,
            finance_amount: values.finance_amount ? parseFloat(values.finance_amount) : null,
            repayment_period: parseInt(values.repayment_period, 10),
            status: "pending",
          })
          .select()
          .single();

        if (appError) {
          console.error("Finance DB insert error:", appError);
        } else if (application) {
          for (const [docType, file] of Object.entries(documents)) {
            if (file) await uploadDocument(user.id, application.id, docType, file);
          }
        }
      }

      // Send silently in background to WhatsApp + Email (customer stays on page)
      const { error: fnError } = await supabase.functions.invoke("notify-application", {
        body: {
          type: "asset-finance",
          name: values.full_name,
          phone: values.phone,
          email: values.email,
          carModel: values.vehicle_name || "Not specified",
          details: `Track: ${values.employment_type}, ID: ${values.id_number}, KRA: ${values.kra_pin}, Income: KES ${values.monthly_income || "N/A"}, Price: KES ${values.vehicle_price || "N/A"}, Deposit: KES ${values.deposit_amount || "N/A"}, Term: ${values.repayment_period} months`,
          message: `County: ${values.county_town || "N/A"}, Organization: ${values.employer_or_business || "N/A"}`,
        },
      });

      if (fnError) {
        console.error("Background notify-application error:", fnError);
      }

      setSubmitted(true);
      toast({
        title: "Application Submitted!",
        description: "We received your financing request and will contact you shortly.",
      });
    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-brand-red selection:text-white font-sans antialiased overflow-x-hidden pb-20 text-slate-900 dark:text-slate-100">
      <SEO
        title="Asset Financing & Lipa Mdogo Mdogo Car Loans | Justice Ultimate"
        description="Apply for up to 90% car financing (employed) and 80% (business owners) in Kenya. Deposits from KSh 100,000, monthly installments from KSh 20,000/mo, partnered with leading Kenyan banks."
      />

      {/* Clean Header */}
      <section className="relative bg-slate-950 text-white border-b border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="container mx-auto px-4 py-12 sm:py-16 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <Badge className="bg-brand-red text-white border-none text-xs font-bold px-3.5 py-1 rounded-full w-fit flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5" />
                90% Employed • 80% Business Owners
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Car Asset <span className="text-brand-red">Financing</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Drive today with deposits from <strong className="text-white">KSh 100,000</strong> and monthly installments from{" "}
                <strong className="text-white">KSh 20,000/month</strong>. Fast 48–72 hour approval with Kenya&apos;s top banks.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => navigate("/catalogue")}
                className="rounded-xl border-white/30 bg-white/10 hover:bg-white hover:text-slate-900 text-white font-bold text-xs h-11 px-5"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Browse Cars
              </Button>
              <Button
                onClick={() => navigate("/trade-in")}
                className="rounded-xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-xs h-11 px-5"
              >
                Trade-In Deposit
              </Button>
            </div>
          </div>

          {/* Partner Banks Strip */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold text-slate-400 mr-2">Partner Banks:</span>
            {PARTNER_BANKS.map((bank) => (
              <span key={bank} className="px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-semibold text-white">
                {bank}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Main Form & Sidebar */}
      <div className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Application Form (Span 8) */}
          <div className="lg:col-span-8 space-y-6">
            {submitted && (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    Financing Application Submitted Successfully!
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    Our finance desk has received your application and will contact you shortly.
                  </p>
                </div>
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* 1. Identity */}
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <User className="h-4 w-4 text-brand-red" />
                      1. Personal &amp; ID Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid sm:grid-cols-2 gap-4 pt-5">
                    <FormField control={form.control} name="full_name" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">Full Legal Name</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="John Doe" {...field} /></FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">Phone Number</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="07XX XXX XXX" {...field} /></FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">Email Address</FormLabel>
                        <FormControl><Input type="email" className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="john@example.com" {...field} /></FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="id_number" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">National ID / Passport</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="12345678" {...field} /></FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="kra_pin" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">KRA PIN</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="A000000000Z" {...field} /></FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="county_town" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">County / Town</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="e.g. Nairobi, Mombasa" {...field} /></FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                  </CardContent>
                </Card>

                {/* 2. Income Track */}
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-brand-red" />
                      2. Employment / Business Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-5">
                    <FormField control={form.control} name="employment_type" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">Applicant Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="salaried">Salaried Employee (Up to 90% Financing)</SelectItem>
                            <SelectItem value="business">Business Owner (Up to 80% Financing)</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />

                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField control={form.control} name="employer_or_business" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold">Employer / Business Name</FormLabel>
                          <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="Company or Business Name" {...field} /></FormControl>
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="monthly_income" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold">Net Monthly Income (KSh)</FormLabel>
                          <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="e.g. 120000" {...field} /></FormControl>
                        </FormItem>
                      )} />
                    </div>
                  </CardContent>
                </Card>

                {/* 3. Vehicle & Loan Terms */}
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Car className="h-4 w-4 text-brand-red" />
                      3. Vehicle &amp; Repayment Plan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid sm:grid-cols-2 gap-4 pt-5">
                    <FormField control={form.control} name="vehicle_name" render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel className="text-xs font-bold">Car You Want to Finance</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="e.g. 2018 Toyota Fielder or Mazda CX-5" {...field} /></FormControl>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="vehicle_price" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">Vehicle Price (KSh)</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="e.g. 1500000" {...field} /></FormControl>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="deposit_amount" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold">Available Deposit (KSh)</FormLabel>
                        <FormControl><Input className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" placeholder="From 100000" {...field} /></FormControl>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="repayment_period" render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel className="text-xs font-bold">Repayment Period</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="12">12 Months</SelectItem>
                            <SelectItem value="24">24 Months</SelectItem>
                            <SelectItem value="36">36 Months</SelectItem>
                            <SelectItem value="48">48 Months</SelectItem>
                            <SelectItem value="60">60 Months</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                  </CardContent>
                </Card>

                {/* 4. Documents (Optional on web form so no lead is lost) */}
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileText className="h-4 w-4 text-brand-red" />
                      4. Supporting Documents <span className="text-xs font-normal text-slate-400">(Optional — PDF / JPG)</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid sm:grid-cols-2 gap-4 pt-5">
                    {[
                      { key: "national_id", label: "National ID / Passport" },
                      { key: "kra_pin", label: "KRA PIN Certificate" },
                      { key: "bank_statements", label: "Bank / M-Pesa Statements" },
                      { key: "payslips", label: "Latest 3 Months Payslips" },
                    ].map((doc) => (
                      <div key={doc.key} className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between">
                          <span>{doc.label}</span>
                          {documents[doc.key] && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        </label>
                        <Input
                          type="file"
                          onChange={(e) => handleFileChange(doc.key, e.target.files?.[0] || null)}
                          className="h-10 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 file:bg-slate-900 dark:file:bg-brand-red file:text-white file:border-none file:rounded-lg file:px-3 file:py-1 file:mr-3 cursor-pointer"
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                  <CardContent className="pt-5">
                    <FormField control={form.control} name="consent" render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-300">
                            I authorize Justice Ultimate Automobiles to review my details and contact me regarding vehicle financing.
                          </FormLabel>
                          <FormMessage className="text-xs" />
                        </div>
                      </FormItem>
                    )} />
                  </CardContent>
                </Card>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-13 py-3.5 rounded-xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-sm shadow-lg"
                >
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Submit Financing Application"}
                </Button>
              </form>
            </Form>
          </div>

          {/* Requirements & Support Sidebar (Span 4) */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Financing Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 pt-5">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-brand-red flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Employed Applicants (Up to 90%)
                  </h4>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                    <li>• National ID &amp; KRA PIN</li>
                    <li>• 3 most recent payslips</li>
                    <li>• 6 months bank statements</li>
                  </ul>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Business Owners (Up to 80%)
                  </h4>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                    <li>• National ID &amp; KRA PIN</li>
                    <li>• Business registration / Certificate</li>
                    <li>• 6–12 months bank / M-Pesa statements</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-red">Finance Desk</p>
                <h3 className="text-lg font-extrabold">Fast &amp; Transparent Approval</h3>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Direct partner bank rates with no hidden fees</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-red shrink-0" />
                  <span>7-day countrywide doorstep delivery</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Phone className="h-4 w-4 text-brand-red shrink-0" />
                  <a href="tel:+254751555544" className="font-bold text-white hover:text-brand-red">
                    +254 751 555 544
                  </a>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetFinanceApplication;

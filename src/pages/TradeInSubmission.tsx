import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Car, RefreshCw, ShieldCheck, CheckCircle2, Clock,
  ArrowLeft, Upload, X, MapPin, Phone, Truck
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import SEO from "@/components/SEO";

const TradeInSubmission = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    car_make: "",
    car_model: "",
    car_year: "",
    car_mileage: "",
    car_condition: "good",
    description: "",
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6 - photos.length);
    if (files.length === 0) return;

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPhotos((prev) => [...prev, ...files]);
    setPhotoPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadOptionalPhotos = async (userId?: string): Promise<string[]> => {
    if (photos.length === 0) return [];
    const uploadedUrls: string[] = [];

    for (const file of photos) {
      try {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `trade-ins/${userId || "guest"}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("car-images")
          .upload(path, file, { upsert: true });

        if (!uploadError) {
          const { data: urlData } = supabase.storage.from("car-images").getPublicUrl(path);
          if (urlData?.publicUrl) uploadedUrls.push(urlData.publicUrl);
        }
      } catch (err) {
        console.error("Optional photo upload skipped:", err);
      }
    }
    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const uploadedPhotos = await uploadOptionalPhotos(session?.user?.id);

      // Save to system (trade_ins table) if user is signed in
      if (session?.user?.id) {
        const { error } = await supabase.from("trade_ins").insert([
          {
            user_id: session.user.id,
            customer_name: formData.name,
            customer_email: formData.email,
            customer_phone: formData.phone,
            car_make: formData.car_make,
            car_model: formData.car_model,
            car_year: parseInt(formData.car_year, 10) || new Date().getFullYear(),
            car_mileage: formData.car_mileage,
            car_condition: formData.car_condition,
            description: formData.description,
            images: uploadedPhotos.length > 0 ? uploadedUrlsFallback(uploadedPhotos) : null,
            status: "pending",
          } as any,
        ]);

        if (error) {
          console.error("trade_ins insert error:", error);
        }
      }

      // Send to WhatsApp + Email silently on the server (customer stays on page)
      await Promise.allSettled([
        supabase.functions.invoke("send-notifications", {
          body: {
            type: "trade_in",
            to: formData.email,
            data: {
              customerName: formData.name,
              carMake: formData.car_make,
              carModel: formData.car_model,
              carYear: formData.car_year,
              carMileage: formData.car_mileage,
              carCondition: formData.car_condition,
            },
          },
        }),
        supabase.functions.invoke("notify-application", {
          body: {
            type: "trade-in",
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
            carModel: `${formData.car_year} ${formData.car_make} ${formData.car_model}`,
            details: `Mileage: ${formData.car_mileage}, Condition: ${formData.car_condition}${uploadedPhotos.length > 0 ? `, Photos: ${uploadedPhotos.length}` : ""}`,
            message: formData.description || "Trade-in valuation request",
          },
        }),
      ]);

      setSubmitted(true);
      toast({
        title: "Trade-In Submitted!",
        description: "We received your vehicle details and will contact you within 48 hours.",
      });
      setFormData({
        name: "",
        email: "",
        phone: "",
        car_make: "",
        car_model: "",
        car_year: "",
        car_mileage: "",
        car_condition: "good",
        description: "",
      });
      setPhotos([]);
      setPhotoPreviews([]);
    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-brand-red selection:text-white font-sans antialiased overflow-x-hidden pb-20 text-slate-900 dark:text-slate-100">
      <SEO
        title="Trade-In & Upgrade Your Car | Justice Ultimate Automobiles"
        description="Swap your current car for a newer Japanese or European import in Kenya. Fast market valuation, optional photo upload, and instant deposit credit toward asset financing."
      />

      {/* Clean Header */}
      <section className="relative bg-slate-950 text-white border-b border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="container mx-auto px-4 py-12 sm:py-16 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <Badge className="bg-brand-red text-white border-none text-xs font-bold px-3.5 py-1 rounded-full w-fit flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" />
                48-Hour Valuation • Instant Deposit Credit
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Trade-In &amp; <span className="text-brand-red">Upgrade</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Use your current vehicle as part or full deposit toward any car in our showroom. Submit your car details below—photos are completely optional.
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
                onClick={() => navigate("/asset-finance")}
                className="rounded-xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-xs h-11 px-5"
              >
                90% Financing
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Trade-In Form (Span 8) */}
          <div className="lg:col-span-8 space-y-6">
            {submitted && (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    Trade-In Request Submitted Successfully!
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    Our valuation team has received your vehicle details and will contact you shortly.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Owner Details */}
              <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                    1. Your Contact Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-4 pt-5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Full Name</Label>
                    <Input
                      className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Phone Number</Label>
                    <Input
                      className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      type="tel"
                      placeholder="07XX XXX XXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Email Address</Label>
                    <Input
                      className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Vehicle Details */}
              <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Car className="h-4 w-4 text-brand-red" />
                    2. Vehicle Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Make / Brand</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        value={formData.car_make}
                        onChange={(e) => setFormData({ ...formData, car_make: e.target.value })}
                        placeholder="e.g., Toyota"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Model</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        value={formData.car_model}
                        onChange={(e) => setFormData({ ...formData, car_model: e.target.value })}
                        placeholder="e.g., Fielder, CX-5"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Year</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        type="number"
                        value={formData.car_year}
                        onChange={(e) => setFormData({ ...formData, car_year: e.target.value })}
                        placeholder="e.g., 2018"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Mileage (KM)</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        value={formData.car_mileage}
                        onChange={(e) => setFormData({ ...formData, car_mileage: e.target.value })}
                        placeholder="e.g., 65,000"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Condition</Label>
                      <Select
                        value={formData.car_condition}
                        onValueChange={(value) => setFormData({ ...formData, car_condition: value })}
                      >
                        <SelectTrigger className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excellent">Excellent</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="fair">Fair</SelectItem>
                          <SelectItem value="poor">Needs Work</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Optional Photos */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        Car Photos <span className="text-slate-400 font-normal">(Optional — up to 6 photos)</span>
                      </Label>
                    </div>
                    <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-brand-red/60 cursor-pointer transition-colors">
                      <Upload className="h-5 w-5 text-brand-red" />
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Click to upload car photos (optional)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>

                    {photoPreviews.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-2">
                        {photoPreviews.map((src, i) => (
                          <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                            <img src={src} alt={`Preview ${i + 1}`} className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removePhoto(i)}
                              className="absolute top-1 right-1 h-5 w-5 rounded-full bg-slate-950/80 text-white flex items-center justify-center"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Notes / Car You Want to Upgrade To <span className="text-slate-400 font-normal">(Optional)</span>
                    </Label>
                    <Textarea
                      className="rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Mention any extras, service history, or which car you'd like to upgrade to..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-13 py-3.5 rounded-xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-sm shadow-lg"
              >
                {loading ? "Submitting Valuation Request..." : "Submit Trade-In Request"}
              </Button>
            </form>
          </div>

          {/* Sidebar (Span 4) */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white">
                  How Trade-In Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                {[
                  { step: "01", title: "Submit Details", desc: "Share your car's make, model, year & mileage." },
                  { step: "02", title: "Market Valuation", desc: "Get a fair valuation estimate within 48 hours." },
                  { step: "03", title: "Quick Inspection", desc: "Brief verification at our Westlands yard." },
                  { step: "04", title: "Drive Your Upgrade", desc: "Use the value as deposit & drive away." },
                ].map((item) => (
                  <div key={item.step} className="flex gap-3.5 items-start">
                    <span className="text-sm font-black text-brand-red bg-brand-red/10 px-2.5 py-1 rounded-lg">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-red">Why Trade In With Us</p>
                <h3 className="text-lg font-extrabold">Fast, Transparent Exchange</h3>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Full NTSA TIMS logbook transfer handled</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>48-hour valuation turnaround</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-red shrink-0" />
                  <span>Countrywide delivery for your new car</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>Mpesi Lane 11, Westlands, Nairobi</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Phone className="h-4 w-4 text-brand-red shrink-0" />
                  <a href="tel:+254722827458" className="font-bold text-white hover:text-brand-red">
                    +254 722 827 458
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

function uploadedUrlsFallback(urls: string[]): string[] {
  return urls;
}

export default TradeInSubmission;

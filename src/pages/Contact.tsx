import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Headphones,
  ShoppingBag,
  User,
  ShieldCheck,
  Navigation,
  ArrowLeft,
  CheckCircle2,
  Truck,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import SEO from "@/components/SEO";

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // 1. Save message in the system (contact_submissions + admin notification)
      const { error } = await supabase.from("contact_submissions").insert([
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
        },
      ]);

      if (error) throw error;

      const { data: adminData } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "admin")
        .limit(1)
        .maybeSingle();

      if (adminData) {
        await supabase.from("notifications").insert({
          user_id: adminData.user_id,
          title: "New Contact Submission",
          message: `${formData.name} sent a message: ${formData.subject}`,
          type: "contact",
        });
      }

      // 2. Send to WhatsApp + Email silently on the server (no redirect, no WhatsApp popup)
      const { error: fnError } = await supabase.functions.invoke("notify-contact", {
        body: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
        },
      });

      if (fnError) {
        console.error("Background notify-contact error:", fnError);
      }

      setSubmitted(true);
      toast({
        title: "Message sent!",
        description: "We will contact you shortly.",
      });
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (error: unknown) {
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-brand-red selection:text-white font-sans antialiased overflow-x-hidden pb-20 text-slate-900 dark:text-slate-100">
      <SEO
        title="Contact Us | Justice Ultimate Automobiles Nairobi"
        description="Get in touch with Justice Ultimate Automobiles in Westlands, Nairobi for car sales, 90% asset financing, trade-ins, and 7-day countrywide delivery."
      />

      {/* Clean, High-Contrast Header */}
      <section className="relative bg-slate-950 text-white border-b border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 opacity-95" />
        <div className="container mx-auto px-4 py-12 sm:py-16 relative z-10 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <Badge className="bg-brand-red text-white border-none text-xs font-bold px-3.5 py-1 rounded-full w-fit flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                Westlands, Nairobi • Countrywide Support
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Contact <span className="text-brand-red">Us</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Have a question about a car, Lipa Mdogo Mdogo financing, trade-in, or countrywide doorstep delivery? Send us a message and our team will respond promptly.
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
                onClick={() => navigate("/appoint")}
                className="rounded-xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-xs h-11 px-5"
              >
                Book Yard Visit
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl space-y-10">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form (Span 7) */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center">
                      <Send className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                        Send Us a Message
                      </CardTitle>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Delivered instantly to our sales &amp; support desk
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                    Fast Response
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                {submitted && (
                  <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                        Message sent! We will contact you shortly.
                      </p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300">
                        Your inquiry has been logged in our system and forwarded to our team.
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Full Name</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Email Address</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Phone Number</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        type="tel"
                        placeholder="07XX XXX XXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Subject</Label>
                      <Input
                        className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        placeholder="e.g., Car Inquiry, Financing, Trade-In"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Message</Label>
                    <Textarea
                      className="rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white min-h-[140px]"
                      placeholder="Tell us which car you are looking for, your preferred payment plan, or delivery county..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-sm shadow-lg"
                  >
                    {submitting ? "Sending Message..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Department Email Tiles */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { icon: Mail, label: "General Inquiries", email: "info@justiceultimateautomobiles.com" },
                { icon: Headphones, label: "Customer Support", email: "support@justiceultimateautomobiles.com" },
                { icon: ShoppingBag, label: "Vehicle Sales", email: "sales@justiceultimateautomobiles.com" },
              ].map((dept, i) => (
                <Card
                  key={i}
                  className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl hover:shadow-md transition-all"
                >
                  <CardContent className="p-4 flex flex-col items-center text-center space-y-2">
                    <div className="h-9 w-9 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center">
                      <dept.icon className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{dept.label}</p>
                    <a
                      href={`mailto:${dept.email}`}
                      className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-brand-red break-all"
                    >
                      {dept.email}
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Contact Details Sidebar (Span 5) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Phone Lines */}
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Direct Phone Lines
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                {[
                  { icon: Phone, title: "Main Sales Line", val: "+254 751 555 544", href: "tel:+254751555544" },
                  { icon: User, title: "Customer Care & Sales", val: "+254 722 827 458", href: "tel:+254722827458" },
                ].map((contact, i) => (
                  <a
                    key={i}
                    href={contact.href}
                    className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-brand-red/50 transition-colors group"
                  >
                    <div className="h-10 w-10 rounded-xl bg-brand-red/10 text-brand-red flex items-center justify-center shrink-0">
                      <contact.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{contact.title}</p>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-brand-red transition-colors">
                        {contact.val}
                      </p>
                    </div>
                  </a>
                ))}
              </CardContent>
            </Card>

            {/* Showroom Location */}
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-brand-red text-xs font-bold uppercase tracking-wider">
                  <MapPin className="h-4 w-4" />
                  Visit Our Showroom
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Muthithi Road, Mpesi Lane 11
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Westlands, Nairobi, Kenya
                </p>
                <Button
                  variant="outline"
                  className="w-full h-10 rounded-xl border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs hover:bg-slate-900 hover:text-white dark:hover:bg-brand-red"
                  onClick={() => window.open("https://maps.app.goo.gl/7x51yn7VHwHfpEpV8", "_blank")}
                >
                  <Navigation className="h-3.5 w-3.5 mr-1.5" />
                  Open in Google Maps
                </Button>
              </div>
            </Card>

            {/* Opening Hours & Countrywide Delivery */}
            <Card className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-brand-red shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">Opening Hours (EAT)</p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Mon – Sat: 8:00 AM – 6:00 PM<br />
                    Sunday: 9:00 AM – 5:00 PM
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-start gap-3">
                <Truck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">Countrywide Delivery</p>
                  <p className="text-xs text-slate-300">
                    All 47 counties covered within 7 working days—order from Kenya or abroad.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

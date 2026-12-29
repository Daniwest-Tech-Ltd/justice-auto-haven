import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, MapPin, RefreshCw, Search, TrendingUp, Users, CarFront, WalletCards, BarChart3, Globe2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { marketBodyTypes, marketMakeOptions } from "@/data/marketFixtures";

type CarRow = { id: string; make: string; model: string; year: number; price: number; yard_location?: string | null; status?: string | null; created_at?: string | null };
type ViewRow = { car_id: string; viewed_at: string };
const COLORS = ["#e11d48", "#2563eb", "#f59e0b", "#10b981", "#8b5cf6", "#06b6d4"];
const KES = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-KE", { notation: "compact", maximumFractionDigits: 1 });
const formatMoney = (value: number) => KES.format(value || 0).replace("KES", "KES ");
const modelName = (car: CarRow) => `${car.make} ${car.model}`.trim();

const Market = () => {
  const [cars, setCars] = useState<CarRow[]>([]);
  const [views, setViews] = useState<ViewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [externalSyncing, setExternalSyncing] = useState(false);
  const [externalMessage, setExternalMessage] = useState("");
  const [externalCount, setExternalCount] = useState<number | null>(null);
  const [make, setMake] = useState("all");
  const [body, setBody] = useState("all");
  const [budget, setBudget] = useState("all");
  const weekWindow = useMemo(() => {
    const start = new Date();
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }, []);

  const loadMarket = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [carsResult, viewsResult] = await Promise.all([
        supabase.from("cars").select("id, make, model, year, price, yard_location, status, created_at"),
        supabase.from("vehicle_views").select("car_id, viewed_at").gte("viewed_at", new Date(Date.now() - 30 * 86400000).toISOString()),
      ]);
      if (carsResult.error) throw carsResult.error;
      if (viewsResult.error) throw viewsResult.error;
      setCars((carsResult.data || []) as CarRow[]);
      setViews((viewsResult.data || []) as ViewRow[]);
      setLastSynced(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : "Market data could not be loaded.";
      setError(message.includes("402") || message.toLowerCase().includes("payment required")
        ? "Live market data is temporarily unavailable because the data service needs to be reactivated. The page will reconnect automatically when the service is restored."
        : message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMarket(); }, [loadMarket]);

  useEffect(() => {
    const channel = supabase.channel("market-sync-status")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "market_sync_runs" }, (payload) => {
        const run = payload.new as { status?: string; result_count?: number; error_message?: string };
        if (run.status === "completed") {
          setExternalCount(run.result_count || 0);
          setExternalMessage(`${run.result_count || 0} public listing signals are available from the latest sync.`);
        }
        if (run.status === "failed") setExternalMessage(run.error_message || "The public market sync could not be completed.");
      })
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setExternalMessage("Live updates are temporarily offline. The dashboard will continue using the latest available data.");
          void supabase.removeChannel(channel);
        }
      });
    return () => { void supabase.removeChannel(channel); };
  }, []);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_MARKET_AGENT_WS_URL;
    if (!socketUrl) return;
    const socket = new WebSocket(socketUrl);
    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as { type?: string; status?: string; result_count?: number; error?: string };
        if (message.type === "market_sync" && message.status === "completed") {
          setExternalCount(message.result_count || 0);
          setExternalMessage(`${message.result_count || 0} public listing signals received from the live market agent.`);
        }
        if (message.type === "market_sync" && message.status === "failed") setExternalMessage(message.error || "The live market agent could not complete a sync.");
      } catch { setExternalMessage("The live market agent returned an unreadable update."); }
    };
    return () => socket.close();
  }, []);

  const runExternalSearch = async () => {
    setExternalSyncing(true);
    setExternalMessage("");
    const { data, error: invokeError } = await supabase.functions.invoke("market-intelligence-search", { body: { requestedAt: new Date().toISOString() } });
    if (invokeError || data?.error) setExternalMessage(data?.error || invokeError?.message || "External market search is unavailable.");
    else { setExternalCount(data.resultCount || 0); setExternalMessage(`${data.resultCount || 0} public listing signals collected from ${data.sources?.length || 0} Kenyan platforms.`); }
    setExternalSyncing(false);
  };

  const makes = useMemo(() => Array.from(new Set([...marketMakeOptions, ...cars.map((car) => car.make).filter(Boolean)])).sort(), [cars]);
  const inferBodyType = (car: CarRow) => {
    const text = `${car.make} ${car.model}`.toLowerCase();
    if (/hilux|d-max|ranger|navara|triton|amarok/.test(text)) return "Pickup / Double Cab";
    if (/probox|succeed|nv200|every|hijet|hiace|sprinter|transporter/.test(text)) return "Van / Microvan";
    if (/voxy|noah|serena|stream|biante|sienta|alphard|caddy|ertiga|coaster/.test(text)) return "Minivan / MPV";
    if (/rav4|cx-5|cx-8|forester|x-trail|harrier|cr-v|defender|prado|glc|x5|pajero|outlander|tucson|sportage|evoque|range rover/.test(text)) return "SUV";
    if (/fielder|atenza wagon|legacy wagon|v60|passat variant|levorg/.test(text)) return "Station Wagon / Estate";
    if (/86|brz|gt-r|mx-5|m4|mustang|911|tt|cayman|boxster/.test(text)) return "Coupe / Sports";
    if (/c-hr|hr-v|cx-3|juke|vitara|seltos|creta|xv|qashqai/.test(text)) return "Crossover";
    if (/vitz|demio|swift|fit|note|aqua|passo|alto|polo|picanto|mira|move|leaf/.test(text)) return "Hatchback (Dudu)";
    return "Saloon / Sedan";
  };
  const filteredCars = useMemo(() => cars.filter((car) => {
    const matchesMake = make === "all" || car.make === make;
    const matchesBudget = budget === "all" || (budget === "under-1" && car.price < 1000000) || (budget === "1-2" && car.price >= 1000000 && car.price < 2000000) || (budget === "2-5" && car.price >= 2000000 && car.price < 5000000) || (budget === "over-5" && car.price >= 5000000);
    return matchesMake && matchesBudget && (body === "all" || inferBodyType(car) === body);
  }), [cars, make, budget, body]);
  const carById = useMemo(() => new Map(cars.map((car) => [car.id, car])), [cars]);
  const thirtyDayViews = useMemo(() => views.filter((view) => carById.has(view.car_id)), [views, carById]);
  const weeklyViews = useMemo(() => thirtyDayViews.filter((view) => { const timestamp = new Date(view.viewed_at).getTime(); return timestamp >= weekWindow.start.getTime() && timestamp <= weekWindow.end.getTime(); }), [thirtyDayViews, weekWindow]);
  const searchedModels = useMemo(() => {
    const counts = new Map<string, number>();
    weeklyViews.forEach((view) => { const car = carById.get(view.car_id); if (car) counts.set(modelName(car), (counts.get(modelName(car)) || 0) + 1); });
    return Array.from(counts.entries()).map(([name, searches]) => ({ name, searches })).sort((a, b) => b.searches - a.searches).slice(0, 8);
  }, [weeklyViews, carById]);
  const modelSupply = useMemo(() => {
    const grouped = new Map<string, { name: string; onSale: number; interest: number }>();
    filteredCars.forEach((car) => { const name = modelName(car); const current = grouped.get(name) || { name, onSale: 0, interest: 0 }; current.onSale += 1; grouped.set(name, current); });
    weeklyViews.forEach((view) => { const car = carById.get(view.car_id); if (!car || !filteredCars.some((item) => item.id === car.id)) return; const name = modelName(car); const current = grouped.get(name); if (current) current.interest += 1; });
    return Array.from(grouped.values()).map((item) => ({ ...item, ratio: item.onSale ? Number((item.interest / item.onSale).toFixed(1)) : 0 })).sort((a, b) => b.ratio - a.ratio).slice(0, 8);
  }, [filteredCars, weeklyViews, carById]);
  const priceBands = useMemo(() => [{ label: "Under KES 1M", value: filteredCars.filter((car) => car.price < 1000000).length }, { label: "KES 1M–2M", value: filteredCars.filter((car) => car.price >= 1000000 && car.price < 2000000).length }, { label: "KES 2M–5M", value: filteredCars.filter((car) => car.price >= 2000000 && car.price < 5000000).length }, { label: "Over KES 5M", value: filteredCars.filter((car) => car.price >= 5000000).length }], [filteredCars]);
  const locationData = useMemo(() => Array.from(filteredCars.reduce((map, car) => { const location = car.yard_location || "Other Kenya"; map.set(location, (map.get(location) || 0) + 1); return map; }, new Map<string, number>())).map(([name, carsOnSale]) => ({ name, carsOnSale })).sort((a, b) => b.carsOnSale - a.carsOnSale).slice(0, 6), [filteredCars]);
  const trend = useMemo(() => Array.from({ length: 7 }, (_, index) => { const date = new Date(Date.now() - (6 - index) * 86400000); const key = date.toISOString().slice(0, 10); return { day: date.toLocaleDateString("en-KE", { weekday: "short" }), interest: weeklyViews.filter((view) => view.viewed_at.slice(0, 10) === key).length }; }), [weeklyViews]);
  const medianPrice = useMemo(() => { const prices = filteredCars.map((car) => car.price).filter(Boolean).sort((a, b) => a - b); return prices.length ? prices[Math.floor(prices.length / 2)] : 0; }, [filteredCars]);
  const topLocation = locationData[0]?.name || "Kenya";

  const exportPdf = () => {
    const pdf = new jsPDF();
    pdf.setTextColor(225, 29, 72); pdf.setFontSize(26); pdf.text("JUSTICE ULTIMATE", 20, 24);
    pdf.setTextColor(45, 55, 72); pdf.setFontSize(10); pdf.text("AUTOMOBILES · KENYA MARKET PULSE", 20, 31);
    pdf.setTextColor(170, 170, 170); pdf.setFontSize(42); pdf.text("JUSTICE ULTIMATE", 25, 160, { angle: 45 });
    pdf.setTextColor(30, 41, 59); pdf.setFontSize(16); pdf.text("Market intelligence report", 20, 48);
    pdf.setFontSize(10); pdf.text(`Generated ${new Date().toLocaleString("en-KE")} · Filter: ${make === "all" ? "All makes" : make}`, 20, 56);
    pdf.setFontSize(12); pdf.text(`Cars on sale: ${filteredCars.length}`, 20, 72); pdf.text(`30-day interest signals: ${thirtyDayViews.length}`, 20, 82); pdf.text(`Usual asking price: ${formatMoney(medianPrice)}`, 20, 92); pdf.text(`Leading location: ${topLocation}`, 20, 102);
    pdf.setFontSize(13); pdf.text("Most searched this week", 20, 122); pdf.setFontSize(10);
    searchedModels.forEach((item, index) => pdf.text(`${index + 1}. ${item.name} — ${item.searches} interest signals`, 24, 132 + index * 8));
    pdf.setFontSize(8); pdf.setTextColor(90, 90, 90); pdf.text("Prices are asking prices from the Justice Ultimate catalogue. Interest signals are aggregated vehicle views and should not be treated as completed sales.", 20, 230, { maxWidth: 170 });
    pdf.save(`justice-ultimate-market-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return <div className="market-page min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
    <section className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-8 lg:px-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(225,29,72,0.25),transparent_35%),linear-gradient(120deg,#020617,#0f172a)]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><Badge className="bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30">JUSTICE ULTIMATE MARKET INTELLIGENCE</Badge><div className="flex items-center gap-2 text-xs text-slate-300"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {lastSynced ? `Synced ${lastSynced.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}` : "Syncing market data"}</div></div>
        <div className="max-w-3xl"><h1 className="text-4xl font-black tracking-tight sm:text-6xl">Kenya car market, in one clear view.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">A practical market pulse for buyers, sellers and dealers. See what is moving, what is available, and where the opportunity is across Kenya.</p></div>
        <div className="mt-8 flex flex-wrap gap-3"><Button onClick={loadMarket} disabled={loading} className="bg-rose-600 hover:bg-rose-500"> <RefreshCw className={loading ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"} /> Refresh catalogue</Button><Button onClick={runExternalSearch} disabled={externalSyncing} variant="outline" className="border-amber-300/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20"><Globe2 className={externalSyncing ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"} /> Search public Kenya listings</Button><Button variant="outline" onClick={exportPdf} className="border-white/20 bg-white/5 text-white hover:bg-white/10"><Download className="mr-2 h-4 w-4" /> Export branded PDF</Button></div>
        {externalMessage && <p className="mt-4 max-w-2xl text-sm text-slate-300">{externalMessage}</p>}
      </div>
    </section>

    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8 lg:px-12">
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        <Select value={make} onValueChange={setMake}><SelectTrigger><SelectValue placeholder="Any make" /></SelectTrigger><SelectContent className="max-h-72 overflow-y-auto"><SelectItem value="all">Any make</SelectItem>{makes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
        <Select value={body} onValueChange={setBody}><SelectTrigger><SelectValue placeholder="Any body type" /></SelectTrigger><SelectContent className="max-h-72 overflow-y-auto"><SelectItem value="all">Any body type</SelectItem>{marketBodyTypes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
        <Select value={budget} onValueChange={setBudget}><SelectTrigger><SelectValue placeholder="Any budget" /></SelectTrigger><SelectContent><SelectItem value="all">Any budget</SelectItem><SelectItem value="under-1">Under KES 1M</SelectItem><SelectItem value="1-2">KES 1M to 2M</SelectItem><SelectItem value="2-5">KES 2M to 5M</SelectItem><SelectItem value="over-5">Over KES 5M</SelectItem></SelectContent></Select>
        <Button variant="secondary" onClick={() => { setMake("all"); setBody("all"); setBudget("all"); }}><Search className="mr-2 h-4 w-4" /> Apply / reset</Button>
      </div>
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error} Try refresh again or check the catalogue connection.</div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[{ label: "Cars on sale", value: compact.format(filteredCars.length), icon: CarFront, color: "text-rose-600" }, { label: "Interest this week", value: compact.format(weeklyViews.length), icon: TrendingUp, color: "text-emerald-600" }, { label: "Public listing signals", value: externalCount === null ? "Not synced" : compact.format(externalCount), icon: Globe2, color: "text-violet-600" }, { label: "Usual asking price", value: formatMoney(medianPrice), icon: WalletCards, color: "text-amber-600" }, { label: "Leading market", value: topLocation, icon: MapPin, color: "text-blue-600" }].map((stat) => <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><stat.icon className={`mb-4 h-5 w-5 ${stat.color}`} /><p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{stat.label}</p><p className="mt-2 truncate text-2xl font-black">{loading ? "—" : stat.value}</p></div>)}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="mb-5 flex items-start justify-between"><div><h2 className="text-xl font-black">Most searched this week</h2><p className="mt-1 text-sm text-slate-500">Monday {weekWindow.start.toLocaleDateString("en-KE", { day: "numeric", month: "short" })} to Sunday {weekWindow.end.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</p></div><BarChart3 className="h-5 w-5 text-rose-500" /></div><div className="h-[310px]">{searchedModels.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={searchedModels} layout="vertical" margin={{ left: 12, right: 16 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="searches" name="Interest signals" fill="#e11d48" radius={[0, 5, 5, 0]} /></BarChart></ResponsiveContainer> : <EmptyState message="No weekly interest signals yet" />}</div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="text-xl font-black">Interest trend</h2><p className="mt-1 text-sm text-slate-500">Daily movement from the last 7 days</p><div className="mt-8 h-[240px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="day" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="interest" name="Interest signals" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div></div></div>

      <div className="grid gap-6 lg:grid-cols-2"><ChartCard title="Where buyers' budgets meet stock" subtitle="Current Justice Ultimate inventory by asking-price band"><div className="h-[280px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={priceBands}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" name="Cars on sale" fill="#f59e0b" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></ChartCard><ChartCard title="Stock by region" subtitle="Where the current catalogue is located"><div className="h-[280px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={locationData} dataKey="carsOnSale" nameKey="name" cx="50%" cy="50%" outerRadius={95} label={({ name }) => name}>{locationData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div></ChartCard></div>
      <ChartCard title="Models with the strongest opportunity" subtitle="Interest signals per car currently on sale — a higher ratio means less competing stock"><div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-widest text-slate-500 dark:border-slate-800"><tr><th className="pb-3">Car</th><th className="pb-3">Interest signals</th><th className="pb-3">On sale</th><th className="pb-3 text-right">Signals per car</th></tr></thead><tbody>{modelSupply.map((item) => <tr key={item.name} className="border-b border-slate-100 dark:border-slate-800"><td className="py-4 font-bold">{item.name}</td><td className="py-4">{item.interest}</td><td className="py-4">{item.onSale}</td><td className="py-4 text-right font-black text-rose-600">{item.ratio}×</td></tr>)}{!modelSupply.length && <tr><td colSpan={4} className="py-8 text-center text-slate-500">No matching models in this filter.</td></tr>}</tbody></table></div></ChartCard>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"><h2 className="mb-2 text-lg font-black text-slate-900 dark:text-white">How to use this page</h2><p>Use the weekly ranking to plan stock, the budget bands to price for real demand, and the regional view to decide where to market a car. Asking prices come from the current catalogue. Interest signals are aggregated vehicle views and are not completed sales or a formal valuation. Data refreshes from the connected catalogue when you open or refresh this page.</p><div className="mt-4 flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider text-slate-500"><span className="inline-flex items-center gap-2"><Users className="h-4 w-4" /> Buyer demand</span><span className="inline-flex items-center gap-2"><CarFront className="h-4 w-4" /> Dealer stock</span><a className="inline-flex items-center gap-2 text-rose-600 hover:underline" href="/catalogue">Browse live catalogue <ExternalLink className="h-3 w-3" /></a></div></div>
    </main>
  </div>;
};

const ChartCard = ({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) => <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="text-xl font-black">{title}</h2><p className="mt-1 text-sm text-slate-500">{subtitle}</p><div className="mt-4">{children}</div></section>;
const EmptyState = ({ message }: { message: string }) => <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500 dark:bg-slate-950">{message}</div>;
export default Market;

import { Link, Outlet, useLocation } from "react-router-dom";
import { BarChart3, CarFront, Download, Search, Store } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { exportMarketPdf } from "@/lib/exportMarketPdf";

const tabs = [
  { to: "/market/buyers", label: "For buyers", icon: Search },
  { to: "/market/sellers", label: "For sellers & dealers", icon: Store },
  { to: "/market/weekly", label: "Most searched each week", icon: BarChart3 },
];

const MarketShell = () => {
  const location = useLocation();
  const reportRef = useRef<HTMLElement>(null);
  const [exporting, setExporting] = useState(false);
  const exportReport = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const section = location.pathname.endsWith("/weekly") ? "weekly" : location.pathname.endsWith("/sellers") ? "sellers-dealers" : location.pathname.endsWith("/buyers") ? "buyers" : "market-overview";
      await exportMarketPdf(reportRef.current, `justice-ultimate-${section}-market-report.pdf`);
    } finally { setExporting(false); }
  };
  return <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
    <header className="border-b border-slate-200 bg-white/90 px-4 py-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl"><div className="mb-5 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><CarFront className="h-6 w-6 text-rose-600" /><div><p className="text-xs font-black uppercase tracking-[0.25em] text-rose-600">Justice Ultimate Automobiles</p><h1 className="text-2xl font-black">Kenya Market Intelligence</h1></div></div><Button data-pdf-ignore onClick={exportReport} disabled={exporting} className="bg-rose-600 hover:bg-rose-500"><Download className="mr-2 h-4 w-4" />{exporting ? "Preparing PDF..." : "Export PDF"}</Button></div><nav data-pdf-ignore className="flex flex-wrap gap-2">{tabs.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition ${location.pathname === to ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950" : "border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}><Icon className="h-4 w-4" />{label}</Link>)}</nav></div>
    </header><main ref={reportRef}><Outlet /></main>
  </div>;
};

export default MarketShell;

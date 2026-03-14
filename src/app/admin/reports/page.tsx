"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import {
    TrendingUp,
    TrendingDown,
    DollarSign,
    PieChart as PieIcon,
    Download,
    Calendar,
    ChevronDown,
    Activity,
    CreditCard,
    ArrowUpRight,
    Loader2,
    BarChart3
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    PieChart,
    Pie
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [timeframe, setTimeframe] = useState("month");

    useEffect(() => {
        fetchReports();
    }, [timeframe]);

    const fetchReports = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/admin/reports?timeframe=${timeframe}`);
            if (!res.ok) throw new Error("Analytics node synchronization failure");
            const json = await res.json();
            setData(json);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Network protocol error");
        } finally {
            setLoading(false);
        }
    };

    const COLORS = ['#3b82f6', '#8b5cf6', '#f43f5e', '#10b981', '#f59e0b', '#6366f1'];

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-foreground italic">
                            QUANTUM <span className="text-primary">CORE</span>
                        </h1>
                        <p className="text-muted-foreground mt-1 font-bold uppercase text-[10px] tracking-widest">Global Analytics & Yield Audit</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="glass px-2 py-2 rounded-2xl flex items-center gap-1">
                            {['week', 'month', 'year'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setTimeframe(t)}
                                    className={cn(
                                        "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                        timeframe === t
                                            ? "bg-primary text-white shadow-xl shadow-primary/20 scale-105"
                                            : "text-muted-foreground hover:bg-muted/50"
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                        <Button variant="outline" className="h-14 w-14 rounded-2xl border-2 border-border/60 hover:bg-primary/5 hover:border-primary/40">
                            <Download size={22} className="text-primary" />
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <LoadingState message="Crunching Quantum Datasets" />
                ) : error ? (
                    <ErrorState onRetry={fetchReports} message={error} />
                ) : (
                    <>
                        {/* Summary Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <ReportCard
                                title="Net Inflow"
                                value={formatCurrency(data?.totalIncome || 0)}
                                icon={<TrendingUp size={24} />}
                                color="emerald"
                                sub="Gross Revenue"
                            />
                            <ReportCard
                                title="Total Burn"
                                value={formatCurrency(data?.totalExpenses || 0)}
                                icon={<TrendingDown size={24} />}
                                color="rose"
                                sub="Operational Drain"
                            />
                            <ReportCard
                                title="Net Yield"
                                value={formatCurrency(data?.netProfit || 0)}
                                icon={<DollarSign size={24} />}
                                color="primary"
                                sub="Realized Profit"
                                isProfit
                            />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-premium">
                                <div className="flex items-center justify-between mb-10">
                                    <div>
                                        <h3 className="text-xl font-black italic tracking-tighter uppercase flex items-center gap-3">
                                            <PieIcon size={24} className="text-primary" />
                                            Burn Breakdown
                                        </h3>
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Categorical Allocation</p>
                                    </div>
                                    <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-primary">
                                        <ArrowUpRight size={20} />
                                    </div>
                                </div>

                                <div className="h-[350px] w-full">
                                    {data && Object.keys(data.expenseByCategory).length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={Object.entries(data.expenseByCategory).map(([name, value]) => ({ name, value }))}
                                                    innerRadius={90}
                                                    outerRadius={120}
                                                    paddingAngle={8}
                                                    dataKey="value"
                                                    stroke="none"
                                                >
                                                    {Object.keys(data.expenseByCategory).map((_, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                                        backdropFilter: 'blur(8px)',
                                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                                        borderRadius: '16px',
                                                        color: '#fff',
                                                        fontWeight: 'bold',
                                                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                                                    }}
                                                    itemStyle={{ color: '#fff', fontSize: '12px', textTransform: 'uppercase' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground italic font-bold uppercase tracking-widest opacity-30">
                                            No burn markers detected
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3 mt-10">
                                    {data && Object.entries(data.expenseByCategory).map(([name, value]: any, index) => (
                                        <div key={name} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/20 group hover:border-primary/40 transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-3 h-3 rounded-full shadow-lg" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                                <span className="text-[10px] font-black uppercase tracking-widest truncate">{name.toLowerCase()}</span>
                                            </div>
                                            <span className="text-sm font-black italic">{formatCurrency(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col gap-6">
                                <div className="card-premium flex-1">
                                    <h3 className="text-xl font-black italic tracking-tighter uppercase mb-2">Performance Metrics</h3>
                                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-10">Operational Kinetic Sync</p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <MetricCard label="Tactical Deployments" value={data?.tripCount || 0} icon={<Activity className="text-primary" />} sub="Active Routes" />
                                        <MetricCard label="Energy Drain Index" value={data && data.totalIncome ? `${((data.totalExpenses / data.totalIncome) * 100).toFixed(1)}%` : "0%"} icon={<BarChart3 className="text-rose-500" />} sub="Efficiency Ratio" />
                                    </div>

                                    <div className="mt-6 p-6 rounded-3xl bg-slate-900 text-white shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl -mr-16 -mt-16" />
                                        <div className="flex items-center justify-between relative z-10">
                                            <div>
                                                <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">Mean Revenue</p>
                                                <h4 className="text-3xl font-black italic tracking-tighter">
                                                    {data && data.tripCount ? formatCurrency(data.totalIncome / data.tripCount) : "₹0"}
                                                </h4>
                                                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Per Deployment Yield</p>
                                            </div>
                                            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                                                <CreditCard className="text-primary" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="card-premium h-1/3 flex flex-col justify-center items-center text-center bg-primary/5 border-primary/20">
                                    <BarChart3 size={48} className="text-primary mb-4 opacity-20" />
                                    <p className="text-xs font-black uppercase tracking-[0.3em] text-primary/60">Strategy optimization ready</p>
                                    <p className="text-[10px] font-medium text-muted-foreground mt-2 max-w-[200px]">Aggregate datasets indicate a 12% potential margin increase in Sector Beta.</p>
                                </div>
                            </motion.div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

function ReportCard({ title, value, icon, color, sub }: any) {
    const colors: any = {
        emerald: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-emerald-500/10",
        rose: "bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-rose-500/10",
        primary: "bg-primary/10 text-primary border-primary/20 shadow-primary/5",
    };

    return (
        <motion.div whileHover={{ y: -5 }} className="card-premium relative overflow-hidden flex flex-col justify-between h-[180px]">
            <div className={cn(
                "absolute top-0 right-0 w-32 h-32 -mr-12 -mt-12 rounded-full opacity-5 blur-2xl",
                color === 'emerald' ? 'bg-emerald-500' : color === 'rose' ? 'bg-rose-500' : 'bg-primary'
            )} />

            <div className="flex items-start justify-between">
                <div className={cn("p-4 rounded-2xl border flex items-center justify-center", colors[color])}>
                    {icon}
                </div>
                <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">{title}</p>
                    <p className="text-[10px] font-bold text-muted-foreground opacity-60 uppercase">{sub}</p>
                </div>
            </div>

            <h4 className={cn("text-3xl font-black italic tracking-tighter mt-4", color === 'primary' ? 'text-primary' : '')}>
                {value}
            </h4>
        </motion.div>
    );
}

function MetricCard({ label, value, icon, sub }: any) {
    return (
        <div className="p-6 rounded-3xl bg-muted/20 border border-border/40 group hover:border-primary/40 transition-all flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-border flex items-center justify-center shadow-sm">
                {icon}
            </div>
            <div>
                <p className="text-2xl font-black italic tracking-tighter text-foreground leading-none mb-1">{value}</p>
                <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{label}</p>
                <p className="text-[8px] font-bold text-muted-foreground/40 uppercase mt-1">{sub}</p>
            </div>
        </div>
    );
}

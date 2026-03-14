"use client";

import { useSession } from "next-auth/react";
import DashboardLayout from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import {
    Users,
    Car,
    TrendingUp,
    DollarSign,
    Plus,
    Calendar,
    ChevronRight,
    Receipt,
    Eye,
    FileText,
    ArrowUpRight,
    Activity,
    Shield
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    PointElement,
    LineElement,
    Filler
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    PointElement,
    LineElement,
    Filler
);

export default function Dashboard() {
    const { data: session, status } = useSession();
    const isAdmin = session?.user?.role === "ADMIN";
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/dashboard/stats");
            if (!res.ok) throw new Error("Synchronization failure with core telemetry");
            const data = await res.json();
            setStats(data);
        } catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "Network error");
        } finally {
            setLoading(false);
        }
    };

    if (loading || status === "loading") {
        return (
            <DashboardLayout>
                <LoadingState message="Connecting to Global Fleet Node" className="min-h-[60vh]" />
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout>
                <ErrorState onRetry={fetchStats} message={error} className="min-h-[60vh]" />
            </DashboardLayout>
        );
    }

    if (!stats) {
        return (
            <DashboardLayout>
                <ErrorState
                    onRetry={fetchStats}
                    title="No Data"
                    message="The fleet telemetry could not be initialized. Please try again."
                    className="min-h-[60vh]"
                />
            </DashboardLayout>
        );
    }

    if (isAdmin) {
        return <AdminDashboard stats={stats} user={session?.user} />;
    }

    return <DriverDashboard stats={stats} user={session?.user} />;
}

function AdminDashboard({ stats, user }: { stats: any, user: any }) {
    const doughnutData = {
        labels: ['Petrol', 'CNG', 'Food', 'Service', 'Other'],
        datasets: [{
            data: [12, 19, 3, 5, 2],
            backgroundColor: [
                'rgba(59, 130, 246, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(139, 92, 246, 0.8)',
                'rgba(100, 116, 139, 0.8)',
            ],
            borderWidth: 0,
            hoverOffset: 15,
        }],
    };

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-foreground italic">
                            <span className="text-primary">FLEET</span>CORE / ALPHA
                        </h1>
                        <p className="text-muted-foreground mt-1 font-bold uppercase text-[10px] tracking-widest leading-none">Global Control & Intelligence Platform</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">System Link Active</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <DashboardCard title="Active Units" value={stats.totalCars} icon={Car} color="blue" description="Total registered fleet" />
                    <DashboardCard title="Personnel" value={stats.totalDrivers} icon={Users} color="purple" description="Verified driver nodes" />
                    <DashboardCard title="Instant Burn" value={formatCurrency(stats.todayExpenses)} icon={Receipt} color="rose" description="Today's deficit" />
                    <DashboardCard title="Quantum Yield" value={formatCurrency(stats.monthExpenses)} icon={DollarSign} color="emerald" description="30-day accumulation" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 shadow-2xl border-none glass overflow-hidden border-t-2 border-t-primary/20">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-xl font-black italic tracking-tighter uppercase">Operational Trend</CardTitle>
                                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Historical Cost Analysis (40-Day)</CardDescription>
                            </div>
                            <Activity size={20} className="text-primary opacity-40" />
                        </CardHeader>
                        <CardContent className="h-[350px] flex items-center justify-center p-6 pt-0">
                            <Bar
                                data={{
                                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                                    datasets: [{
                                        label: 'Operational Cost',
                                        data: [12000, 19000, 15000, 22000],
                                        backgroundColor: 'rgba(59, 130, 246, 0.8)',
                                        hoverBackgroundColor: '#3b82f6',
                                        borderRadius: 12,
                                        barThickness: 32,
                                    }]
                                }}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: {
                                            beginAtZero: true,
                                            grid: { color: 'rgba(255,255,255,0.05)', drawTicks: false },
                                            border: { display: false },
                                            ticks: { font: { size: 10, weight: 'bold' }, padding: 10 }
                                        },
                                        x: {
                                            grid: { display: false },
                                            ticks: { font: { size: 10, weight: 900, family: 'Inter' }, padding: 10 }
                                        }
                                    }
                                }}
                            />
                        </CardContent>
                    </Card>

                    <Card className="shadow-2xl border-none glass overflow-hidden border-t-2 border-t-purple-500/20">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-xl font-black italic tracking-tighter uppercase">Resource Sink</CardTitle>
                                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Deficit Distribution</CardDescription>
                            </div>
                            <Shield size={20} className="text-purple-500 opacity-40" />
                        </CardHeader>
                        <CardContent className="flex flex-col items-center justify-center pb-10 relative h-[300px]">
                            <Doughnut
                                data={doughnutData}
                                options={{
                                    cutout: '80%',
                                    plugins: { legend: { display: false } },
                                    maintainAspectRatio: false,
                                }}
                            />
                            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                                <span className="text-2xl font-black italic tracking-tighter leading-none">{formatCurrency(stats.monthExpenses)}</span>
                                <span className="text-[8px] font-black uppercase text-muted-foreground tracking-[0.2em] mt-1">TOTAL BURN</span>
                            </div>
                            <div className="w-full grid grid-cols-2 gap-2 mt-8">
                                {doughnutData.labels.map((label, idx) => (
                                    <div key={label} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/20 border border-border/10">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: doughnutData.datasets[0].backgroundColor[idx] }} />
                                        <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest truncate">{label}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}

function DriverDashboard({ stats, user }: { stats: any, user: any }) {
    const groupedExpenses = stats.recentExpenses.reduce((groups: any, expense: any) => {
        const date = new Date(expense.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
        const today = new Date().toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
        const label = date === today ? 'Today' : date;

        if (!groups[label]) groups[label] = [];
        groups[label].push(expense);
        return groups;
    }, {});

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-foreground italic flex items-center gap-2">
                            HELLO, <span className="text-primary">{user?.name?.split(' ')[0]}</span>
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse hidden sm:block" />
                        </h1>
                        <p className="text-muted-foreground mt-1 font-bold uppercase text-[10px] tracking-widest leading-none">Driver Console Operational</p>
                    </div>
                    <Link href="/driver/add-expense">
                        <Button className="h-16 w-16 rounded-3xl shadow-2xl shadow-primary/40 bg-slate-950 text-white hover:scale-105 transition-transform group">
                            <Plus size={32} className="group-hover:rotate-90 transition-transform duration-500" />
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="shadow-2xl border-none glass bg-slate-900 text-white overflow-hidden group relative">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 blur-3xl -mr-12 -mt-12 group-hover:bg-primary/40 transition-all" />
                        <CardContent className="p-8 relative z-10">
                            <div className="flex items-start justify-between">
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Deployment Asset</p>
                                    <h4 className="text-2xl font-black italic tracking-tighter">{stats.car?.name || "Ready for Assignment"}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60">
                                            {stats.car?.registrationNumber || "ID REQ"}
                                        </span>
                                    </div>
                                </div>
                                <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                    <Car size={32} strokeWidth={2.5} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-2xl border-none glass overflow-hidden group">
                        <CardContent className="p-8">
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <p className="text-[9px] font-black text-rose-500 uppercase tracking-[0.2em]">Diurnal Deficit</p>
                                    <h4 className="text-4xl font-black italic tracking-tighter text-rose-500">{formatCurrency(stats.todayExpenses)}</h4>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-40">Allocated today</p>
                                </div>
                                <div className="h-14 w-14 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 group-hover:rotate-12 transition-transform">
                                    <Receipt size={32} strokeWidth={2.5} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-2xl border-none glass overflow-hidden group">
                        <CardContent className="p-8">
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <p className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em]">Septimal Accumulation</p>
                                    <h4 className="text-4xl font-black italic tracking-tighter text-emerald-500">{formatCurrency(stats.weekExpenses)}</h4>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-40">Cumulative 7-day burn</p>
                                </div>
                                <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:-rotate-12 transition-transform">
                                    <DollarSign size={32} strokeWidth={2.5} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-black italic tracking-tight uppercase">Audit Logs</h3>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mt-1">Chronological Record</p>
                        </div>
                        <Link href="/driver/history">
                            <Button variant="ghost" className="text-xs font-black uppercase tracking-widest text-primary hover:bg-primary/5 gap-2 px-4 rounded-xl">
                                FULL ARCHIVE
                                <ChevronRight size={16} />
                            </Button>
                        </Link>
                    </div>

                    <div className="space-y-10">
                        {Object.keys(groupedExpenses).length === 0 ? (
                            <div className="text-center py-32 glass rounded-[3rem] opacity-30 border-2 border-dashed flex flex-col items-center">
                                <Receipt size={64} className="mb-4 text-muted-foreground" />
                                <p className="text-sm font-black uppercase tracking-[0.3em] italic">No transaction records found</p>
                            </div>
                        ) : (
                            Object.entries(groupedExpenses).map(([date, items]: [string, any]) => (
                                <div key={date} className="space-y-4">
                                    <div className="flex items-center gap-6">
                                        <div className="px-3 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest shadow-lg">
                                            {date}
                                        </div>
                                        <div className="h-px flex-1 bg-gradient-to-r from-border/60 to-transparent" />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                                        {items.map((item: any) => (
                                            <motion.div
                                                whileHover={{ x: 5 }}
                                                key={item.id}
                                                className="card-premium p-5 rounded-3xl flex items-center justify-between group hover:border-primary/40 transition-all border-l-4 border-l-transparent hover:border-l-primary"
                                            >
                                                <div className="flex items-center gap-6">
                                                    <div className={cn(
                                                        "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                                                        item.type === 'PETROL' || item.type === 'CNG' ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" :
                                                            item.type === 'FOOD' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                                                                "bg-purple-500/10 text-purple-500 border border-purple-500/20"
                                                    )}>
                                                        <Receipt size={22} strokeWidth={2.5} />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black uppercase italic tracking-tight">{item.type} <span className="text-muted-foreground font-normal not-italic mx-2 opacity-30">/</span> <span className="text-primary">{item.car.registrationNumber}</span></h4>
                                                        {item.notes && <p className="text-[11px] text-muted-foreground font-medium italic mt-1 leading-none">"{item.notes}"</p>}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className="text-xl font-black italic tracking-tighter text-foreground">{formatCurrency(Number(item.amount))}</span>
                                                    <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl text-primary border-primary/20 hover:bg-primary hover:text-white transition-all">
                                                        <ArrowUpRight size={18} />
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

function DashboardCard({ title, value, icon: Icon, color, description }: any) {
    const colors: any = {
        blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
        purple: "text-purple-500 bg-purple-500/10 border-purple-500/20",
        rose: "text-rose-500 bg-rose-500/10 border-rose-500/20",
        emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    };

    return (
        <motion.div whileHover={{ scale: 1.02, y: -4 }}>
            <Card className="shadow-2xl border-none glass overflow-hidden group transition-all h-full bg-white/40 dark:bg-slate-900/40">
                <CardContent className="p-8 flex items-start justify-between min-h-[160px]">
                    <div className="space-y-4">
                        <div className={cn("inline-flex p-3 rounded-2xl transition-all group-hover:scale-110", colors[color])}>
                            <Icon size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] leading-none mb-2">{title}</p>
                            <h4 className="text-3xl font-black italic tracking-tighter leading-none">{value}</h4>
                            <p className="text-[9px] font-bold text-muted-foreground/40 uppercase mt-4">{description}</p>
                        </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowUpRight size={20} className="text-muted-foreground" />
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}

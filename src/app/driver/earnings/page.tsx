"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { IndianRupee, TrendingUp, Calendar, ArrowRight, Wallet, History, Navigation } from "lucide-react";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { motion } from "framer-motion";

export default function DriverEarningsPage() {
    const [data, setData] = useState<any>({ trips: [], summary: { total: 0, count: 0 } });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEarnings();
    }, []);

    const fetchEarnings = async () => {
        try {
            const res = await fetch("/api/driver/earnings");
            const json = await res.json();
            setData(json);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="text-center space-y-2">
                    <h1 className="text-2xl font-bold">Earnings Center</h1>
                    <p className="text-muted-foreground text-sm tracking-wide uppercase font-bold">Overview of your work</p>
                </div>

                {/* Big Earnings Card */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 p-8 shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -mr-32 -mt-32" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-500/10 rounded-full blur-[80px] -ml-32 -mb-32" />

                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-primary mb-4 backdrop-blur-md">
                            <Wallet size={32} />
                        </div>
                        <p className="text-white/60 text-xs font-black uppercase tracking-[0.3em] mb-2">Total Earnings</p>
                        <h2 className="text-5xl font-black text-white tracking-tight">
                            {formatCurrency(data.summary.total)}
                        </h2>

                        <div className="flex items-center gap-6 mt-8 p-4 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 w-full max-w-xs">
                            <div className="flex-1">
                                <p className="text-[10px] text-white/40 font-bold uppercase mb-1">Total Trips</p>
                                <p className="text-xl font-bold text-white tracking-widest leading-none">{data.summary.count}</p>
                            </div>
                            <div className="w-px h-8 bg-white/10" />
                            <div className="flex-1">
                                <p className="text-[10px] text-white/40 font-bold uppercase mb-1">Avg / Trip</p>
                                <p className="text-xl font-bold text-white tracking-widest leading-none">
                                    {formatCurrency(data.summary.count > 0 ? (data.summary.total / data.summary.count) : 0)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent History List */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="font-bold flex items-center gap-2">
                            <History size={18} className="text-primary" />
                            Recent Logs
                        </h3>
                        <button className="text-xs font-black text-primary uppercase tracking-widest hover:underline">View All</button>
                    </div>

                    <div className="space-y-3">
                        {loading ? (
                            Array(3).fill(0).map((_, i) => <div key={i} className="h-20 bg-muted animate-pulse rounded-2xl" />)
                        ) : data.trips.length === 0 ? (
                            <div className="card-premium py-10 text-center text-muted-foreground italic">No trips logged yet.</div>
                        ) : (
                            data.trips.map((trip: any, idx: number) => (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    key={trip.id}
                                    className="card-premium flex items-center justify-between p-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                                            <IndianRupee size={18} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm tracking-tight">{trip.destination || "Trip Record"}</span>
                                                <span className="text-[9px] bg-muted px-1.5 py-0.5 rounded-full font-bold uppercase text-muted-foreground tracking-tighter">{trip.platform}</span>
                                            </div>
                                            <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-1 mt-0.5">
                                                <Calendar size={10} />
                                                {formatDate(trip.date)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-emerald-500 text-lg leading-none">+{formatCurrency(Number(trip.amount))}</p>
                                        <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1">Paid Out</p>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Tip of the day */}
                <div className="p-5 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex gap-4 items-center">
                    <div className="p-3 bg-amber-500/20 text-amber-500 rounded-2xl shrink-0">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-amber-700 dark:text-amber-500">Earnings Pro-Tip</p>
                        <p className="text-xs text-amber-600 font-medium mt-1">Log your expenses immediately after fueling to maintain accurate profit reports.</p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

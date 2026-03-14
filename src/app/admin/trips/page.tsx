"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Search, MapPin, Navigation, Calendar, User, Car, IndianRupee, Filter, Download, ArrowRight, Loader2 } from "lucide-react";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function AdminTripsPage() {
    const [trips, setTrips] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchTrips();
    }, []);

    const fetchTrips = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/admin/trips");
            if (!res.ok) throw new Error("Failed to sync with trip database");
            const data = await res.json();
            setTrips(data);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Network protocol error");
        } finally {
            setLoading(false);
        }
    };

    const filteredTrips = trips.filter(t =>
        t.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.car.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.startLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.destination?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-foreground italic">
                            TRIP <span className="text-primary">LOGS</span>
                        </h1>
                        <p className="text-muted-foreground mt-1 font-bold uppercase text-[10px] tracking-widest">Global Movement Audit</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" className="h-14 px-6 rounded-2xl font-black italic border-2 border-border/60 gap-2">
                            <Download size={20} />
                            EXPORT
                        </Button>
                    </div>
                </div>

                <div className="glass p-2 rounded-2xl">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                        <Input
                            placeholder="Filter by Driver, Asset ID, or Vector..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-12 h-14 border-none bg-transparent text-lg font-black italic placeholder:font-normal placeholder:not-italic"
                        />
                    </div>
                </div>

                {loading ? (
                    <LoadingState message="Retrieving Flight Paths" />
                ) : error ? (
                    <ErrorState onRetry={fetchTrips} message={error} />
                ) : filteredTrips.length === 0 ? (
                    <div className="col-span-full py-20 text-center glass rounded-3xl opacity-50">
                        <Navigation size={64} className="mx-auto mb-4 text-muted-foreground" />
                        <p className="text-sm font-bold uppercase tracking-widest">Zero vectors found</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <AnimatePresence mode="popLayout">
                            {filteredTrips.map((trip, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: idx * 0.03 }}
                                    key={trip.id}
                                    className="card-premium group hover:border-primary/40 border-l-4 border-l-transparent hover:border-l-primary"
                                >
                                    <div className="flex flex-col lg:flex-row gap-6">
                                        {/* Unit Identity */}
                                        <div className="flex items-center gap-5 lg:w-1/4">
                                            <div className="relative">
                                                <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-primary border-2 border-primary/10 overflow-hidden font-black italic text-xl">
                                                    {trip.driver.name.charAt(0)}
                                                </div>
                                                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border-2 border-border flex items-center justify-center">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black italic tracking-tighter leading-none mb-2">{trip.driver.name}</h3>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9px] font-black uppercase text-primary tracking-widest bg-primary/10 px-2 py-0.5 rounded-md border border-primary/10">
                                                        {trip.platform}
                                                    </span>
                                                    <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">
                                                        {trip.car.registrationNumber}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Vector Info */}
                                        <div className="flex-1 flex flex-col md:flex-row gap-6 md:items-center py-4 md:py-0 border-y lg:border-y-0 lg:border-x border-border/40 px-0 lg:px-8">
                                            <div className="flex-1 space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500 text-xs font-black">S</div>
                                                    <span className="text-sm font-bold italic truncate">{trip.startLocation || "Sector Alpha"}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 text-xs font-black">D</div>
                                                    <span className="text-sm font-bold italic truncate">{trip.destination || "Sector Gamma"}</span>
                                                </div>
                                            </div>
                                            <div className="hidden xl:flex flex-col items-end gap-1">
                                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Timestamp</p>
                                                <p className="text-xs font-black italic">{formatDateTime(trip.date)}</p>
                                            </div>
                                        </div>

                                        {/* Financial Yield */}
                                        <div className="lg:w-1/5 flex items-center justify-between lg:justify-end gap-6 pt-4 lg:pt-0">
                                            <div className="lg:hidden text-xs font-black italic opacity-50">
                                                {formatDateTime(trip.date)}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[9px] font-black text-primary uppercase tracking-widest leading-none mb-1">Financial Yield</p>
                                                <p className="text-2xl font-black italic tracking-tighter text-emerald-500">
                                                    {formatCurrency(Number(trip.amount))}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

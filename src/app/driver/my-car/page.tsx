"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Car, Shield, Fuel, Gauge, AlertCircle, Wrench, Calendar, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function MyCarPage() {
    const [car, setCar] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCar();
    }, []);

    const fetchCar = async () => {
        try {
            const res = await fetch("/api/driver/car");
            const data = await res.json();
            setCar(data.car);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <DashboardLayout>
            <div className="h-64 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">My Assigned Car</h1>
                    <p className="text-muted-foreground text-xs font-black uppercase tracking-[0.2em] mt-1">Vehicle Details & Health</p>
                </div>

                {!car ? (
                    <div className="card-premium py-20 text-center space-y-4">
                        <div className="inline-flex p-4 rounded-full bg-rose-500/10 text-rose-500">
                            <AlertCircle size={32} />
                        </div>
                        <div>
                            <p className="text-xl font-bold">No Car Assigned</p>
                            <p className="text-muted-foreground text-sm mt-1">Please contact Admin to assign a vehicle to you.</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Visual Car Card */}
                        <div className="relative group perspective-1000">
                            <motion.div
                                whileHover={{ rotateY: 2, rotateX: -2 }}
                                className="card-premium bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-white border-0 shadow-2xl relative overflow-hidden"
                            >
                                {/* Decorative Elements */}
                                <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl opacity-50" />
                                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl opacity-30" />

                                <div className="relative z-10 flex flex-col h-full justify-between gap-12">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h2 className="text-3xl font-black italic tracking-tighter uppercase">{car.name}</h2>
                                            <p className="text-white/60 font-medium">{car.model || car.name} • {car.fuelType}</p>
                                        </div>
                                        <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
                                            <Car size={32} />
                                        </div>
                                    </div>

                                    <div className="flex items-end justify-between">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Registration</p>
                                            <p className="text-2xl font-mono font-black text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
                                                {car.registrationNumber}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest block mb-2">
                                                Active
                                            </span>
                                            <p className="text-[10px] font-bold text-white/40 italic">Assigned to you</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Car Specs / Health */}
                        <div className="grid grid-cols-2 gap-4">
                            <CarSpecItem icon={<Gauge size={20} />} label="Fuel Type" value={car.fuelType} />
                            <CarSpecItem icon={<Shield size={20} />} label="Safety Status" value="Certified" color="text-emerald-500" />
                            <CarSpecItem icon={<Wrench size={20} />} label="Last Service" value="12 Feb 2026" />
                            <CarSpecItem icon={<Calendar size={20} />} label="Next Audit" value="28 Mar 2026" />
                        </div>

                        {/* Status Alert */}
                        <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10 space-y-4">
                            <div className="flex gap-4 items-center">
                                <div className="p-3 bg-primary/20 text-primary rounded-2xl">
                                    <Info size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-primary">Daily Inspection</h4>
                                    <p className="text-xs text-muted-foreground mt-1">Ensure you check tire pressure and fuel levels before every shift.</p>
                                </div>
                            </div>
                            <button className="w-full btn-primary !bg-slate-900 border border-white/10 shadow-none hover:!bg-slate-800">
                                Submit Health Checklist
                            </button>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

function CarSpecItem({ icon, label, value, color }: any) {
    return (
        <div className="card-premium p-4 flex flex-col gap-3">
            <div className="text-muted-foreground">
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider mb-1">{label}</p>
                <p className={cn("text-sm font-bold", color || "text-foreground")}>{value}</p>
            </div>
        </div>
    );
}

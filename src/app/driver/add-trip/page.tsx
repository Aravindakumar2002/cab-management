"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { PlusCircle, Wallet, MapPin, Navigation, StickyNote, Calendar, CheckCircle2, ChevronRight, IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function AddTripPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        amount: "",
        platform: "DIRECT",
        startLocation: "",
        destination: "",
        notes: "",
        date: new Date().toISOString().split('T')[0]
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/driver/trips", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setSuccess(true);
                setTimeout(() => router.push("/dashboard"), 1500);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-md mx-auto space-y-8 animate-fade-in pb-20">
                <AnimatePresence mode="wait">
                    {success ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6"
                        >
                            <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6 border-4 border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                                <CheckCircle2 size={48} strokeWidth={3} />
                            </div>
                            <h2 className="text-3xl font-black mb-2 italic tracking-tighter">TRIP RECORDED!</h2>
                            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">Earnings updated in real-time</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8"
                        >
                            <div className="text-center">
                                <h1 className="text-3xl font-black italic tracking-tighter">NEW TRIP</h1>
                                <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] mt-1">Daily Log Submission</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="card-premium space-y-8 bg-slate-950 text-white p-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] block ml-1">Total Fare Collected</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-primary text-3xl font-black italic">
                                                ₹
                                            </div>
                                            <input
                                                type="number"
                                                step="0.01"
                                                required
                                                placeholder="0.00"
                                                autoFocus
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                                className="w-full pl-14 pr-4 py-8 rounded-3xl bg-white/5 border-2 border-white/10 text-5xl font-black italic focus:border-primary focus:ring-8 focus:ring-primary/10 focus:bg-white/10 outline-none transition-all placeholder:text-white/10"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        {["DIRECT", "UBER", "OLA"].map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, platform: p })}
                                                className={cn(
                                                    "py-3.5 rounded-2xl border-2 font-black text-[10px] tracking-[0.2em] transition-all relative overflow-hidden",
                                                    formData.platform === p
                                                        ? "bg-primary border-primary text-white shadow-[0_10px_20px_-5px_rgba(59,130,246,0.5)] scale-105"
                                                        : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                                                )}
                                            >
                                                {p}
                                                {formData.platform === p && <motion.div layoutId="activeDot" className="absolute top-1 right-1 w-1.5 h-1.5 bg-white rounded-full" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="card-premium space-y-6">
                                    <div className="space-y-4">
                                        <div className="relative">
                                            <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500" />
                                            <input
                                                type="text"
                                                placeholder="Starting Point"
                                                value={formData.startLocation}
                                                onChange={(e) => setFormData({ ...formData, startLocation: e.target.value })}
                                                className="input-field pl-12 py-4 text-sm font-bold"
                                            />
                                        </div>
                                        <div className="relative">
                                            <Navigation size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500" />
                                            <input
                                                type="text"
                                                placeholder="Ending Destination"
                                                value={formData.destination}
                                                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                                                className="input-field pl-12 py-4 text-sm font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block ml-1">Trip Date</label>
                                        <div className="relative">
                                            <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                                            <input
                                                type="date"
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                className="input-field pl-12 py-4 font-bold text-sm tracking-widest"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block ml-1">Optional Notes</label>
                                        <div className="relative">
                                            <StickyNote size={18} className="absolute left-4 top-5 text-primary" />
                                            <textarea
                                                placeholder="Customer comments, long wait, etc..."
                                                rows={2}
                                                value={formData.notes}
                                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                                className="input-field pl-12 py-4 min-h-[100px] text-sm font-medium leading-relaxed"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-16 bg-slate-950 text-white rounded-[2rem] text-xl font-black italic shadow-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4"
                                >
                                    {loading ? "RECORDING..." : "COMMIT TRIP"}
                                    <ChevronRight size={24} className="text-primary" />
                                </button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}

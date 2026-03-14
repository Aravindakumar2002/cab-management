"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Receipt, StickyNote, Calendar, CheckCircle2, Fuel, Pizza, Hammer, ParkingCircle, Info, ChevronRight, IndianRupee, Car, Upload, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const categories = [
    { id: "PETROL", label: "Petrol", icon: Fuel, color: "bg-blue-500" },
    { id: "CNG", label: "CNG", icon: Fuel, color: "bg-emerald-500" },
    { id: "FOOD", label: "Food", icon: Pizza, color: "bg-orange-500" },
    { id: "SERVICE", label: "Service", icon: Hammer, color: "bg-purple-500" },
    { id: "MAINTENANCE", label: "Parts", icon: Info, color: "bg-rose-500" },
    { id: "PARKING", label: "Parking", icon: ParkingCircle, color: "bg-slate-500" },
];

export default function AddExpensePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [assignedCar, setAssignedCar] = useState<any>(null);
    const [receiptFile, setReceiptFile] = useState<File | null>(null);

    const [formData, setFormData] = useState({
        amount: "",
        type: "PETROL",
        notes: "",
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetch("/api/driver/car")
            .then(res => res.json())
            .then(data => setAssignedCar(data.car));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignedCar) {
            alert("No car assigned. Cannot add expense.");
            return;
        }
        setLoading(true);

        try {
            const data = new FormData();
            data.append("amount", formData.amount);
            data.append("type", formData.type);
            data.append("notes", formData.notes);
            data.append("date", formData.date);
            data.append("carId", assignedCar.id);
            if (receiptFile) {
                data.append("receipt", receiptFile);
            }

            const res = await fetch("/api/driver/expenses", {
                method: "POST",
                body: data, // Using FormData for file upload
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
                            <h2 className="text-3xl font-black mb-2 italic tracking-tighter">EXPENSE LOGGED</h2>
                            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">Successfully added to records</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-8"
                        >
                            <div className="text-center">
                                <h1 className="text-3xl font-black italic tracking-tighter">ADD EXPENSE</h1>
                                <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] mt-1">Audit Log Submission</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Car Selection Display */}
                                <div className="glass p-4 rounded-3xl border-primary/20 bg-primary/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center">
                                            <Car size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest">Assigned Vehicle</p>
                                            <p className="text-sm font-black italic tracking-tight">{assignedCar?.name || "Loading..."}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-black bg-white dark:bg-slate-900 px-3 py-1 rounded-lg border shadow-sm">
                                        {assignedCar?.registrationNumber || "---"}
                                    </span>
                                </div>

                                <div className="card-premium space-y-8 bg-slate-950 text-white p-8">
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] block ml-1">Amount Spent</Label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-rose-500 text-3xl font-black italic">
                                                ₹
                                            </div>
                                            <input
                                                type="number"
                                                step="0.01"
                                                required
                                                placeholder="0.00"
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                                className="w-full pl-14 pr-4 py-8 rounded-3xl bg-white/5 border-2 border-white/10 text-5xl font-black italic focus:border-rose-500 focus:ring-8 focus:ring-rose-500/10 focus:bg-white/10 outline-none transition-all placeholder:text-white/10"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <Label className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] block ml-1">Category</Label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {categories.map((cat) => {
                                                const Icon = cat.icon;
                                                const isActive = formData.type === cat.id;
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, type: cat.id })}
                                                        className={cn(
                                                            "flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all relative overflow-hidden",
                                                            isActive
                                                                ? cn("border-transparent text-white shadow-xl scale-105", cat.color)
                                                                : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                                                        )}
                                                    >
                                                        <Icon size={24} strokeWidth={isActive ? 3 : 2} />
                                                        <span className="text-[9px] font-black uppercase tracking-tighter">{cat.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                <div className="card-premium space-y-6">
                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block ml-1">Receipt Upload</Label>
                                            <div className="relative group">
                                                <input
                                                    type="file"
                                                    accept="image/*,.pdf"
                                                    onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                                                    className="hidden"
                                                    id="receipt-upload"
                                                />
                                                <label
                                                    htmlFor="receipt-upload"
                                                    className={cn(
                                                        "flex flex-col items-center justify-center p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer",
                                                        receiptFile ? "border-emerald-500/50 bg-emerald-500/5" : "border-border/60 hover:border-primary/50 hover:bg-primary/5"
                                                    )}
                                                >
                                                    {receiptFile ? (
                                                        <div className="flex flex-col items-center gap-2">
                                                            <div className="h-10 w-10 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                                                <CheckCircle2 size={24} />
                                                            </div>
                                                            <p className="text-xs font-black italic tracking-tight">{receiptFile.name}</p>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => { e.preventDefault(); setReceiptFile(null); }}
                                                                className="text-[10px] font-black text-rose-500 uppercase flex items-center gap-1 hover:underline"
                                                            >
                                                                <X size={12} /> Remove
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                            <Upload size={32} />
                                                            <p className="text-[10px] font-black uppercase tracking-widest">JPG, PNG, PDF supported</p>
                                                        </div>
                                                    )}
                                                </label>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block ml-1">Transaction Date</Label>
                                            <div className="relative">
                                                <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                                                <Input
                                                    type="date"
                                                    value={formData.date}
                                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                    className="pl-12 py-6 font-bold text-sm h-12 rounded-2xl"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block ml-1">Optional Notes</Label>
                                            <div className="relative">
                                                <StickyNote size={18} className="absolute left-4 top-5 text-primary" />
                                                <textarea
                                                    placeholder="Extra details..."
                                                    rows={3}
                                                    value={formData.notes}
                                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 rounded-3xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={loading || !assignedCar}
                                    className="w-full h-16 bg-slate-950 text-white rounded-[2rem] text-xl font-black italic shadow-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4 relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-primary opacity-20 pointer-events-none" />
                                    {loading ? <Loader2 className="animate-spin" /> : "COMMIT LOG"}
                                    <ChevronRight size={24} className="text-primary" />
                                </Button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}

"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Wrench, Calendar, Car, Plus, Search, AlertCircle, CheckCircle2, MoreHorizontal, History } from "lucide-react";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function MaintenancePage() {
    const [records, setRecords] = useState<any[]>([]);
    const [cars, setCars] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        carId: "",
        description: "",
        cost: "",
        date: new Date().toISOString().split('T')[0],
        nextServiceDate: ""
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [mRes, cRes] = await Promise.all([
                fetch("/api/admin/maintenance"),
                fetch("/api/admin/cars")
            ]);
            const mData = await mRes.json();
            const cData = await cRes.json();
            setRecords(mData);
            setCars(cData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("/api/admin/maintenance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                setIsModalOpen(false);
                setFormData({ carId: "", description: "", cost: "", date: new Date().toISOString().split('T')[0], nextServiceDate: "" });
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Fleet Maintenance</h1>
                        <p className="text-muted-foreground mt-1">Keep your vehicles in top condition</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="btn-primary flex items-center justify-center gap-2"
                    >
                        <Plus size={20} />
                        Add Record
                    </button>
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MaintenanceStat
                        icon={<CheckCircle2 size={24} />}
                        label="Healthy Fleet"
                        value="92%"
                        color="emerald"
                    />
                    <MaintenanceStat
                        icon={<AlertCircle size={24} />}
                        label="Due Soon"
                        value="3 Cars"
                        color="amber"
                    />
                    <MaintenanceStat
                        icon={<History size={24} />}
                        label="Total Maintenance"
                        value={formatCurrency(records.reduce((acc, r) => acc + Number(r.cost), 0))}
                        color="primary"
                    />
                </div>

                {/* History List */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        <History size={20} className="text-primary" />
                        Maintenance History
                    </h3>

                    {loading ? (
                        Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-2xl" />)
                    ) : records.length === 0 ? (
                        <div className="card-premium py-10 text-center text-muted-foreground italic">
                            No maintenance records found.
                        </div>
                    ) : (
                        records.map((record, idx) => (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                key={record.id}
                                className="card-premium hover:shadow-lg transition-all"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                                            <Wrench size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold flex items-center gap-2">
                                                {record.car.name}
                                                <span className="text-xs bg-muted px-2 py-0.5 rounded font-mono uppercase text-muted-foreground tracking-tighter">
                                                    {record.car.registrationNumber}
                                                </span>
                                            </h4>
                                            <p className="text-sm text-muted-foreground mt-0.5">{record.description}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 justify-between md:justify-end">
                                        <div className="text-right">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Service Date</p>
                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                                {formatDate(record.date)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Cost</p>
                                            <p className="text-lg font-black">{formatCurrency(Number(record.cost))}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>

            {/* Add Record Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative w-full max-w-lg card-premium shadow-2xl space-y-6"
                        >
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Wrench className="text-primary" />
                                New Maintenance Record
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground">Select Car</label>
                                    <select
                                        required
                                        value={formData.carId}
                                        onChange={e => setFormData({ ...formData, carId: e.target.value })}
                                        className="input-field appearance-none"
                                    >
                                        <option value="">Choose a vehicle...</option>
                                        {cars.map(car => (
                                            <option key={car.id} value={car.id}>{car.name} ({car.registrationNumber})</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground">Description</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Engine oil change, Brake pads replacement"
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        className="input-field"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-muted-foreground">Cost (₹)</label>
                                        <input
                                            required
                                            type="number"
                                            placeholder="Amount"
                                            value={formData.cost}
                                            onChange={e => setFormData({ ...formData, cost: e.target.value })}
                                            className="input-field"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-muted-foreground">Service Date</label>
                                        <input
                                            required
                                            type="date"
                                            value={formData.date}
                                            onChange={e => setFormData({ ...formData, date: e.target.value })}
                                            className="input-field"
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="btn-primary w-full py-4 text-lg mt-4 shadow-xl shadow-primary/30">
                                    Save Record
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}

function MaintenanceStat({ icon, label, value, color }: any) {
    const colors: any = {
        emerald: "bg-emerald-500/10 text-emerald-500",
        amber: "bg-amber-500/10 text-amber-500",
        primary: "bg-primary/10 text-primary"
    };

    return (
        <div className="card-premium flex items-center gap-4 border-l-4 border-l-primary/30">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0", colors[color])}>
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">{label}</p>
                <p className="text-xl font-black">{value}</p>
            </div>
        </div>
    );
}

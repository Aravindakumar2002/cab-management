"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Search, Receipt, Calendar, User, Car, Download, Filter, Tag, Info, Fuel, Wrench, Utensils, AlertCircle } from "lucide-react";
import { cn, formatCurrency, formatDate, getRelativeTime } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function AdminExpensesPage() {
    const [expenses, setExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/admin/expenses");
            if (!res.ok) throw new Error("Synchronization failure in financial node");
            const data = await res.json();
            setExpenses(data);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Network failure");
        } finally {
            setLoading(false);
        }
    };

    const filteredExpenses = expenses.filter(e =>
        e.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.car.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'PETROL':
            case 'CNG': return <Fuel size={20} />;
            case 'SERVICE':
            case 'MAINTENANCE': return <Wrench size={20} />;
            case 'FOOD': return <Utensils size={20} />;
            default: return <Receipt size={20} />;
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'PETROL':
            case 'CNG': return "text-blue-500 bg-blue-500/10 border-blue-500/20";
            case 'SERVICE':
            case 'MAINTENANCE': return "text-rose-500 bg-rose-500/10 border-rose-500/20";
            case 'FOOD': return "text-amber-500 bg-amber-500/10 border-amber-500/20";
            default: return "text-primary bg-primary/10 border-primary/20";
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-foreground italic">
                            EXPENSE <span className="text-rose-500">AUDIT</span>
                        </h1>
                        <p className="text-muted-foreground mt-1 font-bold uppercase text-[10px] tracking-widest">Financial Burn Monitor</p>
                    </div>
                    <Button className="h-14 px-8 rounded-2xl bg-slate-950 text-white font-black italic tracking-tight gap-2 shadow-2xl">
                        <Download size={20} />
                        EXPORT AUDIT
                    </Button>
                </div>

                <div className="glass p-2 rounded-3xl flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                        <Input
                            placeholder="Search by Personnel, Asset ID, or Category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-14 pl-12 border-none bg-transparent font-black italic text-lg placeholder:font-normal placeholder:not-italic"
                        />
                    </div>
                </div>

                {loading ? (
                    <LoadingState message="Analyzing Financial Burn" />
                ) : error ? (
                    <ErrorState onRetry={fetchExpenses} message={error} />
                ) : filteredExpenses.length === 0 ? (
                    <div className="py-32 text-center glass rounded-[3rem] opacity-50 border-dashed border-2">
                        <AlertCircle size={64} className="mx-auto mb-4 text-muted-foreground" />
                        <p className="text-sm font-black uppercase tracking-widest italic">No financial data detected</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        <AnimatePresence mode="popLayout">
                            {filteredExpenses.map((expense, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: idx * 0.02 }}
                                    key={expense.id}
                                    className="card-premium group hover:bg-muted/30 border-l-4 border-l-transparent hover:border-l-rose-500"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                        {/* Category & Source */}
                                        <div className="flex items-center gap-5 lg:w-1/4">
                                            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all", getTypeColor(expense.type))}>
                                                {getTypeIcon(expense.type)}
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-black italic tracking-tighter leading-none mb-2">{expense.type}</h4>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Logged by</span>
                                                    <span className="text-xs font-black italic text-primary">{expense.driver.name}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Meta Detail */}
                                        <div className="flex-1 space-y-3 lg:border-x lg:border-border/40 lg:px-8">
                                            <div className="flex items-center gap-2">
                                                <Car size={16} className="text-muted-foreground" />
                                                <span className="text-sm font-black uppercase tracking-tight">{expense.car.registrationNumber}</span>
                                                <span className="text-xs text-muted-foreground opacity-30">|</span>
                                                <span className="text-xs font-bold text-muted-foreground">{expense.car.name}</span>
                                            </div>
                                            {expense.notes && (
                                                <div className="flex items-start gap-2 bg-muted/40 p-3 rounded-xl border border-border/20">
                                                    <Info size={14} className="mt-0.5 text-primary shrink-0" />
                                                    <p className="text-xs font-bold italic text-muted-foreground leading-relaxed">"{expense.notes}"</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Timestamp & Value */}
                                        <div className="lg:w-1/4 flex items-center justify-between lg:justify-end gap-10 pt-4 lg:pt-0 border-t lg:border-t-0 border-border/40">
                                            <div className="text-right">
                                                <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Timeline</p>
                                                <p className="text-xs font-black italic text-foreground">{formatDate(expense.date)}</p>
                                                <p className="text-[10px] font-bold text-muted-foreground/60">{getRelativeTime(expense.date)}</p>
                                            </div>
                                            <div className="text-right min-w-[120px]">
                                                <p className="text-[9px] font-black uppercase text-rose-500 tracking-widest mb-1 leading-none">Quantum Deficit</p>
                                                <p className="text-3xl font-black italic tracking-tighter text-rose-500">
                                                    {formatCurrency(Number(expense.amount))}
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

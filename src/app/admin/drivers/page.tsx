"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Plus, Search, MoreVertical, Phone, CreditCard, Calendar, Trash, Edit, User, Car, Check, X, Mail, MapPin, Upload, Eye, Loader2, Image as ImageIcon, FileText } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function DriversPage() {
    const [drivers, setDrivers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        licenseNumber: "",
        address: "",
        password: "driver123"
    });

    const [docs, setDocs] = useState({
        licenseDoc: null as File | null,
        aadharDoc: null as File | null,
        driverImage: null as File | null,
    });

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            const res = await fetch("/api/admin/drivers");
            const data = await res.json();
            setDrivers(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddDriver = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const data = new FormData();
            Object.entries(formData).forEach(([key, value]) => data.append(key, value));
            if (docs.licenseDoc) data.append("licenseDoc", docs.licenseDoc);
            if (docs.aadharDoc) data.append("aadharDoc", docs.aadharDoc);
            if (docs.driverImage) data.append("driverImage", docs.driverImage);

            const res = await fetch("/api/admin/drivers", {
                method: "POST",
                body: data,
            });

            if (res.ok) {
                setIsAddModalOpen(false);
                setFormData({ name: "", phone: "", email: "", licenseNumber: "", address: "", password: "driver123" });
                setDocs({ licenseDoc: null, aadharDoc: null, driverImage: null });
                fetchDrivers();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredDrivers = drivers.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.phone.includes(searchTerm)
    );

    return (
        <DashboardLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black tracking-tighter text-foreground italic">
                            DRIVER <span className="text-primary">FORCE</span>
                        </h1>
                        <p className="text-muted-foreground mt-1 font-bold uppercase text-[10px] tracking-widest">Personnel Records & Logistics</p>
                    </div>
                    <Button
                        onClick={() => setIsAddModalOpen(true)}
                        className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 bg-primary font-black italic tracking-tight gap-2"
                    >
                        <Plus size={20} />
                        RECRUIT DRIVER
                    </Button>
                </div>

                <div className="glass p-2 rounded-2xl">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                        <Input
                            placeholder="Search by Name, Phone, or License..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-12 h-14 border-none bg-transparent text-lg font-black italic placeholder:font-normal placeholder:not-italic"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        Array(6).fill(0).map((_, i) => (
                            <div key={i} className="glass h-72 animate-pulse rounded-3xl" />
                        ))
                    ) : filteredDrivers.length === 0 ? (
                        <div className="col-span-full py-20 text-center glass rounded-3xl opacity-50">
                            <User size={64} className="mx-auto mb-4 text-muted-foreground" />
                            <p className="text-sm font-bold uppercase tracking-widest">No drivers on record</p>
                        </div>
                    ) : (
                        filteredDrivers.map((driver, idx) => (
                            <Card key={driver.id} className="shadow-xl border-none glass overflow-hidden group hover:translate-y-[-4px] transition-all">
                                <CardContent className="p-6 space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-2xl relative border-2 border-primary/5">
                                                {driver.driverProfile?.profileImage ? (
                                                    <img src={driver.driverProfile.profileImage} alt={driver.name} className="w-full h-full object-cover rounded-2xl" />
                                                ) : driver.name.charAt(0)}
                                                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-4 border-white dark:border-slate-900" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black italic tracking-tighter leading-none">{driver.name}</h3>
                                                <span className={cn(
                                                    "text-[8px] uppercase font-black tracking-widest px-2 py-0.5 rounded-lg border mt-2 inline-block",
                                                    driver.driverProfile?.status === 'ACTIVE'
                                                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                                        : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                                )}>
                                                    FORCE STATUS: {driver.driverProfile?.status || 'ACTIVE'}
                                                </span>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="rounded-xl">
                                            <MoreVertical size={20} />
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/40">
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Contact</p>
                                            <div className="flex items-center gap-2 text-xs font-black italic tracking-tight">
                                                <Phone size={12} className="text-primary" />
                                                {driver.phone}
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Identity</p>
                                            <div className="flex items-center gap-2 text-xs font-black italic tracking-tight">
                                                <CreditCard size={12} className="text-primary" />
                                                DL: {driver.driverProfile?.licenseNumber || 'N/A'}
                                            </div>
                                        </div>
                                    </div>

                                    {driver.assignments?.[0] ? (
                                        <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <Car size={16} className="text-primary" />
                                                    <span className="text-xs font-black italic tracking-tight uppercase">{driver.assignments[0].car.name}</span>
                                                </div>
                                                <span className="text-[10px] font-black bg-white dark:bg-slate-800 px-2 py-0.5 rounded shadow-sm border">
                                                    {driver.assignments[0].car.registrationNumber}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-3 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex items-center gap-2">
                                            <X size={16} className="text-rose-500" />
                                            <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest">Idle / No Asset Assigned</span>
                                        </div>
                                    )}

                                    <div className="flex gap-2 justify-end">
                                        <Button variant="outline" size="sm" className="rounded-xl h-10 px-4 font-black italic tracking-tight">VERIFY DOCS</Button>
                                        <Button variant="outline" size="sm" className="rounded-xl h-10 w-10 p-0"><Edit size={16} /></Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            {/* Recruitment Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
                        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="relative w-full max-w-2xl glass shadow-2xl p-8 rounded-[2rem] max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black italic tracking-tighter">DRIVER RECRUITMENT</h2>
                                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Personnel Archive Entry</p>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="rounded-full h-10 w-10">
                                    <X size={24} />
                                </Button>
                            </div>

                            <form className="space-y-8" onSubmit={handleAddDriver}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest pl-1">Legal Name</Label>
                                        <Input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Rahul Sharma" className="h-12 rounded-xl font-bold italic" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest pl-1">Primary Phone</Label>
                                        <Input required type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="10-digit mobile" className="h-12 rounded-xl font-bold italic" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest pl-1">Email (Optional)</Label>
                                        <Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="email@driver.com" className="h-12 rounded-xl font-bold italic" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest pl-1">License Number</Label>
                                        <Input required value={formData.licenseNumber} onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })} placeholder="DL XXXXXXXX" className="h-12 rounded-xl font-bold italic" />
                                    </div>
                                    <div className="col-span-1 md:col-span-2 space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest pl-1">Current Address</Label>
                                        <Input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="City, State" className="h-12 rounded-xl font-bold italic" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <DocUpload label="Driving License" file={docs.licenseDoc} onChange={(f: File | null) => setDocs({ ...docs, licenseDoc: f })} icon={FileText} />
                                    <DocUpload label="Aadhar Card" file={docs.aadharDoc} onChange={(f: File | null) => setDocs({ ...docs, aadharDoc: f })} icon={CreditCard} />
                                    <DocUpload label="Driver Image" file={docs.driverImage} onChange={(f: File | null) => setDocs({ ...docs, driverImage: f })} icon={ImageIcon} isImage />
                                </div>

                                <Button type="submit" disabled={submitting} className="w-full h-16 bg-slate-950 text-white rounded-2xl text-xl font-black italic shadow-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50">
                                    {submitting ? <Loader2 className="animate-spin" /> : "FINALIZE ONBOARDING"}
                                </Button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}

function DocUpload({ label, file, onChange, icon: Icon, isImage }: any) {
    return (
        <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest pl-1 opacity-50">{label}</Label>
            <div className="relative group">
                <input type="file" accept={isImage ? "image/*" : "image/*,.pdf"} onChange={(e) => onChange(e.target.files?.[0] || null)} className="hidden" id={`upload-${label}`} />
                <label htmlFor={`upload-${label}`} className={cn(
                    "flex flex-col items-center justify-center h-32 rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden",
                    file ? "border-emerald-500/50 bg-emerald-500/5" : "border-border/60 hover:border-primary/50 hover:bg-primary/5"
                )}>
                    {file ? (
                        <div className="text-center p-2">
                            <Check className="mx-auto h-6 w-6 text-emerald-500 mb-1" />
                            <p className="text-[10px] font-black italic tracking-tight line-clamp-1">{file.name}</p>
                        </div>
                    ) : (
                        <div className="text-muted-foreground flex flex-col items-center">
                            <Icon size={24} strokeWidth={1.5} />
                            <span className="text-[8px] font-black uppercase tracking-[0.2em] mt-2">UPLOAD</span>
                        </div>
                    )}
                </label>
            </div>
        </div>
    );
}

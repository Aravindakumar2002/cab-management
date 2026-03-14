"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { Settings, Shield, Bell, Database, Globe, Heart, Lock, Smartphone, Palette } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function AdminSettingsPage() {
    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-10">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">System Settings</h1>
                    <p className="text-muted-foreground mt-1">Configure your cab business operations and security</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Sidebar Navigation for Settings */}
                    <div className="space-y-2">
                        <SettingsNav hash="#general" icon={<Globe size={18} />} label="General Business" active />
                        <SettingsNav hash="#security" icon={<Shield size={18} />} label="Access Control" />
                        <SettingsNav hash="#notifications" icon={<Bell size={18} />} label="Alert Management" />
                        <SettingsNav hash="#appearance" icon={<Palette size={18} />} label="Brand & Theme" />
                        <SettingsNav hash="#backup" icon={<Database size={18} />} label="Data & Backups" />
                    </div>

                    {/* Main Settings Content */}
                    <div className="md:col-span-2 space-y-6">
                        <section id="general" className="card-premium space-y-6 border-l-4 border-l-primary/50">
                            <h3 className="text-xl font-bold border-b border-border pb-4">Business Information</h3>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground">Company Name</label>
                                    <input type="text" defaultValue="FleetFlow Solutions" className="input-field" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground">Currency Symbol</label>
                                    <input type="text" defaultValue="₹ (INR)" className="input-field" disabled />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-muted-foreground">Support Phone</label>
                                        <input type="text" defaultValue="+91 9876543210" className="input-field" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-muted-foreground">Support Email</label>
                                        <input type="email" defaultValue="admin@fleetflow.com" className="input-field" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="system" className="card-premium space-y-6">
                            <h3 className="text-xl font-bold border-b border-border pb-4">Application Preferences</h3>

                            <div className="space-y-4">
                                <ToggleItem
                                    icon={<Smartphone />}
                                    title="Mobile App Push"
                                    desc="Send trip updates to driver phones"
                                    enabled
                                />
                                <ToggleItem
                                    icon={<Bell />}
                                    title="Maintenance Alerts"
                                    desc="Notify when car service is overdue"
                                    enabled
                                />
                                <ToggleItem
                                    icon={<Lock />}
                                    title="Multi-Factor Auth"
                                    desc="Add extra security for Admin login"
                                    enabled={false}
                                />
                            </div>
                        </section>

                        <div className="flex justify-end gap-3 pt-6 border-t border-border">
                            <button className="px-6 py-2.5 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-all">
                                Reset Defaults
                            </button>
                            <button className="btn-primary min-w-[140px]">
                                Update Settings
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
                    <Heart size={16} className="text-rose-500 fill-rose-500" />
                    <p className="text-xs font-medium uppercase tracking-[0.2em]">Crafted for Fleet Excellence</p>
                </div>
            </div>
        </DashboardLayout>
    );
}

function SettingsNav({ icon, label, active }: any) {
    return (
        <button className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all",
            active ? "bg-primary text-white shadow-lg shadow-primary/20 scale-105" : "text-muted-foreground hover:bg-muted"
        )}>
            {icon}
            {label}
        </button>
    );
}

function ToggleItem({ icon, title, desc, enabled }: any) {
    return (
        <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                    {icon}
                </div>
                <div>
                    <h4 className="font-bold text-sm leading-none">{title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{desc}</p>
                </div>
            </div>
            <div className={cn(
                "w-12 h-6 rounded-full relative p-1 transition-all",
                enabled ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
            )}>
                <div className={cn(
                    "h-4 w-4 bg-white rounded-full transition-all shadow-sm",
                    enabled ? "translate-x-6" : "translate-x-0"
                )} />
            </div>
        </div>
    );
}

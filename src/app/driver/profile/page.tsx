"use client";

import { useSession, signOut } from "next-auth/react";
import DashboardLayout from "@/components/DashboardLayout";
import { User, Phone, Shield, LogOut, FileText, Settings, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
    const { data: session } = useSession();

    return (
        <DashboardLayout>
            <div className="max-w-md mx-auto space-y-8 animate-fade-in">
                <div className="text-center">
                    <div className="inline-flex w-24 h-24 rounded-full bg-primary/10 items-center justify-center text-primary mb-4 border-4 border-white shadow-xl dark:border-slate-800">
                        <User size={48} />
                    </div>
                    <h1 className="text-2xl font-bold">{session?.user?.name || "Driver Name"}</h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-[10px] mt-1">Professional Driver</p>

                    <div className="flex items-center justify-center gap-1 mt-3">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} size={14} className="fill-amber-400 text-amber-400" />)}
                        <span className="text-xs font-bold ml-1">5.0</span>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="card-premium space-y-4">
                        <ProfileItem icon={<Phone size={18} />} label="Phone" value={session?.user?.phone || "N/A"} />
                        <ProfileItem icon={<Shield size={18} />} label="Role" value={session?.user?.role || "DRIVER"} />
                        <ProfileItem icon={<FileText size={18} />} label="License" value="DL-1234567890" />
                    </div>

                    <div className="card-premium space-y-2 !p-2">
                        <button className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-muted transition-all text-sm font-semibold">
                            <div className="flex items-center gap-3">
                                <Settings size={18} className="text-muted-foreground" />
                                Account Settings
                            </div>
                        </button>
                        <button
                            onClick={() => signOut()}
                            className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-rose-500/10 text-rose-500 transition-all text-sm font-semibold"
                        >
                            <div className="flex items-center gap-3">
                                <LogOut size={18} />
                                Sign Out
                            </div>
                        </button>
                    </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                    <p className="text-xs text-amber-600 font-medium text-center">
                        Update your profile details through the admin dashboard.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}

function ProfileItem({ icon, label, value }: any) {
    return (
        <div className="flex items-center gap-4 py-1">
            <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                {icon}
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{label}</p>
                <p className="font-semibold">{value}</p>
            </div>
        </div>
    );
}

"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Car,
    Users,
    History,
    Settings,
    LogOut,
    PlusCircle,
    Receipt,
    Wallet,
    Menu,
    X,
    UserCircle,
    MapPin,
    Wrench,
    BarChart3,
    IndianRupee,
} from "lucide-react";
import { useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

    const isAdmin = session?.user?.role === "ADMIN";

    const adminNav = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Drivers", href: "/admin/drivers", icon: Users },
        { name: "Cars", href: "/admin/cars", icon: Car },
        { name: "Trips", href: "/admin/trips", icon: MapPin },
        { name: "Expenses", href: "/admin/expenses", icon: Receipt },
        { name: "Maintenance", href: "/admin/maintenance", icon: Wrench },
        { name: "Reports", href: "/admin/reports", icon: BarChart3 },
        { name: "Settings", href: "/admin/settings", icon: Settings },
    ];

    const driverNav = [
        { name: "Home", href: "/dashboard", icon: LayoutDashboard },
        { name: "Add Trip", href: "/driver/add-trip", icon: PlusCircle },
        { name: "Earnings", href: "/driver/earnings", icon: IndianRupee },
        { name: "My Car", href: "/driver/my-car", icon: Car },
        { name: "Profile", href: "/driver/profile", icon: UserCircle },
    ];

    const navItems = isAdmin ? adminNav : driverNav;

    return (
        <div className="min-h-screen bg-background">
            {/* Mobile Header */}
            <header className="lg:hidden sticky top-0 z-40 w-full glass border-b border-border/50 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                        <Car size={18} />
                    </div>
                    <span className="font-bold text-lg">FleetFlow</span>
                </div>
                {isAdmin && (
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-muted-foreground">
                        <Menu size={24} />
                    </button>
                )}
            </header>

            {/* Desktop Sidebar (Admin) */}
            {isAdmin && (
                <>
                    <aside className={cn(
                        "fixed inset-y-0 left-0 z-50 w-64 glass border-r border-border/50 transition-transform duration-300 lg:translate-x-0",
                        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    )}>
                        <div className="flex flex-col h-full p-4">
                            <div className="flex items-center justify-between mb-8 px-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                                        <Car size={18} />
                                    </div>
                                    <span className="font-bold text-xl">FleetFlow</span>
                                </div>
                                <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1">
                                    <X size={20} />
                                </button>
                            </div>

                            <nav className="flex-1 space-y-1">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setIsSidebarOpen(false)}
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium",
                                                isActive
                                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                                    : "text-muted-foreground hover:bg-muted"
                                            )}
                                        >
                                            <Icon size={20} />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </nav>

                            <div className="mt-auto pt-4 border-t border-border/50">
                                <button
                                    onClick={() => setIsSignOutModalOpen(true)}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-destructive hover:bg-destructive/10 transition-all font-medium"
                                >
                                    <LogOut size={20} />
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </aside>
                    {/* Overlay */}
                    {isSidebarOpen && (
                        <div
                            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
                            onClick={() => setIsSidebarOpen(false)}
                        />
                    )}
                </>
            )}

            {/* Main Content */}
            <main className={cn(
                "pb-20 lg:pb-0",
                isAdmin ? "lg:pl-64" : ""
            )}>
                <div className="max-w-7xl mx-auto p-4 lg:p-8">
                    {children}
                </div>
            </main>

            {/* Bottom Navigation (Driver) */}
            {!isAdmin && (
                <nav className="fixed bottom-4 left-4 right-4 z-50 glass border border-white/20 rounded-2xl shadow-2xl p-2 flex items-center justify-around">
                    {driverNav.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex flex-col items-center gap-1 p-2 rounded-xl transition-all min-w-[64px]",
                                    isActive ? "text-primary bg-primary/10" : "text-muted-foreground"
                                )}
                            >
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">{item.name.split(' ')[1] || item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            )}

            <ConfirmModal
                isOpen={isSignOutModalOpen}
                onClose={() => setIsSignOutModalOpen(false)}
                onConfirm={() => signOut()}
                title="Sign Out"
                message="Are you sure you want to log out of your session? You will need to sign in again to access your dashboard."
                confirmText="Sign Out"
                variant="danger"
            />
        </div>
    );
}

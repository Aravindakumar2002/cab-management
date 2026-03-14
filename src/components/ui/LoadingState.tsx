import { Car, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingState({ message = "Analyzing Fleet Data", className }: { message?: string, className?: string }) {
    return (
        <div className={cn("flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in duration-500", className)}>
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                <div className="relative glass p-6 rounded-3xl border-primary/20 bg-primary/5">
                    <Car size={48} className="text-primary animate-bounce duration-1000" />
                </div>
                <Loader2 size={24} className="absolute -bottom-2 -right-2 text-primary animate-spin" />
            </div>
            <p className="text-lg font-black italic tracking-tighter text-foreground uppercase">
                {message}
            </p>
            <div className="mt-4 flex gap-1">
                {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
            </div>
        </div>
    );
}

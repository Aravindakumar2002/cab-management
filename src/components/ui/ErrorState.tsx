import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export function ErrorState({ title = "System Malfunction", message = "We encountered an error while processing your request.", onRetry, className }: { title?: string, message?: string, onRetry?: () => void, className?: string }) {
    return (
        <div className={cn("flex flex-col items-center justify-center py-20 animate-in fade-in slide-in-from-top-4 duration-500", className)}>
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-rose-500/20 blur-xl rounded-full" />
                <div className="relative glass p-6 rounded-3xl border-rose-500/20 bg-rose-500/5">
                    <AlertTriangle size={48} className="text-rose-500" />
                </div>
            </div>
            <h3 className="text-2xl font-black italic tracking-tighter text-foreground uppercase mb-2">
                {title}
            </h3>
            <p className="text-muted-foreground font-medium text-center max-w-xs mb-8">
                {message}
            </p>
            {onRetry && (
                <Button
                    onClick={onRetry}
                    className="h-12 px-8 rounded-xl bg-slate-950 text-white font-black italic tracking-tight gap-2 shadow-xl"
                >
                    <RefreshCw size={18} />
                    RETRY OPERATION
                </Button>
            )}
        </div>
    );
}

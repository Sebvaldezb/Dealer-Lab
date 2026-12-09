import React from 'react';
import './premium-interactions.css';

// Marcadores visuales decorativos: nunca representan datos reales.
export function Skeleton({ className = '' }) {
    return <div aria-hidden="true" className={`dl-skeleton ${className}`} />;
}

export function ModulosSkeleton() {
    return (
        <div aria-hidden="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5">
            {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
                    <Skeleton className="dl-skeleton-dark h-36 sm:h-44 xl:h-48 rounded-none" />
                    <div className="space-y-3 p-4 sm:p-5">
                        <Skeleton className="h-3 w-28" />
                        <Skeleton className="h-5 w-2/3" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-3/4" />
                        <div className="border-t border-line pt-3"><Skeleton className="h-11 w-full" /></div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function UsuariosSkeleton() {
    return (
        <div aria-hidden="true" className="rounded-xl border border-line divide-y divide-line">
            {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="flex items-center gap-3 p-4">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <div className="flex-1 min-w-0 space-y-2">
                        <Skeleton className="h-4 w-3/4 max-w-44" />
                        <Skeleton className="h-3 w-full max-w-64" />
                    </div>
                    <Skeleton className="hidden sm:block h-6 w-20 shrink-0" />
                    <Skeleton className="h-6 w-14 shrink-0" />
                </div>
            ))}
        </div>
    );
}

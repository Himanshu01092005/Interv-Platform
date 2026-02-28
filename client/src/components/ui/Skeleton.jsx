/**
 * Skeleton — shimmer loading placeholder
 * Usage: <Skeleton className="h-4 w-48" /> or <SkeletonCard /> etc.
 */

// Base shimmer block
export const Skeleton = ({ className = '' }) => (
    <div className={`skeleton rounded-lg ${className}`} />
);

// A full card skeleton placeholder
export const SkeletonCard = ({ className = '' }) => (
    <div className={`rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 space-y-3 ${className}`}>
        <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
            </div>
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <div className="flex gap-2 pt-1">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
        </div>
    </div>
);

// Row skeleton (for lists)
export const SkeletonRow = ({ className = '' }) => (
    <div className={`flex items-center gap-3 px-4 py-3 ${className}`}>
        <Skeleton className="w-8 h-8 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-8 w-20 rounded-lg flex-shrink-0" />
    </div>
);

// Text line skeletons
export const SkeletonText = ({ lines = 3, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
            <Skeleton
                key={i}
                className={`h-3.5 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`}
            />
        ))}
    </div>
);

// Stat card skeleton
export const SkeletonStat = ({ className = '' }) => (
    <div className={`rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 ${className}`}>
        <Skeleton className="h-3 w-1/2 mb-3" />
        <Skeleton className="h-8 w-2/3 mb-2" />
        <Skeleton className="h-3 w-1/3" />
    </div>
);

export default Skeleton;

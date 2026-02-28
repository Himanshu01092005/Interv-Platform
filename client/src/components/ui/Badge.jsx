/**
 * Badge — standardized pill/chip component
 * Variants: brand | success | warning | danger | neutral | purple | orange
 */

const VARIANTS = {
    brand: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
    success: 'bg-green-500/15 text-green-400 border-green-500/25',
    warning: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
    danger: 'bg-red-500/15 text-red-400 border-red-500/25',
    neutral: 'bg-white/[0.06] text-gray-300 border-white/10',
    purple: 'bg-purple-500/15 text-purple-300 border-purple-500/25',
    orange: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
    blue: 'bg-blue-500/15 text-blue-300 border-blue-500/25',
};

const SIZES = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1',
};

const Badge = ({
    children,
    variant = 'neutral',
    size = 'md',
    icon = null,
    className = '',
}) => {
    const base = 'inline-flex items-center gap-1 font-medium border rounded-full leading-none';
    return (
        <span className={`${base} ${VARIANTS[variant] || VARIANTS.neutral} ${SIZES[size]} ${className}`}>
            {icon && <span className="text-xs">{icon}</span>}
            {children}
        </span>
    );
};

export default Badge;

/**
 * Button — unified button component
 * Variants: primary | ghost | danger | outline | brand
 * Props: variant, size, loading, icon, fullWidth, disabled, onClick, type, children
 */

const VARIANTS = {
    primary: 'bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40',
    brand: 'gradient-brand text-white shadow-lg shadow-brand-500/30 hover:opacity-90',
    outline: 'border border-white/15 text-gray-300 hover:bg-white/[0.06] hover:text-white hover:border-white/25',
    ghost: 'text-gray-400 hover:text-white hover:bg-white/[0.06]',
    danger: 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:text-red-300',
    success: 'bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20',
};

const SIZES = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3 text-base rounded-xl gap-2.5',
    xl: 'px-8 py-4 text-lg rounded-2xl gap-3',
};

const Spinner = () => (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
);

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    icon = null,
    fullWidth = false,
    className = '',
    disabled,
    ...props
}) => {
    const base = 'inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none';
    const variantClass = VARIANTS[variant] || VARIANTS.primary;
    const sizeClass = SIZES[size] || SIZES.md;
    const widthClass = fullWidth ? 'w-full' : '';

    return (
        <button
            className={`${base} ${variantClass} ${sizeClass} ${widthClass} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? <Spinner /> : icon}
            {children}
        </button>
    );
};

export default Button;

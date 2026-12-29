// Shape/size of the original (doctor / admin) variants. The patient variants
// (cta, glass, solid) define their own size, so they don't need `!` overrides.
const legacyBase = 'min-h-11 rounded-lg px-5 py-2.5 font-medium'

const variants = {
  primary:
    `${legacyBase} text-sm border border-transparent bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 focus-visible:ring-emerald-600`,
  secondary:
    `${legacyBase} text-sm border border-slate-300 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50 focus-visible:ring-slate-400`,
  gradient:
    `${legacyBase} text-base 768:text-lg font-medium border border-transparent bg-gradient-to-r from-cornflower-blue to-light-cornflower text-white shadow-md hover:brightness-95 focus-visible:ring-blue-400`,

  // Patient: main call-to-action (Verify, Create Account, Sign In) - 60px, radius 15px
  cta:
    'h-[52px] 768:h-[60px] rounded-[15px] px-5 font-lato 320:text-[20px] 768:text-[25px] font-medium border border-transparent bg-gradient-to-r from-cornflower-blue to-light-cornflower text-white shadow-button hover:opacity-95 focus-visible:ring-azure-blue/40',
  // Patient: Previous - 40px, radius 4px, glass
  glass:
    'h-[40px] rounded-[4px] px-5 font-lato text-sm font-normal border border-silver/20 bg-cloud-gray/30 text-charcoal-gray hover:bg-cloud-gray focus-visible:ring-cool-gray/40',
  // Patient: Next - 40px, radius 4px, solid blue
  solid:
    'h-[40px] rounded-[4px] px-5 font-lato text-sm font-normal border border-transparent bg-azure-blue text-white hover:bg-royal-blue focus-visible:ring-azure-blue/40',
}

export default function FormButton({
  children,
  type = 'button',
  variant = 'primary',
  onClick,
  disabled = false,
  loading = false,
  fullWidth = true,
  className = '',
  ...buttonProps
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 ${fullWidth ? 'w-full' : 'w-auto'} ${variants[variant] || variants.primary} ${className}`}
      {...buttonProps}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      <span>{loading ? 'Loading...' : children}</span>
    </button>
  )
}

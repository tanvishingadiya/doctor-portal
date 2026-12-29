export default function FormNote({ children, title, message, variant = 'info',  className = '' }) {
  const variants = {
    info: {
      container: 'border-sky-200 bg-sky-50 text-sky-950',
      icon: 'border-sky-300 bg-white/70 text-sky-700',
      symbol: 'i',
    },
    warning: {
      container: 'border-amber-200 bg-amber-50 text-amber-950',
      icon: 'border-amber-300 bg-white/70 text-amber-700',
      symbol: '!',
    },
    success: {
      container: 'border-emerald-200 bg-emerald-50 text-emerald-950',
      icon: 'border-emerald-300 bg-white/70 text-emerald-700',
      symbol: 'OK',
    },
  }
  const styles = variants[variant] || variants.info

  return (
<aside
  className={`flex w-full items-start gap-3 rounded-lg border p-4 text-sm ${styles.container} ${className}`}
  style={{ fontFamily: 'Lato, sans-serif' }}
>     
      <div className="min-w-0 leading-relaxed">
        {title && <h3 className="mb-1 font-semibold">{title}</h3>}
        <div>{children ?? message}</div>
      </div>
    </aside>
  )
}

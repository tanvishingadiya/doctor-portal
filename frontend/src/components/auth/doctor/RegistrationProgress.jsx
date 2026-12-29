export default function RegistrationProgress({
  currentStep = 1,
  totalSteps = 5,
  percentage = 20,
  barColor = "bg-emerald-600",
  textColor = "text-emerald-700",
  trackColor = "bg-slate-200",
  className = "mb-8",
}) {
  const safeTotal = Math.max(1, Number(totalSteps) || 1)
  const safeStep = Math.min(safeTotal, Math.max(1, Number(currentStep) || 1))
  const progress = Math.min(100, Math.max(0, Number(percentage) || 0))

  return (
    <section className={`w-full ${className}`} aria-label="Registration progress">
      <div className="mt-[38px] mb-3 flex items-center justify-between gap-4 text-[18px]">
        <span className="pl-[8px] font-medium text-slate-700">
          Step {safeStep} of {safeTotal}
        </span>
        <span className={`font-medium ${textColor}`}>{progress}% Complete</span>
      </div>
      {/* Figma: 1136 x 12, radius 50px */}
      <div
        className={`h-[12px] w-full overflow-hidden rounded-[50px] ${trackColor}`}
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={progress}
      >
        <div
          className={`h-full rounded-[50px] transition-[width] ${barColor}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  )
}

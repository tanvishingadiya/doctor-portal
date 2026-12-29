import dropdownIcon from '../../../assets/icons/auth/dropdown_icon.svg'

const baseSelectClasses = 'w-full appearance-none rounded-lg border bg-white px-3.5 py-3 pr-10 text-sm text-slate-900 shadow-sm outline-none transition focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50'

const glassSelectClasses = 'h-12 w-full min-w-0 cursor-pointer appearance-none rounded-[10px] border border-overcast-concrete bg-white/30 pl-3 pr-14 font-lato text-base outline-none focus:border-royal-blue disabled:cursor-not-allowed disabled:opacity-60 768:h-[54px]'

const glassLabelClasses = 'mb-1 block font-poppins text-base font-medium leading-normal text-black 768:text-[22px] 768:leading-[33px]'

export default function FormSelect({
  label,
  required = false,
  id,
  name,
  value = '',
  onChange,
  options = [],
  placeholder = 'Select an option',
  disabled = false,
  error,
  className = '',
  variant = 'default', // 'default' = doctor look, 'glass' = patient Figma look
  children, // error message slot, e.g. <ErrorMessage name="x" component={FieldError} />
  ...selectProps
}) {
  const fieldId = id || name
  const errorId = fieldId ? `${fieldId}-error` : undefined
  const hasError = Boolean(error)
  const isGlass = variant === 'glass'

  const renderOptions = () => (
    <>
      <option value="" disabled>{placeholder}</option>
      {options.map((option) => {
        const optionValue = typeof option === 'string' ? option : option.value
        const optionLabel = typeof option === 'string' ? option : option.label
        return (
          <option
            key={optionValue}
            value={optionValue}
            disabled={typeof option === 'string' ? undefined : option.disabled}
            className={isGlass ? 'text-black' : undefined}
          >
            {optionLabel}
          </option>
        )
      })}
    </>
  )

  if (isGlass) {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label htmlFor={fieldId} className={glassLabelClasses}>
            {label}
            {required && <span className="ml-1 text-whero-red">*</span>}
          </label>
        )}
        <div className="relative w-full">
          <select
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className={`${glassSelectClasses} ${value ? 'text-black' : 'text-rainy-grey'}`}
            {...selectProps}
          >
            {renderOptions()}
          </select>
          <div className="pointer-events-none absolute right-0 top-0 flex h-full w-12 items-center justify-center rounded-r-[10px] border-l border-overcast-concrete text-black 768:w-[57px]">
            <img src={dropdownIcon} alt="" className="h-[9px] w-[17px]" />
          </div>
        </div>
        {children}
      </div>
    )
  }

  const selectClasses = hasError
    ? `${baseSelectClasses} border-rose-400 focus:border-rose-500 focus:ring-rose-500/10`
    : `${baseSelectClasses} border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10`

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="ml-1 text-rose-500" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : selectProps['aria-describedby']}
          className={selectClasses}
          {...selectProps}
        >
          {renderOptions()}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-0 w-0 -translate-y-1/4 border-x-4 border-t-4 border-x-transparent border-t-slate-500" />
      </div>
      {hasError && <p id={errorId} className="text-sm text-rose-600" role="alert">{error}</p>}
      {children}
    </div>
  )
}

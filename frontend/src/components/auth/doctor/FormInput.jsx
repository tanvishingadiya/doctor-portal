import { useState } from 'react'
import eyeIcon from '../../../assets/icons/admin/eye.svg'
import closeEyeIcon from '../../../assets/icons/admin/close_eye.svg'

// Keeps digits only. With allowPlus, a single leading "+" is kept (country code).
const sanitizeNumeric = (raw, allowPlus) => {
  const digits = raw.replace(/\D/g, '')
  return allowPlus && raw.trimStart().startsWith('+') ? `+${digits}` : digits
}

const variants = {
  // current doctor / admin look
  default: {
    label:
      'mb-1.5 text-sm font-semibold text-sambucus 768:text-[16px]',
    field:
      'rounded-[9px] border border-overcast-concrete bg-transparent px-3 text-base text-sambucus placeholder:text-santas-grey focus:border-liberty-green 768:text-[14px]',
    height: 'h-[42px]',
    multiline: 'py-2.5',
  },
  // doctor / admin sign-in look: Poppins 500 label (22px), 54px glass inputs
  glass: {
    label:
      'mb-1 font-poppins text-base font-medium leading-normal text-black 768:text-[22px] 768:leading-[33px]',
    field:
      'rounded-[10px] border border-overcast-concrete bg-white/30 px-3 font-lato text-base text-black placeholder:text-rainy-grey focus:border-royal-blue',
    height: 'h-12 768:h-[54px]',
    multiline: 'py-3',
  },
  // patient Figma look: Poppins 500 label #374151, Lato 500 18px input, 54px tall through padding
  patient: {
    label:
      'mb-1 font-poppins text-base font-medium leading-normal text-charcoal-gray 768:text-[22px] 768:leading-[33px]',
    field:
      'rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray placeholder:text-santas-grey focus:border-royal-blue 768:py-[15px] 768:text-lg 768:leading-[22px]',
    height: '',
    multiline: 'py-3',
  },
}

export default function FormInput({
  label,
  required = false,
  type = 'text',
  placeholder = '',
  value = '',
  onChange,
  onBlur,
  name,
  id,
  variant = 'default', // 'default' = doctor/admin look, 'glass' = doctor/admin sign-in, 'patient' = patient Figma look
  multiline = false, // renders a <textarea>
  rows = 4,
  numericOnly = false, // digits only (phone numbers etc.)
  allowPlus = false, // with numericOnly: allow one leading "+"
  maxLength, // with numericOnly: applied after filtering, so pasted spaces/dashes don't eat digits
  children, // error message slot, e.g. <ErrorMessage name="x" component={FieldError} />
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false)
  const v = variants[variant] || variants.default
  const fieldId = id || name
  const isPassword = type === 'password' && !multiline

  const handleChange = (event) => {
    if (numericOnly) {
      let next = sanitizeNumeric(event.target.value, allowPlus)
      if (maxLength) next = next.slice(0, maxLength)
      if (next !== event.target.value) event.target.value = next
    }
    onChange?.(event)
  }

  const sharedProps = {
    id: fieldId,
    name,
    value,
    onChange: handleChange,
    onBlur,
    placeholder,
    ...(numericOnly ? {} : { maxLength }),
    ...rest,
  }

  const fieldClasses = `w-full min-w-0 outline-none ${v.field}`

  return (
    <div className="w-full">
      <label htmlFor={fieldId} className={`block ${v.label}`}>
        {label}

        {required && <span className="ml-1 text-whero-red">*</span>}
      </label>

      {multiline ? (
        <textarea
          {...sharedProps}
          rows={rows}
          className={`${fieldClasses} ${v.multiline} resize-y`}
        />
      ) : (
        <div className="relative">
          <input
            {...sharedProps}
            type={isPassword && showPassword ? 'text' : type}
            inputMode={numericOnly ? (allowPlus ? 'tel' : 'numeric') : rest.inputMode}
            className={`${fieldClasses} ${v.height} ${isPassword ? 'pr-12' : ''}`}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-cool-gray transition-colors hover:text-sambucus"
            >
              <img src={showPassword ? closeEyeIcon : eyeIcon} alt="" className="h-5 w-5" />
            </button>
          )}
        </div>
      )}

      {children}
    </div>
  )
}
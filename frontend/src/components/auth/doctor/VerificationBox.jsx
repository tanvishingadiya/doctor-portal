import { useId, useRef } from 'react'
import successIcon from '../../../assets/icons/auth/circle_check.svg'
import timerIcon from '../../../assets/icons/auth/clock.svg'
import backArrowIcon from '../../../assets/icons/auth/arrow.svg'

// --------------------- Component ------------------------------------
const VerificationBox = ({
  length = 6,
  value = '',
  onChange,
  onVerify,
  onBack,
  error,
  loading = false,
  disabled = false,
  remainingTime,
  onResend,
  resendLoading = false,
  title = 'Verify Your Identity',
  description = 'Enter the 6-digit OTP sent to your phone number and email',
  className = '',
}) => {
  // --------------------- OTP References ------------------------------------
  const id = useId()
  const inputRefs = useRef([])

  const digitCount = Math.max(1, Math.floor(Number(length) || 6))
  const otp = String(value).replace(/\D/g, '').slice(0, digitCount)
  const isDisabled = disabled || loading
  const hasError = Boolean(error)
  const errorId = `${id}-error`

  const digits = Array.from(
    { length: digitCount },
    (_, index) => otp[index] || ''
  )

  // --------------------- OTP Input Handlers ------------------------------------
  const updateValue = (nextValue) => {
    onChange?.(nextValue.slice(0, digitCount))
  }

  const handleChange = (index, event) => {
    const digit = event.target.value.replace(/\D/g, '').slice(-1)
    const nextDigits = [...digits]
    nextDigits[index] = digit
    updateValue(nextDigits.join(''))

    if (digit && index < digitCount - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      inputRefs.current[index - 1]?.focus()
    }

    if (event.key === 'ArrowRight' && index < digitCount - 1) {
      event.preventDefault()
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (event) => {
    event.preventDefault()
    const pastedDigits = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, digitCount)

    if (!pastedDigits) return

    updateValue(pastedDigits)
    inputRefs.current[Math.min(pastedDigits.length, digitCount) - 1]?.focus()
  }

  const formattedTime =
    typeof remainingTime === 'number'
      ? `${Math.floor(Math.max(0, remainingTime) / 60)
        .toString()
        .padStart(2, '0')}:${(Math.max(0, remainingTime) % 60)
          .toString()
          .padStart(2, '0')}`
      : remainingTime

  // --------------------- Render ------------------------------------
  return (
    <section
      className={`w-full pt-10 text-center ${className}`}
      style={{ fontFamily: 'Lato, sans-serif' }}
    >
      {/* --------------------- Success Indicator ------------------------------------ */}
      <div
        className="mx-auto flex h-[100px] w-[100px] items-center justify-center rounded-[8px]"
        style={{ backgroundColor: '#27AE60' }}
        aria-hidden="true"
      >
        <img src={successIcon} alt="" width="60" height="60" aria-hidden="true" />
      </div>

      {/* --------------------- Title and Description ------------------------------------ */}
      <h2
        className="mx-auto mt-[35px] h-[38px] w-[286px] text-center font-['Lato'] font-bold"
        style={{
          fontSize: '31px',
          lineHeight: '100%',
          letterSpacing: '0px',
          color: '#000000',
        }}
      >
        {title}
      </h2>

      <p
        className="mx-auto mt-6 h-[44px] w-[456px] text-center"
        style={{
          fontFamily: 'Lato, sans-serif',
          fontWeight: 400,
          fontSize: '18px',
          lineHeight: '100%',
          letterSpacing: '0px',
          color: '#6B7280',
          opacity: 1,
        }}
      >
        {description}
      </p>

      {/* --------------------- OTP Inputs ------------------------------------ */}
      <fieldset disabled={isDisabled} className="mt-6 border-0 p-0">
        <legend className="sr-only">
          Enter the {digitCount}-digit verification code
        </legend>

        <div
          className="flex justify-center gap-[4px]"
          role="group"
          aria-describedby={hasError ? errorId : undefined}
        >
          {digits.map((digit, index) => (
            <input
              key={`${id}-${index}`}
              ref={(element) => {
                inputRefs.current[index] = element
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(event) => handleChange(index, event)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
              aria-label={`Verification digit ${index + 1} of ${digitCount}`}
              aria-invalid={hasError || undefined}
              className="h-[55px] w-[55px] rounded-[4px] border border-[#D1D5DB] text-center text-[18px] font-normal outline-none"
              style={{ backgroundColor: '#F3F4F64D' }}
            />
          ))}
        </div>
      </fieldset>

      {/* --------------------- Countdown ------------------------------------ */}
      {remainingTime !== undefined && remainingTime !== null && (
        <div className="mt-[30px] flex items-center justify-center gap-2">
          <img src={timerIcon} alt="" width="24" height="24" className="shrink-0" aria-hidden="true" />

          <span
            className="h-[22px] w-[167px] shrink-0 whitespace-nowrap text-center"
            style={{
              fontFamily: 'Lato, sans-serif',
              fontWeight: 400,
              fontSize: '18px',
              lineHeight: '100%',
              letterSpacing: '0px',
              color: '#6B7280',
              opacity: 1,
            }}
          >
            Time remaining: {formattedTime}
          </span>
        </div>
      )}

      {/* --------------------- Error Message ------------------------------------ */}
      {hasError && (
        <p id={errorId} className="mt-2 text-xs text-[#DC2626]" role="alert">
          {error}
        </p>
      )}

      {/* --------------------- Verify Button ------------------------------------ */}
      <button
        type="button"
        onClick={() => onVerify?.(otp)}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className="mx-auto mt-[32px] flex h-[60px] w-full max-w-[1140px] items-center justify-center rounded-[15px] text-white shadow-[0_4px_4px_0_#00000040] disabled:cursor-not-allowed disabled:opacity-50"
        style={{
          background: 'linear-gradient(90deg, #16A34A 0%, #22C55E 100%)',
          fontFamily: 'Lato, sans-serif',
          fontSize: '25px',
          lineHeight: '30px',
          fontWeight: 400,
        }}
      >
        {loading ? 'Verifying...' : 'Verify OTP'}
      </button>

      {/* --------------------- Resend Message ------------------------------------ */}
      {onResend && (
        <button
          type="button"
          onClick={onResend}
          disabled={isDisabled || resendLoading || remainingTime > 0}
          className="mx-auto mt-[28px] h-[22px] cursor-pointer text-center text-[18px] text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {resendLoading
            ? 'Requesting new code...'
            : remainingTime > 0
              ? 'Resend OTP available after timer expires'
              : 'Resend verification email'}
        </button>
      )}

      {/* --------------------- Verification Note ------------------------------------ */}
      <div
        className="mx-auto mt-[28px] flex h-[37px] w-full max-w-[1140px] items-center justify-start gap-[5px] rounded-[8px] border px-[38px]"
        style={{
          backgroundColor: '#EFF6FF66',
          borderColor: '#BFDBFE',
        }}
      >
        <p
          className="m-0 shrink-0"
          style={{
            fontFamily: 'Lato, sans-serif',
            fontSize: '14px',
            lineHeight: '100%',
            fontWeight: 500,
            color: '#1D4ED8',
          }}
        >
          Note:
        </p>

        <p
          className="m-0 whitespace-nowrap"
          style={{
            fontFamily: 'Lato, sans-serif',
            fontSize: '14px',
            lineHeight: '100%',
            fontWeight: 400,
            color: '#374151',
          }}
        >
          You cannot proceed to the next step until OTP verification is successful. The OTP will expire after the time limit. Limited retry attempts are allowed.
        </p>
      </div>

      {/* --------------------- Navigation ------------------------------------ */}
      <button
        type="button"
        onClick={onBack}
        className="mx-auto mt-[56px] flex h-[24px] w-[215px] cursor-pointer items-center justify-center gap-[18px] border-0 bg-transparent"
        style={{
          fontSize: '18px',
          lineHeight: '22px',
          color: '#6B7280',
        }}
      >
        <img src={backArrowIcon} alt="" width="24" height="24" aria-hidden="true" />

        Go back
      </button>
    </section>
  )
}

export default VerificationBox

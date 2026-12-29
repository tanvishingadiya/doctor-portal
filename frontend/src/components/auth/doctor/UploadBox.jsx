import { useEffect, useId, useState } from 'react'
import uploadButtonIcon from '../../../assets/icons/auth/uploadbutton.svg'
export default function UploadBox({
  label,
  title = 'Upload document',
  description = 'PDF or Image (Max 5MB)',
  accept = '.pdf,.jpg,.jpeg,.png',
  maxSize = 5 * 1024 * 1024,
  required = false,
  file,
  onChange,
  error,
  disabled = false,
  className = '',
}) {
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const fileName = typeof file === 'string' ? file : file?.name
  const isImage = typeof file !== 'string' && file?.type?.startsWith('image/')
  const [previewUrl, setPreviewUrl] = useState('')
  const [validationError, setValidationError] = useState('')
  const displayedError = validationError || error
  const hasError = Boolean(displayedError)
  const describedBy = [
    !fileName && description ? descriptionId : null,
    hasError ? errorId : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  useEffect(() => {
    if (!isImage) {
      setPreviewUrl('')
      return undefined
    }

    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file, isImage])

  const handleFiles = (files, changeEvent) => {
    const selectedFile = files?.[0]
    if (!selectedFile) return

    const acceptedTypes = accept
      .split(',')
      .map((type) => type.trim().toLowerCase())
      .filter(Boolean)
    const isAccepted = acceptedTypes.length === 0 || acceptedTypes.some((type) => {
      if (type.startsWith('.')) {
        return selectedFile.name.toLowerCase().endsWith(type)
      }
      if (type.endsWith('/*')) {
        return selectedFile.type.toLowerCase().startsWith(type.slice(0, -1))
      }
      return selectedFile.type.toLowerCase() === type
    })

    if (!isAccepted) {
      setValidationError(`Please select an accepted file type: ${accept}.`)
      if (changeEvent.currentTarget.value !== undefined) {
        changeEvent.currentTarget.value = ''
      }
      return
    }

    if (selectedFile.size > maxSize) {
      const maxSizeMB = Number((maxSize / (1024 * 1024)).toFixed(2))
      setValidationError(`${label || title} must be ${maxSizeMB} MB or smaller.`)
      if (changeEvent.currentTarget.value !== undefined) {
        changeEvent.currentTarget.value = ''
      }
      return
    }

    setValidationError('')
    onChange?.(changeEvent)
  }

  const handleInputChange = (event) => {
    handleFiles(event.currentTarget.files, event)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    if (disabled || !event.dataTransfer.files.length) return
    handleFiles(event.dataTransfer.files, {
      currentTarget: { files: event.dataTransfer.files },
    })
  }

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      <p id={labelId} className="block font-poppins text-[22px] font-medium leading-[22px] text-slate-700">
        {label || title}
        {required && <span className="ml-1 text-rose-500" aria-hidden="true">*</span>}
      </p>

      <input
        id={id}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        disabled={disabled}
        required={required}
        aria-labelledby={labelId}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className={`flex min-h-[177px] w-full flex-col items-center justify-center rounded-[10px] border bg-transparent px-4 py-5 text-center transition ${
          hasError
            ? 'border-rose-400'
            : 'border-million-gray hover:border-cool-gray'
        } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azul`}
      >
        {previewUrl ? (
          <img src={previewUrl} alt={`${fileName} preview`} className="max-h-[120px] max-w-full rounded object-contain" />
        ) : (
            <img
              src={uploadButtonIcon}
              alt=""
              className="mb-3 h-auto w-9"
              aria-hidden="true"
            />        )}                                                  
        <span className="text-[18px] leading-[22px] text-million-gray">
          {fileName || 'Click to upload or drag and drop'}
        </span>
        {!fileName && description && (
          <span id={descriptionId} className="text-[18px] leading-[22px] text-million-gray">
            {description}
          </span>
        )}
      </label>

      {isImage && previewUrl && (
        <a href={previewUrl} target="_blank" rel="noreferrer" className="inline-block text-sm text-azul underline">
          Preview image
        </a>
      )}
      {hasError && <p id={errorId} className="text-sm text-rose-600" role="alert">{displayedError}</p>}
    </div>
  )
}

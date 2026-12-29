export const doctorLicenseCountries = [
  'India',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
]

export const doctorLicenseDateFields = [
  { label: 'License Issue Date', name: 'expiryDate1' },
  { label: 'License Start Date', name: 'expiryDate2' },
  { label: 'License Expiry Date', name: 'expiryDate3' },
]

export const doctorConsultationTypeOptions = [
  { value: 'video', label: 'Video Consultation' },
  { value: 'audio', label: 'Audio Consultation' },
  { value: 'chat', label: 'Chat Consultation' },
]

export const doctorConsentOptions = [
  {
    name: 'licensedProfessional',
    text: 'I confirm that I am a licensed medical professional',
  },
  {
    name: 'informationAccurate',
    text: 'I confirm that the information provided is accurate',
  },
  {
    name: 'terms',
    text: 'I agree to the Terms & Conditions',
  },
  {
    name: 'guidelines',
    text: 'I agree to Telemedicine Practice Guidelines applicable to my country',
  },
  {
    name: 'privacy',
    text: 'I agree to HIPAA (USA) / Data Privacy Regulations (India)',
  },
]

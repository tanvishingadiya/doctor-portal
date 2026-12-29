const validationError = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const ensureObject = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw validationError("Request body must be an object.");
  }
  return body;
};

const text = (value, label, { min = 1, max } = {}) => {
  if (typeof value !== "string") {
    throw validationError(`${label} must be text.`);
  }

  const normalized = value.trim();

  if (normalized.length < min) {
    throw validationError(`${label} is required or too short.`);
  }

  if (normalized.length > max) {
    throw validationError(`${label} cannot exceed ${max} characters.`);
  }

  return normalized;
};

const validatePersonal = (body) => {
  const values = ensureObject(body);
  const mobile = text(values.mobile, "Mobile number", { min: 10, max: 32 })
    .replace(/\D/g, "");

  if (!/^[0-9]{10,15}$/.test(mobile)) {
    throw validationError("Enter a valid phone number containing 10 to 15 digits.");
  }

  return {
    firstName: text(values.firstName, "First name", { min: 2, max: 50 }),
    lastName: text(values.lastName, "Last name", { min: 2, max: 50 }),
    mobile,
    address: text(values.address, "Address", { min: 5, max: 250 }),
    country: text(values.country, "Country", { max: 100 }),
    state: text(values.state, "State", { max: 100 }),
  };
};

const validateProfessional = (body) => {
  const values = ensureObject(body);

  const normalizeList = (value, label) => {
    if (!Array.isArray(value) || value.length < 1 || value.length > 20) {
      throw validationError(`Select between 1 and 20 ${label.toLowerCase()} values.`);
    }

    return [...new Set(value.map((item) => text(item, label, { max: 60 })))];
  };

  const rawYears = values.yearsOfExperience;
  let yearsOfExperience;

  if (typeof rawYears === "number" && Number.isInteger(rawYears)) {
    yearsOfExperience = rawYears;
  } else if (typeof rawYears === "string" && /^\d+$/.test(rawYears.trim())) {
    yearsOfExperience = Number(rawYears.trim());
  } else {
    throw validationError("Years of experience must be a whole number from 0 to 80.");
  }

  if (yearsOfExperience < 0 || yearsOfExperience > 80) {
    throw validationError("Years of experience must be a whole number from 0 to 80.");
  }

  const rawFee = values.consultationFees;
  const feeText =
    typeof rawFee === "number"
      ? String(rawFee)
      : typeof rawFee === "string"
        ? rawFee.trim()
        : "";

  if (!/^\d+(\.\d{1,2})?$/.test(feeText)) {
    throw validationError("Consultation fees must be a valid amount with at most 2 decimals.");
  }

  const consultationFees = Number(feeText);

  if (!Number.isFinite(consultationFees) || consultationFees > 1000000) {
    throw validationError("Consultation fees must be between 0 and 1,000,000.");
  }

  return {
    specialties: normalizeList(values.specialties, "Specialty"),
    yearsOfExperience,
    qualifications: text(values.qualifications, "Qualifications", { max: 150 }),
    medicalRegistrationNumber: text(
      values.medicalRegistrationNumber,
      "Medical registration number",
      { min: 3, max: 50 }
    ),
    clinicName: text(values.clinicName, "Clinic or hospital name", {
      min: 2,
      max: 120,
    }),
    languages: normalizeList(values.languages, "Language"),
    consultationFees,
    bio: text(values.bio, "Professional bio", { min: 20, max: 1000 }),
  };
};

const validateRegistration = (body) => {
  const values = ensureObject(body);
  const registrationText = (value, label, max) => text(value, label, { max });
  const date = (value, label) => {
    const result = registrationText(value, label, 10);
    const parsed = new Date(`${result}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(result) ||
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== result
    ) {
      throw validationError(`${label} must be a valid date.`);
    }
    return result;
  };
  const languages = registrationText(values.languages, "Languages", 1200)
    .split(/[,\n]/)
    .map((language) => language.trim())
    .filter(Boolean);
  if (languages.length < 1 || languages.length > 20 || languages.some((language) => language.length > 60)) {
    throw validationError("Enter between 1 and 20 valid languages.");
  }

  const feeText = String(values.consultationFee ?? "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(feeText) || Number(feeText) > 1000000) {
    throw validationError("Consultation fee must be between 0 and 1,000,000, with up to 2 decimals.");
  }

  const consultationType = registrationText(values.consultationType, "Consultation type", 16).toLowerCase();
  if (!["video", "audio", "chat"].includes(consultationType)) {
    throw validationError("Choose a valid consultation type.");
  }

  return {
    licenseNumber: registrationText(values.licenseNumber, "Medical license number", 50),
    issuingAuthority: registrationText(values.issuingAuthority, "Issuing authority", 255),
    licenseCountry: registrationText(values.licenseCountry, "License country", 100),
    licenseState: registrationText(values.licenseState, "License state", 100),
    licenseIssueDate: date(values.expiryDate1, "License issue date"),
    licenseStartDate: date(values.expiryDate2, "License start date"),
    licenseExpiryDate: date(values.expiryDate3, "License expiry date"),
    clinicName: registrationText(values.clinicName, "Clinic name", 255),
    practiceCountry: registrationText(values.country, "Practice country", 100),
    practiceState: registrationText(values.state, "Practice state", 100),
    languages,
    consultationFee: Number(feeText),
    consultationType,
  };
};

module.exports = { validatePersonal, validateProfessional, validateRegistration };

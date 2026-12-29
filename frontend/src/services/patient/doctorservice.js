import { apiRequest } from "../apiClient";

const normalizeDoctor = (doctor) => {
  const name = [doctor.first_name, doctor.last_name].filter(Boolean).join(" ");
  const languages = Array.isArray(doctor.languages) ? doctor.languages : [];
  const consultationTypes = Array.isArray(doctor.consultation_types)
    ? doctor.consultation_types
    : [];

  return {
    ...doctor,
    id: Number(doctor.id),
    name: name || "Doctor",
    specialty: doctor.specialty || "General Physician",
    experience: `${Number(doctor.experience_years) || 0} Years`,
    fee: Number(doctor.consultation_fee) || 0,
    rating: Number(doctor.rating) || 0,
    reviews: Number(doctor.review_count) || 0,
    status: String(doctor.availability_status).toLowerCase() === "online" ? "Available" : "Unavailable",
    location: doctor.location || "",
    language: languages.join(", "),
    consultationType: consultationTypes[0] || "Video Call",
    expertise: Array.isArray(doctor.expertise) ? doctor.expertise : [],
    treatmentFocus: Array.isArray(doctor.treatment_focus) ? doctor.treatment_focus : [],
    schedule: (doctor.availability || []).map((slot) => ({
      day: slot.day_of_week,
      time: `${slot.start_time} - ${slot.end_time}`,
    })),
    services: Array.isArray(doctor.services) ? doctor.services : [],
  };
};

export const getPatientDoctors = async () => {
  const data = await apiRequest("/patient/doctors");
  return (Array.isArray(data) ? data : []).map(normalizeDoctor);
};

export const getPatientDoctor = async (id) => {
  const data = await apiRequest(`/patient/doctors/${encodeURIComponent(id)}`);
  return normalizeDoctor(data);
};

//---------------------Professional Initial Values----------------//
export const doctorProfessionalInitialValues = {
  specialties: [],
  yearsOfExperience: "",
  qualifications: "",
  medicalRegistrationNumber: "",
  clinicName: "",
  languages: [],
  consultationFees: "",
  bio: "",
};

//---------------------Get Initial Values----------------//
export const getDoctorProfessionalInitialValues = (professional = {}) => ({
  ...doctorProfessionalInitialValues,
  ...professional,
  specialties: [...(professional?.specialties ?? [])],
  languages: [...(professional?.languages ?? [])],
});
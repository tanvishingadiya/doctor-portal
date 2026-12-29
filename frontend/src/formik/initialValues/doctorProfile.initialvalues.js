//---------------------Doctor Profile Initial Values----------------//
export const getDoctorProfileInitialValues = (profile = {}) => ({
  firstName: profile?.firstName ?? "",
  lastName: profile?.lastName ?? "",
  email: profile?.email ?? "",
  mobile: profile?.mobile ?? "",
  address: profile?.address ?? "",
  country: profile?.country ?? "",
  state: profile?.state ?? "",
});
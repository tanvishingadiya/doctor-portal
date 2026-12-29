import { useQuery } from "@tanstack/react-query";
import { getPrescriptionPatient, listPatientMedications, listPatientLabOrders, getPatientSafety, mapLabOrder } from "../services/doctor/prescriptionService";

export const useDoctorPrescriptionWorkspace = (patientId) => {
  const patientQuery = useQuery({ queryKey: ["doctor-prescription-patient", patientId], queryFn: () => getPrescriptionPatient(patientId), enabled: Boolean(patientId) });
  const medicationsQuery = useQuery({ queryKey: ["doctor-prescription-medications", patientId], queryFn: () => listPatientMedications(patientId), enabled: Boolean(patientId) });
  const labsQuery = useQuery({ queryKey: ["doctor-prescription-labs", patientId], queryFn: () => listPatientLabOrders(patientId), enabled: Boolean(patientId) });
  const safetyQuery = useQuery({ queryKey: ["doctor-prescription-safety", patientId], queryFn: () => getPatientSafety(patientId), enabled: Boolean(patientId) });
  return {
    patient: patientQuery.data,
    patientQuery,
    medications: medicationsQuery.data || [],
    medicationsQuery,
    orders: (labsQuery.data || []).map(mapLabOrder),
    labsQuery,
    safety: safetyQuery.data?.alerts || [],
    safetyQuery,
  };
};

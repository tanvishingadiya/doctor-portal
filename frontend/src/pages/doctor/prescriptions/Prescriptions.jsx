import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import PatientPicker from "../../../components/doctor/prescriptions/PatientPicker";
import { getWorkspacePath } from "../../../components/doctor/prescriptions/Breadcrumb";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import { listPrescriptionPatients } from "../../../services/doctor/prescriptionService";

const PAGE_SIZE = 10;
const Prescriptions = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: "", allergy: "all" });
  const patientsQuery = useQuery({
    queryKey: ["doctor-prescription-patients", page, filters],
    queryFn: () => listPrescriptionPatients({ page, page_size: PAGE_SIZE, ...filters }),
  });
  const handleFiltersChange = useCallback((next) => {
    setFilters(next);
    setPage(1);
  }, []);
  const patients = (patientsQuery.data?.items || []).map((patient) => ({
    ...patient,
    id: `PAT-${String(patient.id).padStart(5, "0")}`,
    state: patient.state || "—",
    age: patient.age ?? "—",
    avatar: patientAvatar,
    conditions: patient.conditions || [],
    allergies: patient.allergies?.length ? patient.allergies : ["None"],
  }));
  if (patientsQuery.isLoading) return <p role="status">Loading assigned patients…</p>;
  if (patientsQuery.isError) return <p role="alert" className="text-red-700">{patientsQuery.error.message}</p>;
  const total = patientsQuery.data?.total || 0;
  return <div>
    {patientsQuery.isFetching && <p role="status" className="mb-2 text-sm text-dim-grey">Updating patient list…</p>}
    <PatientPicker patients={patients} onSelect={(patient) => navigate(getWorkspacePath(patient.id))} onFiltersChange={handleFiltersChange} page={page} total={total} totalPages={Math.ceil(total / PAGE_SIZE)} onPageChange={setPage} />
  </div>;
};
export default Prescriptions;

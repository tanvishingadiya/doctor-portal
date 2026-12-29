//imports
import { useDeferredValue, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";

import { useNavigate, useParams } from "react-router-dom";

import PatientCards from "../../../components/doctor/patients/PatientCards";
import PatientsTable from "../../../components/doctor/patients/PatientsTable";
import searchIcon from "../../../assets/icons/doctor/searchpatient.svg";

import { getPatient, getPatients, patientName } from "../../../services/doctor/patientsService";
import { authStore } from "../../../services/store/authStore";
import Pagination from "../../../components/doctor/common/Pagination";

import PatientOverview from "./PatientOverview";
import EditAllergies from "./EditAllergies";

//filter button styling when on has allergies and no allergies
const filterButton = (active) =>
    `flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[14px] border bg-white px-[14px] py-2 font-poppins text-sm transition-colors sm:min-h-[52px] sm:text-base ${
        active
            ? "border-light-sky-blue text-royal-blue"
            : "border-bellflower-blue text-dim-grey"
    }`;

//main page of patient
const Patients = () => {
    const navigate = useNavigate();
    const { patientId } = useParams();

    const session = useSyncExternalStore(authStore.subscribe, authStore.getSession, () => null);
    const sessionKey = session?.sessionId || session?.user.id;
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [allergyFilter, setAllergyFilter] = useState("all"); // all | allergies | none
    //store the selcted patient
    const [selected, setSelected] = useState(null); // { patient, tab }

    const query = useDeferredValue(search.trim());
    const selectedId = patientId || selected?.patient.id;
    const patientNumber = Number(selectedId);
    const validId = /^\d+$/.test(String(selectedId)) && patientNumber > 0 && patientNumber <= 2147483647;
    const directory = useQuery({
        queryKey: ["doctor", "patients", sessionKey, "list", query, page, allergyFilter],
        queryFn: ({ signal }) => getPatients({ search: query, page, allergy: allergyFilter, signal }),
        enabled: Boolean(sessionKey && !selectedId),
        retry: false,
    });
    const detail = useQuery({
        queryKey: ["doctor", "patients", sessionKey, "detail", selectedId],
        queryFn: ({ signal }) => getPatient(selectedId, signal),
        enabled: Boolean(sessionKey && validId),
        retry: false,
    });
    const toPatient = (record) => ({
        ...record,
        id: String(record.patient_id),
        name: patientName(record),
        state: record.state || "—",
        age: record.age == null ? "—" : String(record.age),
        gender: record.gender ? record.gender[0].toUpperCase() + record.gender.slice(1) : "—",
        conditions: record.conditions || [],
        allergies: record.allergies?.length ? record.allergies : ["None"],
    });
    const patients = (directory.data?.data || []).map(toPatient);

    const viewPatient = (patient) =>
        setSelected({ patient, tab: "overview" });

    const editPatient = (patient) =>
        setSelected({ patient, tab: "allergies" });

    //for has allergies and no allergies 
    const toggleFilter = (value) => {
        setAllergyFilter((current) => current === value ? "all" : value);
        setPage(1);
    };

    if (!sessionKey) {
        return <p role="status">Sign in as a doctor to view patients.</p>;
    }

    if (selectedId) {
        if (!validId || detail.isError) {
            return <p role="alert">{detail.error?.response?.data?.message || detail.error?.message || "Patient not found."}</p>;
        }
        if (detail.isPending) return <p role="status">Loading patient details…</p>;
        if (selected?.tab === "allergies") {
            return <EditAllergies key={selectedId} patient={detail.data} sessionKey={sessionKey}
                onClose={() => setSelected(null)} />;
        }
        return (
            <PatientOverview
                key={selectedId + (selected?.tab || "")}
                patient={toPatient(detail.data)}
                initialTab={selected?.tab}
                onBack={() => patientId ? navigate("/doctor/patients") : setSelected(null)}
            />
        );
    }

    return (
        <section className="flex w-full min-w-0 max-w-full flex-col gap-4 rounded-2xl bg-himalayan-white p-2.5 sm:gap-6 sm:p-4 2xl:gap-[30px] 2xl:p-[13px]">
            {/* Filters + search  styling*/}
            <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-5">
                    <button
                        type="button"
                        onClick={() => toggleFilter("allergies")}
                        aria-pressed={allergyFilter === "allergies"}
                        className={filterButton(allergyFilter === "allergies")}
                    >
                        Has allergies
                    </button>

                    <button
                        type="button"
                        onClick={() => toggleFilter("none")}
                        aria-pressed={allergyFilter === "none"}
                        className={filterButton(allergyFilter === "none")}
                    >
                        No allergies
                    </button>
                </div>
                {/*sarch bar styling*/}
                <div className="flex h-[48px] w-full min-w-0 items-center gap-3 rounded-[14px] border border-bellflower-blue bg-white px-[14px] sm:h-[56px] lg:h-[64px] lg:max-w-[1037px] lg:flex-1">
                    {/*sarch icon*/}<img src={searchIcon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0 object-contain sm:h-7 sm:w-7" />

                    <input
                        type="text"
                        value={search}
                        maxLength={150}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        placeholder="Patient name & Patient ID"
                        aria-label="Search patients by name or patient ID"
                        className="w-full min-w-0 bg-transparent font-lato text-sm text-dim-grey outline-none placeholder:text-dim-grey sm:text-base"
                    />
                </div>
            </div>

            {directory.isPending && <p role="status">Loading patients…</p>}
            {directory.isError && <p role="alert">{directory.error.response?.data?.message || directory.error.message}</p>}
            {/*displaying records of patient*/}
            <PatientCards
                patients={patients}
                onView={viewPatient}
                onEdit={editPatient}
            />

            <PatientsTable
                patients={patients}
                onView={viewPatient}
                onEdit={editPatient}
            />

            <Pagination
                page={page}
                pageSize={directory.data?.pagination.limit || 8}
                total={directory.data?.pagination.total || 0}
                totalPages={directory.data?.pagination.totalPages || 1}
                onPageChange={setPage}
            />
        </section>
    );
};

export default Patients;

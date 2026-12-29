import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getPatientDoctor, getPatientDoctors } from "../../../services/patient/doctorservice";

import DoctorDetails from "../../../components/patient/doctor/DoctorDetails.jsx";
import DoctorFilters from "../../../components/patient/doctor/DoctorFilters.jsx";
import DoctorList from "../../../components/patient/doctor/DoctorList.jsx";
import DoctorSearch from "../../../components/patient/doctor/DoctorSearch.jsx";

// Default values for the filters.
const emptyFilters = {
  availability: "",
  location: "",
  specialty: "",
  language: "",
  consultation: "",
  fee: "",
  rating: "",
};

// Main Doctor page.
const Doctor = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Store search text and filter selections.
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const request = id ? getPatientDoctor(id) : getPatientDoctors();
    request.then((data) => {
      if (!active) return;
      if (id) setSelectedDoctor(data);
      else setDoctors(data);
    }).catch((requestError) => {
      if (active) setError(requestError.message || "Could not load doctors.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id]);

  // Navigate back to the doctor list.
  const goBack = () => navigate("/patient/doctors");

  // ---------- Doctor Details ----------
  if (id) {
    const doctor = selectedDoctor;

    if (loading) return <div className="doctor-module p-5" role="status">Loading doctor…</div>;
    if (error) return <div className="doctor-module p-5 text-red" role="alert">{error}</div>;

    if (!doctor) {
      return (
        <div className="doctor-module">
          <h2>Doctor not found</h2>
          <button type="button" onClick={goBack}>
            Back to doctors
          </button>
        </div>
      );
    }

    return (
      <div className="doctor-module">
        <DoctorDetails doctor={doctor} onBack={goBack} />
      </div>
    );
  }

  // ---------- Doctor Listing ----------
  if (loading) return <div className="doctor-module p-5" role="status">Loading doctors…</div>;
  if (error) return <div className="doctor-module p-5 text-red" role="alert">{error}</div>;

  // Prepare search text.
  const query = search.trim().toLowerCase();

  // Filter doctors using search and selected filter values.
  const filteredDoctors = doctors.filter((doctor) => {
    const text = [
      doctor.name,
      doctor.specialty,
      doctor.about,
      ...(doctor.expertise ?? []),
    ]
      .join(" ")
      .toLowerCase();

    return (
      text.includes(query) &&
      (!filters.location ||
        doctor.location === filters.location) &&
      (!filters.specialty ||
        doctor.specialty === filters.specialty) &&
      (!filters.language ||
        doctor.language?.includes(filters.language)) &&
      (!filters.consultation ||
        (filters.consultation === "Video"
          ? doctor.consultationType === "Video Call"
          : doctor.consultationType === filters.consultation)) &&
      (!filters.availability ||
        (filters.availability === "Today"
          ? doctor.status === "Available"
          : filters.availability === "Tomorrow"
            ? doctor.status === "Available"
            : doctor.status === "Available")) &&
      (!filters.fee ||
        (filters.fee === "below-500"
          ? doctor.fee < 500
          : filters.fee === "above-500"
            ? doctor.fee > 500
            : doctor.fee > 1000)) &&
      (!filters.rating ||
        (doctor.rating > Number(filters.rating) - 1 &&
          doctor.rating <= Number(filters.rating)))
    );
  });

  // Update the selected filter.
  const handleFilterChange = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  return (
    <main className="doctor-module flex min-h-full w-full min-w-0 flex-col bg-white">

      <section className="doctor-listing flex w-full min-w-0 flex-col gap-5 p-3 sm:px-5 sm:pt-[30px] sm:pb-5 xl:gap-[30px]">

        {/* Filters and search */}
        <DoctorFilters
          filters={filters}
          onChange={handleFilterChange}
          searchControl={
            <DoctorSearch
              value={search}
              onChange={setSearch}
            />
          }
        />

        {/* Doctor cards */}
        <div className="w-full min-w-0">
          <DoctorList doctors={filteredDoctors} />
        </div>

      </section>
    </main>
  );
};

export default Doctor;

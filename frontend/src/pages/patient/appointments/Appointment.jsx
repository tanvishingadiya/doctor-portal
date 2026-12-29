import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import AppointmentTabs from "../../../components/patient/appointments/AppointmentTabs";
import RequestsList from "../../../components/patient/appointments/list/RequestsList";
import UpcomingList from "../../../components/patient/appointments/list/UpcomingList";
import PastList from "../../../components/patient/appointments/list/PastList";
import BookAppointment from "../../../components/patient/appointments/booking/BookAppointment";

import { listTabs, bookingData } from "../../../data/patient/appointmentData";
import { detailsPath, listPath } from "../../../utils/patient/appointmentDetails";
import {
  cancelAppointment,
  demoLoginPatient,
  getAppointments,
  rescheduleAppointment,
} from "../../../services/patient/appointmentservice";

/* Appointment route */
const Appointment = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  /* Current booking step & selected appointment/doctor ID */
  const step = searchParams.get("step");
  const bookingAppointmentId = searchParams.get("appointmentId");
  const bookingDocId = searchParams.get("docId");
  const stepExists = bookingData.steps.some((item) => item.id === step);

  /* Requests / Upcoming / Past */
  const requestedTab = searchParams.get("tab");
  const activeTab = listTabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : "requests";

  /* Backend data state */
  const [appointments, setAppointments] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);

  /* Reschedule modal state */
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("10:00 AM");
  const [rescheduleSaving, setRescheduleSaving] = useState(false);

  // Fetch appointments from backend API whenever activeTab changes
  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    setNeedsAuth(false);

    try {
      const result = await getAppointments(activeTab);
      setAppointments(result.appointments);
      setSummary(result.summary);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        setNeedsAuth(true);
      }
      setErrorMessage(error.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!stepExists) {
      loadAppointments();
    }
  }, [stepExists, loadAppointments]);

  // Quick Demo Patient login button when no token is saved yet in browser
  const handleDemoLogin = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      await demoLoginPatient();
      await loadAppointments();
    } catch (error) {
      setErrorMessage(error.message || "Demo login failed");
      setLoading(false);
    }
  };

  if (stepExists) {
    return (
      <BookAppointment
        step={step}
        appointmentId={bookingAppointmentId}
        docId={bookingDocId}
        onStepChange={(stepId, nextAppointmentId = bookingAppointmentId) => {
          const params = { step: stepId };
          if (nextAppointmentId) params.appointmentId = String(nextAppointmentId);
          if (bookingDocId) params.docId = String(bookingDocId);
          setSearchParams(params);
        }}
        onExit={() => navigate(listPath("requests"))}
        onEnd={(endedId) =>
          navigate(detailsPath(endedId || bookingAppointmentId || 1, "summary"))
        }
      />
    );
  }

  // Navigation helpers
  const openDetails = (appointmentId, tab = "summary") => {
    navigate(detailsPath(appointmentId, tab));
  };

  const openMessages = (appointmentId) => {
    navigate(detailsPath(appointmentId, "messages"));
  };

  const openDoctors = () => navigate("/patient/doctors");

  const openBookNew = () => navigate("/patient/doctors");

  const openLobby = (appointmentId) => {
    if (!appointmentId) return;
    navigate(`${listPath("upcoming")}&step=lobby&appointmentId=${appointmentId}`);
  };

  const openRescheduleModal = (appointment) => {
    setRescheduleTarget(appointment);
    setRescheduleDate(appointment.rawDate || new Date().toISOString().slice(0, 10));
    setRescheduleTime(appointment.time || "10:00 AM");
    setErrorMessage("");
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;

    try {
      setRescheduleSaving(true);
      setErrorMessage("");
      await rescheduleAppointment(rescheduleTarget.id, {
        scheduled_date: rescheduleDate,
        scheduled_time: rescheduleTime,
      });
      setRescheduleTarget(null);
      await loadAppointments();
    } catch (error) {
      setErrorMessage(error.message || "Failed to reschedule appointment");
    } finally {
      setRescheduleSaving(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      setErrorMessage("");
      await cancelAppointment(appointmentId);
      await loadAppointments();
    } catch (error) {
      setErrorMessage(error.message || "Failed to cancel appointment");
    }
  };

  const listPages = {
    requests: (
      <RequestsList
        appointments={appointments}
        summary={summary}
        loading={loading}
        onViewDetails={(id) => openDetails(id, "summary")}
        onReplyNow={openMessages}
        onConfirmed={() => setSearchParams({ tab: "upcoming" })}
        onBookDoctor={openDoctors}
        onBookNew={openBookNew}
        onJoinNow={openLobby}
      />
    ),

    upcoming: (
      <UpcomingList
        appointments={appointments}
        summary={summary}
        loading={loading}
        onViewDetails={(id) => openDetails(id, "summary")}
        onJoinNow={openLobby}
        onReschedule={openRescheduleModal}
        onCancel={handleCancelAppointment}
      />
    ),

    past: (
      <PastList
        appointments={appointments}
        summary={summary}
        loading={loading}
        onViewDetails={(id) => openDetails(id, "summary")}
        onViewPrescription={(id) => openDetails(id, "prescription")}
        onViewInvoice={(id) => openDetails(id, "invoice")}
      />
    ),
  };

  return (
    <main className="min-h-screen w-full min-w-0 bg-white px-3 pb-4 text-charcoal 320:px-4 640:px-5 640:pb-5">
      <div className="mb-4 pt-4 pb-3 420:mb-5 420:pt-5 640:mb-[30px] 640:pt-[46px] 640:pb-5">
        <AppointmentTabs
          tabs={listTabs}
          activeTab={activeTab}
          onChange={(tabId) => setSearchParams({ tab: tabId })}
        />
      </div>

      {/* Error or Auth prompt banner */}
      {errorMessage && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-whero-red/40 bg-cream px-4 py-3 font-lato text-sm text-charcoal">
          <span>{errorMessage}</span>
          {needsAuth && (
            <button
              type="button"
              onClick={handleDemoLogin}
              className="cursor-pointer rounded-lg bg-biloxi-blue px-4 py-1.5 font-lato text-sm text-white hover:bg-medium-persian-blue"
            >
              Connect Demo Patient (demopatient@telemed.com)
            </button>
          )}
        </div>
      )}

      {listPages[activeTab]}

      {/* Simple Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleRescheduleSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="mb-4 font-poppins text-lg font-medium text-black">
              Reschedule {rescheduleTarget.doctorName}
            </h3>

            <div className="mb-4 flex flex-col gap-2">
              <label className="font-lato text-sm text-dim-grey">New Date</label>
              <input
                type="date"
                required
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="rounded-lg border border-orochimaru px-3 py-2 font-poppins text-sm outline-none"
              />
            </div>

            <div className="mb-6 flex flex-col gap-2">
              <label className="font-lato text-sm text-dim-grey">New Time Slot</label>
              <select
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="rounded-lg border border-orochimaru px-3 py-2 font-poppins text-sm outline-none"
              >
                <option value="9:00 AM">9:00 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:30 AM">11:30 AM</option>
                <option value="2:00 PM">2:00 PM</option>
                <option value="4:30 PM">4:30 PM</option>
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="cursor-pointer rounded-xl border border-biloxi-blue px-4 py-2 font-lato text-sm text-biloxi-blue"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rescheduleSaving}
                className="cursor-pointer rounded-xl bg-biloxi-blue px-4 py-2 font-lato text-sm text-white hover:bg-medium-persian-blue disabled:opacity-50"
              >
                {rescheduleSaving ? "Saving..." : "Confirm Reschedule"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};

export default Appointment;

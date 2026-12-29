/* Appointment details imports */
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import backIcon from "../../../../assets/icons/patient/back_button.svg";
import previewIcon from "../../../../assets/icons/patient/view_dark.svg";
import downloadIcon from "../../../../assets/icons/patient/downloads_dark.svg";
import invoiceIcon from "../../../../assets/icons/patient/viewinvoice_red.svg";

import DoctorInfoRow from "../DoctorInfoRow";
import AppointmentTabs from "../AppointmentTabs";

import SummaryTab from "./SummaryTab";
import PrescriptionTab from "./PrescriptionTab";
import LabOrdersTab from "./LabOrdersTab";
import AttachmentsTab from "./AttachmentsTab";
import InvoiceTab from "./InvoiceTab";
import MessagesTab from "./MessagesTab";

import { detailsTabs } from "../../../../data/patient/appointmentData";
import { listPath, detailsPath } from "../../../../utils/patient/appointmentDetails";
import {
  demoLoginPatient,
  getAppointmentById,
} from "../../../../services/patient/appointmentservice";

const AppointmentDetails = () => {
  const navigate = useNavigate();
  const { id: appointmentId, tab: tabName } = useParams();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);

  const loadAppointment = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setNeedsAuth(false);
      const data = await getAppointmentById(appointmentId);
      setAppointment(data);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        setNeedsAuth(true);
      }
      setErrorMessage(error.message || "Could not load appointment details");
    } finally {
      setLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    loadAppointment();
  }, [loadAppointment]);

  // A missing or invalid tab opens the Summary tab.
  const tabExists = detailsTabs.some((tab) => tab.id === tabName);
  if (!tabExists) {
    return <Navigate to={detailsPath(appointmentId)} replace />;
  }

  const handleDemoLogin = async () => {
    try {
      await demoLoginPatient();
      await loadAppointment();
    } catch (error) {
      setErrorMessage(error.message || "Demo login failed");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen w-full bg-white px-5 py-10 font-poppins text-sm text-dim-grey">
        Loading appointment details...
      </main>
    );
  }

  if (errorMessage || !appointment) {
    return (
      <main className="min-h-screen w-full bg-white px-5 py-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-whero-red/40 bg-cream px-4 py-3 font-lato text-sm text-charcoal">
          <span>{errorMessage || "Appointment not found"}</span>
          <div className="flex gap-2">
            {needsAuth && (
              <button
                type="button"
                onClick={handleDemoLogin}
                className="cursor-pointer rounded-lg bg-biloxi-blue px-4 py-1.5 font-lato text-sm text-white"
              >
                Connect Demo Patient
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(listPath("requests"))}
              className="cursor-pointer rounded-lg border border-biloxi-blue px-4 py-1.5 font-lato text-sm text-biloxi-blue"
            >
              Back to Appointments
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Opens one tab (changes the URL)
  const openTab = (newTabName) => navigate(detailsPath(appointmentId, newTabName));

  // Which page shows for which tab
  const tabPages = {
    summary: <SummaryTab appointment={appointment} />,
    prescription: <PrescriptionTab appointmentId={appointmentId} />,
    "lab-orders": <LabOrdersTab appointmentId={appointmentId} />,
    attachments: <AttachmentsTab appointmentId={appointmentId} />,
    invoice: <InvoiceTab appointmentId={appointmentId} />,
    messages: <MessagesTab appointmentId={appointmentId} />,
  };

  return (
    <main className="min-h-screen w-full min-w-0 bg-white px-3 pb-4 320:px-4 640:px-5 640:pb-5">
      {/* Back button */}
      <div className="mt-3 mb-2 flex justify-end 420:mt-4 640:mt-[30px] 640:mb-3">
        <button
          type="button"
          onClick={() => navigate(listPath(appointment.list))}
          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] font-normal leading-[17px] text-azul hover:opacity-70"
        >
          <img src={backIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
          Back
        </button>
      </div>

      {/* Doctor header card */}
      <div className="mb-4 w-full max-w-[741px] 420:mb-5 640:mb-[30px]">
        <div className="flex min-w-0 flex-col rounded-2xl bg-cloud-break px-2 py-3 420:px-[10px] 420:py-4 640:px-[10px] 640:py-5">
          <div className="w-full min-w-0 rounded-[10px] border border-lilac-murmur bg-white p-[10px] 420:p-[12px] 640:p-[14px]">
            <DoctorInfoRow
              doctorName={appointment.doctorName}
              status={appointment.status}
              time={
                appointment.date
                  ? `${appointment.date} • ${appointment.time}`
                  : appointment.time
              }
              consultationType={appointment.consultationType}
            />

            <div className="mt-[7px] flex flex-wrap items-center justify-end gap-x-[18px] gap-y-1 border-t-[0.5px] border-silver-flake/70 pt-2">
              <button
                type="button"
                onClick={() => openTab("summary")}
                className="inline-flex cursor-pointer items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70"
              >
                <img src={previewIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                View Details
              </button>

              <button
                type="button"
                onClick={() => openTab("prescription")}
                className="inline-flex cursor-pointer items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70"
              >
                <img src={downloadIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                Download Prescription
              </button>

              <button
                type="button"
                onClick={() => openTab("invoice")}
                className="inline-flex cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-red-arremer hover:opacity-70"
              >
                <img src={invoiceIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                View Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="mb-4 420:mb-5 640:mb-[30px]">
        <AppointmentTabs
          tabs={detailsTabs}
          activeTab={tabName}
          onChange={openTab}
          columns="grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6 lg:gap-0"
          rounded="rounded-[8px]"
        />
      </div>

      {/* The selected tab */}
      {tabPages[tabName]}
    </main>
  );
};

export default AppointmentDetails;

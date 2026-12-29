import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";

//---------------------Components----------------//

import AppointmentRequestModal from "../../modal/AppointmentRequestModal";
import RejectAppointmentModal from "../../modal/RejectAppointmentModal";
import CalendarModal from "../../modal/CalendarModal";
import RequestButton from "./RequestButton";
import { acceptDoctorAppointment, DOCTOR_DASHBOARD_QUERY_KEY, rejectDoctorAppointment } from "../../../services/doctor/dashboardApi";
import { rescheduleDoctorAppointment } from "../../../services/doctor/appointmentService";
import { addDays } from "../../../utils/doctor/dateUtils";

//---------------------Images and Icons----------------//

import femalePatient from "../../../assets/images/doctor/patient_avatar.png";
import videocallIcon from "../../../assets/icons/doctor/lobby_type_video.svg";
import filetextIcon from "../../../assets/icons/doctor/filetext.svg";
import warningIcon from "../../../assets/icons/doctor/warning.svg";
import acceptIcon from "../../../assets/icons/doctor/accept.svg";
import rejectIcon from "../../../assets/icons/doctor/reject.svg";
import viewprofileIcon from "../../../assets/icons/doctor/viewprofile_gray.svg";
import rescheduleIcon from "../../../assets/icons/doctor/reschedule_blue.svg";


//---------------------Button Styling----------------//

// Use the same common styling for Accept and Reject buttons.
const actionLook =
  "justify-center rounded-[4px] px-2 py-1.5 transition-colors w-full 640:w-[100px] 1024:w-[119px] ";

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());


const AppointmentRequestCard = (props) => {

  //---------------------Appointment Data----------------//

  // Get appointment request details from AppointmentRequests.jsx.
  const request = props.request;

  // Used to navigate to the appointment page.
  const navigate = useNavigate();


  //---------------------Popup State----------------//

  // Store which popup is open: accept, reject or empty.
  const [dialog, setDialog] = useState("");
  const queryClient = useQueryClient();
  const scheduledDate = request.scheduledAt
    ? new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
      }).format(new Date(request.scheduledAt))
    : today;
  const acceptMutation = useMutation({
    mutationFn: () => acceptDoctorAppointment(request.appointmentId),
    onSuccess: async () => {
      setDialog("");
      await queryClient.invalidateQueries({ queryKey: DOCTOR_DASHBOARD_QUERY_KEY });
    },
  });
  const rejectMutation = useMutation({
    mutationFn: (payload) => rejectDoctorAppointment(request.appointmentId, payload),
    onSuccess: async () => {
      setDialog("");
      await queryClient.invalidateQueries({ queryKey: DOCTOR_DASHBOARD_QUERY_KEY });
    },
  });
  const rescheduleMutation = useMutation({
    mutationFn: (date) => {
      const old = new Date(request.scheduledAt);
      if (Number.isNaN(old.getTime())) {
        throw new Error("This request has no valid appointment time to reschedule.");
      }
      const [year, month, day] = date.split("-").map(Number);
      const local = new Date(year, month - 1, day, old.getHours(), old.getMinutes());
      return rescheduleDoctorAppointment(request.appointmentId, local.toISOString());
    },
    onSuccess: async () => {
      setDialog("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: DOCTOR_DASHBOARD_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] }),
        queryClient.invalidateQueries({ queryKey: ["doctor-appointment-requests"] }),
      ]);
    },
  });


  //---------------------Urgent Badge Styling----------------//

  // Use different colors for high-risk and other urgent requests.
  let urgentStyle = "bg-babys-bottom text-whero-red";

  if (request.riskIndicator) {
    urgentStyle = "bg-beeswax-xona text-orange-outburst";
  }
  const allergyWarnings = request.allergies || [];


  //---------------------Appointment Buttons----------------//

  // Open the Accept popup.
  const handleAccept = () => {
    setDialog("accept");
  };

  // Open the Reject popup.
  const handleReject = () => {
    setDialog("reject");
  };

  // Close the currently open popup.
  const handleClose = () => {
    setDialog("");
  };

  // Open the appointment page when keeping the appointment.
  const handleKeepAppointment = () => {
    navigate(`/doctor/appointments/${request.id}`);
  };


  

  return (
    <>

      {/*---------------------Appointment Request Card----------------*/}

      <div className="w-full rounded-[10px] border border-lilac-murmur bg-white p-3">


        {/*---------------------Patient Details----------------*/}

        <div className="flex flex-col gap-3 640:flex-row 640:items-start 640:gap-3">

          {/* Patient Photo and Information */}
          <div className="flex flex-1 items-start gap-3">

            <div className="size-[44px] shrink-0 overflow-hidden rounded-full bg-cloud-gray">
              <img
                src={femalePatient}
                alt={request.patientName}
                className="size-[44px] shrink-0 rounded-full bg-cloud-gray object-cover"
              />
            </div>

            <div className="flex-1">

              {/* Patient Name, Age and Gender */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">

                <h3 className="break-words font-poppins text-[18px] font-medium leading-[26px] text-black 640:text-[20px]">
                  {request.patientName}
                </h3>

                {(request.age != null || request.gender) && (
                  <span className="whitespace-nowrap font-lato text-[14px] leading-5 text-funky-gray">
                    {request.age != null ? `${request.age}${request.gender ? " • " : ""}` : ""}{request.gender || ""}
                  </span>
                )}

              </div>


              {/* Appointment Time and Type */}
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-lato text-[15px] leading-[22px] text-black">

                <span className="whitespace-nowrap">
                  {request.time}
                </span>

                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">

                  <img
                    src={videocallIcon}
                    alt=""
                    className="h-[16px] w-[16px] shrink-0 object-contain"
                  />

                  {{ video: "Video call", audio: "Audio call", chat: "Chat" }[String(request.type).toLowerCase()] || request.type}

                </span>

              </div>

            </div>

          </div>


          {/*---------------------Accept and Reject Buttons----------------*/}

          <div className="grid w-full grid-cols-2 gap-2 640:flex 640:w-auto 640:shrink-0">

            {/* Accept Button */}
            <RequestButton
              label="ACCEPT"
              icon={acceptIcon}
              onClick={handleAccept}
              className={
                actionLook +
                "bg-azul text-white hover:bg-deep-blue"
              }
              disabled={acceptMutation.isPending || rejectMutation.isPending}
            />

            {/* Reject Button */}
            <RequestButton
              label="REJECT"
              icon={rejectIcon}
              onClick={handleReject}
              className={
                actionLook +
                "bg-babys-bottom text-whero-red hover:bg-light-pink-rose"
              }
              disabled={acceptMutation.isPending || rejectMutation.isPending}
            />

          </div>

        </div>


        {/*---------------------Divider----------------*/}

        <div className="my-2 border-t border-lilac-murmur" />


        {/*---------------------Appointment Reason----------------*/}

        <p className="flex items-start gap-1.5 font-lato text-[15px] leading-[22px] text-dim-grey">

          <img
            src={filetextIcon}
            alt=""
            className="mt-0.5 h-[16px] w-[16px] shrink-0 object-contain"
          />

          <span className="break-words">
            {request.reason}
          </span>

        </p>


        {/*---------------------Urgent Badge and Actions----------------*/}

        <div className="mt-2 flex flex-col items-stretch gap-3 640:flex-row 640:flex-wrap 640:items-center 640:justify-between">


          {/*---------------------Urgent Badge----------------*/}

          {(request.riskIndicator || allergyWarnings.length > 0) && (

            <span
              className={`inline-flex min-h-[36px] w-fit max-w-full items-center gap-2 rounded-[10px] pl-2.5 pr-20 py-1 font-lato text-[15px] leading-[22px] ${urgentStyle}`}
            >

              <img
                src={warningIcon}
                alt=""
                className="h-[18px] w-[18px] shrink-0 object-contain"
              />

              <span className="break-words">
                {request.riskIndicator || allergyWarnings.map((allergy) => `${allergy.name} Allergy${allergy.severity ? ` (${allergy.severity})` : ""}`).join(", ")}
              </span>

            </span>

          )}

          {request.emergencyContact && (
            <span className="font-lato text-xs leading-5 text-cool-gray" aria-label="Patient emergency contact">
              Emergency contact: {[request.emergencyContact.name, request.emergencyContact.phone].filter(Boolean).join(" · ")}
            </span>
          )}


          {/*---------------------View Profile and Reschedule----------------*/}

          <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-2 640:ml-auto 640:justify-end 640:gap-x-5">


            {/* View Patient Profile */}
            <Link
              to={
                request.patientId
                  ? `/doctor/patients/${request.patientId}`
                  : "/doctor/patients"
              }
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-lato text-[15px] text-cool-gray hover:text-deep-blue"
            >

              <img
                src={viewprofileIcon}
                alt=""
                className="h-[16px] w-[16px] shrink-0 object-contain"
              />

              <span className="whitespace-nowrap">
                View Profile
              </span>

            </Link>


            {/* Open the same reschedule calendar used by today's schedule. */}
            <button
              type="button"
              onClick={() => setDialog("reschedule")}
              disabled={rescheduleMutation.isPending}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-lato text-[15px] text-dodger-blue hover:text-deep-blue"
            >

              <img
                src={rescheduleIcon}
                alt=""
                className="h-[16px] w-[16px] shrink-0 object-contain"
              />

              <span className="whitespace-nowrap">
                Reschedule
              </span>

            </button>

          </div>

        </div>

      </div>


      {/*---------------------Accept Appointment Popup----------------*/}

      {dialog === "accept" && (
        <AppointmentRequestModal
          dialog="accept"
          onClose={handleClose}
          onAccept={() => acceptMutation.mutate()}
          isSubmitting={acceptMutation.isPending}
          error={acceptMutation.error?.message}
        />
      )}


      {/*---------------------Reject Appointment Popup----------------*/}

      {dialog === "reject" && (
        <RejectAppointmentModal
          mode="cancel"
          onClose={handleClose}
          onKeepAppointment={handleKeepAppointment}
          onConfirm={(payload) => rejectMutation.mutate(payload)}
          isSubmitting={rejectMutation.isPending}
          error={rejectMutation.error?.message}
        />
      )}

      {dialog === "reschedule" && (
        <CalendarModal
          title="Reschedule"
          confirmLabel={rescheduleMutation.isPending ? "Rescheduling…" : "Reschedule"}
          value={scheduledDate}
          today={today}
          min={today}
          max={addDays(today, 365)}
          onConfirm={(date) => rescheduleMutation.mutate(date)}
          onClose={() => {
            if (!rescheduleMutation.isPending) {
              rescheduleMutation.reset();
              setDialog("");
            }
          }}
          isSubmitting={rescheduleMutation.isPending}
          error={rescheduleMutation.error?.response?.data?.message || rescheduleMutation.error?.message}
        />
      )}

      {(acceptMutation.isError || rejectMutation.isError) && (
        <p role="alert" className="mt-2 text-sm text-whero-red">
          {(acceptMutation.error || rejectMutation.error)?.response?.data?.message || "Could not update this appointment. Please try again."}
        </p>
      )}

    </>
  );
};

export default AppointmentRequestCard;

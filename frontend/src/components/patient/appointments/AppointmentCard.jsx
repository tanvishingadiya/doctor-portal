/* Appointment card imports */
import viewIcon from "../../../assets/icons/patient/view_dark.svg";
import downloadIcon from "../../../assets/icons/patient/downloads_dark.svg";
import invoiceIcon from "../../../assets/icons/patient/viewinvoice_red.svg";
import rescheduleIcon from "../../../assets/icons/patient/resedual_tick.svg";
import cancelIcon from "../../../assets/icons/patient/cancel_icon.svg";
import videoCameraIcon from "../../../assets/icons/patient/videoCamera.svg";

import DoctorInfoRow from "./DoctorInfoRow";

/* Request, upcoming, and past card */
const AppointmentCard = ({
  appointment,
  type,
  onViewDetails,
  onViewPrescription,
  onViewInvoice,
  onReplyNow,
  onBookAnotherDoctor,
  onConfirmed,
  onJoinNow,
  onReschedule,
  onCancel,
}) => (
  // White card with a thin border
  <article className="w-full min-w-0 rounded-[10px] border border-placebo-purple bg-white p-[10px] 420:p-[12px] 640:p-[14px]">
    {/* Top part: photo, name, status, time */}
    <DoctorInfoRow
      doctorName={appointment.doctorName}
      status={appointment.status}
      time={appointment.date ? `${appointment.date} • ${appointment.time}` : appointment.time}
      consultationType={appointment.consultationType}
      className="sm:pr-[25px]"
      onStatusClick={type === "requests" && appointment.status === "Confirmed" ? onConfirmed : undefined}
    />

    {/* REQUESTS TAB: thin line + Reply Now / Book Another Doctor / View Details */}
    {type === "requests" && (
      <div className="mt-[7px] flex min-h-[35px] flex-wrap items-center justify-end gap-x-[18px] gap-y-1 border-t-[0.5px] border-silver-flake/70 pt-2 sm:pr-[25px]">
        {onViewDetails && (
          <button
            type="button"
            onClick={onViewDetails}
            className="inline-flex cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70"
          >
            <img src={viewIcon} alt="" aria-hidden="true" className="h-[16px] w-[16px] shrink-0" />
            View Details
          </button>
        )}

        {appointment.action && (
          <button
            type="button"
            onClick={
              appointment.action === "Reply Now"
                ? onReplyNow
                : appointment.action === "Book Another Doctor"
                  ? onBookAnotherDoctor
                  : onViewDetails
            }
            disabled={
              (appointment.action === "Reply Now" && !onReplyNow) ||
              (appointment.action === "Book Another Doctor" && !onBookAnotherDoctor)
            }
            className="inline-flex cursor-pointer items-center justify-center gap-[5px] whitespace-nowrap rounded-[4px] bg-azul px-2 py-[6px] font-lato text-[12px] leading-[14px] text-white hover:bg-deep-blue"
          >
            {appointment.action}
          </button>
        )}
      </div>
    )}

    {/* UPCOMING TAB: thin line + Start Consultation (left) and Reschedule + Cancel (right) */}
    {type === "upcoming" && (
      <div className="mt-[7px] flex flex-col items-stretch justify-between gap-y-2 border-t-[0.5px] border-silver-flake/70 pt-2 420:flex-row 420:flex-wrap 420:items-center 420:gap-x-[18px] 420:gap-y-1 sm:pr-[25px]">
        <button
          type="button"
          onClick={onJoinNow}
          className="inline-flex cursor-pointer items-center justify-center gap-[5px] whitespace-nowrap rounded-[4px] bg-azul px-2 py-[6px] font-lato text-[12px] leading-[14px] text-white hover:bg-deep-blue"
        >
          <img src={videoCameraIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0 brightness-0 invert" />
          Start Consultation
        </button>

        <div className="flex items-center gap-2">
          {onViewDetails && (
            <button
              type="button"
              onClick={onViewDetails}
              className="inline-flex cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70"
            >
              <img src={viewIcon} alt="" aria-hidden="true" className="h-[16px] w-[16px] shrink-0" />
              Details
            </button>
          )}

          <button
            type="button"
            onClick={onReschedule}
            disabled={!onReschedule}
            className="inline-flex cursor-pointer items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70 disabled:opacity-50"
          >
            <img src={rescheduleIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
            Reschedule
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={!onCancel}
            className="inline-flex cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-red-arremer hover:opacity-70 disabled:opacity-50"
          >
            <img src={cancelIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
            Cancel
          </button>
        </div>
      </div>
    )}

    {/* PAST TAB: thin line + View Details, Download Prescription, View Invoice */}
    {type === "past" && (
      <div className="mt-[7px] flex flex-wrap items-center justify-end gap-x-[18px] gap-y-1 border-t border-silver-flake pt-2">
        <button
          type="button"
          onClick={onViewDetails}
          disabled={!onViewDetails}
          className="inline-flex cursor-pointer items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70 disabled:cursor-default disabled:hover:opacity-100"
        >
          <img src={viewIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
          View Details
        </button>

        <button
          type="button"
          onClick={onViewPrescription}
          disabled={!onViewPrescription}
          className="inline-flex cursor-pointer items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-cursed-grey hover:opacity-70 disabled:opacity-50"
        >
          <img src={downloadIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
          Download Prescription
        </button>

        <button
          type="button"
          onClick={onViewInvoice}
          disabled={!onViewInvoice}
          className="inline-flex cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] text-red-arremer hover:opacity-70 disabled:opacity-50"
        >
          <img src={invoiceIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
          View Invoice
        </button>
      </div>
    )}
  </article>
);

export default AppointmentCard;

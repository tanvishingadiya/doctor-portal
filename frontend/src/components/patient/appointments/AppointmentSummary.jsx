/* Appointment summary imports */
import pendingIcon from "../../../assets/icons/patient/pending.svg";
import rejectedIcon from "../../../assets/icons/patient/reject.svg";
import confirmedIcon from "../../../assets/icons/patient/conform.svg";
import arrowIcon from "../../../assets/icons/patient/errowkey_bule.svg";
import { formatDisplayDate } from "../../../services/patient/appointmentservice";

/* Summary row */
const SummaryRow = ({ icon, text, showArrow }) => (
  <div className="flex items-center justify-between gap-2 rounded-[14px] border border-silver-flake bg-white p-[10px] font-poppins text-[16px] leading-6 text-cursed-grey 420:p-[12px] 420:text-[18px] 420:leading-[27px] 640:p-[14px] 640:text-[20px] 640:leading-[30px]">
    <span className="inline-flex items-center gap-3">
      {icon && <img src={icon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0" />}
      {text}
    </span>

    {showArrow && <img src={arrowIcon} alt="" aria-hidden="true" className="h-[19px] w-[11px] shrink-0" />}
  </div>
);

/* Summary content */
const AppointmentSummary = ({ type, data = {}, onJoinNow }) => {
  const isPast = type === "past";
  // Past summaries show the last visit; requests and upcoming show the next one.
  const visit = isPast ? data.lastVisit : data.nextAppointment;

  const visitDateText = visit
    ? visit.date ||
      `${formatDisplayDate(visit.scheduled_date)}${visit.scheduled_time ? `, ${visit.scheduled_time}` : ""}`
    : isPast
      ? "No past visits yet"
      : "No upcoming confirmed appointment";

  const visitDoctorName = visit ? visit.doctorName || visit.doctor_name || "Doctor" : "—";
  const visitSpecialty = visit
    ? visit.specialty || visit.consultation_type || "Video Consultation"
    : "General Consultation";

  return (
    // Lavender panel
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl bg-cloud-break p-3 420:gap-4 420:p-4 640:gap-5 640:p-5">
      <h3 className="font-poppins text-[18px] font-medium leading-[27px] text-noble-black 420:text-[20px] 420:leading-[30px]">
        Summary
      </h3>

      <div className="flex min-w-0 flex-col gap-3 420:gap-4 640:gap-[30px]">
        {/* REQUESTS TAB: total + pending / rejected / confirmed */}
        {type === "requests" && (
          <>
            <p className="font-lato text-[20px] font-semibold leading-[26px] text-cursed-grey 420:text-[24px] 420:leading-[30px] 640:text-[28px] 640:leading-[34px]">
              Total Requests : {data.totalRequests ?? 0}
            </p>

            <div className="flex flex-col gap-5">
              <SummaryRow icon={pendingIcon} text={`Pending: ${data.pending ?? 0}`} />
              <SummaryRow icon={rejectedIcon} text={`Rejected: ${data.rejected ?? 0}`} />
              <SummaryRow icon={confirmedIcon} text={`Confirmed: ${data.confirmed ?? 0}`} />
            </div>
          </>
        )}

        {/* UPCOMING TAB: today + this week */}
        {type === "upcoming" && (
          <div className="flex flex-col gap-5">
            <SummaryRow text={`Today: ${data.today ?? 0} Appointments`} showArrow />
            <SummaryRow text={`This Week: ${data.thisWeek ?? 0}`} showArrow />
          </div>
        )}

        {/* PAST TAB: total visits + this month */}
        {isPast && (
          <div className="flex flex-col gap-5">
            <SummaryRow text={`Total Visits: ${data.totalVisits ?? 0}`} />
            <SummaryRow text={`This Month: ${data.thisMonth ?? 0}`} />
          </div>
        )}

        {/* Next Appointment (Requests, Upcoming) / Last Visit (Past) box */}
        <div className="flex flex-col gap-3 rounded-2xl border border-silver-flake bg-white px-3 py-4 420:px-4 420:py-5 640:px-6 640:py-8">
          <h4 className="font-lato text-[18px] font-medium leading-[22px] text-noble-black 420:text-[20px] 420:leading-[24px] 640:text-[24px] 640:leading-[29px]">
            {isPast ? "Last Visit" : "Next Appointment"}
          </h4>

          <p className="break-words font-lato text-[18px] font-semibold leading-[22px] text-link-blue 420:text-[20px] 420:leading-[24px] 640:text-[22px] 640:leading-[26px]">
            {visitDateText}
          </p>

          <p className="break-words font-lato text-[18px] font-normal leading-[22px] text-cursed-grey 420:text-[20px] 420:leading-[24px] 640:text-[24px] 640:leading-[29px]">
            {visitDoctorName}
          </p>

          <div className="flex flex-wrap items-start justify-between gap-[18px]">
            <span className="inline-flex items-center justify-center rounded-[4px] bg-lavender-pink px-1 py-[5px] font-lato text-[20px] leading-6 text-gloomy-purple sm:min-w-[240px]">
              {visitSpecialty}
            </span>

            {/* Join Now: only on Requests and Upcoming when a confirmed visit exists */}
            {!isPast && visit && onJoinNow && (
              <button
                type="button"
                onClick={() => onJoinNow(visit.appointment_id || visit.id)}
                className="group relative flex items-center justify-center overflow-hidden whitespace-nowrap rounded-[15px] bg-biloxi-blue px-10 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-white hover:bg-medium-persian-blue sm:px-[79px]"
              >
                <span className="relative z-10">Join Now</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-transform duration-1500 ease-in-out group-hover:translate-x-[450%] motion-reduce:transition-none"
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppointmentSummary;

// This is a function component. It receives props (time, doctorName, speciality)
/* Next appointment card */
// "Next Appointment" is fixed text, so it is written directly here and is not a prop.
function NextAppointmentCard({ appointment, loading = false }) {
  const status = String(appointment?.status || "").replaceAll("_", " ");
  const time = loading
    ? "Loading your appointments…"
    : appointment
      ? [appointment.date, appointment.time].filter(Boolean).join(" • ")
      : "No appointment booked";
  const doctorName = appointment?.doctorName || (appointment ? "Doctor review pending" : "Choose a doctor to book a visit");
  return (
    // Card box
    <div className="box-border flex h-[229px] w-full min-w-0 shrink-0 flex-col items-start rounded-[16px] border-r-[6px] border-stoic-white bg-cloud-break px-[24px] py-[32px] @min-[1100px]/dashboard:max-w-[362px]">
      {/* Inner boxs */}
      <div className="flex w-full flex-col items-start gap-[18px]">
        {/* Title */}
        <h2 className="font-Lato text-[26px] font-medium leading-[31px] text-blackberry-black">
          Next Appointment
        </h2>

        <p className="font-Lato text-[22px] font-medium leading-[26px] text-byzantine-night-blue">
          {time}
        </p>

        <p className="font-Lato text-[24px] font-normal leading-[29px] text-textMuted">
          {doctorName}
        </p>

        {/* Speciality badge (text comes from dummy data) */}
        <div className="flex h-[34px] w-full max-w-[240px] items-center justify-center rounded-[4px] bg-carte-blanche px-[4px] py-[5px]">
          <span className="w-full text-left font-Lato text-[20px] font-normal leading-[24px] text-orion-nebula">
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Doctor appointment"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default NextAppointmentCard;

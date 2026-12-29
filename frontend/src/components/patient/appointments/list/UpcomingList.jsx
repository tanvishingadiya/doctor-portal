/* Upcoming appointment imports */
import ListLayout from "./ListLayout";
import HelpBox from "./HelpBox";
import AppointmentCard from "../AppointmentCard";
import AppointmentSummary from "../AppointmentSummary";

/* Upcoming list: renders confirmed upcoming appointments from PostgreSQL */
const UpcomingList = ({
  appointments = [],
  summary = {},
  loading = false,
  onViewDetails,
  onJoinNow,
  onReschedule,
  onCancel,
}) => {
  const firstAppointment = appointments[0];

  const cards = loading ? (
    <div className="rounded-[10px] border border-placebo-purple bg-white p-6 text-center font-poppins text-sm text-dim-grey">
      Loading upcoming appointments...
    </div>
  ) : appointments.length === 0 ? (
    <div className="rounded-[10px] border border-placebo-purple bg-white p-6 text-center font-poppins text-sm text-dim-grey">
      No upcoming confirmed appointments.
    </div>
  ) : (
    appointments.map((appointment) => (
      <AppointmentCard
        key={appointment.id}
        appointment={appointment}
        type="upcoming"
        onViewDetails={() => onViewDetails(appointment.id)}
        onJoinNow={() => onJoinNow(appointment.id)}
        onReschedule={() => onReschedule(appointment)}
        onCancel={() => onCancel(appointment.id)}
      />
    ))
  );

  return (
    <ListLayout title="Upcoming" cards={cards}>
      {/* Right side: Summary box */}
      <AppointmentSummary
        type="upcoming"
        data={summary}
        onJoinNow={onJoinNow}
      />

      {/* Right side: "Upcoming appointments are confirmed" box */}
      <HelpBox
        title="Upcoming appointments are confirmed."
        titleClassName="text-statusInProgress"
        text={
          <>
            You can join your consultation
            <br className="hidden sm:block" />
            or reschedule if needed.
          </>
        }
      >
        <button
          type="button"
          disabled={!firstAppointment}
          onClick={() => firstAppointment && onJoinNow(firstAppointment.id)}
          className="flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] bg-biloxi-blue px-5 py-[5px] font-lato text-[16px] font-normal leading-[30px] text-white hover:bg-medium-persian-blue disabled:opacity-50"
        >
          Join Now
        </button>

        {/* Reschedule (outline button) */}
        <button
          type="button"
          disabled={!firstAppointment}
          onClick={() => firstAppointment && onReschedule(firstAppointment)}
          className="flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] border border-biloxi-blue bg-white px-5 py-[5px] font-lato text-[16px] font-normal leading-[30px] text-biloxi-blue hover:bg-alice-blue disabled:opacity-50"
        >
          Reschedule
        </button>
      </HelpBox>
    </ListLayout>
  );
};

export default UpcomingList;

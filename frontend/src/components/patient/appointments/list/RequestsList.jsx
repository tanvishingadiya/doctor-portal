/* Appointment requests imports */
import ListLayout from "./ListLayout";
import HelpBox from "./HelpBox";
import AppointmentCard from "../AppointmentCard";
import AppointmentSummary from "../AppointmentSummary";

/* Requests list: renders live appointments & summary from PostgreSQL */
const RequestsList = ({
  appointments = [],
  summary = {},
  loading = false,
  onViewDetails,
  onReplyNow,
  onConfirmed,
  onBookDoctor,
  onBookNew,
  onJoinNow,
}) => {
  const cards = loading ? (
    <div className="rounded-[10px] border border-placebo-purple bg-white p-6 text-center font-poppins text-sm text-dim-grey">
      Loading appointment requests...
    </div>
  ) : appointments.length === 0 ? (
    <div className="rounded-[10px] border border-placebo-purple bg-white p-6 text-center font-poppins text-sm text-dim-grey">
      No appointment requests yet. Click &quot;Book Appointment&quot; to create one.
    </div>
  ) : (
    appointments.map((appointment) => (
      <AppointmentCard
        key={appointment.id}
        appointment={appointment}
        type="requests"
        onViewDetails={() => onViewDetails(appointment.id)}
        onReplyNow={
          appointment.action === "Reply Now"
            ? () => onReplyNow(appointment.id)
            : undefined
        }
        onBookAnotherDoctor={
          appointment.action === "Book Another Doctor"
            ? onBookDoctor
            : undefined
        }
        onConfirmed={onConfirmed}
      />
    ))
  );

  return (
    <ListLayout title="Requests" cards={cards}>
      {/* Right side: Summary box */}
      <AppointmentSummary
        type="requests"
        data={summary}
        onJoinNow={onJoinNow}
      />

      {/* Right side: "Need help?" box */}
      <HelpBox
        title="Need help?"
        titleClassName="text-statusInProgress"
        text={
          <>
            You can respond to doctor requests
            <br className="hidden sm:block" />
            or book another doctor easily.
          </>
        }
      >
        {onBookNew && (
          <button
            type="button"
            onClick={onBookNew}
            className="flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] bg-biloxi-blue px-5 py-[5px] font-lato text-[16px] font-normal leading-[30px] text-white hover:bg-medium-persian-blue"
          >
            Book Appointment
          </button>
        )}

        {/* Book a Doctor (outline button) */}
        <button
          type="button"
          onClick={onBookDoctor}
          className="flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] border border-biloxi-blue bg-white px-5 py-[5px] font-lato text-[16px] font-normal leading-[30px] text-biloxi-blue hover:bg-alice-blue"
        >
          Book a Doctor
        </button>
      </HelpBox>
    </ListLayout>
  );
};

export default RequestsList;

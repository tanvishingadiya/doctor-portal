/* Past appointments */
import ListLayout from "./ListLayout";
import AppointmentCard from "../AppointmentCard";
import AppointmentSummary from "../AppointmentSummary";

const PastList = ({
  appointments = [],
  summary = {},
  loading = false,
  onViewDetails,
  onViewPrescription,
  onViewInvoice,
}) => {
  const cards = loading ? (
    <div className="rounded-[10px] border border-placebo-purple bg-white p-6 text-center font-poppins text-sm text-dim-grey">
      Loading past appointments...
    </div>
  ) : appointments.length === 0 ? (
    <div className="rounded-[10px] border border-placebo-purple bg-white p-6 text-center font-poppins text-sm text-dim-grey">
      No past appointments found.
    </div>
  ) : (
    appointments.map((appointment) => (
      <AppointmentCard
        key={appointment.id}
        appointment={appointment}
        type="past"
        onViewDetails={() => onViewDetails(appointment.id)}
        onViewPrescription={() => onViewPrescription(appointment.id)}
        onViewInvoice={() => onViewInvoice(appointment.id)}
      />
    ))
  );

  return (
    <ListLayout title="Past" cards={cards}>
      <AppointmentSummary type="past" data={summary} />
    </ListLayout>
  );
};

export default PastList;

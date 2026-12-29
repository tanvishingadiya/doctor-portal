import EmptyMessage from "../common/EmptyMessage";
import AppointmentRow, {
    ROW_GRID_COLUMNS,
} from "./AppointmentRow";

/* Appointment table columns */
const COLUMN_HEADINGS = ["Time", "Patient", "Type", "Status", ""];


const AppointmentTable = ({
    appointments,
    emptyMessage = "No appointments match your filters.",
    onJoin,
    onView,
    onReschedule,
    onCancel,
}) => {
    return (
        <section
            aria-label="Appointments"
            className="w-full rounded-[14px] bg-white py-2.5"
        >
            <div
                aria-hidden="true"
                className={`hidden h-[68px] w-full items-center border-b border-child-of-light px-3.5 1280:grid ${ROW_GRID_COLUMNS}`}
            >
                {COLUMN_HEADINGS.map((heading, index) => (
                    <div
                        key={heading || index}
                        className="w-full p-3 font-poppins text-base font-medium text-liberty-blue 1536:p-5 1536:text-lg"
                    >
                        {heading}
                    </div>
                ))}
            </div>

            {appointments.length > 0 ? (
                <ul className="m-0 w-full list-none p-0">
                    {appointments.map((appointment) => (
                        <AppointmentRow
                            key={appointment.id}
                            appointment={appointment}
                            onJoin={onJoin}
                            onView={onView}
                            onReschedule={onReschedule}
                            onCancel={onCancel}
                        />
                    ))}
                </ul>
            ) : (
                <EmptyMessage>{emptyMessage}</EmptyMessage>
            )}
        </section>
    );
};

export default AppointmentTable;
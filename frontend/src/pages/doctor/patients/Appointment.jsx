//imports
import videoCallIcon from "../../../assets/icons/doctor/video_call.svg";
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import calendarIcon from "../../../assets/icons/doctor/calendar.svg";
/* Patient appointment page */
import IconButton from "../../../components/doctor/patients/IconButton";
import StatusDot from "../../../components/doctor/patients/StatusDot";
import TabTable from "../../../components/doctor/patients/TabTable";

import { patientAppointments } from "../../../data/doctor/PatientData";

// Static appointment table column configuration.
const appointmentColumns = [
    { key: "dateTime", label: "Date & Time", width: 400 },
    { key: "provider", label: "Provider", width: 350 },
    { key: "type", label: "Type", width: 299 },
    { key: "status", label: "Status", width: 299 },
    { key: "actions", label: null, width: 170 },
];

//displays patiets appoitment
const Appointments = ({ rows = patientAppointments, onView, onReschedule }) => {
    //decision of what should be displayed in cell according to its column is made
    const renderCell = (appointment, column) => {
        switch (column.key) {
            //shows vcall icon
            case "type":
                return (
                    <span className="inline-flex items-center gap-3 whitespace-nowrap">
                        <img
                            src={videoCallIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-7 w-7 shrink-0 object-contain"
                        />
                        {appointment.type}
                    </span>
                );

            //status indicator
            case "status":
                return <StatusDot status={appointment.status} />;

            //view and reschedule buttons
            case "actions":
                return (
                    <div className="flex w-full flex-nowrap items-center gap-3 2xl:gap-[26px]">
                        <IconButton
                            label="View appointment"
                            onClick={() => onView?.(appointment)}
                            disabled={!appointment.id}
                        >
                            <img src={eyeIcon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0 object-contain" />
                        </IconButton>

                        <IconButton
                            label="Reschedule appointment"
                            onClick={() => onReschedule?.(appointment)}
                            disabled={!onReschedule || !["pending", "pending_review", "needs_info", "confirmed", "upcoming"].includes(String(appointment.status).toLowerCase().replace(/[ -]+/g, "_")) || !appointment.scheduledAt || new Date(appointment.scheduledAt) <= new Date()}
                        >
                            <img src={calendarIcon} alt="" aria-hidden="true" className="h-7 w-7 shrink-0 object-contain" />
                        </IconButton>
                    </div>
                );

            //appointment data
            default:
                return <span>{appointment[column.key]}</span>;
        }
    };

    //tabtable used for data
    return (
        <TabTable
            caption="Patient appointments"
            columns={appointmentColumns}
            rows={rows}
            rowKey={(appointment) => appointment.id}
            minWidth={720}
            renderCell={renderCell}
        />
    );
};

export default Appointments;

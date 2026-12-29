
// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import AdminButton from '../../../components/admin/common/AdminButton'
import Breadcrumb from '../../../components/admin/common/Breadcrumb'
import IconButton from '../../../components/admin/common/IconButton'
import Modal from '../../../components/admin/common/Modal'
import { SectionHeading } from '../../../components/admin/common/DetailSection'
import RestrictionNotice from '../../../components/admin/common/RestrictionNotice'
import SearchInput from '../../../components/admin/common/SearchInput'
import appointmentsData from '../../../data/admin/AppointmentsData.js'
import patientAvatar from '../../../assets/icons/admin/profile_pic.svg'
import closeIcon from '../../../assets/icons/admin/close.svg'
import viewIcon from '../../../assets/icons/admin/view_icon.svg'
import logsIcon from '../../../assets/icons/admin/logs_icon.svg'
import rejectIcon from '../../../assets/icons/admin/reject_icon.svg'
import flagAlertIcon from '../../../assets/icons/admin/flag_alert.svg'

// --------------------------------------------------------- Appointments Page --------------------------------------------------------- //
const AdminAppointments = () => {
    // --------------------------------------------------------- Search and Cancellation State --------------------------------------------------------- //
    // Keep search and cancellation dialog state local to this page.
    const [searchTerm, setSearchTerm] = useState('')
    const [cancelModalOpen, setCancelModalOpen] = useState(false)
    const [cancelReason, setCancelReason] = useState('')
    const [cancelMessage, setCancelMessage] = useState('')

    // --------------------------------------------------------- Route Data and View State --------------------------------------------------------- //
    // Route params select a single appointment and determine whether its logs are open.
    const { id } = useParams()
    const { pathname } = useLocation()
    const isLogsOpen = pathname.endsWith('/logs')
    const appointment = appointmentsData.find((item) => String(item.id) === id)

    // --------------------------------------------------------- Appointment Search --------------------------------------------------------- //
    // Filter the table by patient name without recalculating when unrelated state changes.
    const filteredAppointments = useMemo(() => {
        const query = searchTerm.trim().toLowerCase()

        if (!query) return appointmentsData

        return appointmentsData.filter((appointment) =>
            appointment.patient.toLowerCase().includes(query),
        )
    }, [searchTerm])

    // --------------------------------------------------------- Cancellation Dialog Actions --------------------------------------------------------- //
    // Reset all cancellation dialog fields whenever the dialog is dismissed.
    const closeCancelModal = () => {
        setCancelModalOpen(false)
        setCancelReason('')
        setCancelMessage('')
    }

    // --------------------------------------------------------- Appointment Details and Consultation Logs --------------------------------------------------------- //
    // An appointment ID switches the page from the table to its details view.
    if (id !== undefined) {
        // Give an explanatory message if the route ID does not match a data record.
        if (!appointment) {
            return (
                <div className="w-full min-w-0">
                    <Breadcrumb
                        items={[
                            { label: 'Appointments', to: '/admin/appointments' },
                            { label: 'Appointment Details' },
                        ]}
                    />
                    <p className="mt-[3%] font-lato text-[16px] text-armoury">
                        Appointment not found.
                    </p>
                </div>
            )
        }

        return (
            <div className="w-full min-w-0">
                {/* Breadcrumb shows the current detail or consultation-log location. */}
                <div className="mb-[2%]">
                    <Breadcrumb
                        items={[
                            { label: 'Appointments', to: '/admin/appointments' },
                            { label: pathname.endsWith('/logs') ? 'Consultation Logs' : 'Appointment Details' },
                        ]}
                    />
                </div>

                {/* Keep appointment details and the optional logs panel side by side on wide screens. */}
                <div className={isLogsOpen ? 'flex w-full min-w-0 flex-col items-stretch gap-5 1280:flex-row 1280:gap-[2%]' : 'w-full min-w-0'}>
                    <div className={isLogsOpen ? 'min-w-0 flex-1' : 'w-full'}>
                        <div className={`${isLogsOpen ? 'h-fit' : 'min-h-[596px]'} w-full min-w-0 rounded-[16px] bg-himalayan-white px-4 py-5 640:px-6 768:px-[41px] 768:py-[36px]`}>
                            {/* Patient identity and status-dependent actions head the details card. */}
                            <div className="flex flex-wrap items-center justify-between gap-[3%]">
                                <div className="flex min-w-0 items-center gap-4 768:gap-[54px]">
                                    <img
                                        src={patientAvatar}
                                        alt=""
                                        className="size-16 shrink-0 rounded-full object-cover 768:size-[88px]"
                                    />
                                    <div className="min-w-0">
                                        <p className="break-words font-lato text-[20px] font-normal leading-6 text-black 768:text-[24px] 768:leading-[29px]">
                                            {appointment.patient}
                                        </p>
                                        <p className="mt-1 break-words font-lato text-[18px] font-normal leading-[18px] text-brainstem-grey-alt-1 640:text-[16px] 768:mt-[2%] 768:text-[18px] 768:leading-[22px]">
                                            Appointment ID: {appointment.appointmentId}
                                        </p>
                                    </div>
                                </div>

                                {appointment.status === 'Completed' && (
                                    <Link
                                        to={`/admin/appointments/${appointment.id}/logs`}
                                        className="inline-flex h-[50px] w-full max-w-[272px] shrink-0 cursor-pointer items-center justify-center gap-[10px] rounded-[15px] border border-snow-pea bg-transparent-green px-3 py-[2px] text-center font-poppins text-[16px] font-normal leading-5 tracking-normal text-black transition-colors hover:bg-mint-gloss 768:w-[272px] 768:whitespace-nowrap 768:px-5 768:text-[20px]"
                                    >
                                        View Consultation Logs
                                    </Link>
                                )}
                                {(appointment.status === 'Upcoming' || appointment.status === 'Ongoing') && (
                                    <AdminButton
                                        variant="softDanger"
                                        className="w-full max-w-[272px] shrink-0 border border-abbey-pink bg-strawberry-blonde 768:w-auto"
                                        onClick={() => setCancelModalOpen(true)}
                                    >
                                        Cancel Appointment
                                    </AdminButton>
                                )}
                            </div>

                            {/* Show provider, consultation type, status, and duration as label/value rows. */}
                            <div className="mt-[14px]">
                                <SectionHeading>Appointment Details</SectionHeading>
                                <div className="mt-[14px] flex min-w-0 flex-col gap-2">
                                    <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                        <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">Provider:</span>
                                        <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.provider}</span>
                                    </div>
                                    <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                        <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">Consultation Type:</span>
                                        <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.consultationType}</span>
                                    </div>
                                    <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                        <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">Status:</span>
                                        <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.status}</span>
                                    </div>
                                    {appointment.status !== 'Upcoming' && appointment.status !== 'Ongoing' && (
                                        <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                            <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">Duration:</span>
                                            <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.duration}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Monitoring details are hidden while the separate logs panel is open. */}
                            {!isLogsOpen && (
                                <div className="mt-[14px] pb-[14px]">
                                    <SectionHeading>Consultation Monitoring</SectionHeading>
                                    <div className="mt-[14px] flex min-w-0 flex-col gap-2">
                                        <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                            <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">Start Time:</span>
                                            <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.startTime || '—'}</span>
                                        </div>
                                        {appointment.status !== 'Upcoming' && appointment.status !== 'Ongoing' && (
                                            <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                                <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">End Time:</span>
                                                <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.endTime || '—'}</span>
                                            </div>
                                        )}
                                        <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-4 gap-y-1 768:grid-cols-[minmax(150px,12%)_minmax(0,1fr)]">
                                            <span className="min-w-0 font-poppins text-[18px] font-normal leading-[27px] text-black">Consent Status:</span>
                                            <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">{appointment.consentStatus}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Upcoming appointments show a save action; completed appointments show technical logs. */}
                            {(appointment.status === 'Upcoming' || appointment.status === 'Ongoing') ? (
                                <div className="mt-[3%] flex justify-center">
                                    <AdminButton
                                        type="button"
                                        shine
                                        className="h-[60px] w-[218px] rounded-[15px] bg-biloxi-blue px-5 text-white"
                                    >
                                        Save Changes
                                    </AdminButton>
                                </div>
                            ) : (
                                <div className="mt-[14px]">
                                    <SectionHeading>Technical Logs</SectionHeading>
                                    <div className="mt-[14px] flex min-w-0 flex-col gap-3">
                                        {/* Render each technical event, or an empty-state message when there are none. */}
                                        {appointment.technicalLogs.length > 0 ? (
                                            appointment.technicalLogs.map((log) => (
                                                <div
                                                    key={log.id}
                                                    className="min-w-0 rounded-[12px] border-l-[3px] border-bicycle-yellow bg-glamour-white px-[3%] py-[2%]"
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <img
                                                            src={flagAlertIcon}
                                                            alt=""
                                                            className="relative left-[3px] top-[3px] size-[26px] shrink-0"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="break-words font-poppins text-[18px] font-medium leading-6 text-korichnewyi-brown">
                                                                {log.title}
                                                            </p>
                                                            <p className="mt-2 break-words font-lato text-[12px] font-normal leading-4 text-burnt-amber">
                                                                {log.message}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="font-lato text-[18px] text-armoury">
                                                No technical logs recorded.
                                            </p>
                                        )}
                                    </div>
                                    <div className="mt-[14px] w-full border-b border-brainstem-grey-alt-1" />
                                </div>
                            )}

                        </div>
                        {/* Remind administrators about clinical-content access restrictions. */}
                        <RestrictionNotice
                            message="Admin cannot access clinical conversation content unless required for compliance"
                            className="mt-6 768:mt-[7%]"
                        />
                    </div>

                    {/* Consultation timestamps and technical events appear in the logs side panel. */}
                    {isLogsOpen && (
                        <aside className="flex w-full min-w-0 shrink-0 flex-col border border-ghost bg-white px-4 py-5 640:px-[22px] 640:pb-[22px] 1280:sticky 1280:top-0 1280:-mt-[calc(60px+2%)] 1280:w-[500px] 1280:translate-x-[32px] 1280:px-[22px] 1280:pb-[22px] 1280:pt-[5px]">
                            <div className="flex min-w-0 items-center justify-between gap-3">
                                <h2 className="min-w-0 font-lato text-[22px] font-semibold leading-6 text-black 768:text-[26px] 768:leading-[20px]">
                                    Consultation Logs
                                </h2>
                                <Link
                                    to={`/admin/appointments/${appointment.id}`}
                                    aria-label="Close consultation logs"
                                    className="flex size-8 shrink-0 items-center justify-center"
                                >
                                    <img src={closeIcon} alt="" className="size-6" />
                                </Link>
                            </div>

                            <div className="mt-6 flex min-w-0 flex-col gap-5 768:mt-[46px] 768:gap-[22px]">
                                <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-3 gap-y-1 640:grid-cols-[minmax(0,1fr)_auto]">
                                    <span className="min-w-0 break-words font-poppins text-[18px] font-normal leading-6 text-black">Consultation Start Time:</span>
                                    <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-6 text-black">{appointment.startTime || '—'}</span>
                                </div>
                                <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-3 gap-y-1 640:grid-cols-[minmax(0,1fr)_auto]">
                                    <span className="min-w-0 break-words font-poppins text-[18px] font-normal leading-6 text-black">Consultation End Time:</span>
                                    <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-6 text-black">{appointment.endTime || '—'}</span>
                                </div>
                                <div className="grid min-w-0 grid-cols-1 items-baseline gap-x-3 gap-y-1 640:grid-cols-[minmax(0,1fr)_auto]">
                                    <span className="min-w-0 break-words font-poppins text-[18px] font-normal leading-6 text-black">Consent Confirmation:</span>
                                    <span className="min-w-0 break-words font-poppins text-[20px] font-medium leading-6 text-black">{appointment.consentStatus}</span>
                                </div>
                                <div>
                                    <p className="min-w-0 break-words font-poppins text-[18px] font-normal leading-6 text-black">Technical Logs:</p>
                                    <div className="mt-[12px] flex flex-col gap-3">
                                        {appointment.technicalLogs.length > 0 ? (
                                            appointment.technicalLogs.map((log) => (
                                                <div
                                                    key={log.id}
                                                    className="flex min-h-[97px] w-full min-w-0 items-start gap-3 rounded-[14px] border-l-[3px] border-bicycle-yellow bg-glamour-white p-3"
                                                >
                                                    <img
                                                        src={flagAlertIcon}
                                                        alt=""
                                                        className="relative left-[3px] top-[3px] size-[26px] shrink-0"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="break-words font-poppins text-[20px] font-medium leading-[30px] text-korichnewyi-brown">
                                                            {log.title}
                                                        </p>
                                                        <p className="mt-3 break-words font-lato text-[18px] font-normal leading-[22px] text-burnt-amber 768:mt-6">
                                                            {log.message}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="font-lato text-[14px] text-armoury">
                                                No technical logs recorded.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </aside>
                    )}
                </div>

                {/* Cancellation confirmation is available only for upcoming or ongoing appointments. */}
                {(appointment.status === 'Upcoming' || appointment.status === 'Ongoing') && (
                    <Modal
                        open={cancelModalOpen}
                        onClose={closeCancelModal}
                        label="Cancel Appointment"
                        className="max-w-[792px]"
                    >
                        <div className="flex flex-col gap-8 p-6">
                            <div className="flex flex-col gap-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-lato text-[32px] font-medium text-black">
                                            Cancel Appointment
                                        </h2>
                                        <p className="mt-3 font-lato text-[20px] text-armoury">
                                            Are you sure you want to cancel this appointment? This should only be used in emergency cases.
                                        </p>
                                    </div>
                                    <IconButton
                                        icon={closeIcon}
                                        label="Close"
                                        size={24}
                                        onClick={closeCancelModal}
                                    />
                                </div>

                                {/* Capture a cancellation reason and show any related feedback here. */}
                                <div>
                                    <textarea
                                        value={cancelReason}
                                        onChange={(event) => {
                                            setCancelReason(event.target.value)
                                            setCancelMessage('')
                                        }}
                                        placeholder="Enter reason for cancellation"
                                        className="h-[120px] w-full resize-none rounded-[12px] border border-overcast-concrete px-5 py-3 font-lato text-[18px] text-black outline-none placeholder:text-overcast-concrete focus:border-royal-blue"
                                    />
                                    {cancelMessage && (
                                        <p
                                            role="alert"
                                            className={`mt-2 font-lato text-[14px] ${cancelReason.trim() ? 'text-armoury' : 'text-whero-red'
                                                }`}
                                        >
                                            {cancelMessage}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col-reverse justify-end gap-3 640:flex-row 640:gap-4">
                                <AdminButton variant="outline" radius="md" onClick={closeCancelModal} className="w-full 640:w-auto">
                                    Cancel
                                </AdminButton>
                                <AdminButton
                                    variant="primary"
                                    radius="md"
                                    onClick={closeCancelModal}
                                    className="w-full 640:w-auto"
                                >
                                    Confirm Cancellation
                                </AdminButton>
                            </div>
                        </div>
                    </Modal>
                )}
            </div>
        )
    }

    // --------------------------------------------------------- Appointments Table --------------------------------------------------------- //
    return (
        <div className="flex h-full w-full min-w-0 flex-col rounded-[16px] bg-himalayan-white p-[2%]">
            {/* Search narrows the appointment rows by patient name. */}
            <div className="mb-[2%] flex min-w-0 justify-end">
                <SearchInput
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search patient"
                    className="!h-[64px] !w-[476px] !border-bellflower-blue"
                />
            </div>

            {/* Keep the fixed-width table inside a horizontal scroller on smaller screens. */}
            <div className="w-full min-w-0 overflow-hidden rounded-[10px] bg-white">
                <div className="w-full min-w-0 overflow-x-auto">
                    <table className="w-[2047px] table-fixed border-collapse text-left">
                        <thead className="text-liberty-blue">
                            <tr className="h-[68px] border-b border-platinum-steel">
                                <th className="w-[350px] px-6 font-poppins text-[18px] font-medium">
                                    Appointment ID
                                </th>
                                <th className="w-[336px] px-6 font-poppins text-[18px] font-medium">
                                    Patient
                                </th>
                                <th className="w-[350px] px-6 font-poppins text-[18px] font-medium">
                                    Provider
                                </th>
                                <th className="w-[250px] px-6 font-poppins text-[18px] font-medium">
                                    Consultation Type
                                </th>
                                <th className="w-[261px] px-6 font-poppins text-[18px] font-medium">
                                    Status
                                </th>
                                <th className="w-[250px] px-6 font-poppins text-[18px] font-medium">
                                    Duration
                                </th>
                                <th className="w-[250px] px-6 font-poppins text-[18px] font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        {/* Appointment rows include summary data and links to details or logs. */}
                        <tbody>
                            {filteredAppointments.map((appointment) => (
                                <tr
                                    key={appointment.id}
                                    className="h-[80px] border-b border-platinum-steel"
                                >
                                    <td className="whitespace-nowrap px-6 font-lato text-[16px] text-dim-grey">
                                        {appointment.appointmentId}
                                    </td>

                                    <td className="whitespace-nowrap px-6 font-lato text-[16px] text-slate-gray">
                                        {appointment.patient}
                                    </td>

                                    <td className="whitespace-nowrap px-6 font-lato text-[16px] text-slate-gray">
                                        {appointment.provider}
                                    </td>

                                    <td className="whitespace-nowrap px-6 font-lato text-[16px] text-slate-gray">
                                        {appointment.consultationType.toLowerCase()}
                                    </td>

                                    <td
                                        className={`whitespace-nowrap px-6 font-lato text-[16px] ${appointment.status === 'Completed'
                                                ? 'text-linderhof-garden'
                                                : appointment.status === 'Ongoing'
                                                    ? 'text-royal-night'
                                                    : 'text-liberty-green'
                                            }`}
                                    >
                                        {appointment.status}
                                    </td>

                                    <td className="whitespace-nowrap px-6 font-lato text-[16px] text-slate-gray">
                                        {appointment.duration}
                                    </td>

                                    <td className="whitespace-nowrap px-6">
                                        <div className="flex items-center gap-4">
                                            <Link
                                                to={`/admin/appointments/${appointment.id}`}
                                                aria-label="View appointment"
                                            >
                                                <img src={viewIcon} alt="" />
                                            </Link>

                                            <Link
                                                to={
                                                    appointment.status === 'Completed'
                                                        ? `/admin/appointments/${appointment.id}/logs`
                                                        : `/admin/appointments/${appointment.id}`
                                                }
                                                aria-label={
                                                    appointment.status === 'Completed'
                                                        ? 'View consultation logs'
                                                        : 'Reject appointment'
                                                }
                                            >
                                                <img
                                                    src={appointment.status === 'Completed' ? logsIcon : rejectIcon}
                                                    alt=""
                                                />
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredAppointments.length === 0 && (
                                // Show a table message when the search finds no appointments.
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="h-[100px] text-center font-lato text-[16px]"
                                    >
                                        No appointments found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default AdminAppointments

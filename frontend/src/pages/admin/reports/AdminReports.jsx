// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import AdminButton from "../../../components/admin/common/AdminButton";
import Modal from "../../../components/admin/common/Modal";
import uploadCloudIcon from "../../../assets/icons/doctor/profile_upload_cloud.svg";
import adminReportsData from "../../../data/admin/AdminReportsData";

// --------------------------------------------------------- Reports Page --------------------------------------------------------- //
const AdminReports = () => {
    // --------------------------------------------------------- Report Filter and Export State --------------------------------------------------------- //
    // Track the selected report range, export dialog visibility, and output format.
    const [selectedRange, setSelectedRange] = useState("Last 7 Days");
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [exportFormat, setExportFormat] = useState("pdf");

    return (
        <main className="min-h-full min-w-0 rounded-[16px] bg-himalayan-white pb-[224px] pl-[24px] pr-[24px] pt-[38px] font-lato text-liberty-blue 640:px-6 768:px-8 768:py-7">
            {/* --------------------------------------------------------- Report Filters and Export Action --------------------------------------------------------- */}
            {/* Date filters update the selected range; Export Report opens its setup dialog. */}
            <div className="mb-6 flex w-full min-w-0 flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 max-w-full shrink overflow-x-auto items-center gap-2 640:gap-5">
                    <button
                        type="button"
                        onClick={() => setSelectedRange("Last 7 Days")}
                        aria-pressed={selectedRange === "Last 7 Days"}
                        className={`h-[52px] shrink-0 whitespace-nowrap rounded-[14px] border border-arctic-blizzard px-[14px] font-poppins text-[16px] font-normal transition-colors ${selectedRange === "Last 7 Days"
                            ? "bg-soothing-baby-blue text-black"
                            : "bg-white text-black hover:bg-soothing-baby-blue"
                            }`}
                    >
                        Last 7 Days
                    </button>
                    <button
                        type="button"
                        onClick={() => setSelectedRange("Last 30 Days")}
                        aria-pressed={selectedRange === "Last 30 Days"}
                        className={`h-[52px] shrink-0 whitespace-nowrap rounded-[14px] border border-arctic-blizzard px-[14px] font-poppins text-[16px] font-normal transition-colors ${selectedRange === "Last 30 Days"
                            ? "bg-soothing-baby-blue text-black"
                            : "bg-white text-black hover:bg-soothing-baby-blue"
                            }`}
                    >
                        Last 30 Days
                    </button>
                    <button
                        type="button"
                        onClick={() => setSelectedRange("Last Year")}
                        aria-pressed={selectedRange === "Last Year"}
                        className={`h-[52px] shrink-0 whitespace-nowrap rounded-[14px] border border-arctic-blizzard px-[14px] font-poppins text-[16px] font-normal transition-colors ${selectedRange === "Last Year"
                            ? "bg-soothing-baby-blue text-black"
                            : "bg-white text-black hover:bg-soothing-baby-blue"
                            }`}
                    >
                        Last Year
                    </button>
                </div>
                <AdminButton
                    size="compact"
                    radius="lg"
                    font="lato"
                    shine
                    onClick={() => setIsExportModalOpen(true)}
                    className="ml-auto !h-[60px] w-[218px] max-w-full shrink-0 !px-0 !text-[20px] !leading-[30px]"
                >
                    Export Report
                </AdminButton>
            </div>

            {/* --------------------------------------------------------- Usage and Completion Charts --------------------------------------------------------- */}
            <div className="grid min-w-0 grid-cols-1 gap-[34px] 1536:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] 1536:gap-[34px] 1920:grid-cols-[932px_473px] 1920:gap-[34px]">
                {/* --------------------------------------------------------- Platform Usage Chart --------------------------------------------------------- */}
                <section className="flex min-h-[446px] w-full min-w-0 flex-col rounded-[17px] bg-white p-4 640:p-6 1536:max-w-[932px]">
                    <h2 className="font-poppins text-[20px] font-semibold">
                        Platform Usage Statistics
                    </h2>
                    <div className="mt-4 flex min-h-[345px] min-w-0 flex-col rounded-[10px] px-2 pb-3 pt-4 640:px-5">
                        {/* Legend identifies the two platform usage series by color. */}
                        <div className="flex shrink-0 flex-wrap justify-end gap-x-4 gap-y-1 text-[12px] text-charcoal-gray 640:gap-6">
                            <span className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-gas-giant" />
                                Active Users
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-lightish-blue" />
                                Emergency Visits
                            </span>
                        </div>
                        <div className="mt-2 flex min-h-0 min-w-0 flex-1 gap-3">
                            {/* Y-axis labels align with the chart's percentage grid lines. */}
                            <div className="flex h-[280px] w-6 shrink-0 flex-col justify-between pb-[50px] text-[12px] text-gray-navy">
                                <span>100</span>
                                <span>75</span>
                                <span>50</span>
                                <span>25</span>
                                <span>0</span>
                            </div>
                            <div className="relative h-[280px] w-full min-w-0 max-w-[815.536px] flex-1">
                                {/* Horizontal rules and axis marks provide chart scale reference. */}
                                <div aria-hidden="true" className="absolute left-0 top-0 h-[230px] w-full">
                                    <span className="absolute inset-x-0 top-0 border-t border-dashed border-pebble-gray" />
                                    <span className="absolute inset-x-0 top-1/4 border-t border-dashed border-pebble-gray" />
                                    <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-pebble-gray" />
                                    <span className="absolute inset-x-0 top-3/4 border-t border-dashed border-pebble-gray" />
                                    <span className="absolute inset-x-0 bottom-0 border-t border-pebble-gray" />
                                </div>
                                <div className="absolute left-0 top-0 h-[230px] border-l border-charcoal-gray" />
                                <div className="absolute left-0 top-0 flex h-[230px] w-[6px] flex-col justify-between">
                                    <span className="border-t border-charcoal-gray" />
                                    <span className="border-t border-charcoal-gray" />
                                    <span className="border-t border-charcoal-gray" />
                                    <span className="border-t border-charcoal-gray" />
                                    <span className="border-t border-charcoal-gray" />
                                </div>
                                {/* Each weekday renders paired bars using its values from report data. */}
                                <div className="relative grid h-[280px] w-full grid-cols-7 gap-4 px-3">
                                    {adminReportsData.platformUsage.days.map((day, index) => (
                                        <div
                                            key={day}
                                            className="flex min-w-0 flex-col items-center"
                                        >
                                            <div className="flex h-[230px] w-full min-w-0 items-end gap-1">
                                                <span
                                                    title={`Active Users: ${adminReportsData.platformUsage.activeUsers[index]}`}
                                                    aria-label={`Active Users: ${adminReportsData.platformUsage.activeUsers[index]}`}
                                                    className={`min-w-0 flex-1 rounded-t-[4px] bg-gas-giant ${adminReportsData.platformUsage.activeUsers[index] === 4 ? "h-[4%]" :
                                                            adminReportsData.platformUsage.activeUsers[index] === 7 ? "h-[7%]" :
                                                                adminReportsData.platformUsage.activeUsers[index] === 19 ? "h-[19%]" :
                                                                    adminReportsData.platformUsage.activeUsers[index] === 26 ? "h-[26%]" :
                                                                        adminReportsData.platformUsage.activeUsers[index] === 49 ? "h-[49%]" :
                                                                            adminReportsData.platformUsage.activeUsers[index] === 50 ? "h-1/2" :
                                                                                adminReportsData.platformUsage.activeUsers[index] === 63 ? "h-[63%]" :
                                                                                    adminReportsData.platformUsage.activeUsers[index] === 65 ? "h-[65%]" :
                                                                                        adminReportsData.platformUsage.activeUsers[index] === 70 ? "h-[70%]" :
                                                                                            adminReportsData.platformUsage.activeUsers[index] === 73 ? "h-[73%]" :
                                                                                                adminReportsData.platformUsage.activeUsers[index] === 97 ? "h-[97%]" : "h-0"
                                                        }`}
                                                />
                                                <span
                                                    title={`Emergency Visits: ${adminReportsData.platformUsage.emergencyVisits[index]}`}
                                                    aria-label={`Emergency Visits: ${adminReportsData.platformUsage.emergencyVisits[index]}`}
                                                    className={`min-w-0 flex-1 rounded-t-[4px] bg-lightish-blue ${adminReportsData.platformUsage.emergencyVisits[index] === 4 ? "h-[4%]" :
                                                            adminReportsData.platformUsage.emergencyVisits[index] === 7 ? "h-[7%]" :
                                                                adminReportsData.platformUsage.emergencyVisits[index] === 19 ? "h-[19%]" :
                                                                    adminReportsData.platformUsage.emergencyVisits[index] === 26 ? "h-[26%]" :
                                                                        adminReportsData.platformUsage.emergencyVisits[index] === 49 ? "h-[49%]" :
                                                                            adminReportsData.platformUsage.emergencyVisits[index] === 50 ? "h-1/2" :
                                                                                adminReportsData.platformUsage.emergencyVisits[index] === 63 ? "h-[63%]" :
                                                                                    adminReportsData.platformUsage.emergencyVisits[index] === 65 ? "h-[65%]" :
                                                                                        adminReportsData.platformUsage.emergencyVisits[index] === 70 ? "h-[70%]" :
                                                                                            adminReportsData.platformUsage.emergencyVisits[index] === 73 ? "h-[73%]" :
                                                                                                adminReportsData.platformUsage.emergencyVisits[index] === 97 ? "h-[97%]" : "h-0"
                                                        }`}
                                                />
                                            </div>
                                            <span aria-hidden="true" className="h-4 border-l border-charcoal-gray" />
                                            <span className="mt-4 text-[11px] text-gray-navy">
                                                {day}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* --------------------------------------------------------- Appointment Completion Summary --------------------------------------------------------- */}
                {/* Completion percentages summarize completed and cancelled appointments. */}
                <section className="flex min-h-[449px] w-full min-w-0 flex-col rounded-[18px] bg-white p-4 640:p-6 1536:max-w-[473px]">
                    <h2 className="w-fit font-poppins text-[20px] font-medium leading-[30px] text-black">
                        Appointment Completion Dates
                    </h2>
                    <p className="mt-2 w-fit font-poppins text-[40px] font-medium leading-[60px] text-black">
                        {adminReportsData.appointmentCompletion.totalAppointments}
                    </p>
                    <p className="-mt-1 w-fit font-inter text-[10px] font-normal leading-3 text-gray-navy">
                        Total Appointments
                    </p>
                    {/* Each row displays a completion category and its proportional progress bar. */}
                    <div className="mt-[34px] flex flex-1 flex-col gap-[26px]">
                        {[
                            ["Completed", adminReportsData.appointmentCompletion.completed],
                            ["Cancelled", adminReportsData.appointmentCompletion.cancelled],
                            ["Cancelled due to Technical Reasons", adminReportsData.appointmentCompletion.technicalReasons],
                            ["Patient Cancelled", adminReportsData.appointmentCompletion.patientCancelled],
                        ].map(([label, percentage]) => (
                            <div key={label}>
                                <div className="mb-2 flex justify-between gap-3 font-poppins text-left text-[18px] font-normal leading-[18px] text-industrial-revolution">
                                    <span className="min-w-0 break-words">{label}</span>
                                    <span className="shrink-0">{percentage}%</span>
                                </div>
                                <div
                                    className="h-2 overflow-hidden rounded-full bg-orochimaru"
                                    role="progressbar"
                                    aria-label={label}
                                    aria-valuenow={percentage}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                >
                                    <div
                                        className={`h-full rounded-full bg-pool-water ${percentage === 5 ? "w-[5%]" :
                                                percentage === 15 ? "w-[15%]" :
                                                    percentage === 20 ? "w-1/5" :
                                                        percentage === 80 ? "w-4/5" : "w-0"
                                            }`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* --------------------------------------------------------- Performance and Overview Cards --------------------------------------------------------- */}
            <div className="mt-[34px] grid min-w-0 grid-cols-1 gap-[34px] 1536:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] 1536:gap-[34px] 1920:grid-cols-[932px_473px] 1920:gap-[34px]">
                {/* --------------------------------------------------------- Performance Overview --------------------------------------------------------- */}
                {/* Revenue gauge and legend summarize the performance metrics. */}
                <section className="min-h-[362px] w-full min-w-0 rounded-[17px] border-[5px] border-white bg-white px-4 py-5 640:px-8 1536:max-w-[932px]">
                    <h2 className="font-poppins text-[20px] font-medium leading-5 text-black">
                        Performance Overview
                    </h2>
                    <div className="mt-5 flex min-h-[285px] min-w-0 flex-col items-center justify-center gap-5 640:gap-8 1700:flex-row 1700:gap-12">
                        <div className="relative h-[190px] w-full min-w-0 max-w-[356.5px] shrink-0 320:h-[175px] 440:h-[185px]">
                            <div
                                className="absolute left-[8%] top-0 aspect-square w-[84%] rounded-full rotate-85
                                    [background:conic-gradient(from_180deg,var(--color-maximum-blue)_0deg_54deg,transparent_54deg_55.8deg,var(--color-luminous-apricot)_55.8deg_169.2deg,transparent_169.2deg_171deg,var(--color-stargate-shimmer)_171deg_183.6deg,transparent_183.6deg_360deg)]
    [mask:radial-gradient(farthest-side,transparent_calc(100%_-_38px),var(--color-black)_calc(100%_-_37px))]"
                            />
                            <div className="absolute inset-x-0 top-[72%] flex -translate-y-1/2 flex-col items-center text-center">
                                <p className="font-poppins text-[24px] font-medium leading-6 text-black">
                                    {adminReportsData.performance.totalRevenue}
                                </p>
                                <p className="mt-2 font-poppins text-[18px] font-medium leading-[18px] text-cursed-grey">
                                    Total Revenue
                                </p>
                            </div>
                        </div>
                        <div className="flex w-full min-w-0 max-w-[320px] flex-col gap-3">
                            {[
                                ["Last 7 Days", adminReportsData.performance.last7Days, "bg-stargate-shimmer"],
                                ["Last 30 Days", adminReportsData.performance.last30Days, "bg-luminous-apricot"],
                                ["Emergency Patients", adminReportsData.performance.emergencyPatients, "bg-maximum-blue"],
                            ].map(([label, amount, colorClass]) => (
                                <div key={label} className="flex min-w-0 items-center justify-between gap-2 font-lato text-[14px] text-cursed-grey 640:gap-4 640:text-[16px]">
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span
                                            aria-hidden="true"
                                            className={`size-[9px] shrink-0 rounded-full ${colorClass}`}
                                        />
                                        {label}
                                    </span>
                                    <span className="shrink-0">{amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* --------------------------------------------------------- Aggregate Report Overview --------------------------------------------------------- */}
                {/* Overview rows display the remaining aggregate report values. */}
                <section className="min-h-[362px] w-full min-w-0 rounded-[17px] border-[5px] border-white bg-white px-[7%] py-7 1536:max-w-[473px]">
                    <h2 className="font-poppins text-[20px] font-medium leading-6 text-black">
                        Overview
                    </h2>
                    <dl className="mt-6 flex min-w-0 flex-col gap-3">
                        {[
                            ["Total Active Providers:", adminReportsData.overview.totalActiveProviders],
                            ["Avg Consultations / Provider:", adminReportsData.overview.avgConsultationsPerProvider],
                            ["Top Provider:", adminReportsData.overview.topProvider],
                            ["Returning Patients:", adminReportsData.overview.returningPatients],
                            ["Avg Sessions / Patient:", adminReportsData.overview.avgSessionsPerPatient],
                            ["Avg Consultation Duration:", adminReportsData.overview.avgConsultationDuration],
                        ].map(([label, value]) => (
                            <div key={label} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-[8%]">
                                <dt className="min-w-0 break-words font-poppins text-[18px] font-normal leading-[18px] text-black">
                                    {label}
                                </dt>
                                <dd className="min-w-0 whitespace-nowrap font-poppins text-[20px] font-medium leading-5 text-black">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </div>

            {/* --------------------------------------------------------- Export Report Dialog --------------------------------------------------------- */}
            {/* Collect the report range and output format before the dialog is closed. */}
            <Modal
                open={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                label="Export report"
                className="h-[496px] max-w-[792px] px-6 py-7"
            >
                <div className="flex h-full flex-col gap-[15px]">
                    <div className="flex min-h-[35px] flex-wrap items-center justify-between gap-3">
                        <h2 className="font-poppins text-[20px] font-medium leading-5 text-lacquered-liquorice">
                            Export report
                        </h2>
                        <div className="flex flex-wrap items-center gap-5">
                            {[
                                ["Last 7 Days", "w-[84px]"],
                                ["Last 30 Days", "w-[91px]"],
                                ["Last Year", "w-[74px]"],
                            ].map(([range, width]) => (
                                <button
                                    key={range}
                                    type="button"
                                    onClick={() => setSelectedRange(range)}
                                    aria-pressed={selectedRange === range}
                                    className={`h-[35px] ${width} shrink-0 rounded-[9px] border border-arctic-blizzard px-2 font-poppins text-[10px] font-normal text-black transition-colors ${selectedRange === range
                                            ? "bg-soothing-baby-blue"
                                            : "bg-white hover:bg-soothing-baby-blue"
                                        }`}
                                >
                                    {range}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex min-h-5 flex-wrap items-center gap-[55px]">
                        <h3 className="font-poppins text-[20px] font-medium leading-5 text-lacquered-liquorice">
                            Format
                        </h3>
                        <fieldset className="flex items-center gap-[25px]">
                            <legend className="sr-only">Export format</legend>
                            {["csv", "pdf"].map((format) => (
                                <label
                                    key={format}
                                    className="flex cursor-pointer items-center gap-2 font-lato text-[15px] font-medium leading-[18px] text-black"
                                >
                                    <span>.{format}</span>
                                    <input
                                        type="radio"
                                        name="report-format"
                                        value={format}
                                        checked={exportFormat === format}
                                        onChange={() => setExportFormat(format)}
                                        className="h-[18px] w-[18px] accent-biloxi-blue"
                                    />
                                </label>
                            ))}
                        </fieldset>
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col items-end justify-end gap-3">
                        <div className="flex h-[293px] w-full shrink-0 flex-col items-center justify-center gap-4 rounded-[5px] border-[1.5px] border-dashed border-aruba-aqua bg-white-porcelain text-center">
                            <img src={uploadCloudIcon} alt="" className="h-[26px] w-10" />
                            <p className="font-lato text-[18px] leading-[22px] text-ground-truth">
                                .csv, .pdf
                            </p>
                            <p className="font-lato text-[20px] font-medium leading-6 text-biloxi-blue">
                                Preview Document
                            </p>
                        </div>
                        <div className="flex h-[50px] shrink-0 justify-end gap-5">
                            <AdminButton
                                variant="neutral"
                                size="compact"
                                radius="lg"
                                onClick={() => setIsExportModalOpen(false)}
                                className="!h-[50px] !w-28 !border-cerebral-grey !bg-lilac-murmur !px-0 !text-[20px] !leading-[30px] !text-black"
                            >
                                Cancel
                            </AdminButton>
                            <AdminButton
                                size="compact"
                                radius="lg"
                                onClick={() => setIsExportModalOpen(false)}
                                aria-label={`Export ${exportFormat.toUpperCase()} report`}
                                className="!h-[50px] !w-[101px] !px-0 !text-[20px] !leading-[30px]"
                            >
                                Export
                            </AdminButton>
                        </div>
                    </div>
                </div>
            </Modal>
        </main>
    );
};

export default AdminReports;

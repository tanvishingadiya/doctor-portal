import { useDashboardActiveUsers, useDashboardAppointmentTrends, useDashboardConsultations, useDashboardPendingActions, useDashboardRegistrations, useDashboardSummary, useDashboardSystemAlerts } from "../../../services/admin/dashboard.queries";
import TrendLineChart from "../../../components/doctor/report/TrendLineChart";
import ChartBox from "../../../components/doctor/report/ChartBox";
import ChartLegend from "../../../components/doctor/report/ChartLegend";
import StatCard from "../../../components/admin/StatCard";
import DashboardPanels from "../../../components/admin/DashboardPanels";
import ProvidersIcon from "../../../assets/icons/admin/providers_icon.svg?react";
import PatientPlusIcon from "../../../assets/icons/admin/patient_plus.svg?react";
import PatientsIcon from "../../../assets/icons/admin/patients_icon.svg?react";
import AppointmentsIcon from "../../../assets/icons/admin/appointments_icon.svg?react";

const chartBoxClassName = "box-border h-[clamp(380px,32vw,443px)] w-full max-w-full min-h-0 min-w-0 gap-2 rounded-[16px] border-0 bg-frosted-sky-blue px-3 pb-4 pt-5 sm:px-6 2xl:px-[34px]";
const chartSurfaceClassName = "relative mx-auto mt-[clamp(12px,2vw,23px)] box-border flex h-[clamp(280px,23vw,318px)] w-full max-w-full min-h-0 min-w-0 flex-col rounded-[10px] border border-blueberry-whip bg-white px-[10px] pb-3 pt-2 sm:px-[15px] sm:pb-[15px] sm:pt-[10px]";
const seriesColors = { audio: "#16C60C", video: "#9A4F35", chat: "#E91E63", other: "#2589D8", patients: "#A3C644", providers: "#2589D8", upcoming: "#FF4081", ongoing: "#2589D8", completed: "#16C60C", cancelled: "#9A4F35" };

const toChartSeries = (series = {}) => Object.entries(series).map(([name, data]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    color: seriesColors[name] || "var(--color-cool-gray)",
    data,
}));

const QueryState = ({ query, empty = false }) => {
    if (query.isLoading) return <p role="status" className="flex h-full items-center justify-center font-lato text-cool-gray">Loading dashboard data…</p>;
    if (query.isError) return <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 font-lato text-cool-gray"><p>Unable to load this dashboard section.</p><button type="button" onClick={() => query.refetch()} className="text-azul underline">Retry</button></div>;
    if (empty) return <p className="flex h-full items-center justify-center font-lato text-cool-gray">No data available for this date range.</p>;
    return null;
};

const availabilityItems = (values, labels, colors = {}) => Object.entries(values || {}).map(([key, metric]) => ({
    title: labels[key] || key,
    count: metric.available ? String(metric.value) : "Unavailable",
    description: metric.available ? undefined : metric.reason,
    backgroundColor: colors[key],
    buttons: [],
}));

const AdminDashboard = () => {
    // Omitting both dates delegates the paired-range default (last seven Asia/Kolkata dates) to the backend.
    const summary = useDashboardSummary();
    const consultations = useDashboardConsultations();
    const registrations = useDashboardRegistrations();
    const trends = useDashboardAppointmentTrends();
    const activeUsers = useDashboardActiveUsers();
    const pending = useDashboardPendingActions();
    const alerts = useDashboardSystemAlerts();

    const renderChart = (query, label, yMax, yTicks) => {
        const values = query.data?.series;
        const hasSeries = values && Object.keys(values).length > 0 && query.data?.labels?.length > 0;
        const state = <QueryState query={query} empty={Boolean(values) && !hasSeries} />;
        return state || <TrendLineChart series={toChartSeries(values)} labels={query.data?.labels || []} label={label} yMax={yMax} yTicks={yTicks} className="min-h-0 flex-1" fillHeight />;
    };

    const summaryData = summary.data;
    const pendingItems = availabilityItems(pending.data, {
        pendingProviderVerification: "Pending Verification",
        reportedUsers: "Reported Users",
        unresolvedSupportTickets: "Unresolved Support Tickets",
        paymentFailures: "Payment failures",
    });
    const alertItems = availabilityItems(alerts.data, {
        reportedUsers: "Reported Users",
        systemErrors: "System Errors",
        suspendedAccounts: "Suspended Accounts",
        licenseExpiryAlerts: "License expiry alerts",
    }, {
        reportedUsers: "var(--color-ivory-yellow)",
        systemErrors: "var(--color-powdered-peach)",
        suspendedAccounts: "var(--color-transparent-green)",
        licenseExpiryAlerts: "var(--color-blue-chalk)",
    });

    return (
        <main className="@container/dashboard w-full min-w-0 px-0 py-[3%] font-lato text-liberty-blue">
            <section aria-label="Platform statistics" className="mb-[50px] grid min-w-0 grid-cols-1 gap-10 @min-[540px]/dashboard:grid-cols-2 @min-[1040px]/dashboard:grid-cols-4">
                {summary.isLoading ? <p role="status" className="col-span-full">Loading platform statistics…</p> : summary.isError ? <div role="alert" className="col-span-full">Unable to load platform statistics. <button type="button" onClick={() => summary.refetch()} className="text-azul underline">Retry</button></div> : <>
                    <StatCard icon={<ProvidersIcon className="h-6 w-6 shrink-0" />} title="Total Providers" value={summaryData.totalProviders.toLocaleString()} description="" color="peach" />
                    <StatCard icon={<PatientPlusIcon className="h-6 w-6 shrink-0" />} title="Active Providers" value={summaryData.activeProviders.toLocaleString()} description="" color="mint" />
                    <StatCard icon={<PatientsIcon className="h-6 w-6 shrink-0 text-eggplant-tint" />} title="Total Patients" value={summaryData.totalPatients.toLocaleString()} description="" color="lavender" />
                    <StatCard icon={<AppointmentsIcon className="h-6 w-6 shrink-0" />} title="Today’s Appointments" value={summaryData.todaysAppointments.toLocaleString()} description="" color="blue" />
                </>}
            </section>

            <section aria-label="Platform activity charts" className="grid w-full min-w-0 grid-cols-1 gap-10 @min-[900px]/dashboard:grid-cols-2">
                <ChartBox title="Daily Consultations" titleAlign="left" titleClassName="font-poppins text-[20px] font-medium leading-[30px] text-black" backgroundColor="var(--color-frosted-sky-blue)" className={chartBoxClassName}>
                    <div className={chartSurfaceClassName}><div className="relative flex min-h-[38px] w-full min-w-0 shrink-0 flex-col items-center justify-center gap-1 @xl:min-h-[32px]"><span className="w-full text-center font-inter text-[16px] font-normal leading-[16px] tracking-normal text-shadow-gargoyle-alt-1">Consultation Type Distribution</span>{consultations.data && <ChartLegend items={toChartSeries(consultations.data.series)} markerShape="circle" className="justify-center @xl:absolute @xl:right-0 @xl:top-1/2 @xl:-translate-y-1/2 @xl:justify-end" />}</div>{renderChart(consultations, "Completed consultations by date and type", 1000, [0, 250, 500, 750, 1000])}</div>
                </ChartBox>

                <ChartBox title="New Registrations" titleAlign="left" titleClassName="font-poppins text-[20px] font-medium leading-[30px] text-black" backgroundColor="var(--color-frosted-sky-blue)" className={chartBoxClassName}>
                    <div className={chartSurfaceClassName}><div className="relative flex min-h-[38px] w-full min-w-0 shrink-0 flex-col items-center justify-center gap-1 @xl:min-h-[32px]"><span className="w-full text-center font-inter text-[16px] font-normal leading-[16px] tracking-normal text-shadow-gargoyle-alt-1">Patients and Providers</span>{registrations.data && <ChartLegend items={toChartSeries(registrations.data.series)} markerShape="circle" className="justify-center @xl:absolute @xl:right-0 @xl:top-1/2 @xl:-translate-y-1/2 @xl:justify-end" />}</div>{renderChart(registrations, "New registrations by date", 60, [0, 15, 30, 45, 60])}</div>
                </ChartBox>

                <ChartBox title="Appointment Trends" titleAlign="left" titleClassName="font-poppins text-[20px] font-medium leading-[30px] text-black" backgroundColor="var(--color-frosted-sky-blue)" className={chartBoxClassName}>
                    <div className={chartSurfaceClassName}><div className="flex min-h-[38px] min-w-0 shrink-0 items-start justify-between gap-2"><span className="w-full text-center font-inter text-[16px] font-normal leading-[16px] tracking-normal text-shadow-gargoyle-alt-1">Daily Comparison</span></div>{renderChart(trends, "Appointments by scheduled date and status", 100, [0, 25, 50, 75, 100])}</div>
                </ChartBox>

                <ChartBox title="Active Users" titleAlign="left" titleClassName="font-poppins text-[20px] font-medium leading-[30px] text-black" backgroundColor="var(--color-frosted-sky-blue)" className={chartBoxClassName}>
                    <div className={`${chartSurfaceClassName} items-center justify-center text-center`}>{activeUsers.isLoading ? <QueryState query={activeUsers} /> : activeUsers.isError ? <QueryState query={activeUsers} /> : <div role="status" className="max-w-md font-lato text-cool-gray">Unavailable: {activeUsers.data?.reason}</div>}</div>
                </ChartBox>
            </section>

            <DashboardPanels actions={pendingItems} alerts={alertItems} actionsQuery={pending} alertsQuery={alerts} />
        </main>
    );
};

export default AdminDashboard;

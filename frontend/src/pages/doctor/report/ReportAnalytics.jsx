import { useEffect, useState } from "react";
import downloadIcon from "../../../assets/icons/patient/downloads_dark.svg";
import AnalyticsPanel from "../../../components/doctor/report/AnalyticsPanel";
import CategoryDonut from "../../../components/doctor/report/CategoryDonut";
import ChartBox from "../../../components/doctor/report/ChartBox";
import ChartLegend from "../../../components/doctor/report/ChartLegend";
import HourBarChart from "../../../components/doctor/report/HourBarChart";
import MetricBars from "../../../components/doctor/report/MetricBars";
import ReportsTable from "../../../components/doctor/report/ReportsTable";
import StatCard from "../../../components/doctor/report/StatCard";
import TrendLineChart from "../../../components/doctor/report/TrendLineChart";
import { downloadReport, getReportAnalytics } from "../../../services/doctor/reportService";
import Pagination from "../../../components/doctor/common/Pagination";

const emptyReport = {
    labels: [], statCards: [], consultationSeries: [], revenueSeries: [], revenueByTypeSeries: [],
    revenueSummary: [], peakHours: [], prescriptionCategories: [], totalPrescriptions: 0,
    engagementMetrics: [], reportColumns: [], reportRows: [],
    reportPagination: { page: 1, page_size: 10, total: 0 },
};

const getScale = (series) => {
    const maxValue = Math.max(0, ...series.flatMap((item) => item.data || []));
    // Five evenly spaced labels stay readable in the report's two-column cards.
    const targetStep = maxValue / 4 || 1;
    const power = 10 ** Math.floor(Math.log10(targetStep));
    const fraction = targetStep / power;
    const multiplier = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
    const step = multiplier * power;
    return { yMax: step * 4, yTicks: Array.from({ length: 5 }, (_, index) => index * step) };
};

const compactINR = (value) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1,
}).format(value);

const ReportsAnalytics = () => {
    const [period, setPeriod] = useState("monthly");
    const [tablePage, setTablePage] = useState(1);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");
        getReportAnalytics(period, tablePage, 10)
            .then((data) => { if (active) setReport(data); })
            .catch((loadError) => { if (active) setError(loadError.message || "Could not load report analytics."); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [period, tablePage, refreshKey]);

    const data = report || emptyReport;
    const tableTotal = data.reportPagination?.total || 0;
    const tableTotalPages = Math.max(1, Math.ceil(tableTotal / 10));
    useEffect(() => { if (tablePage > tableTotalPages) setTablePage(tableTotalPages); }, [tablePage, tableTotalPages]);
    const consultationScale = getScale(data.consultationSeries);
    const revenueScale = getScale(data.revenueSeries);
    const revenueTypeScale = getScale(data.revenueByTypeSeries);

    const handleExport = async () => {
        setExporting(true);
        setExportError("");
        try { await downloadReport(period); }
        catch (exportFailure) { setExportError(exportFailure.message || "Could not export report."); }
        finally { setExporting(false); }
    };

    return (
        <div className="relative flex w-full max-w-full flex-col gap-4 1536:gap-[25px]">
            {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-lg bg-red-50 px-4 py-3 font-lato text-sm text-red-700"><span>{error}</span><button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="font-bold underline">Retry</button></div>}
            {loading && <p role="status" className="m-0 font-lato text-sm text-dim-grey">Loading report analytics…</p>}

            <section aria-label="Key metrics" tabIndex={0} className="grid grid-cols-1 gap-4 640:grid-cols-2 1280:-mx-3 1280:flex 1280:gap-6 1280:overflow-x-auto 1280:px-3 1280:pb-4 1280:pt-2 1536:gap-[71px]">
                {data.statCards.map(({ key, ...card }) => <StatCard key={key} {...card} />)}
            </section>

            <div className="flex w-full flex-col gap-[13px]">
                <div className="grid w-full grid-cols-1 gap-[13px] 1280:grid-cols-2">
                    <div className="flex w-full flex-col gap-[13px]">
                        <AnalyticsPanel title="Consultation Trends" showPeriod period={period} onPeriodChange={(value) => { setPeriod(value); setTablePage(1); }}>
                            <ChartBox title="Completed Consultations by Type" legend={<ChartLegend items={data.consultationSeries} />}>
                                <TrendLineChart series={data.consultationSeries} labels={data.labels} yMax={consultationScale.yMax} yTicks={consultationScale.yTicks} label="Completed consultations by month and type" />
                            </ChartBox>
                        </AnalyticsPanel>

                        <AnalyticsPanel title="Peak Consultation Hours" showPeriod period={period} onPeriodChange={(value) => { setPeriod(value); setTablePage(1); }}>
                            <ChartBox title="Completed Consultation Hours">
                                <HourBarChart bars={data.peakHours} label="Completed consultations by time of day" />
                            </ChartBox>
                        </AnalyticsPanel>
                    </div>

                    <AnalyticsPanel title="Revenue Analytics" showPeriod period={period} onPeriodChange={(value) => { setPeriod(value); setTablePage(1); }}>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 1536:-mt-[5px]">
                            {data.revenueSummary.map(([label, amount]) => (
                                <div key={label} className="flex min-h-[77px] w-full flex-col justify-center gap-0.5 rounded-[10px] border border-shadow-gargoyle bg-white px-5 py-2 1536:px-[29px]">
                                    <p className="font-poppins text-[11px] font-light leading-[15px] text-black 1536:text-[10px]">{label}</p>
                                    <p className="font-poppins text-xl font-light leading-[30px] text-black">{amount}</p>
                                </div>
                            ))}
                        </div>
                        <ChartBox title="Paid Revenue Trends">
                            <TrendLineChart series={data.revenueSeries} labels={data.labels} yMax={revenueScale.yMax} yTicks={revenueScale.yTicks} label="Paid revenue by period" formatTick={compactINR} />
                        </ChartBox>
                        <ChartBox title="Paid Revenue by Consultation Type" legend={<ChartLegend items={data.revenueByTypeSeries} />}>
                            <TrendLineChart series={data.revenueByTypeSeries} labels={data.labels} yMax={revenueTypeScale.yMax} yTicks={revenueTypeScale.yTicks} label="Paid revenue by period and consultation type" formatTick={compactINR} />
                        </ChartBox>
                    </AnalyticsPanel>
                </div>

                <div className="grid w-full grid-cols-1 gap-[13px] 1280:grid-cols-2">
                    <AnalyticsPanel title="Prescription Usage Analytics" showPeriod period={period} onPeriodChange={(value) => { setPeriod(value); setTablePage(1); }}>
                        <ChartBox title="Most Prescribed Medications" className="1536:min-h-[270px]">
                            {data.prescriptionCategories.length ? (
                                <div className="flex w-full flex-wrap items-center justify-center gap-x-10 gap-y-6 py-2 1536:gap-x-[61px]">
                                    <CategoryDonut items={data.prescriptionCategories} total={data.totalPrescriptions} label="Share of prescribed medications" />
                                    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                                        {data.prescriptionCategories.map((category) => <li key={category.name} className="flex items-center justify-between gap-6 font-poppins text-base text-shadow-gargoyle 1536:text-[20px] 1536:leading-[30px]"><span className="flex items-center gap-[5px]"><span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: category.color }} />{category.name}</span><span>{category.percent}%</span></li>)}
                                    </ul>
                                </div>
                            ) : <p className="m-0 py-12 text-center font-lato text-base text-dim-grey">No medications were prescribed in this period.</p>}
                        </ChartBox>
                    </AnalyticsPanel>

                    <AnalyticsPanel title="Patient Engagement Analytics" showPeriod period={period} onPeriodChange={(value) => { setPeriod(value); setTablePage(1); }}>
                        <div className="w-full rounded-[10px] border border-shadow-gargoyle bg-white px-4 py-5 640:px-[19px] 1536:min-h-[270px] 1536:py-[28px]">
                            {data.engagementMetrics.length ? <MetricBars items={data.engagementMetrics} /> : <p className="m-0 py-10 text-center font-lato text-base text-dim-grey">No engagement data for this period.</p>}
                        </div>
                    </AnalyticsPanel>
                </div>

                <AnalyticsPanel title="Detailed Reports">
                    <ReportsTable columns={data.reportColumns} rows={data.reportRows} />
                    <Pagination page={tablePage} pageSize={10} total={tableTotal} totalPages={tableTotalPages} onPageChange={setTablePage} />
                </AnalyticsPanel>
            </div>

            {exportError && <p role="alert" className="m-0 text-center font-lato text-sm text-red-600">{exportError}</p>}
            <div className="flex justify-center 1536:mt-[3px]">
                <button type="button" disabled={exporting || loading} onClick={handleExport} className="flex h-[54px] w-full cursor-pointer items-center justify-center gap-[11px] rounded-[15px] bg-biloxi-blue font-lato text-lg text-white transition-colors hover:bg-primaryBlueHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40 disabled:cursor-wait disabled:opacity-60 640:h-[60px] 640:w-[218px] 640:text-xl">
                    <img src={downloadIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5 brightness-0 invert" />
                    {exporting ? "Exporting…" : "Export Report"}
                </button>
            </div>
        </div>
    );
};

export default ReportsAnalytics;

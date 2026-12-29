import { useRef, useState } from "react";
import browseIcon from "../../../assets/icons/doctor/browse.svg";

import ReportCard from "../../../components/doctor/patients/ReportCard";

import { useQuery } from "@tanstack/react-query";
import apiClient from "../../../services/api/client";
import { authStore } from "../../../services/store/authStore";

//styling for the upload and report list panels.
const PANEL =
    "flex w-full min-w-0 flex-col items-center gap-[19px] rounded-2xl bg-himalayan-white px-2.5 py-5";

//styling for the panel headings.
const PANEL_TITLE =
    "flex min-h-[49px] w-full items-center justify-start px-2.5 font-poppins text-lg font-medium text-black 2xl:text-[20px]";

// Displays the Reports tab for the selected patient.
const Reports = ({ patientId }) => {
    const picker = useRef(null);
    const [selection, setSelection] = useState("");
    const [busy, setBusy] = useState(false);
    const path = "/api/doctor/patients/" + encodeURIComponent(patientId) + "/reports";
    const list = useQuery({
        queryKey: ["doctor", "reports", authStore.getSession()?.sessionId, patientId],
        queryFn: async ({ signal }) => (await apiClient.get(path, { signal })).data.data,
        retry: false,
        gcTime: 0,
    });
    const reports = (list.data || []).map(row => ({
        ...row, uploadedOn: new Date(row.uploaded_at).toLocaleDateString(),
        type: row.mime === "application/pdf" ? "PDF" : row.mime === "image/png" ? "PNG" : "JPG",
        status: "Uploaded",
    }));
    const change = async (request, message) => {
        setBusy(true);
        setSelection("");
        try {
            await request();
            const refreshed = await list.refetch();
            setSelection(refreshed.isError ? "Change saved. Reload to refresh the list." : message);
        } catch (error) {
            setSelection(error.response?.data?.message || "Could not update reports. Please try again.");
        } finally {
            setBusy(false);
        }
    };
    const selectFile = files => {
        if (busy || !files.length) return;
        const file = files[0];
        const count = files.length;
        picker.current.value = "";
        if (count !== 1 || !/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
            setSelection("Choose one PDF, JPG or PNG file up to 10 MB.");
            return;
        }
        change(() => apiClient.post(path, file, {
            headers: { "Content-Type": "application/octet-stream", "X-Report-Name": encodeURIComponent(file.name) },
        }), "Report uploaded.");
    };
    const remove = report => {
        if (window.confirm("Permanently delete " + report.name + " from this patient’s reports?")) {
            change(() => apiClient.delete(path + "/" + report.id), "Report deleted.");
        }
    };
    const open = async (report, download) => {
        const tab = download ? null : window.open("about:blank", "_blank");
        if (!download && !tab) return setSelection("Allow pop-ups to preview reports.");
        if (tab) tab.opener = null;
        try {
            const { data } = await apiClient.get(path + "/" + report.id, { responseType: "blob" });
            const url = URL.createObjectURL(data);
            setTimeout(() => URL.revokeObjectURL(url), 60000);
            if (tab) tab.location.replace(url);
            else {
                const link = document.createElement("a");
                link.href = url;
                link.download = report.name;
                link.click();
            }
        } catch {
            tab?.close();
            setSelection("Could not open this report.");
        }
    };
    return (
        // Displays the upload section and report list side by side on larger screens.
        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-2 2xl:gap-[30px]">

            <section className={PANEL} onDragOver={event => event.preventDefault()}
                onDrop={event => {
                    event.preventDefault();
                    selectFile(event.dataTransfer.files);
                }}>
                <h2 className={PANEL_TITLE}>Upload Section</h2>

                <div className="flex w-full max-w-[655px] flex-col items-center gap-6 rounded-[10px] bg-white px-4 py-8 sm:px-10 2xl:min-h-[353px] 2xl:justify-center 2xl:px-[100px] 2xl:py-10">

                    {/* Displays the browse/upload illustration. */}
                    <span className="flex h-[79px] w-[83px] items-center justify-center rounded-[4px] bg-ghost-blue">
                        <img
                            src={browseIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-[47px] w-[63px] object-contain"
                        />
                    </span>

                    {/* Instructions for uploading a report. */}
                    <p className="text-center font-poppins text-base text-dim-grey 2xl:text-[18px] 2xl:leading-[27px]">
                        Drag &amp; drop file here or Browse Files
                    </p>

                    <input hidden type="file" ref={picker} accept=".pdf,.jpg,.jpeg,.png"
                        onChange={event => selectFile(event.currentTarget.files)} />
                    <button
                        type="button"
                        disabled={busy} onClick={() => picker.current.click()}
                        className="flex h-[52px] w-full max-w-[220px] cursor-pointer items-center justify-center rounded-[14px] bg-soothing-baby-blue font-poppins text-lg text-royal-blue 2xl:h-[62px] 2xl:text-[20px]"
                    >
                        {busy ? "Updating…" : "Browse Files"}
                    </button>
                    {selection && <p role="status" className="max-w-full break-all text-center text-sm">{selection}</p>}

                    {/* Displays the supported file formats and maximum file size. */}
                    <p className="text-center font-poppins text-[13px] text-rainy-grey 2xl:text-[14px]">
                        PDF, JPG, PNG (Max. 10MB)
                    </p>
                </div>
            </section>

            {/* Displays the reports that are already available. */}
            <section className={`${PANEL} items-start`}>
                <h2 className={PANEL_TITLE}>Report list</h2>

                <div className="flex w-full min-w-0 flex-col gap-[17px]">
                    {/* Creates a ReportCard for every available report. */}
                    {list.isPending ? <p role="status">Loading reports…</p> : list.isError ? <button onClick={() => list.refetch()}>Could not load reports. Retry</button> : reports.length > 0 ? (
                        reports.map((report) => (
                            <ReportCard
                                key={report.id}
                                report={report}
                                onPreview={row => open(row, false)}
                                busy={busy}
                                onDelete={remove}
                                onDownload={row => open(row, true)}
                            />
                        ))
                    ) : (
                        // Displays a message when there are no reports.
                        <p className="py-10 text-center font-lato text-base text-dim-grey">
                            No reports uploaded yet.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Reports;

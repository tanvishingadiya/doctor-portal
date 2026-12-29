// -------------------------------------------------------- CSV text for the Export Report button ----------------------------------------------------//
// Pure helper: columns + rows in, CSV string out (the Actions column is skipped)
export const buildCsv = (columns = [], rows = []) => {
    const fields = columns.filter((column) => column?.key !== "actions");
    const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

    const header = fields.map((field) => quote(field?.label)).join(",");
    const lines = rows.map((row) => fields.map((field) => quote(row?.[field?.key])).join(","));

    return [header, ...lines].join("\n");
};

// -------------------------------------------------------- Row key ----------------------------------------------------//
// Row ids repeat across tabs, so the key also carries the tab name
export const getRowKey = (tab, row) => `${tab}-${row?.id}`;

// -------------------------------------------------------- Rows after Trigger Payout ----------------------------------------------------//
// A triggered row shows the changes from the tab config (triggerChanges)
export const getBillingRows = (table, tab, triggeredKeys = []) =>
    (table?.rows ?? []).map((row) => (triggeredKeys?.includes(getRowKey(tab, row)) ? { ...row, ...table?.triggerChanges } : row));

// -------------------------------------------------------- Card spacing ----------------------------------------------------//
// Figma: the card padding and gap change when a side panel is open
export const getCardSpacing = (activePanel) => {
    if (activePanel === "payout" || activePanel === "claim") return "1024:gap-8.5 1024:px-13 1024:py-8.25";
    if (activePanel) return "1024:gap-8.5 1024:px-13 1024:py-5.25";
    return "1024:gap-8.75 1024:px-11.75 1024:py-8.75";
};
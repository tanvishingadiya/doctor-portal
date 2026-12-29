// -------------------------------------------------------- All imports ----------------------------------------------------//
import Button from "../../common/Button";
import closeIcon from "../../../assets/icons/admin/close.svg";

// -------------------------------------------------------- Panels ----------------------------------------------------//
// One panel for two tabs: type = "payout" (Provider Payouts) or "claim" (Insurance Claims)
const payoutPanels = {
    payout: {
        title: "Payout Detail",
        fields: [
            { key: "provider", label: "Provider" },
            { key: "earnings", label: "Total Earnings" },
            { key: "pendingPayout", label: "Pending Payout" },
            { key: "amount", label: "Amount" },
            { key: "settlementStatus", label: "Status" },
        ],
    },
    claim: {
        title: "Insurance Claim Detail",
        fields: [
            { key: "claimNumber", label: "Claim ID" },
            { key: "claimStatus", label: "Status" },
            { key: "claimAmount", label: "Claim Amount" },
        ],
    },
};

const PayoutDetailPanel = ({ type = "payout", row, onClose, onTrigger, disabled = false }) => {
    // Title and labels of the chosen panel
    const { title, fields } = payoutPanels?.[type] ?? payoutPanels.payout;

    return (
        // Figma: 460px wide, padding 34px 18px, border 1px #C7CCD4. The button sits at the bottom
        <aside
            aria-label={title}
            className="flex w-full shrink-0 flex-col items-center justify-between gap-12 border border-ghost bg-white px-3 py-8.5 768:px-4.5 1024:-my-6 1024:-mr-9 1024:w-[34%] 1920:w-[29.5%]"
        >
            <div className="flex w-full flex-col items-center gap-8 1024:gap-14.25">
                {/* ----------------------------------------------- Title and close ----------------------------------------------- */}

                <div className="flex w-full items-center justify-between gap-2 768:gap-4">
                    {/* overflow-hidden lets the title shrink and wrap, so it never pushes the close button out */}
                    <h2 className="w-full overflow-hidden break-words font-lato text-lg font-semibold text-ink-black 768:text-xl 1024:text-[22px]">{title}</h2>

                    {/* Figma: 30px box with an 8.84px icon. shrink-0 keeps it from being squeezed on small screens */}
                    <button type="button" onClick={onClose} aria-label={`Close ${title}`} className="flex size-7.5 shrink-0 items-center justify-center transition-opacity hover:opacity-70">
                        <img src={closeIcon} alt="" aria-hidden="true" className="size-[20.84px] object-contain" />
                    </button>
                </div>

                {/* ----------------------------------------------- Details ----------------------------------------------- */}

                <dl className="flex w-full flex-col gap-3.75">
                    {fields?.map((field) => (
                        <div key={field?.key} className="flex w-full flex-col items-start gap-0.5 1024:flex-row 1024:gap-0">
                            <dt className="w-full font-poppins text-base text-black 1024:w-[38%] 1024:text-lg">{field?.label}:</dt>
                            <dd className="w-full break-words font-poppins text-lg font-medium text-black 1024:w-[62%] 1024:text-xl">{row?.[field?.key]}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            {/* ----------------------------------------------- Trigger Payout ----------------------------------------------- */}

            {/* Figma: 218px x 60px, #0077B6, radius 15px, Lato 20px white. On hover a light streak sweeps across it (not when disabled) */}
            <Button
                type="button"
                variant="primary"
                size="unstyled"
                shine
                onClick={onTrigger}
                disabled={disabled}
                className="whitespace-nowrap px-6 py-3.75 font-lato text-base font-normal! disabled:pointer-events-none 768:px-10.75 768:text-xl"
            >
                Trigger Payout
            </Button>
        </aside>
    );
};

export default PayoutDetailPanel;
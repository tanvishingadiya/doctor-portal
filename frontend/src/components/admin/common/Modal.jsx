import { useEffect } from "react";

// Centered dialog with dark backdrop. Closes on backdrop click and Escape.
const Modal = ({ open, onClose, children, className = "", label }) => {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose?.();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={label}
                onClick={(e) => e.stopPropagation()}
                className={`max-h-full w-full overflow-y-auto rounded-[12px] bg-white shadow-xl ${className}`}
            >
                {children}
            </div>
        </div>
    );
}

export default Modal

const Modal = ({ children, onClose, className = "" }) => {
    return (
        // Dark area: a click on it closes the popup
        <div className="fixed inset-0 z-60 flex w-full items-center justify-center bg-black/50 p-4" onClick={onClose}>
            {/* White card: stopPropagation keeps a click inside the card from closing the popup */}
            <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className={`w-full rounded-xl bg-white ${className}`}
            >
                {children}
            </div>
        </div>
    );
};

export default Modal;
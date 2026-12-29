// Shared shell of the doctor-portal popups: dark layer, white dialog, title, short text and
// an optional X button. The popup decides what goes inside (children).
// A click on the dark layer or the Escape key closes it.
// props: title, description (optional), onClose, showClose (X button, default false),
//        className (width of the dialog), children
import { useEffect, useId } from "react";
import closeIcon from "../../assets/icons/admin/close.svg";

// Look shared by the popups' labels, text boxes and buttons (from the Figma)
export const MODAL_LABEL = "font-poppins text-lg font-medium leading-[27px] text-charcoal-gray";
export const MODAL_TEXTAREA =
  "w-full min-w-0 resize-none rounded-md border border-blueberry-whip bg-dr-white px-3 py-2 font-lato text-sm text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul focus:ring-2 focus:ring-azul/20";
export const MODAL_ERROR = "m-0 font-lato text-sm text-red-500";
const MODAL_BUTTON =
  "min-h-11 cursor-pointer rounded-[14px] px-5 py-2.5 font-poppins text-base transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue disabled:cursor-not-allowed disabled:opacity-50";
export const MODAL_BUTTON_OUTLINE = `${MODAL_BUTTON} border border-blueberry-whip bg-white text-sambucus hover:bg-dr-white`;
export const MODAL_BUTTON_SOLID = `${MODAL_BUTTON} text-white hover:opacity-90`; // add a bg-* class

// Row of buttons: stacked on phones (main action on top), side by side from sm
export const ModalActions = ({ children }) => (
  <div className="flex flex-col-reverse justify-end gap-3 640:flex-row 640:gap-[18px]">{children}</div>
);

const Modal = ({ title, description, onClose, showClose = false, className = "max-w-[41.1875em]", children }) => {
  const titleId = useId();

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
    // onClose is a fresh function every render; the listener only needs to exist while the popup is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A click on the dark area closes the popup, a click inside the white box does not
  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={handleBackdropMouseDown}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`my-auto flex w-full flex-col gap-5 rounded-xl bg-white p-5 shadow-2xl 640:gap-6 640:p-10 ${className}`}
      >
        <header className="flex w-full items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="m-0 font-poppins text-xl font-medium leading-[30px] text-sambucus">
              {title}
            </h2>
            {description && <p className="m-0 mt-2 font-lato text-base leading-[22px] text-cool-gray">{description}</p>}
          </div>

          {showClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-dr-white"
            >
              <img src={closeIcon} alt="" aria-hidden="true" className="h-5 w-5" />
            </button>
          )}
        </header>

        {children}
      </section>
    </div>
  );
};

export default Modal;

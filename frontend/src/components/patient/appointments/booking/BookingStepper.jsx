/* Booking progress */
const BookingStepper = ({ steps, currentStep }) => {
  const currentIndex = steps.findIndex((step) => step.id === currentStep);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-3 bg-white py-5 sm:pl-5">
      {steps.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <div
            key={step.id}
            className={`flex items-center gap-3 ${index === 1 ? "sm:ml-6" : ""}`}
          >
            {/* Circle */}
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10 ${
                isDone
                  ? "bg-green-teal"
                  : isCurrent
                  ? "bg-dodger-blue"
                  : "border border-blueberry-whip bg-lilac-murmur"
              }`}
            >
            </span>

            {/* Step name */}
            <span
              className={`font-poppins text-[16px] leading-6 sm:text-[24px] sm:leading-9 ${
                isDone || isCurrent
                  ? "font-semibold text-sambucus"
                  : "font-medium text-santas-grey"
              }`}
            >
              {step.label}
            </span>

            {/* Connecting line uses the state of the next step */}
            {index < steps.length - 1 &&
              (() => {
                const nextIndex = index + 1;
                const nextIsDone = nextIndex < currentIndex;
                const nextIsCurrent = nextIndex === currentIndex;

                return (
                  <span
                    className={`hidden w-[72px] border-t sm:block ${
                      nextIsDone
                        ? "border-green-teal"
                        : nextIsCurrent
                        ? "border-dodger-blue"
                        : "border-lilac-murmur"
                    }`}
                  />
                );
              })()}
          </div>
        );
      })}
    </div>
  );
};

export default BookingStepper;
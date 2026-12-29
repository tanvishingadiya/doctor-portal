/* Appointment help box */

const HelpBox = ({ title, text, children, titleClassName = "text-appointment-requests" }) => (
  // Lavender panel around the cream box
  <section className="min-w-0 rounded-2xl bg-cloud-break p-3 420:p-4 640:p-5">
    {/* Cream box with a gold border */}
    <div className="flex flex-col items-end gap-[6px] rounded-[10px] border border-goldenrod bg-cream px-[31px] py-[17px]">
      <h3 className={`self-stretch font-poppins text-[18px] font-medium leading-[27px] ${titleClassName}`}>
        {title}
      </h3>

      <p className="self-stretch font-poppins text-[16px] font-normal leading-6 text-charcoal">
        {text}
      </p>

      <div className="mx-auto flex w-full flex-wrap items-start justify-center gap-[6px] 420:w-auto 640:mx-0 640:ml-auto 640:justify-start">{children}</div>
    </div>
  </section>
);

export default HelpBox;
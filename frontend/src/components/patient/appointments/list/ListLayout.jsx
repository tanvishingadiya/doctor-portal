/* Appointment list layout */

const ListLayout = ({ title, cards, children }) => (
  <div className="grid min-w-0 grid-cols-1 items-start gap-4 420:gap-5 640:gap-[29px] xl:grid-cols-[741fr_771fr]">
    {/* LEFT: lavender panel with the appointment cards */}
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl bg-cloud-break p-2 320:p-3 420:gap-4 640:gap-[17px] 640:px-[10px] 640:py-5">
      <h2 className="py-1 font-poppins text-[18px] font-medium leading-[27px] text-noble-black 420:text-[20px] 420:leading-[30px] 640:py-3">
        {title}
      </h2>

      <div className="flex min-w-0 flex-col gap-3 420:gap-4 640:gap-5">{cards}</div>
    </section>

    {/* RIGHT: Summary box + help box */}
    <aside className="flex min-w-0 flex-col gap-[30px]">{children}</aside>
  </div>
);

export default ListLayout;
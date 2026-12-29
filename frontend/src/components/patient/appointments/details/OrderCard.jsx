/* Medicine and lab order card */

const OrderCard = ({ title, titleClass, details, footer, footerClass, children }) => (
  <div className="flex w-full min-w-0 flex-col gap-[5px] rounded-[10px] border border-overcast-concrete bg-white px-4 py-4 sm:py-[18px] sm:pl-[31px] sm:pr-[18px]">
    <p className={`font-poppins text-[16px] font-medium leading-6 sm:text-[18px] sm:leading-[27px] ${titleClass}`}>
      {title}
    </p>

    <div className="flex flex-wrap gap-x-[22px] gap-y-1">
      {details.map((text) => (
        <p key={text} className="font-poppins text-[14px] font-normal leading-6 text-black sm:text-[16px]">
          {text}
        </p>
      ))}
    </div>

    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <p className={`font-poppins text-[16px] font-medium leading-6 sm:text-[18px] sm:leading-[27px] ${footerClass}`}>
        {footer}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-2">{children}</div>
    </div>
  </div>
);

export default OrderCard;
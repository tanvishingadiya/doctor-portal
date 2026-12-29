import warningIcon from "../../../assets/icons/doctor/request_warning.svg";

const LicenseNotice = () => (
    <div
        role="note"
        className="flex gap-3 rounded-[14px] border-l-[3px] border-bicycle-yellow bg-glamour-white px-3 py-4 640:gap-8 640:px-4 640:py-5 1024:min-h-[191px]"
    >
        <img src={warningIcon} alt="" aria-hidden="true" className="h-8 w-8 shrink-0" />

        <div className="flex w-full flex-col gap-3 640:gap-8">
            <h2 className="m-0 font-poppins text-lg font-medium text-korichnewyi-brown 640:text-xl">
                License Verification Required:
            </h2>
            <p className="m-0 font-lato text-base text-burnt-amber 640:text-lg">
                Providers can accept appointments only from patients located in states where
                the provider holds an active license.
            </p>
        </div>
    </div>
);

export default LicenseNotice;

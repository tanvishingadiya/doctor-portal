
import { Link } from "react-router-dom";

import plusIcon from "../../../assets/icons/doctor/plus1.svg";

// Actions performed in the Schedule toolbar.
const ScheduleToolbar = ({ view = "weekly" }) => {

    // Checks whether Weekly View is currently active.
    const isWeekly = view === "weekly";

    // Common styling for Weekly and Monthly View buttons.
    const viewButtonStyle =
        "box-border flex h-[52px] w-full min-w-0 cursor-pointer items-center justify-center whitespace-nowrap !rounded-[14px] !border !border-bellflower-blue !p-0 !font-poppins !text-[13px] !font-medium !leading-[24px] min-[384px]:w-[127px] min-[384px]:!text-[16px]";

    // Styling for the active view.
    const activeButtonStyle = "!bg-ice-cold-stare !text-black";

    // Styling for the inactive view.
    const inactiveButtonStyle =
        "!bg-white !text-black hover:!bg-slate-50";

    return (
        <div className="flex flex-col gap-3 min-[384px]:flex-row min-[384px]:flex-wrap min-[384px]:items-center min-[384px]:justify-between">

            {/* Weekly and Monthly View tabs */}
            <div className="grid min-w-0 grid-cols-2 items-center gap-2 min-[384px]:flex min-[384px]:flex-wrap min-[384px]:gap-3 2xl:gap-4">

                {/* Navigates to Weekly View */}
                <Link
                    to="/doctor/schedule"
                    aria-current={isWeekly ? "page" : undefined}
                    className={`${viewButtonStyle} ${isWeekly
                            ? activeButtonStyle
                            : inactiveButtonStyle
                        }`}
                >
                    Weekly View
                </Link>

                {/* Navigates to Monthly View */}
                <Link
                    to="/doctor/schedule/monthly"
                    aria-current={!isWeekly ? "page" : undefined}
                    className={`${viewButtonStyle} min-[384px]:!w-[134px] ${!isWeekly
                            ? activeButtonStyle
                            : inactiveButtonStyle
                        }`}
                >
                    Monthly View
                </Link>
            </div>

            {/* Schedule action buttons */}
            <div className="grid min-w-0 grid-cols-2 items-center gap-2 min-[384px]:flex min-[384px]:flex-wrap min-[384px]:gap-3 2xl:gap-[19px]">

                {/* Navigates to Block Time page */}
                <Link
                    to="/doctor/schedule/block-time"
                    className="box-border flex h-[52px] w-full min-w-0 cursor-pointer items-center justify-center whitespace-nowrap !rounded-[14px] !border !border-bellflower-blue !bg-white !p-0 !font-poppins !text-[13px] !font-medium !leading-[24px] !text-black transition-colors hover:!bg-slate-50 min-[384px]:w-[114px] min-[384px]:!text-[16px]"
                >
                    Block Time
                </Link>

                {/* Navigates to Add Availability page */}
                <Link
                    to="/doctor/schedule/add-availability"
                    className="box-border flex h-[58px] w-full min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap !rounded-[14px] !border !border-bellflower-blue !bg-biloxi-blue !p-0 !font-poppins !text-[12px] !font-medium !leading-[30px] !text-white transition-colors hover:!bg-primaryBlueHover min-[384px]:w-[212px] min-[384px]:gap-2.5 min-[384px]:!text-[20px]"
                >
                    <img
                        src={plusIcon}
                        alt=""
                        aria-hidden="true"
                        className="h-[15px] w-[15px] shrink-0 min-[384px]:h-[19px] min-[384px]:w-[19px]"
                    />
                    Add Availability
                </Link>
            </div>
        </div>
    );
};

export default ScheduleToolbar;

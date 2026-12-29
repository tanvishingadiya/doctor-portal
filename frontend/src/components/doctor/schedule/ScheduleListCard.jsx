
import Button from "../../common/Button";
import plusIcon from "../../../assets/icons/doctor/plus1.svg";

// Reusable card for displaying Exceptions and Recurring Schedule.
const ScheduleListCard = ({ title, buttonLabel, rows, onAdd }) => {
    // Identify which card is being displayed.
    const isException = buttonLabel === "Add Exception";

    // Match the left and right spacing specified in Figma.
    // Both margins are included when calculating the list width.
    const listPosition = isException
        ? "2xl:ml-[45px] 2xl:mr-[52px] 2xl:w-[calc(100%_-_97px)]"
        : "2xl:ml-[51px] 2xl:mr-[46px] 2xl:w-[calc(100%_-_97px)]";

    // Set the list height according to the Figma design.
    const listHeight = isException
        ? "2xl:h-[178px]"
        : "2xl:h-[138px]";

    return (
        // Main card container.
        <section className="box-border w-full min-w-0 rounded-2xl bg-himalayan-white px-3 py-4 sm:px-5 2xl:min-h-[320px] 2xl:px-0 2xl:pb-[30px] 2xl:pt-[15px]">

            {/* Card heading and Add button. */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 2xl:mb-[21px] 2xl:ml-[51px] 2xl:mr-[27px]">

                {/* Card heading uses Poppins font. */}
                <h2 className="font-poppins text-lg font-medium leading-7 text-black 2xl:text-[20px] 2xl:leading-[30px]">
                    {title}
                </h2>

                {/* Add button with Figma dimensions and styling. */}
                <Button
                    variant="unstyled"
                    size="unstyled"
                    onClick={onAdd}
                    className={`flex h-[52px] shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap !rounded-[14px] !border !border-bellflower-blue !bg-biloxi-blue !px-3 !py-2.5 !font-poppins !text-base !font-medium !leading-none !text-white transition-colors hover:!bg-primaryBlueHover sm:!p-[14px] sm:!text-lg 2xl:!h-[58px] 2xl:!gap-[10px] 2xl:!px-[14px] 2xl:!py-[14px] 2xl:!text-[20px] 2xl:!leading-[30px] ${
                        isException
                            ? "2xl:!w-[197px]"
                            : "2xl:!w-[145px]"
                    }`}
                >
                    <img
                        src={plusIcon}
                        alt=""
                        aria-hidden="true"
                        className="h-[19px] w-[19px] shrink-0"
                    />
                    {buttonLabel}
                </Button>
            </div>

            {/* Complete bordered container for schedule data. */}
            <div
                className={`box-border flex w-full min-w-0 max-w-[666px] flex-col gap-[10px] overflow-auto rounded-[14px] border border-solid border-bellflower-blue bg-white p-[14px] ${listPosition} ${listHeight}`}
            >
                {rows.length === 0 && <p className="text-sm text-dim-grey">No saved rules.</p>}
                {rows.map(([left, right], index) => (
                    // Keep every data row inside the bordered container.
                    <div
                        key={`${left}-${right}-${index}`}
                        className="grid h-[30px] w-full min-w-0 flex-none grid-cols-[45%_minmax(0,1fr)] items-center border-b border-solid border-coconut-white font-lato text-sm leading-[19px] text-black last:border-b-0 sm:text-base 2xl:text-[16px]"
                    >
                        {/* Date or recurring day column. */}
                        <span className="min-w-0 truncate pr-2">
                            {left}
                        </span>

                        {/* Exception or recurring schedule description. */}
                        <span className="min-w-0 truncate">
                            {right}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ScheduleListCard;

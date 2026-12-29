import Button from "../../common/Button";
const DoctorProgressCard = ({
    doctorName = "Dr.Aman Joshi",
    progress = 70, // mock value for now
}) => {
    return (
        <div className="rounded-xl bg-white p-3 shadow-sm 1024:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    {/* Swap this circle for an <img> from src/assets/images when you have the photo */}
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-200 font-poppins text-[clamp(12px,0.85vw,14px)] font-semibold text-dimgray">
                        AJ
                    </div>
                    <span className="font-poppins font-medium text-charcoal text-
[clamp(14px,1vw,18px)]">
                        {doctorName}
                    </span>
                </div>
                <Button
                    shine
                    size="lg"
                    className="min-h-12 rounded-xl text-[clamp(18px,1vw,20px)]"
                >
                    Complete Now
                </Button>
            </div>
            <p className="mt-3 text-right font-poppins text-royal-indigo text-[clamp(10px,0.75vw,12px)]">
                {progress}% Complete
            </p>
            <div className="mt-1 h-2 w-full rounded-full bg-gray-200">
                <div
                    className="h-2 rounded-full bg-byzantine-night-blue"
                    style={{ width: `${progress}%` }}
                />
            </div>
            <p className="mt-3 rounded-lg bg-insignia-white px-2 py-2 font-poppins text-cerulean-blue
text-[clamp(10px,0.75vw,12px)]">
                Complete your health profile to improve consultation accuracy.
            </p>
        </div>
    );
};
export default DoctorProgressCard;
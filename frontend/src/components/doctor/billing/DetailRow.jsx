// Reusable row for displaying a label and its corresponding value.
const DetailRow = ({ label, children }) => (
    <div className="flex min-h-[89px] flex-col justify-center gap-3 border-b border-bellflower-blue px-5 py-[15px] last:border-b-0 2xl:gap-[18px]">

        {/* Displays the field name, such as Patient Name or Invoice ID. */}
        <p className="font-lato text-base font-medium text-dim-grey 2xl:text-[18px]">
            {label}
        </p>

        {/* Displays the value or any custom content passed as children. */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-[18px] gap-y-2 font-lato text-base text-black">
            {children}
        </div>
    </div>
);

export default DetailRow;
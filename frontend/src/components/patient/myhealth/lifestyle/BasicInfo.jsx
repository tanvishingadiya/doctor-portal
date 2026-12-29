const BasicInfo = ({ height, weight }) => {
    return (
        <section className="rounded-2xl bg-white p-3 1024:p-4">
            <h2 className="font-poppins text-[clamp(14px,1.1vw,20px)] font-semibold text-gray900">Basic Info</h2>
            <div className="mt-4 flex flex-wrap gap-3">
                <span className="rounded-xl border border-gray-200 px-3 py-3 font-poppins text-
[clamp(12px,0.95vw,16px)] text-blue-600">
                    Height : {height}
                </span>
                <span className="rounded-xl border border-gray-200 px-3 py-3 font-poppins text-
[clamp(12px,0.95vw,16px)] text-blue-600">
                    Weight : {weight}
                </span>
            </div>
        </section>
    );
};
export default BasicInfo;
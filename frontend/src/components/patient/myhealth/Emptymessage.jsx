// Red outlined box used when a toggle is set to "No".
// Example: <EmptyMessage>No Allergies reported.</EmptyMessage>
const EmptyMessage = ({ children }) => {
    return (
        <div className="mt-4 flex min-h-14 items-center justify-center rounded-xl border borderred-300 bg-white px-3 py-3 text-center font-poppins text-red-600 text-
[clamp(18px,1vw,20px)]">
            {children}
        </div>
    );
};
export default EmptyMessage;
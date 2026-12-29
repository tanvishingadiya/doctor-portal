import emptyImage from "../../../assets/images/doctor/empty_state.png";


const EmptyState = ({ message, className = "" }) => {
    return (
        <div className={`flex flex-col items-center justify-center gap-2 px-4 py-16 text-center ${className}`}>
            <img src={emptyImage} alt="" className="h-auto w-[200px] max-w-full object-contain" />
            <p className="m-0 font-poppins text-lg text-dim-grey">{message}</p>
        </div>
    );
};

export default EmptyState;

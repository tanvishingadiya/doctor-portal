import doctorAvatar from "../../../assets/images/doctor/patient_shakshi_soni.png";

const ProviderIdentity = ({ provider }) => (
    // Avatar 40px, 16px gap. Name and status are 16px / 19px like the Patients table, so the row is the same height
    <div className="flex items-center gap-4">
        <img
            src={provider?.photo ?? doctorAvatar}
            alt=""
            className="aspect-square w-10 shrink-0 rounded-full object-cover"
        />

        <div>
            {/* Name */}
            <p className="font-lato text-[16px] leading-[19px] text-dim-grey">
                {provider?.name}
            </p>
            {/* Active status: green when active, red when inactive */}
            <p className={`font-lato text-[16px] leading-[19px] ${provider?.active ? "text-kelly-green" : "text-haemoglobin-red"}`}>
                • {provider?.active ? "Active now" : "Inactive"}
            </p>
        </div>
    </div>
);

export default ProviderIdentity;
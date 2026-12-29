//imports
import ContactCard from "../../../components/doctor/patients/ContactCard";


//mian view
const ContactInformation = ({ patient }) => {
    //each card with its info row
    return (
        <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:gap-x-[26px]">
            {[
                ["Patient Contact Details", [
                    ["Phone Number", patient.phone || "—", "call"],
                    ["Email Address", patient.email || "—", "mail"],
                    ["Address", [patient.full_address, patient.location_state || patient.state, patient.zipcode, patient.country].filter((value) => value && value !== "—").join(", ") || "Not recorded", "location"],
                ]],
                ["Emergency Contact", [["Contact Name", patient.emergency_contact_name || "Not recorded"], ["Phone Number", patient.emergency_contact_number || "Not recorded"]]],
                ["Insurance", [["Coverage", patient.has_insurance === true ? "Active" : patient.has_insurance === false ? "Not covered" : "Not recorded"]]],
            ].map(([title, rows]) => (
                <div
                    key={title}
                    className="w-full min-w-0"
                >
                    <ContactCard title={title} rows={rows} />
                </div>
            ))}
        </div>
    );
};

export default ContactInformation;

import { useState } from "react";

const fields = [
    { name: "medicationName", label: "Medication Name", placeholder: "Medication Name" },
    { name: "dosage", label: "Dosage", placeholder: "Dosage" },
    { name: "frequency", label: "Frequency", placeholder: "Frequency" },
    { name: "prescribedBy", label: "Prescribed By", placeholder: "Prescribed By" },
];

const MedicationForm = () => {
    const [values, setValues] = useState({
        medicationName: "",
        dosage: "",
        frequency: "",
        prescribedBy: "",
    });

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    return (
        <div className="mt-3 space-y-3">
            {fields.map((field) => (
                <div key={field.name}>
                    <label className="mb-1 block text-[clamp(12px,0.95vw,18px)] font-poppins text-gray-800">{field.label}</label>
                    <input
                        type="text"
                        name={field.name}
                        value={values[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className="w-full min-h-14 rounded-lg border border-gray-400 bg-white px-3 py-2.5 font-poppins text-[clamp(12px,2vw,16px)] outline-none placeholder:text-gray-500 focus:border-blue-500"
                    />
                </div>
            ))}
        </div>
    );
};

export default MedicationForm;
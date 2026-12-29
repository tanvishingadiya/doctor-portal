import { useState } from "react";
const inputClass =
    "w-full rounded-lg border border-gray-400 bg-white px-3 py-2.5 text-[clamp(12px,2vw,16px)] font-poppins outline-none placeholder:text-gray-500 focus:border-blue-500";
const fields = [
    {
        name: "procedureName",
        label: "Procedure Name",
        placeholder: "Procedure Name",
    },
    {
        name: "date",
        label: "Date",
        placeholder: "Date",
    },
    {
        name: "provider",
        label: "Hospital / Provider",
        placeholder: "Hospital / Provider",
    },
    {
        name: "notes",
        label: "Notes",
        placeholder: "Surgery was successful, no complications",
        multiline: true,
    },
];
const SurgeryForm = () => {
    const [values, setValues] = useState({
        procedureName: "",
        date: "",
        provider: "",
        notes: "",
    });
    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };
    return (
        <div className="mt-3 space-y-3">
            {fields.map((field) => (
                <div key={field.name}>
                    <label className="mb-1 block text-[clamp(12px,0.95vw,18px)] font-poppins text-gray-800">
                        {field.label}
                    </label>
                    {field.multiline ? (
                        <textarea
                            name={field.name}
                            rows={3}
                            value={values[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            className={inputClass}
                            style={{ resize: "none" }}
                        />
                    ) : (
                        <input
                            type="text"
                            name={field.name}
                            value={values[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            className={inputClass}
                        />
                    )}
                </div>
            ))}
        </div>
    );
};
export default SurgeryForm;
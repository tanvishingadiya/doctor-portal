
import { useState } from "react";

const inputClass =
  "w-full min-h-14  resize-none rounded-lg border border-gray-400 bg-white px-3 py-2.5 text-[clamp(12px,2vw,16px)] font-poppins outline-none placeholder:text-gray-500 focus:border-blue-500";

const fields = [
  { name: "allergyName", label: "Allergy Name", placeholder: "Allergy Name" },
  { name: "severity", label: "Severity", placeholder: "Severity" },
  {
    name: "notes",
    label: "Notes",
    placeholder: "Severe reaction to peanuts, causes breathing issue",
    multiline: true,
  },
];

const AllergyForm = () => {
  const [values, setValues] = useState({
    allergyName: "",
    severity: "",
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

export default AllergyForm;

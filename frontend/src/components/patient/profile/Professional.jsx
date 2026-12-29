import { Field, ErrorMessage } from "formik";
import { professionalFields } from "../../../data/patient/profiledata.js";
import caretDown from "../../../assets/icons/doctor/caret_down.svg";

// Classes used again and again (written once)
const labelClass = "font-lato text-lg font-medium text-black";
const inputClass = "h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-3 font-lato text-base text-black outline-none placeholder:text-rainy-grey focus:border-biloxi-blue";
const errorClass = "font-lato text-sm text-red";

// Card 2: Professional Details
const Professional = () => {
  return (
    <section className="w-full rounded-2xl bg-himalayan-white px-4 pb-8 sm:px-8">
      {/* Card title */}
      <div className="flex h-[74px] items-center border-b border-dim-grey">
        <h2 className="font-poppins text-xl font-medium text-black">Professional Details</h2>
      </div>

      <div className="flex flex-col gap-[22px] pt-8">
        {professionalFields.map((item) => (
          <div key={item.name} className="flex flex-col gap-1">
            <label htmlFor={item.name} className={labelClass}>
              {item.label} {item.required && <span className="text-red">*</span>}
            </label>

            {item.options ? (
              /* Dropdown */
              <div className="relative">
                <Field as="select" id={item.name} name={item.name} className={`${inputClass} appearance-none pr-16`}>
                  <option value="">{item.placeholder}</option>
                  {item.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Field>

                {/* Arrow box on the right side */}
                <div className="pointer-events-none absolute right-0 top-0 flex h-[54px] w-[57px] items-center justify-center rounded-r-[10px] border-l-[0.5px] border-overcast-concrete">
                  <img src={caretDown} alt="" className="h-6 w-6" />
                </div>
              </div>
            ) : (
              /* Normal input */
              <Field
                id={item.name}
                name={item.name}
                type={item.type ?? "text"}
                placeholder={item.placeholder}
                className={inputClass}
              />
            )}

            {/* Error message from Yup */}
            <ErrorMessage name={item.name} component="div" className={errorClass} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Professional;
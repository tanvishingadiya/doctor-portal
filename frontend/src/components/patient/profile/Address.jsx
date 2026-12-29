import { Field, ErrorMessage } from "formik";
import { addressFields, insuranceOptions } from "../../../data/patient/profiledata";

// Text fields of this card (insurance radio and service key are below)
const textFields = addressFields.filter((item) => item.type === "text");
// Classes used again and again (written once)
const labelClass = "font-lato text-lg font-medium text-black";
const inputClass = "h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-3 font-lato text-base text-black outline-none placeholder:text-rainy-grey focus:border-biloxi-blue";
const errorClass = "font-lato text-sm text-red";

// Card 3: Address & Health Information (Save button is also here)
const Address = () => {
  return (
    <section className="w-full rounded-2xl bg-himalayan-white px-4 pb-8 sm:px-8">
      {/* Card title */}
      <div className="flex h-[74px] items-center border-b border-dim-grey">
        <h2 className="font-poppins text-xl font-medium text-black">Address &amp; Health Information</h2>
      </div>

      <div className="flex flex-col gap-[22px] pt-8">
        {/* Address, zipcode, location */}
        {textFields.map((item) => (
          <div key={item.name} className="flex flex-col gap-1">
            <label htmlFor={item.name} className={labelClass}>
              {item.label} <span className="text-red">*</span>
            </label>
            <Field id={item.name} name={item.name} placeholder={item.placeholder} className={inputClass} />
            <ErrorMessage name={item.name} component="div" className={errorClass} />
          </div>
        ))}

        {/* Health Insurance Status (radio buttons) */}
        <div className="flex flex-col gap-4">
          <p className={labelClass}>
            Health Insurance Status <span className="text-red">*</span>
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {insuranceOptions.map((item) => (
              <label key={item.value} className="flex cursor-pointer items-center gap-3 font-lato text-base text-black">
                <Field type="radio" name="insuranceStatus" value={item.value} className="h-[22px] w-[22px] accent-biloxi-blue" />
                {item.label}
              </label>
            ))}
          </div>

          <ErrorMessage name="insuranceStatus" component="div" className={errorClass} />
        </div>

        {/* Service Key (not required) */}
        <div className="flex flex-col gap-1">
          <label htmlFor="serviceKey" className={labelClass}>
            Service Key
          </label>
          <Field
            as="textarea"
            id="serviceKey"
            name="serviceKey"
            rows={2}
            placeholder="Enter service key if you have one"
            className={`${inputClass} h-auto min-h-[70px] py-3`}
          />
        </div>

        {/* Submit runs Yup validation first, then handleSubmit of Profile.jsx */}
        <button
          type="submit"
          className="mx-auto mt-2 h-[60px] w-full rounded-[15px] bg-biloxi-blue font-lato text-xl text-white hover:opacity-90 sm:w-[218px]"
        >
          Save Changes
        </button>
      </div>
    </section>
  );
};

export default Address;
// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Field, ErrorMessage } from "formik";

const AuthInput = ({ label, name, type = "text", placeholder }) => {
  return (
    <div className="flex w-full flex-col gap-1">
      {/* ----------------------------------------------- Label ----------------------------------------------- */}

      {label && (
        <label htmlFor={name} className="font-poppins text-[17px] font-medium text-black 768:text-[19px] 1024:text-[22px]">
          {label}
        </label>
      )}

      {/* ----------------------------------------------- Input and error ----------------------------------------------- */}

      <Field
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-4 py-2.75 text-[15px] text-black outline-none transition-colors placeholder:text-overcast-concrete focus:border-tomato-bisque 768:py-3.25 1024:px-4.5 1024:py-3.5 1024:text-base"
      />
      <ErrorMessage name={name} component="p" className="font-lato text-sm text-whero-red" />
    </div>
  );
};

export default AuthInput;
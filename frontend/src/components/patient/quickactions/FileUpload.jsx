import { ErrorMessage, Field } from "formik";
import cloudIcon from "../../../assets/icons/patient/cloud_icon.svg";

// Show the selected file and update it through Formik.
const FileUpload = ({ name }) => (
  <Field name={name}>
    {({ field, form }) => (
      <div className="flex min-w-0 flex-col gap-[19px] rounded-[16px] bg-himalayan-white px-[10px] py-[20px] lg:min-h-[517px]">
        <h3 className="flex min-h-[49px] items-center px-[10px] font-poppins text-[20px] leading-[30px] font-medium text-black">
          Upload Section
        </h3>

        <label
          htmlFor={name}
          className="mx-auto flex min-h-[374.625px] w-full max-w-[655px] cursor-pointer flex-col items-center justify-center gap-[28px] rounded-[10px] bg-white px-[clamp(12px,5vw,100px)] py-[40px] text-center lg:px-[100px]"
        >
          <span className="rounded-[4px] bg-ghost-blue px-[10px] py-[16px]">
            <span
              aria-hidden="true"
              className="block h-[65.625px] w-[87.49px] shrink-0 bg-biloxi-blue"
              style={{
                mask: `url("${cloudIcon}") center / 100% 100% no-repeat`,
                WebkitMask: `url("${cloudIcon}") center / 100% 100% no-repeat`,
              }}
            />
          </span>

          <span className="font-poppins text-[16px] leading-[30px] text-dim-grey lg:text-[20px]">
            {form.values?.[name]?.name || "Drag & drop file here or Browse Files"}
          </span>

          <span className="inline-flex max-w-full items-center justify-center rounded-[14px] bg-soothing-baby-blue px-[clamp(12px,4vw,50px)] py-[16px] font-poppins text-[18px] leading-[30px] font-normal whitespace-nowrap text-azul lg:text-[20px]">
            Browse Files
          </span>

          <span className="font-poppins text-[14px] leading-[21px] text-rainy-grey">
            PDF, JPG, PNG (Max. 10MB)
          </span>

          <input
            {...field}
            id={name}
            name={name}
            type="file"
            value={undefined}
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(event) => form.setFieldValue(name, event.currentTarget.files?.[0] ?? null)}
            onBlur={(event) => {
              field.onBlur(event);
              form.setFieldTouched(name, true);
            }}
            className="sr-only"
          />
        </label>

        <ErrorMessage name={name} component="p" className="font-lato text-sm text-red" />
      </div>
    )}
  </Field>
);

export default FileUpload;

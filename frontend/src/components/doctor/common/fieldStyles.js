/**
 * Class strings for Formik <label> / <Field> / <ErrorMessage> in the doctor
 * portal forms (Prescriptions). Plain strings, not components: every form
 * writes the `<Field>` tag itself and just reuses the look from here.
 */
const FIELD_BASE =
    "w-full min-w-0 rounded-[10px] border border-ground-truth bg-white px-4 font-poppins text-sm text-black caret-black outline-none transition placeholder:text-wild-dove focus:border-biloxi-blue focus:ring-2 focus:ring-biloxi-blue/20";

export const FIELD_GROUP = "flex min-w-0 flex-col gap-2";
export const FIELD_LABEL = "font-poppins text-base text-black";
export const FIELD_INPUT = `h-[52px] ${FIELD_BASE}`;
export const FIELD_TEXTAREA = `resize-none py-3 ${FIELD_BASE}`;
export const FIELD_ERROR = "m-0 font-lato text-xs text-red-arremer";

// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import AdminButton from "../common/AdminButton";

const inputClass
    =
    "h-[38px] w-full rounded-[9px] border border-palladium bg-white px-3 font-lato text-[14px] text-black outline-none placeholder:italic placeholder:text-cool-gray focus:border-cornflower-blue 1024:h-[44px] 1024:text-[16px]";
const feeConfigurationSchema = Yup.object({
    baseFee: Yup.string()
        .matches(/^\d*$/, "Only numbers are allowed")
        .required("Base consultation fee is required"),
    commission: Yup.string()
        .matches(/^\d*$/, "Only numbers are allowed")
        .required("Platform commission is required"),
    currency: Yup.string()
        .required("Currency is required"),
});
// --------------------------------------------------------- Fee Configuration Card --------------------------------------------------------- //
const FeeConfiguration = ({ onSave }) => {
    return (
        <Formik
            initialValues={{
                baseFee: "",
                commission: "",
                currency: "",
            }}
            validationSchema={feeConfigurationSchema}
            onSubmit={(values) => {
                onSave(values);
            }}
        >
            <Form className="contents">
                <section className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-himalayan-white p-5 1024:min-h-[520px] 1024:gap-[22px] 1024:p-[34px] 1024:rounded-[16px]">
                    <h2 className="font-poppins text-[18px] font-medium text-black">
                        Fee Configuration
                    </h2>

                    {/* Capture the base fee, platform commission, and currency settings. */}
                    <label className="flex flex-col gap-1 font-lato text-[14px] text-black 1024:text-[16px]">
                        Base Consultation Fee
                        <Field
                            type="text"
                            name="baseFee"
                            inputMode="numeric"
                            placeholder="₹500"
                            className={inputClass}
                        />
                        <ErrorMessage
                            name="baseFee"
                            component="span"
                            className="font-lato text-[12px] text-whero-red"
                        />
                    </label>

                    <label className="flex flex-col gap-1 font-lato text-[14px] text-black 1024:text-[16px]">
                        Platform Commission(%)
                        <Field
                            type="text"
                            name="commission"
                            inputMode="numeric"
                            placeholder="10%"
                            className={inputClass}
                        />
                        <ErrorMessage
                            name="commission"
                            component="span"
                            className="font-lato text-[12px] text-whero-red"
                        />
                    </label>

                    <label className="flex flex-col gap-1 font-lato text-[14px] text-black 1024:text-[16px]">
                        Currency
                        <Field
                            type="text"
                            name="currency"
                            placeholder="Compliance Admin"
                            className={inputClass}
                        />
                        <ErrorMessage
                            name="currency"
                            component="span"
                            className="font-lato text-[12px] text-whero-red"
                        />
                    </label>

                    <AdminButton
                        type="submit"
                        radius="md"
                        className="!h-[42px] !w-[160px] !px-4 !text-[14px] 1024:!h-[56px] 1024:!w-[210px] 1024:!text-[16px]"
                    >
                        Save Changes
                    </AdminButton>
                </section>
            </Form>
        </Formik>
    );
};

export default FeeConfiguration;

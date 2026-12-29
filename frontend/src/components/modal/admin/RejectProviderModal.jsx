
import { ErrorMessage, Field, Form, Formik } from "formik";
import Modal from "./Modal";
import { rejectProviderInitialValues } from "../../../formik/initialValues/admin.initialvalues";
import { rejectProviderSchema } from "../../../formik/validationSchema/admin.validation";
import closeIcon from "../../../assets/icons/admin/close.svg";

// Reject Provider action configuration
export const rejectProviderAction = {
    label: "Reject",
    modal: "reject",
    style: "border-lightish-green",
};

const RejectProviderModal = ({ onClose, onSubmit }) => {
    return (
        <Modal onClose={onClose} className="p-4 768:w-[80%] 768:p-8 1024:w-[45%] 1024:p-10 1920:w-[41.25%]">
            <Formik initialValues={rejectProviderInitialValues} validationSchema={rejectProviderSchema} onSubmit={onSubmit}>
                <Form noValidate className="flex w-full flex-col gap-6 1024:gap-10.5">
                    <div className="flex w-full flex-col gap-6 1024:gap-9">
                        <div className="flex w-full flex-col gap-3 1024:gap-4.5">
                            <div className="flex w-full items-center justify-between gap-2.5">
                                <h2 className="font-lato text-2xl font-medium text-black 1024:text-[32px] 1024:leading-[38px]">
                                    Reject Provider
                                </h2>
                                <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 transition-opacity hover:opacity-80">
                                    <img src={closeIcon} alt="" aria-hidden="true" className="size-6 object-contain" />
                                </button>
                            </div>

                            <p className="font-lato text-base font-medium text-armoury 1024:text-[20px] 1024:leading-[24px]">
                                Send a message to inform the provider the reason for their Rejection
                            </p>
                        </div>

                        <div className="flex w-full flex-col gap-1.5">
                            <Field
                                as="textarea"
                                name="reason"
                                rows={4}
                                placeholder="Type your message here..."
                                className="w-full resize-none rounded-xl border border-overcast-concrete bg-white pb-1 pl-6.75 pr-6.75 pt-2.75 font-lato text-base text-black outline-none placeholder:text-overcast-concrete 1024:text-[22px] 1024:leading-[26px]"
                            />
                            <ErrorMessage name="reason" component="p" className="font-poppins text-sm text-red" />
                        </div>
                    </div>

                    <div className="flex w-full flex-wrap items-center justify-end gap-4.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-[10px] border border-glossy-grey bg-lilac-murmur px-5 py-2.25 font-poppins text-base font-medium text-charcoal-gray transition-opacity hover:opacity-80 1024:text-[20px] 1024:leading-[30px]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="rounded-[10px] border border-transparent bg-whero-red px-5 py-2.25 font-poppins text-base font-medium text-white transition-opacity hover:opacity-80 1024:text-[20px] 1024:leading-[30px]"
                        >
                            Reject Provider
                        </button>
                    </div>
                </Form>
            </Formik>
        </Modal>
    );
};

export default RejectProviderModal;

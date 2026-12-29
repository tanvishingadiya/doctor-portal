import { Formik, Form, Field, ErrorMessage } from "formik";
import closeIcon from "../../../assets/icons/admin/close.svg";
import { adminUserFields, adminRoles, adminUserInitialValues } from "../../../data/admin/AdminUsersData";
import { addAdminUserSchema } from "../../../formik/validationSchema/admin.validation";

const AddAdminUserModal = ({ onClose, onSubmit }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="relative w-full rounded-xl bg-white p-5 768:w-[70%] 768:p-10 1024:w-[50%] 1920:w-[41.3%]">
                {/* ----------------------------------------------- Heading and close ----------------------------------------------- */}

                <img src={closeIcon} alt="Close" onClick={() => onClose?.()} className="absolute right-5 top-5 size-6 cursor-pointer hover:opacity-70 768:right-10 768:top-11.75" />

                <div className="flex w-full flex-col gap-4.5">
                    <h2 className="font-lato text-2xl font-bold text-black 768:text-[32px] 768:leading-[38px]">Add Admin User</h2>
                    <p className="font-lato text-sm italic text-cool-gray 768:text-lg 768:leading-[22px]">Create a new admin account and assign a role</p>
                </div>

                {/* ----------------------------------------------- Form ----------------------------------------------- */}

                <Formik initialValues={adminUserInitialValues} validationSchema={addAdminUserSchema} onSubmit={(values) => onSubmit?.(values)}>
                    {({ handleSubmit }) => (
                        <Form onSubmit={handleSubmit} className="mt-5 flex w-full flex-col gap-5 768:mt-8.75 768:gap-8.75">
                            {/* Full name and email */}
                            {adminUserFields?.map((field) => (
                                <div key={field?.name} className="flex w-full flex-col gap-3.25">
                                    <label htmlFor={field?.name} className="font-lato text-sm italic text-cool-gray 768:text-lg 768:leading-[22px]">
                                        {field?.label}
                                    </label>
                                    <Field
                                        id={field?.name}
                                        name={field?.name}
                                        type={field?.type}
                                        placeholder={field?.placeholder}
                                        className="w-full rounded-xl border border-iron-grey bg-white px-4 py-2.5 font-lato text-sm italic text-cool-gray outline-none placeholder:font-lato placeholder:italic placeholder:text-cool-gray 768:px-6.75 768:text-lg 768:leading-[22px]"
                                    />
                                    <ErrorMessage name={field?.name} component="p" className="font-lato text-sm text-whero-red" />
                                </div>
                            ))}

                            {/* Assign role */}
                            <div className="flex w-full flex-col gap-3.25">
                                <label htmlFor="role" className="font-lato text-sm italic text-cool-gray 768:text-lg 768:leading-[22px]">
                                    Assign Role
                                </label>
                                <div className="relative w-full">
                                    <Field
                                        as="select"
                                        id="role"
                                        name="role"
                                        className="w-full cursor-pointer appearance-none rounded-xl border border-iron-grey bg-white px-4 py-2.5 font-lato text-sm italic text-cool-gray outline-none 768:px-6.75 768:text-lg 768:leading-[22px]"
                                    >
                                        {adminRoles?.map((role) => (
                                            <option key={role} value={role}>
                                                {role}
                                            </option>
                                        ))}
                                    </Field>
                                    <svg className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-black 768:right-5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                        <path d="M3 6L8 11L13 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <ErrorMessage name="role" component="p" className="font-lato text-sm text-whero-red" />
                            </div>

                            {/* Note */}
                            <div className="flex w-full flex-col gap-3.25">
                                <label htmlFor="note" className="font-lato text-sm italic text-cool-gray 768:text-lg 768:leading-[22px]">
                                    Note:
                                </label>
                                <Field
                                    as="textarea"
                                    id="note"
                                    name="note"
                                    rows={3}
                                    placeholder="Description"
                                    className="w-full resize-none rounded-xl border border-iron-grey bg-white px-4 py-2.5 font-lato text-sm italic text-cool-gray outline-none placeholder:font-lato placeholder:italic placeholder:text-cool-gray 768:px-6.75 768:text-lg 768:leading-[22px]"
                                />
                            </div>

                            {/* ----------------------------------------------- Buttons ----------------------------------------------- */}

                            <div className="flex w-full items-start justify-end gap-4.5">
                                <button
                                    type="button"
                                    onClick={() => onClose?.()}
                                    className="cursor-pointer rounded-[10px] border border-blueberry-whip bg-white px-5 py-2.25 font-poppins text-base font-medium text-black hover:opacity-80 768:text-xl 768:leading-[30px]"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="cursor-pointer rounded-[10px] bg-biloxi-blue px-5 py-2.5 font-poppins text-base font-medium text-white hover:opacity-80 768:text-xl 768:leading-[30px]"
                                >
                                    Create User
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
};

export default AddAdminUserModal;
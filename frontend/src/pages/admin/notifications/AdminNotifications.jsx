
// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import Button from "../../../components/common/Button";
import NotificationCard from "../../../components/admin/notifications/NotificationCard";
import SendNotificationModal from "../../../components/modal/admin/SendNotificationModal";
import { notificationHistory, notificationInitialValues } from "../../../data/admin/NotificationsData";
import { validateNotification } from "../../../utils/admin/notifications";
import bgUnionIcon from "../../../assets/icons/support/bgunion_icon.svg";
import bgBellIcon from "../../../assets/icons/support/bgbell_icon.svg";

//  radio options of the form, and the colours of the history cards
// value = saved in formik, label = text shown, card = background + border of the history card, pill = colour of the audience pill
const audienceOptions = [
    { value: "all", label: "All Users", card: "border-solar-plexus-chakra bg-still-morning", pill: "bg-solar-plexus-chakra" },
    { value: "providers", label: "Providers", card: "border-dodger-blue bg-pie-in-the-sky", pill: "bg-dodger-blue" },
    { value: "patients", label: "Patients", card: "border-island-green bg-soft-petals", pill: "bg-island-green" },
    { value: "region", label: "Specific Region", card: "border-amour bg-misty-rose", pill: "bg-amour" },
];

// Shared classes so the card and field sizes stay consistent
// Below 420px the cards stack. From 420px they sit side by side, each taking half
const cardClass = "flex min-w-0 flex-col gap-6 overflow-hidden rounded-2xl bg-himalayan-white p-4 420:flex-1 420:basis-0 420:p-3 640:p-4 768:p-5 1280:p-8";
const inputClass =
    "w-full min-w-0 rounded-[10px] border border-santas-grey bg-white px-4 py-3 font-poppins text-sm text-ink-black outline-none placeholder:text-santas-grey focus:border-biloxi-blue 420:px-3 640:px-4";
const errorClass = "font-poppins text-sm text-whero-red";

const AdminNotifications = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//

    // The form's resetForm waiting for the confirm pop up (null = pop up closed)
    const [pending, setPending] = useState(null);

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Send Notification button of the form: opens the confirm pop up
    const handleSubmit = (values, { resetForm }) => setPending({ resetForm });

    // Confirm in the pop up: only clears the form and closes the pop up, nothing is added to the history
    const handleConfirm = () => {
        pending?.resetForm();
        setPending(null);
    };

    return (
        <div className="flex w-full flex-col gap-5 420:flex-row">
            {/* ----------------------------------------------- New Notification ----------------------------------------------- */}

            <section className={`${cardClass} 420:self-start`}>
                <h2 className="font-poppins text-lg font-medium text-ink-black 1024:text-[22px]">New Notification</h2>

                <Formik initialValues={notificationInitialValues} validate={validateNotification} onSubmit={handleSubmit}>
                    {({ handleSubmit: submitForm }) => (
                        <Form onSubmit={submitForm} className="flex w-full flex-col gap-6">
                            <div className="flex w-full flex-col gap-2">
                                <label htmlFor="title" className="font-poppins text-base font-medium text-ink-black">
                                    Notification Title
                                </label>
                                <Field id="title" name="title" placeholder="Enter title" className={inputClass} />
                                <ErrorMessage name="title" component="p" className={errorClass} />
                            </div>

                            <fieldset className="flex w-full flex-col gap-2">
                                <legend className="mb-2 font-poppins text-base font-medium text-ink-black">Target Audience</legend>
                                {audienceOptions?.map(({ value, label }) => (
                                    <label key={value} className="flex w-fit cursor-pointer items-center gap-3 font-poppins text-sm text-ink-black">
                                        <Field type="radio" name="audience" value={value} className="size-4 shrink-0 cursor-pointer accent-biloxi-blue" />
                                        {label}
                                    </label>
                                ))}
                            </fieldset>

                            <div className="flex w-full flex-col gap-2">
                                <label htmlFor="message" className="font-poppins text-base font-medium text-ink-black">
                                    Message
                                </label>
                                <Field as="textarea" id="message" name="message" rows={3} placeholder="Enter notification message" className={`${inputClass} resize-none`} />
                                <ErrorMessage name="message" component="p" className={errorClass} />
                            </div>

                            <Button
                                type="submit"
                                variant="unstyled"
                                size="unstyled"
                                className="w-fit max-w-full rounded-[15px] bg-biloxi-blue px-4 py-3 font-poppins text-base font-normal text-white 420:px-3 420:py-2.5 420:text-sm 640:px-4 640:py-3 640:text-base 768:px-6.5 768:py-3.75 768:text-xl"
                            >
                                Send Notification
                            </Button>
                        </Form>
                    )}
                </Formik>
            </section>

            {/* ----------------------------------------------- Notification History ----------------------------------------------- */}

            <section className={`${cardClass} 1280:pb-24`}>
                <h2 className="font-poppins text-lg font-medium text-ink-black 1024:text-xl">Notification History</h2>

                {notificationHistory?.length > 0 ? (
                    <ul className="flex w-full flex-col gap-7">
                        {notificationHistory?.map((notification) => (
                            <NotificationCard
                                key={notification?.id}
                                notification={notification}
                                audienceOptions={audienceOptions}
                            />
                        ))}
                    </ul>
                ) : (
                    // Empty state
                    <div className="flex w-full flex-1 flex-col items-center justify-center gap-6 py-16">
                        <div className="relative flex w-[60%] items-center justify-center">
                            <img src={bgUnionIcon} alt="" aria-hidden="true" className="w-full object-contain" />
                            <img src={bgBellIcon} alt="No notifications" className="absolute w-[46%] object-contain" />
                        </div>

                        <p className="text-center font-poppins text-base font-medium text-ink-black">
                            No Notifications Yet.
                            <br />
                            Send A Notification Now
                        </p>
                    </div>
                )}
            </section>

            {/* ----------------------------------------------- Confirm pop up ----------------------------------------------- */}

            {pending && <SendNotificationModal onCancel={() => setPending(null)} onConfirm={handleConfirm} />}
        </div>
    );
};

export default AdminNotifications;

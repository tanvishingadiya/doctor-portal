// -------------------------------------------------------- Notification form validation ----------------------------------------------------//
// Returns an object with one message per empty field. An empty object means the form is valid
export const validateNotification = (values) => {
    const errors = {};

    if (!values?.title?.trim()) errors.title = "Title is required";
    if (!values?.message?.trim()) errors.message = "Message is required";

    return errors;
};
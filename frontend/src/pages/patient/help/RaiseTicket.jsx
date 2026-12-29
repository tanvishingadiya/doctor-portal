
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState } from "react";
import { Link } from "react-router-dom";
import { ErrorMessage, Field, Form, Formik } from "formik";

import Button from "../../../components/common/Button";

import { raiseTicketInitialValues } from "../../../formik/initialValues/RaiseTicket.initialvalues";
import { raiseTicketValidationSchema } from "../../../formik/validationSchema/RaiseTicket.validation";
import { ticketStatusData } from "../../../data/patient/helpData";

import backIcon from "../../../assets/icons/patient/back_button.svg";
import downIcon from "../../../assets/icons/patient/down_icon.svg";

const ticketCategories = [
  "Appointment Issue",
  "Technical Issue",
  "Payment / Billing Issue",
  "Insurance Issue",
  "Records Issue",
  "Other",
];

const contactMethods = ["Email", "SMS", "In-app"];

const textFields = [
  {
    name: "subject",
    label: "Subject",
    placeholder: "Briefly describe your issue",
    padding: "px-[13px] py-[12px]",
  },
  {
    name: "description",
    label: "Description",
    placeholder: "Explain your issue in detail",
    padding: "px-[14px] py-[14px]",
  },
];

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Common layout for form fields.
const fieldGroupClass = "flex w-full min-w-0 flex-col gap-2.5";

// Common styling for subject and description fields.
const textAreaClass = "w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white font-lato font-normal text-[14px] sm:text-[16px] text-dim-grey";

// Common styling for form action buttons.
const actionButtonClass = "inline-flex w-full sm:w-[40%] xl:w-[16%] h-[48px] sm:h-[54px] xl:h-[60px] items-center justify-center rounded-[15px]! px-[16px] font-lato font-normal! text-[16px] sm:text-[18px] xl:text-[20px] leading-[1.5] cursor-pointer";

// Common text styling for ticket status details.
const statusTextClass = "min-w-0 break-words font-poppins font-normal text-[16px] sm:text-[20px] leading-[1.5]";

// Fixed form choices and field presentation for the ticket form.
// -------------------------------------------------------- Raise Ticket Component -------------------------------------------------------- //
const RaiseTicket = () => {
  // Track which screen is currently displayed.
  const [screen, setScreen] = useState("form");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  return (
    <main className="w-full min-w-0 bg-white px-[14px] py-[20px] lg:px-[20px] lg:py-[30px]">

      {/* -------------------------------------------------------- Back Navigation -------------------------------------------------------- */}
      {/* Go to Help from the form or return to the form from other screens. */}
      <div className="mb-[30px] flex justify-end">
        {screen === "form" ? (
          <Link
            to="/patient/help"
            className="inline-flex items-center justify-center gap-[9px] font-lato text-[16px] sm:text-[18px] leading-[22px] text-azul cursor-pointer"
          >
            <img
              src={backIcon}
              alt=""
              className="h-[20px] w-[20px] sm:h-[24px] sm:w-[24px] object-contain"
            />
            Back
          </Link>
        ) : (
          <Button
            type="button"
            variant="unstyled"
            size="unstyled"
            onClick={() => setScreen("form")}
            className="inline-flex items-center justify-center gap-[9px] font-lato font-normal! text-[16px] sm:text-[18px] text-azul cursor-pointer"
          >
            <img
              src={backIcon}
              alt=""
              className="h-[20px] w-[20px] sm:h-[24px] sm:w-[24px] object-contain"
            />
            Back
          </Button>
        )}
      </div>

      {/* -------------------------------------------------------- Raise Ticket Section -------------------------------------------------------- */}
      {/* Display the ticket form, success message, or ticket status. */}
      <section
        className="flex w-full min-w-0 flex-col gap-[17px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]"
      >
        <h2 className="font-poppins font-medium text-[18px] sm:text-[20px] leading-[30px] text-black">
          Raise a Ticket
        </h2>

        {/* -------------------------------------------------------- Submission Confirmation -------------------------------------------------------- */}
        {/* Show the success message when the form is submitted. */}
        {screen === "success" && (
          <div
            role="status"
            className="flex min-h-[240px] w-full min-w-0 flex-col items-center justify-center gap-[18px] rounded-[16px] border-[3px] border-liberty-green bg-pistachio-mist px-[20px] py-[40px] text-center sm:min-h-[315px]"
          >
            <h3 className="min-w-0 break-words font-poppins font-medium text-[24px] sm:text-[32px] lg:text-[40px] leading-[1.4] text-liberty-green">
              Ticket submitted successful !!
            </h3>

            <p className="min-w-0 break-words font-poppins font-normal text-[18px] sm:text-[24px] lg:text-[32px] leading-[1.4] text-liberty-green">
              We will get back to you within 24 hours.
            </p>
          </div>
        )}

        {/* -------------------------------------------------------- Ticket Status -------------------------------------------------------- */}
        {/* Show ticket details from the predefined data. */}
        {screen === "status" && (
          <div className="flex w-full min-w-0 flex-col justify-between gap-[25px] rounded-[22px] border border-electric-sapphire bg-white px-[18px] py-[20px] sm:min-h-[348px] sm:px-[38px]">
            <h3 className="font-poppins font-medium text-[20px] sm:text-[24px] text-black">
              {ticketStatusData.category}
            </h3>

            <p className={`${statusTextClass} text-emerald-leaf`}>
              {ticketStatusData.subject}
            </p>

            <p className={`${statusTextClass} text-charcoal-slate`}>
              Status: <span className="text-sunset-tangerine">{ticketStatusData.status}</span>
            </p>

            <p className={`${statusTextClass} text-charcoal-slate`}>
              Ticket ID: <span className="text-vivid-azure">{ticketStatusData.ticketId}</span>
            </p>

            <p className={`${statusTextClass} text-charcoal-slate`}>
              Created: <span className="text-black">{ticketStatusData.created}</span>
            </p>
          </div>
        )}

        {/* -------------------------------------------------------- Ticket Form -------------------------------------------------------- */}
        {/* Use Formik to manage the ticket form and submission. */}
        {screen === "form" && (
          <Formik
            initialValues={raiseTicketInitialValues}
            validationSchema={raiseTicketValidationSchema}
            onSubmit={() => setScreen("success")}
          >
            <Form noValidate className="flex w-full min-w-0 flex-col gap-[24px] sm:gap-[32px] rounded-[16px] bg-white px-[14px] py-[20px] sm:px-[10px] sm:py-[30px]">

              <div className="mx-auto flex w-full min-w-0 lg:w-[92%] flex-col gap-[20px] sm:gap-[32px]">

                {/* -------------------------------------------------------- Category Dropdown -------------------------------------------------------- */}
                {/* Choose a category from the available ticket options. */}
                <div className={fieldGroupClass}>
                  <label htmlFor="category" className="font-poppins text-[16px] sm:text-[18px] leading-[27px] text-black">
                    Category
                  </label>

                  <Field name="category">
                    {({ field, form }) => (
                      <div className="relative w-full min-w-0">
                        <Button
                          type="button"
                          variant="unstyled"
                          size="unstyled"
                          aria-expanded={isCategoryOpen}
                          onClick={() => setIsCategoryOpen((isOpen) => !isOpen)}
                          className="relative flex h-[50px] w-full min-w-0 cursor-pointer items-center rounded-[12px] border border-overcast-concrete bg-white pl-[16px] pr-[56px] text-left font-poppins text-[14px] text-dove-grey outline-none sm:h-[54px] sm:pl-[26px] sm:text-[16px]"
                        >
                          <span>{field.value || "Select Category"}</span>
                          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center border-l border-overcast-concrete px-[12px] sm:px-[15px]">
                            <img src={downIcon} alt="" className="h-[16px] w-[16px] object-contain sm:h-[20px] sm:w-[20px]" />
                          </span>
                        </Button>
                        {isCategoryOpen && (
                          <div className="absolute right-[-6.5%] top-full z-40 mt-2 w-max max-w-full bg-white">
                            {ticketCategories.map((category) => (
                              <button
                                key={category}
                                type="button"
                                onClick={() => {
                                  form.setFieldValue(field.name, category);
                                  form.setFieldTouched(field.name, true);
                                  setIsCategoryOpen(false);
                                }}
                                className="block w-full cursor-pointer px-[12px] py-[7px] text-left font-poppins text-[16px] text-black"
                              >
                                {category}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </Field>
                  <ErrorMessage name="category" component="p" className="font-lato text-sm text-red" />
                </div>

                {/* -------------------------------------------------------- Subject and Description -------------------------------------------------------- */}
                {/* Capture the ticket subject and issue description. */}
                {textFields.map(({ name, label, placeholder, padding }) => (
                  <div key={name} className={fieldGroupClass}>
                    <label htmlFor={name} className="font-poppins font-medium text-[16px] sm:text-[18px] leading-[27px] text-black">
                      {label}
                    </label>
                    <Field
                      as={name === "description" ? "textarea" : "input"}
                      id={name}
                      name={name}
                      type={name === "subject" ? "text" : undefined}
                      placeholder={placeholder}
                      className={`${textAreaClass} ${padding} ${name === "description" ? "min-h-[90px] sm:min-h-[106px] resize-y" : "min-h-[54px]"} outline-none focus:border-azul`}
                    />
                    <ErrorMessage name={name} component="p" className="font-lato text-sm text-red" />
                  </div>
                ))}

                {/* -------------------------------------------------------- Contact Method -------------------------------------------------------- */}
                {/* Display the available contact methods . */}
                <div className="flex w-full min-w-0 flex-col gap-[16px]">
                  <p className="font-poppins text-[16px] sm:text-[18px] leading-[27px] text-black">
                    Contact Method
                  </p>

                  <div className="flex flex-wrap items-center gap-[15px] sm:gap-[20px]">
                    {contactMethods.map((method) => (
                      <label
                        key={method}
                        className="inline-flex cursor-pointer items-center gap-[10px] sm:gap-[15px] font-poppins text-[14px] sm:text-[16px] text-overcast-concrete"
                      >
                        <Field type="radio" name="contactMethod" value={method} className="aspect-square w-[clamp(22px,2.5vw,25px)] shrink-0 accent-azul" />
                        {method}
                      </label>
                    ))}
                  </div>
                  <ErrorMessage name="contactMethod" component="p" className="font-lato text-sm text-red" />
                </div>
              </div>

              {/* -------------------------------------------------------- Form Actions -------------------------------------------------------- */}
              {/* Submit shows the success screen; View Status shows ticket details. */}
              <div className="flex w-full min-w-0 flex-wrap items-center justify-center gap-[12px] sm:gap-[22px]">
                <Button
                  type="submit"
                  variant="unstyled"
                  size="unstyled"
                  shine
                  className={`${actionButtonClass} bg-biloxi-blue text-white hover:bg-pontoon`}
                >
                  Submit
                </Button>

                <Button
                  type="button"
                  variant="unstyled"
                  size="unstyled"
                  onClick={() => setScreen("status")}
                  className={`${actionButtonClass} border border-biloxi-blue bg-white text-biloxi-blue hover:bg-ghost-blue`}
                >
                  View Status
                </Button>
              </div>
            </Form>
          </Formik>
        )}
      </section>
    </main>
  );
};

export default RaiseTicket;

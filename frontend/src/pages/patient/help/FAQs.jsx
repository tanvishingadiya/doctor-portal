
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Button from "../../../components/common/Button";


import backIcon from "../../../assets/icons/patient/back_button.svg";
import downArrowIcon from "../../../assets/icons/patient/downarrow.svg";
import searchIcon from "../../../assets/icons/doctor/search.svg";

const faqCategories = [
  {
    id: "appointments",
    title: "Appointments & Consultations",
    description: "Booking, rescheduling, cancellations",
  },
  {
    id: "payments",
    title: "Payments & Billing",
    description: "Charges, refunds, invoices",
  },
  {
    id: "insurance",
    title: "Insurance",
    description: "Claims, coverage, approvals",
  },
  {
    id: "records",
    title: "Records & Reports",
    description: "Medical records, downloads",
  },
  {
    id: "devices",
    title: "Devices & Measurements",
    description: "Sync issues, tracking data",
  },
  {
    id: "privacy",
    title: "Privacy & Security",
    description: "Data safety, permissions",
  },
  {
    id: "account",
    title: "Account & Login",
    description: "Login, password, profile",
  },
];

const faqQuestions = {
  "Appointments & Consultations": [
    {
      id: "book",
      question: "How do I book an appointment?",
      answer:
        "Go to the Appointments section, select a doctor, choose a time slot, and confirm your booking.",
    },
    {
      id: "change",
      question: "How can I cancel or reschedule?",
      answer:
        "Open your appointment details. If cancellation or rescheduling is available, select the relevant option and follow the instructions.",
    },
    {
      id: "payment",
      question: "Why was my payment declined?",
      answer:
        "A payment can fail because of bank authorization, insufficient funds, or a connection issue. Check the payment status before trying again.",
    },
    {
      id: "join",
      question: "How do I join my online consultation?",
      answer:
        "Open your scheduled appointment and use the Join Consultation option when it becomes available.",
    },
  ],

  "Payments & Billing": [
    {
      id: "payment-failed",
      question: "What should I do if my payment fails?",
      answer:
        "Check your payment status and bank notification before attempting another payment. Contact support if money was deducted without confirmation.",
    },
    {
      id: "refund",
      question: "How do I request a refund?",
      answer:
        "Open the relevant payment or appointment and check the available refund options. Refund eligibility depends on the applicable policy.",
    },
    {
      id: "invoice",
      question: "Where can I find my payment invoice?",
      answer:
        "Check your Payments or Billing section for transaction details and any available invoices.",
    },
  ],

  Insurance: [
    {
      id: "coverage",
      question: "How can I check my insurance coverage?",
      answer:
        "Review the coverage information shown in your insurance section or contact your insurance provider for confirmation.",
    },
    {
      id: "claims",
      question: "How do I check the status of a claim?",
      answer:
        "Check the claims area if it is available in your account, or contact your insurance provider using your claim reference.",
    },
    {
      id: "approval",
      question: "Why is my insurance approval pending?",
      answer:
        "Approval can depend on the insurer's verification process. Check the claim status for updates or contact the provider.",
    },
  ],

  "Records & Reports": [
    {
      id: "records",
      question: "Where can I view my medical records?",
      answer:
        "Open the Records section to see any consultation notes, prescriptions, lab orders, and reports available to your account.",
    },
    {
      id: "download",
      question: "How do I download a medical report?",
      answer:
        "Find the report in Records and select its download option if available.",
    },
    {
      id: "missing",
      question: "What if my report is missing?",
      answer:
        "Confirm that the report has been issued and is associated with the correct account, then contact support if it is still missing.",
    },
  ],

  "Devices & Measurements": [
    {
      id: "connect",
      question: "How can I connect a health device?",
      answer:
        "Open the Devices section and follow the supported device connection instructions.",
    },
    {
      id: "sync",
      question: "Why are my measurements not syncing?",
      answer:
        "Check your device connection and permissions, then try syncing again.",
    },
    {
      id: "edit",
      question: "Can I correct an incorrect measurement?",
      answer:
        "Review the measurement details for an edit or remove option. Availability depends on the device and application settings.",
    },
  ],

  "Privacy & Security": [
    {
      id: "privacy",
      question: "How is my personal information protected?",
      answer:
        "Please review the application's Privacy Policy for details about data handling, access, and protection.",
    },
    {
      id: "sessions",
      question: "What should I do if I notice suspicious account activity?",
      answer:
        "Change your password if possible and contact support promptly to report the activity.",
    },
    {
      id: "permissions",
      question: "How do I manage access permissions?",
      answer:
        "Check the privacy and account settings for available access and permission controls.",
    },
  ],

  "Account & Login": [
    {
      id: "password",
      question: "How can I reset my password?",
      answer:
        "Use the Forgot Password option on the login screen and follow the account verification instructions.",
    },
    {
      id: "login",
      question: "Why can't I log in?",
      answer:
        "Check your login details and internet connection. Use password recovery if needed.",
    },
    {
      id: "profile",
      question: "How do I update my profile?",
      answer:
        "Open your Profile or Account Settings and edit the fields that are available to change.",
    },
  ],

  Other: [
    {
      id: "support",
      question: "How can I contact support?",
      answer:
        "Open the Help section and select Raise a Ticket, Chat Support, or Contact Us.",
    },
    {
      id: "ticket",
      question: "How can I report a technical issue?",
      answer:
        "Use Raise a Ticket to describe the issue and provide relevant details.",
    },
    {
      id: "updates",
      question: "Where can I find updates about my request?",
      answer:
        "Check the support status area if it is available for your request, or follow up with the support team.",
    },
  ],
};

const appointmentQuestionIds = ["book", "change", "payment", "join"];

// -------------------------------------------------------- FAQs Component -------------------------------------------------------- //
const FAQs = ({ onCategorySelect }) => {
  const navigate = useNavigate();

  // Track the appointment section and the currently open question.
  const [showAppointments, setShowAppointments] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  // Get only the appointment questions with matching IDs.
  const appointmentQuestions = (
    faqQuestions["Appointments & Consultations"] ?? []
  ).filter((faq) => appointmentQuestionIds.includes(faq.id));

  return (
    <main className="w-full min-w-0 bg-white px-[14px] py-[20px] lg:px-[20px] lg:py-[30px]">

      {/* -------------------------------------------------------- Back Navigation -------------------------------------------------------- */}
      {/* Go back to the Help page. */}
      <div className="mb-[30px] flex justify-end">
        <Button
          type="button"
          variant="unstyled"
          size="unstyled"
          onClick={() => navigate("/patient/help")}
          className="inline-flex items-center justify-center gap-[9px] font-lato font-normal! text-[16px] sm:text-[18px] leading-[22px] text-azul cursor-pointer focus-visible:outline-2 focus-visible:outline-azul"
        >
          <img
            src={backIcon}
            alt=""
            className="block h-[24px] shrink-0 object-contain"
          />
          Back
        </Button>
      </div>

      {/* -------------------------------------------------------- FAQs Section -------------------------------------------------------- */}
      {/* Display the FAQs heading and categories. */}
      <section
        aria-labelledby="faqs-heading"
        className="flex w-full min-w-0 flex-col gap-[17px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]"
      >
        <h2
          id="faqs-heading"
          className="font-poppins font-medium text-[18px] sm:text-[20px] leading-[30px] text-black"
        >
          FAQs
        </h2>

        {/* -------------------------------------------------------- FAQ Categories -------------------------------------------------------- */}
        {/* Display all FAQ categories from the data file. */}
        <div className="flex w-full min-w-0 flex-col gap-[20px] rounded-[16px] bg-white p-[12px] sm:p-[20px]">
          {faqCategories.map((category) => (
            <div
              key={category.id}
              className="flex w-full min-w-0 flex-col gap-[20px]"
            >
              {/* Open appointment questions or select another category. */}
              <button
                type="button"
                onClick={() => {
                  if (category.id === "appointments") {
                    setShowAppointments(!showAppointments);
                    setExpandedQuestion(null);
                  } else {
                    setShowAppointments(false);
                    onCategorySelect?.(category.id);
                  }
                }}
                aria-expanded={
                  category.id === "appointments" ? showAppointments : undefined
                }
                className="flex min-h-[80px] w-full min-w-0 flex-col items-start justify-center gap-[5px] rounded-[10px] border border-azure-blue bg-moon-white px-[16px] py-[14px] text-left cursor-pointer sm:min-h-[92px] sm:pl-[31px] sm:pr-[18px] sm:py-[18px] focus-visible:outline-2 focus-visible:outline-azul"
              >
                <span className="min-w-0 break-words font-poppins font-medium text-[15px] sm:text-[18px] leading-[1.5] text-charcoal-slate">
                  {category.title}
                </span>

                <span className="min-w-0 break-words font-poppins font-normal text-[13px] sm:text-[16px] leading-[1.5] text-dim-grey">
                  {category.description}
                </span>
              </button>

              {/* -------------------------------------------------------- Appointment Questions -------------------------------------------------------- */}
              {/* Show appointment FAQs only when the category is open. */}
              {category.id === "appointments" && showAppointments && (
                <section
                  aria-label="Appointments and Consultations FAQs"
                  className="flex w-full min-w-0 flex-col gap-[24px] rounded-[10px] bg-wash-me px-[14px] py-[24px] sm:gap-[32px] sm:px-[25px] sm:py-[30px]"
                >
                  <h3 className="min-w-0 break-words font-poppins font-medium text-[17px] sm:text-[20px] leading-[1.5] text-black">
                    Appointments &amp; Consultations
                  </h3>

                  {/* Show the search bar design . */}
                  <div className="flex h-[54px] w-full min-w-0 items-center gap-[10px] rounded-[10px] border border-overcast-concrete bg-white px-[14px] cursor-pointer">
                    <img
                      src={searchIcon}
                      alt=""
                      className="block h-[20px] shrink-0 object-contain"
                    />
                    <span className="font-poppins font-normal text-[14px] sm:text-[16px] text-dim-grey">
                      Search help articles...
                    </span>
                  </div>

                  {/* -------------------------------------------------------- FAQ Question List -------------------------------------------------------- */}
                  {/* Display the appointment questions from the data file. */}
                  <div className="w-full min-w-0 overflow-hidden rounded-[8px] bg-white xl:max-h-[272px] xl:overflow-y-auto">
                    {appointmentQuestions.map((faq) => {
                      // Check whether this question is currently open.
                      const isOpen = expandedQuestion === faq.id;

                    
                      const canExpand = faq.id === "book";

                      return (
                        <div
                          key={faq.id}
                          className="border-b border-overcast-concrete last:border-b-0"
                        >
                          {/* Show a clickable button for the booking question. */}
                          {canExpand ? (
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={`faq-answer-${faq.id}`}
                              onClick={() =>
                                setExpandedQuestion(isOpen ? null : faq.id)
                              }
                              className="flex min-h-[60px] w-full min-w-0 items-center justify-between gap-[15px] px-[16px] py-[14px] sm:px-[30px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-azul"
                            >
                              <span className="min-w-0 flex-1 break-words font-poppins font-normal text-[14px] sm:text-[18px] leading-[1.5] text-black">
                                {faq.question}
                              </span>

                              <img
                                src={downArrowIcon}
                                alt=""
                                className={`block h-[20px] shrink-0 object-contain transition-transform duration-200 ${
                                  isOpen ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          ) : (
                            /* Show other questions . */
                            <div className="flex min-h-[60px] w-full min-w-0 items-center justify-between gap-[15px] px-[16px] py-[14px] sm:px-[30px]">
                              <span className="min-w-0 flex-1 break-words font-poppins font-normal text-[14px] sm:text-[18px] leading-[1.5] text-black">
                                {faq.question}
                              </span>

                              <img
                                src={downArrowIcon}
                                alt=""
                                className="block h-[20px] shrink-0 object-contain"
                              />
                            </div>
                          )}

                          {/* -------------------------------------------------------- FAQ Answer -------------------------------------------------------- */}
                          {/* Show the answer when the booking question is open. */}
                          {canExpand && isOpen && (
                            <div
                              id={`faq-answer-${faq.id}`}
                              className="flex min-w-0 flex-col gap-[12px] border-t border-overcast-concrete px-[16px] py-[18px] sm:px-[30px]"
                            >
                              <p className="min-w-0 break-words font-poppins font-normal text-[14px] sm:text-[18px] leading-[1.6] text-black">
                                A: {faq.answer}
                              </p>

                              {/* Open the Raise a Ticket page for more help. */}
                              <div className="flex justify-end">
                                <Link
                                  to="/patient/help/raise-ticket"
                                  className="rounded-[10px] bg-venetian-nights px-[20px] py-[12px] font-lato text-[15px] sm:text-[18px] text-white cursor-pointer hover:opacity-90"
                                >
                                  Still need help?
                                </Link>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default FAQs;

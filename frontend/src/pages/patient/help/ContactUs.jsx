
 // -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { Link } from "react-router-dom";


// Import icons used in the Contact Us page.
import emailSupportIcon from "../../../assets/icons/patient/emailsupport.svg";
import callUsIcon from "../../../assets/icons/patient/contactus_icon.svg";
import chatSupportIcon from "../../../assets/icons/patient/chatsupport.svg";
import backIcon from "../../../assets/icons/patient/back_button.svg";

const contactInformation = {
  email: "support@healthapp.com",
  phone: "+91 98765 43210",
  workingHours: "Mon – Sat: 9:00 AM – 6:00 PM",
  sundayHours: "Sunday: Closed",
  responseMessage: "We typically respond within 24 hours.",
};

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Define the shared layout, padding, and shadow for all support cards.
const cardClass =
  "relative flex w-full min-w-0 flex-col rounded-[10px] px-[16px] pt-[58px] pb-[24px] shadow-support-card sm:flex-1 sm:max-w-[420px] sm:px-[8px] sm:pt-[48px] sm:pb-[18px] md:px-[16px] md:pt-[58px] md:pb-[24px] xl:pl-[12px] xl:pr-[12px] 2xl:pl-[21px] 2xl:pr-[36px]";

// Define the white content area inside each support card.
const cardContentClass =
  "relative flex min-h-[143px] min-w-0 flex-col gap-[8px] rounded-[18px] bg-white px-[20px] pt-[40px] pb-[29px] ring-1 ring-inset sm:min-h-[128px] sm:gap-[6px] sm:px-[12px] sm:pt-[34px] sm:pb-[18px] md:min-h-[143px] md:gap-[8px] md:px-[20px] md:pt-[40px] md:pb-[29px] xl:px-[16px] 2xl:px-[32px]";

// Position the icon container above the card content.
const iconContainerClass =
  "absolute -top-[28px] left-[20px] flex h-[55px] w-[55px] items-center justify-center rounded-[12px] sm:left-[12px] sm:h-[48px] sm:w-[48px] md:left-[20px] md:h-[55px] md:w-[55px] xl:left-[16px] 2xl:left-[32px]";

// Set the common size for support card icons.
const iconClass = "block h-[24px] w-[24px] shrink-0 object-contain";

// Define the font and responsive size for support card titles.
const cardTitleClass =
  "font-poppins font-medium text-[16px] sm:text-[20px] leading-[26px] text-black break-words";

// Define the font and color for contact information.
const contactTextClass =
  "font-lato font-normal text-[14px] sm:text-[16px] leading-[19px] text-dusty-periwinkle break-words";

// Define the font and color for support card descriptions.
const descriptionClass =
  "font-lato font-normal text-[11px] leading-[13px] text-hydrocarbon break-words";

// Define the shared background, border, and spacing for information panels.
const informationPanelClass =
  "flex w-full min-w-0 flex-col items-start gap-[10px] rounded-[10px] ring-1 ring-inset ring-azul bg-chrome-white-e8f2fa px-[14px] py-[17px] sm:px-[20px]";

// -------------------------------------------------------- Contact Us Component -------------------------------------------------------- //
// Display support contact details, working hours, and response information.
const ContactUs = () => {
  return (
    <main className="w-full min-w-0 bg-white px-[14px] py-[20px] lg:pl-[20px] lg:pr-[30px] lg:py-[30px]">

      {/* -------------------------------------------------------- Back Navigation -------------------------------------------------------- */}
      {/* Navigate back to the main Help page. */}
      <div className="mb-[30px] flex justify-end">
        <Link
          to="/patient/help"
          className="inline-flex items-center justify-center gap-[9px] font-lato font-normal text-[16px] sm:text-[18px] leading-[22px] text-azul cursor-pointer focus-visible:outline-2 focus-visible:outline-azul"
        >
          <img
            src={backIcon}
            alt=""
            className="block h-[24px] shrink-0 object-contain"
          />
          Back
        </Link>
      </div>

      {/* -------------------------------------------------------- Contact Us Section -------------------------------------------------------- */}
      {/* Display the Contact Us heading and support information. */}
      <section
        aria-labelledby="contact-us-heading"
        className="flex w-full min-w-0 flex-col gap-[17px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]"
      >
        {/* Display the Contact Us section heading. */}
        <h2
          id="contact-us-heading"
          className="font-poppins font-medium text-[18px] sm:text-[20px] leading-[30px] text-black"
        >
          Contact Us
        </h2>

        {/* Group support cards, working hours, and response details. */}
        <div className="flex w-full min-w-0 flex-col gap-[24px] sm:gap-[32px] xl:gap-[40px] rounded-[16px] bg-white p-[12px] sm:p-[20px]">

          {/* -------------------------------------------------------- Support Cards -------------------------------------------------------- */}
          {/* Display three cards in one row, and stack them on mobile screens. */}
          <div className="flex w-full min-w-0 flex-col items-stretch justify-between gap-[20px] sm:flex-row sm:gap-[10px] md:gap-[40px] xl:gap-[20px] 2xl:gap-[40px]">

            {/* Display the support email address and description. */}
            <article className={`${cardClass} bg-porcelain-sand`}>
              <div className={`${cardContentClass} ring-marigold-orange`}>
                <div className={`${iconContainerClass} bg-apricot-veil`}>
                  <img src={emailSupportIcon} alt="" className={iconClass} />
                </div>

                <h3 className={cardTitleClass}>Email Support</h3>
                <p className={contactTextClass}>{contactInformation.email}</p>
                <p className={descriptionClass}>Send us your queries anytime</p>
              </div>
            </article>

            {/* Display the support phone number and working availability. */}
            <article className={`${cardClass} bg-frosted-mint-white`}>
              <div className={`${cardContentClass} ring-emerald-breeze`}>
                <div className={`${iconContainerClass} bg-mint-cloud`}>
                  <img src={callUsIcon} alt="" className={iconClass} />
                </div>

                <h3 className={cardTitleClass}>Call Us</h3>
                <p className={contactTextClass}>{contactInformation.phone}</p>
                <p className={descriptionClass}>Available during working hours</p>
              </div>
            </article>

            {/* Display the chat support option without navigation or click actions. */}
            <article className={`${cardClass} bg-lilac-white`}>
              <div className={`${cardContentClass} ring-orchid-violet`}>
                <div className={`${iconContainerClass} bg-iris-mist`}>
                  <img src={chatSupportIcon} alt="" className={iconClass} />
                </div>

                <h3 className={cardTitleClass}>Chat Support</h3>

                {/* Display text for the live chat option. */}
                <span className={`${contactTextClass} w-fit text-left`}>
                  Start live chat
                </span>

                <p className={descriptionClass}>Get instant help</p>
              </div>
            </article>
          </div>

          {/* -------------------------------------------------------- Working Hours -------------------------------------------------------- */}
          {/* Display regular working hours and Sunday availability. */}
          <section
            aria-labelledby="working-hours-heading"
            className={`${informationPanelClass} sm:min-h-[135px]`}
          >
            <h3
              id="working-hours-heading"
              className="font-poppins font-medium text-[16px] sm:text-[18px] leading-[27px] text-azul"
            >
              Working Hours
            </h3>

            {/* Display the regular support schedule. */}
            <p className="font-poppins font-normal text-[14px] sm:text-[18px] leading-[1.5] text-black">
              {contactInformation.workingHours}
            </p>

            {/* Display support availability on Sunday. */}
            <p className="font-poppins font-normal text-[14px] sm:text-[18px] leading-[1.5] text-copper-orange">
              {contactInformation.sundayHours}
            </p>
          </section>

          {/* -------------------------------------------------------- SLA Message -------------------------------------------------------- */}
          {/* Display the expected response time from the support team. */}
          <section
            aria-labelledby="sla-message-heading"
            className={`${informationPanelClass} sm:min-h-[98px]`}
          >
            <h3
              id="sla-message-heading"
              className="font-poppins font-medium text-[16px] sm:text-[18px] leading-[27px] text-azul"
            >
              SLA Message
            </h3>

            {/* Display the support response message from the data file. */}
            <p className="font-poppins font-normal text-[14px] sm:text-[18px] leading-[1.5] text-black">
              {contactInformation.responseMessage}
            </p>
          </section>
        </div>
      </section>
    </main>
  );
};

export default ContactUs;

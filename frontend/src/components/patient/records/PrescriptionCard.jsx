
 // -------------------------------------------------------- All Imports -------------------------------------------------------- //
 import { useEffect, useRef, useState } from "react";

 // Import the doctor's image and prescription action icons.
 import doctorPriya from "../../../assets/icons/patient/records_image/doctor_photo.png";
 import printIcon from "../../../assets/icons/patient/print_icon.svg";
 import shareIcon from "../../../assets/icons/patient/share_icon.svg";
 import downloadIcon from "../../../assets/icons/patient/download_icon.svg";
 import viewIcon from "../../../assets/icons/patient/view_icon.svg";

 // Import icons for the Share popup.
 import emailIcon from "../../../assets/icons/patient/email_icon.svg";
 import chatIcon from "../../../assets/icons/patient/chat_icon.svg";
 import ccrIcon from "../../../assets/icons/patient/ccr_icon.svg";

 // -------------------------------------------------------- Common Styles -------------------------------------------------------- //

 // Common styling for prescription actions.
 const buttonClass =
   "inline-flex w-full min-w-0 shrink-0 items-center justify-center @min-[500px]/record-card:w-auto min-h-[32px] max-sm:min-h-[44px] rounded-[4px] px-[1px] sm:px-[2px] py-[4px] sm:py-[6px] font-lato font-normal text-[12px] md:text-[13px] xl:text-[14px] leading-[1.2143] text-center whitespace-normal @min-[500px]/record-card:whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul";

 // Common styling for prescription action icons.
 const iconClass = "block w-auto shrink-0 object-contain";

 // -------------------------------------------------------- Prescription Card Component -------------------------------------------------------- //

 const PrescriptionCard = ({ record }) => {
   // Track whether the Share popup is open.
   const [showShareMenu, setShowShareMenu] = useState(false);

   // Store a reference to the Share popup container.
   const shareMenuRef = useRef(null);

   // Check whether the prescription status is Expired.
   const isExpired =
     String(record.status ?? "").trim().toLowerCase() === "expired";

   // Open or close the Share popup.
   const toggleShareMenu = () => {
     setShowShareMenu((previous) => !previous);
   };

   // -------------------------------------------------------- useEffect -------------------------------------------------------- //

   // Close the Share popup when clicking outside its container.
   useEffect(() => {
     if (!showShareMenu) return;

     const handleOutsideClick = (event) => {
       if (!shareMenuRef.current?.contains(event.target)) {
         setShowShareMenu(false);
       }
     };

     // Listen for clicks outside the Share popup.
     document.addEventListener("mousedown", handleOutsideClick);

     // Remove the event listener when the popup closes or the component unmounts.
     return () => {
       document.removeEventListener("mousedown", handleOutsideClick);
     };
   }, [showShareMenu]);

   return (
     <article
       data-record-card="PrescriptionCard"
       className={`@container/record-card relative flex w-full min-w-0 min-h-[180px] md:min-h-[195px] lg:min-h-[205px] xl:min-h-[216px] flex-col justify-start rounded-[10px] border border-lilac-murmur bg-white p-[10px] md:p-[12px] xl:p-[14px] ${
         showShareMenu ? "z-20" : "z-0"
       }`}
     >
       {/* -------------------------------------------------------- Doctor Information -------------------------------------------------------- */}
       {/* Display the doctor's image and prescription details. */}
       <div className="flex min-w-0 items-center gap-2 sm:gap-3 md:gap-4 lg:gap-5 xl:gap-6">

         {/* Display the doctor's profile image. */}
         <div className="flex shrink-0 items-center justify-center aspect-square h-[46px] md:h-[54px] lg:h-[60px] xl:h-[66px] overflow-hidden rounded-full bg-soft-beige font-lato text-[14px] text-earth-brown">
           <img
             src={doctorPriya}
             alt={record.doctor}
             className="h-full w-full object-cover"
           />
         </div>

         {/* Display the doctor's details. */}
         <div className="min-w-0 flex-1">

           {/* Display the doctor's name and prescription status. */}
           <div className="flex flex-wrap items-center justify-between gap-2 px-[6px]">
             <h3 className="min-w-0 break-words font-poppins font-medium text-[16px] lg:text-[17px] xl:text-[18px] leading-[1.5] text-black">
               {record.doctor}
             </h3>

             {/* Change the status color based on whether the prescription is expired. */}
             <span
               className={`inline-flex w-fit max-w-full shrink-0 items-center justify-center rounded-[24px] px-[6px] md:px-[8px] xl:px-[10px] py-[3px] lg:py-[4px] xl:py-[6px] font-lato font-normal text-[12px] leading-[14px] ${
                 isExpired
                   ? "bg-light-pink-rose text-quite-red"
                   : "bg-honeydew-green text-welsh-green"
               }`}
             >
               {record.status}
             </span>
           </div>

           {/* Display the doctor's specialty. */}
           <div className="mt-[4px] w-fit max-w-full xl:w-[38.9%] rounded-[4px] bg-periwinkle-white px-[4px] py-[2px]">
             <p className="font-lato font-normal text-[14px] md:text-[15px] xl:text-[16px] leading-[1.1875] text-byzantine-night-blue break-words">
               {record.specialty}
             </p>
           </div>

           {/* Display the prescription date. */}
           <p className="mt-[4px] px-[4px] py-[2px] font-lato font-normal text-[14px] md:text-[15px] xl:text-[16px] leading-[1.1875] text-dim-grey">
             {record.date}
           </p>
         </div>
       </div>

       {/* -------------------------------------------------------- Medicines and Prescription Actions -------------------------------------------------------- */}
       {/* Display medicine details and prescription actions. */}
       <div className="mt-[10px] border-t border-lilac-murmur pt-[5px] lg:pt-[6px] xl:pt-[8px]">

         {/* -------------------------------------------------------- Medicines -------------------------------------------------------- */}

         {/* Display the first two medicines from the prescription. */}
         <div className="flex flex-col items-start gap-1 md:gap-1.5 xl:gap-2">
           {(record.medicines ?? [])
             .slice(0, 2)
             .map((medicine, index) => (
               <div
                 key={`${medicine.name}-${index}`}
                 className="flex flex-wrap items-center gap-2"
               >
                 {/* Display the medicine name and dosage. */}
                 <p className="font-lato font-normal text-[14px] leading-[17px]">
                   <span className="text-dim-grey">{medicine.name}</span>{" "}
                   <span className="text-azul">{medicine.dosage}</span>
                 </p>

                 {/* Show the additional medicines badge beside the second medicine. */}
                 {index === 1 && (
                   <span className="inline-flex min-h-[20px] items-center justify-center rounded-[12px] border border-light-sky-blue bg-ghost-blue px-[6px] md:px-[8px] xl:px-[10px] font-lato font-normal text-[10px] md:text-[12px] xl:text-[16px] leading-[1.1875] text-azul">
                     +2
                   </span>
                 )}
               </div>
             ))}
         </div>

         {/* -------------------------------------------------------- Prescription Actions -------------------------------------------------------- */}
         {/* Arrange Print, View Details, Download, and Share actions. */}
         <div
           data-record-actions
           className="mt-[8px] xl:mt-[12px] flex w-full min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-[2px] @min-[500px]/record-card:flex-nowrap @min-[500px]/record-card:justify-end @min-[500px]/record-card:gap-x-2 xl:gap-x-2.5 2xl:gap-x-[18px]"
         >

           {/* Display the Print action. */}
           <span
             className={`${buttonClass} basis-[48%] @min-[500px]/record-card:basis-auto gap-[2px] sm:gap-1 md:gap-1.5 xl:gap-2.5 text-vivid-purple`}
           >
             <img
               src={printIcon}
               alt=""
               className={`${iconClass} h-[19px]`}
             />
             <span>Print</span>
           </span>

           {/* Display the View Details action. */}
           <span
             className={`${buttonClass} basis-[48%] @min-[500px]/record-card:basis-auto gap-[2px] sm:gap-1 md:gap-1.5 xl:gap-2.5 text-azul`}
           >
             <img
               src={viewIcon}
               alt=""
               className={`${iconClass} h-[15px]`}
             />
             <span>View Details</span>
           </span>

           {/* Display the Download action. */}
           <span
             className={`${buttonClass} basis-[48%] @min-[500px]/record-card:basis-auto gap-[2px] sm:gap-1 md:gap-1.5 xl:gap-2.5 text-cool-gray`}
           >
             <img
               src={downloadIcon}
               alt=""
               className={`${iconClass} h-[22px]`}
             />
             <span>Download</span>
           </span>

           {/* -------------------------------------------------------- Share Action and Popup -------------------------------------------------------- */}
           {/* Keep the Share action and popup in the same container. */}
           <div
             ref={shareMenuRef}
             className="relative inline-flex w-full min-w-0 shrink-0 basis-[48%] @min-[500px]/record-card:w-auto @min-[500px]/record-card:basis-auto"
           >
             {/* Open or close the Share popup with mouse or keyboard. */}
             <span
               role="button"
               tabIndex={0}
               onClick={toggleShareMenu}
               onKeyDown={(event) => {
                 if (event.key === "Enter" || event.key === " ") {
                   event.preventDefault();
                   toggleShareMenu();
                 }
               }}
               aria-expanded={showShareMenu}
               aria-haspopup="true"
               aria-label="Share prescription"
               className={`${buttonClass} gap-[2px] sm:gap-1 xl:gap-1.5 text-liberty-green`}
             >
               <img
                 src={shareIcon}
                 alt=""
                 className={`${iconClass} h-[22px]`}
               />
               <span>Share</span>
             </span>

             {/* -------------------------------------------------------- Share Popup Options -------------------------------------------------------- */}
             {/* Show sharing options when the popup is open. */}
             {showShareMenu && (
               <div className="absolute right-0 top-full z-50 mt-[2px] flex min-h-[130px] w-max max-w-[calc(100vw-2rem)] flex-col items-start justify-center gap-3 rounded-[12px] bg-white px-[20px] py-[18px]">

                 {/* Display the Email option. */}
                 <div className="flex min-h-[22px] w-auto shrink-0 items-center justify-start gap-2.5 p-0 text-left font-lato font-normal text-azul whitespace-nowrap cursor-pointer text-[18px] leading-[22px]">
                   <img
                     src={emailIcon}
                     alt=""
                     className="block h-[20px] w-auto shrink-0 object-contain"
                   />
                   <span>Email</span>
                 </div>

                 {/* Display the Chat option. */}
                 <div className="flex min-h-[24px] w-auto shrink-0 items-center justify-start gap-2.5 p-0 text-left font-lato font-normal text-azul whitespace-nowrap cursor-pointer text-[20px] leading-[24px]">
                   <img
                     src={chatIcon}
                     alt=""
                     className="block h-[20px] w-auto shrink-0 object-contain"
                   />
                   <span>Chat</span>
                 </div>

                 {/* Display the CCR option. */}
                 <div className="flex min-h-[24px] w-auto shrink-0 items-center justify-start gap-2.5 p-0 text-left font-lato font-normal text-azul whitespace-nowrap cursor-pointer text-[20px] leading-[24px]">
                   <img
                     src={ccrIcon}
                     alt=""
                     className="block h-[20px] w-auto shrink-0 object-contain"
                   />
                   <span>CCR</span>
                 </div>
               </div>
             )}
           </div>
         </div>
       </div>
     </article>
   );
 };

 export default PrescriptionCard;

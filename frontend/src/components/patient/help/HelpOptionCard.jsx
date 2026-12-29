
 // -------------------------------------------------------- Help Option Card Component -------------------------------------------------------- //
 // Display a help card with its icon, title, description, and arrow.
 const HelpOptionCard = ({ option, onClick }) => {
   return (
     <button
       type="button"
       onClick={onClick}
       style={{
         backgroundColor: option.backgroundColor,
         borderLeftColor: option.accentColor,
       }}
       className="flex w-full min-w-0 min-h-[100px] sm:min-h-[115px] xl:min-h-[130px] items-center gap-[12px] sm:gap-[20px] xl:gap-[28px] rounded-[16px] border-l-[6px] px-[14px] sm:px-[24px] xl:px-[40px] py-[16px] sm:py-[20px] text-left cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-azul"
     >
       {/* Show the card icon if available. */}
       {option.icon && (
         <img
           src={option.icon}
           alt=""
           className={`block shrink-0 object-contain ${option.iconSize}`}
         />
       )}

       {/* Show the card title and description. */}
       <span className="flex min-w-0 flex-1 flex-col gap-[6px] sm:gap-[10px] xl:gap-[18px]">
         <span className="min-w-0 break-words font-poppins font-medium text-[16px] sm:text-[20px] xl:text-[24px] leading-[1.5] text-charcoal-slate">
           {option.title}
         </span>

         <span className="min-w-0 break-words font-lato font-normal text-[13px] sm:text-[16px] xl:text-[20px] leading-[1.2] text-charcoal-slate">
           {option.description}
         </span>
       </span>

       {/* Show the arrow icon if available. */}
       {option.arrowIcon && (
         <img
           src={option.arrowIcon}
           alt=""
           className={`block shrink-0 object-contain ${option.arrowSize}`}
         />
       )}
     </button>
   );
 };

 // -------------------------------------------------------- Export -------------------------------------------------------- //
 export default HelpOptionCard;

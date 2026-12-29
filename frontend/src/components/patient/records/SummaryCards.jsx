
 // -------------------------------------------------------- All Imports -------------------------------------------------------- //

 // Import summary cards data from the records data file.
 import { summaryCardsData } from "../../../data/patient/recordsData";

 // -------------------------------------------------------- Summary Cards Component -------------------------------------------------------- //

 const SummaryCards = () => {

   // -------------------------------------------------------- JSX -------------------------------------------------------- //

   return (
     <section
       aria-label="Records summary"
       className="flex w-full min-w-0 flex-wrap gap-4 sm:gap-5 xl:mx-auto @min-[1320px]/records:gap-x-[71px]"
     >
       {/* -------------------------------------------------------- Summary Cards -------------------------------------------------------- */}

       {/* Display each summary card using the imported data. */}
       {summaryCardsData.map((card) => (
         <article
           key={card.id}
           className={`w-full min-w-0 rounded-[10px] shadow-support-card @min-[560px]/records:flex-[1_1_45%] @min-[1320px]/records:flex-[1_1_20%] @min-[1320px]/records:min-h-[176px] ${
             card.id === 1
               ? "bg-peach-cream"
               : card.id === 2
                 ? "bg-frosted-sky-blue"
                 : card.id === 3
                   ? "bg-mint-whisper"
                   : "bg-lavender-haze"
           }`}
         >
           {/* Display the card title, value, and description. */}
           <div
             className={`flex h-full min-h-[144px] flex-col items-start gap-2.5 p-[20px] @min-[1320px]/records:min-h-[176px] @min-[1320px]/records:gap-3 @min-[1320px]/records:py-[24px] @min-[1320px]/records:pl-[33px] ${
               card.id === 3
                 ? "@min-[1320px]/records:pr-[8px]"
                 : "@min-[1320px]/records:pr-[33px]"
             }`}
           >
             {/* Display the summary card title. */}
             <h3 className="font-lato font-medium text-black text-[18px] leading-[22px] sm:text-[20px] sm:leading-[24px] xl:text-[22px] xl:leading-[26px]">
               {card.title}
             </h3>

             {/* Display the summary card value. */}
             <p className="font-lato font-medium text-black text-[22px] leading-[26px] sm:text-[24px] sm:leading-[29px] xl:text-[26px] xl:leading-[31px]">
               {card.value}
             </p>

             {/* Display the summary card description. */}
             <p
               className={`max-w-full min-w-0 break-words text-left font-inter font-normal text-dim-grey text-[13px] leading-[1.5] sm:text-[14px] xl:text-[16px] xl:leading-[19px] ${
                 card.id === 3
                   ? "@min-[1320px]/records:max-w-none"
                   : ""
               }`}
             >
               {card.description}
             </p>
           </div>
         </article>
       ))}
     </section>
   );
 };

 export default SummaryCards;

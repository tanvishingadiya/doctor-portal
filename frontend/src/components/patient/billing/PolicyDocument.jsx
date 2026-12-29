// Policy document details 
import { policyDocumentData } from "../../../data/patient/billingData";

// Icons used in this component
import PdfIcon from "../../../assets/icons/patient/bloodtest_icon.svg";
import UploadIcon from "../../../assets/icons/patient/upload.svg";
import ViewIcon from "../../../assets/icons/patient/view_dark.svg";
import ShareIcon from "../../../assets/icons/patient/share_green.svg";
import RemoveIcon from "../../../assets/icons/patient/cancel_icon.svg";

export default function PolicyDocument() {
  // These values populate the document summary shown to the patient.
  // Take the changeable values out of the dummy data
  const { filename, uploadOn, provider } = policyDocumentData;

  return (
    // Outer lilac card
    <section className="w-full rounded-2xl bg-cloud-break p-4 sm:p-6 lg:p-8">
         {/* Heading */}
         <h2 className="mb-4 font-Poppins text-lg font-bold leading-snug text-black sm:mb-5 sm:text-xl">
        Policy Document
      </h2>

      {/* White inner card */}
      <div className="w-full rounded-xl border border-lilac-murmur bg-white p-4 sm:p-5">
        {/* File row: icon + name + details */}
        <div className="flex min-w-0 items-start gap-4 sm:items-center sm:gap-6">
           {/* PDF icon box */}
           <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-blush-pink sm:size-14">
            {/* PDF icon inside the pink box */}
            <img src={PdfIcon} alt="" aria-hidden="true" className=" " />
          </div>

          {/* File name and file details, one below the other */}
          <div className="flex min-w-0 flex-col gap-1">
            {/* File name ) */}
            <p className="break-words font-Poppins text-base font-bold leading-snug text-black sm:text-lg">
              {filename}
            </p>

            {/* Uploaded on / Provider */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-Lato text-xs leading-relaxed text-black sm:text-sm">
              {/* Fixed label + upload date from dummy data */}
              <span>
                <span className="font-medium">Uploaded on:</span> {uploadOn}
              </span>
              {/* Fixed label + provider name from dummy data */}
              <span>
                <span className="font-medium">Provider:</span> {provider}
              </span>
            </div>
          </div>
        </div>

        {/* Thin line between the file details and the buttons */}
        <hr className="my-4 border-t border-lilac-murmur sm:my-5" />

        {/* Document controls are grouped separately from the file details. */}
        <div className="flex w-full flex-wrap items-center justify-start gap-x-4 gap-y-2 font-Lato sm:justify-end">
          <button
            type="button"
            className="inline-flex cursor-default items-center gap-2 rounded px-1 py-1.5 text-xs font-normal text-vivid-purple sm:text-sm"
          >
            <img src={UploadIcon} alt="" aria-hidden="true" className="size-[18px]" />
            Upload Document 
          </button>

          <button
            type="button"
            className="inline-flex cursor-default items-center gap-2 rounded px-1 py-1.5 text-xs font-normal text-rainmaker sm:text-sm"
          >
            <img src={ViewIcon} alt="" aria-hidden="true" className="size-[18px]" />
            View Document
          </button>

  
          <button
            type="button"
            className="inline-flex cursor-default items-center gap-2 rounded px-1 py-1.5 text-xs font-normal text-liberty-green sm:text-sm"
          >
            <img src={ShareIcon} alt="" aria-hidden="true" className="size-[18px]" />
            Share
          </button>

 
          <button
            type="button"
            className="inline-flex cursor-default items-center gap-2 rounded px-1 py-1.5 text-xs font-normal text-whero-red sm:text-sm"
          >
            <img src={RemoveIcon} alt="" aria-hidden="true" className="size-[18px]" />
            Remove Insurance
          </button>
        </div>
      </div>
    </section>
  );
}
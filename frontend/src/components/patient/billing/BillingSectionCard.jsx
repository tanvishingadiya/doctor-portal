const BillingSectionCard = ({ title, isEmpty, emptyText, children }) => {
  return (
    // Outer lilac card
    <section className="w-full flex flex-col gap-4 px-2 sm:px-[10px] py-5 bg-cloud-break rounded-2xl">
      {/* Section heading  */}
      <h2 className="font-Poppins font-bold text-[20px] leading-[30px] text-black">
        {title}
      </h2>

      
      {/* If there is no data, show a white box with the empty message.
          Otherwise, show the content passed inside this card. */}
      {isEmpty ? (
        <div className="w-full min-h-[108px] flex items-center justify-center bg-white px-3 py-6">
          {/* Empty message text, centered */}
          <p className="font-Poppins font-normal text-base sm:text-[20px] leading-[30px] text-dim-grey text-center">
            {emptyText}
          </p>
        </div>
      ) : (
        children
      )}
    </section>
  );
};

// Export so other pages (like BillingPage) can use this card
export default BillingSectionCard;
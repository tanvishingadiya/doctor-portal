/* Pricing imports */
import { useState } from "react";
import profileBlankIcon from "../../../../assets/icons/patient/profile_blank.svg";
import { bookingData } from "../../../../data/patient/appointmentData";
import {
  applyCoupon,
  confirmPricing,
} from "../../../../services/patient/appointmentservice";

/* Price row */
const PriceRow = ({ label, value, valueClass = "text-black" }) => (
  <div className="grid grid-cols-[150px_1fr] items-center sm:grid-cols-[200px_1fr]">
    <p className="font-poppins text-[14px] font-normal leading-[27px] text-black sm:text-[18px]">
      {label}
    </p>
    <p className={`font-poppins text-[16px] font-medium leading-[30px] sm:text-[20px] ${valueClass}`}>
      {value}
    </p>
  </div>
);

/* Radio option */
const RadioOption = ({ label, isSelected, onSelect }) => (
  <button type="button" onClick={onSelect} className="flex cursor-pointer items-center gap-[15px]">
    <span className="font-lato text-[18px] font-medium leading-[29px] text-black sm:text-[24px]">
      {label}
    </span>

    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 bg-white p-1 ${
        isSelected ? "border-biloxi-blue" : "border-overcast-concrete"
      }`}
    >
      {isSelected && <span className="h-full w-full rounded-full bg-biloxi-blue" />}
    </span>
  </button>
);

/* Pricing step: Step 2 of booking — Apply coupon & submit request for doctor review */
const PricingStep = ({ appointmentId, appointment, onBack, onNext }) => {
  const doctorName = appointment?.doctorName || bookingData.doctor.name;
  const consultationType =
    appointment?.consultationType || bookingData.doctor.consultationType;
  const durationText = appointment?.duration_minutes
    ? `${appointment.duration_minutes} minutes`
    : bookingData.doctor.duration;

  const consultationFee = Number(appointment?.consultation_fee ?? 500);
  const platformFee = Number(appointment?.platform_fee ?? 50);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(appointment?.coupon_code || null);
  const [discountAmount, setDiscountAmount] = useState(
    Number(appointment?.discount_amount ?? 0)
  );
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState("");
  const [useInsurance, setUseInsurance] = useState(
    appointment?.use_insurance ? "yes" : "no"
  );
  const [confirming, setConfirming] = useState(false);

  const totalAmount = Math.max(0, consultationFee + platformFee - discountAmount);

  // Apply button -> calls POST /api/appointments/:id/apply-coupon
  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) {
      setCouponError("Please enter a coupon code (e.g. FIRST100)");
      return;
    }

    try {
      setCouponError("");
      setCouponMessage("");

      if (!appointmentId) {
        throw new Error("Missing appointment ID. Please restart booking.");
      }

      const preview = await applyCoupon(appointmentId, couponInput.trim());
      setAppliedCoupon(preview.coupon_code);
      setDiscountAmount(Number(preview.discount_amount));
      setCouponMessage(`Coupon ${preview.coupon_code} applied! Saved ₹${preview.discount_amount}.`);
    } catch (error) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setCouponError(error.message || "Invalid coupon code");
    }
  };

  // Saves the pricing choices while leaving the appointment pending doctor review.
  const handleConfirm = async () => {
    if (!appointmentId) {
      setCouponError("The booking request is missing. Please restart from the doctor page.");
      return;
    }

    try {
      setConfirming(true);
      setCouponError("");
      const updated = await confirmPricing(appointmentId, {
        coupon_code: appliedCoupon,
        use_insurance: useInsurance === "yes",
      });
      onNext(updated);
    } catch (error) {
      setCouponError(error.message || "Could not confirm appointment");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-[30px]">
      {/* Panel 1: Doctor + pricing */}
      <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
        <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-black">
          Great, let&apos;s get started
        </h3>

        <div className="flex min-w-0 flex-col gap-[14px] rounded-2xl bg-white px-4 py-6 sm:px-[41px] sm:py-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-[54px]">
            <img
              src={profileBlankIcon}
              alt=""
              className="h-[97px] w-[97px] shrink-0 rounded-full"
            />

            <div className="flex flex-col gap-2 font-lato text-[18px] font-normal leading-[26px] sm:text-[22px]">
              <p className="text-black">{doctorName}</p>
              <p className="text-azul">{bookingData.doctor.specialty}</p>
              <p className="text-black">Consultation Type: {consultationType}</p>
              <p className="text-black">Duration: {durationText}</p>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex flex-col gap-[14px]">
            <div className="flex flex-col gap-4">
              <div className="w-full border-t border-palladium" />
              <h4 className="font-poppins text-[20px] font-medium leading-9 text-black sm:text-[24px]">
                Pricing:
              </h4>
              <div className="w-full border-t border-palladium" />
            </div>

            <div className="flex flex-col gap-[3px]">
              <PriceRow label="Consultation Fee:" value={`₹${consultationFee}`} />
              <PriceRow label="Platform Fee:" value={`₹${platformFee}`} />
              {discountAmount > 0 && (
                <PriceRow
                  label="Coupon Discount:"
                  value={`-₹${discountAmount}`}
                  valueClass="text-liberty-green"
                />
              )}
            </div>

            <div className="flex flex-col gap-4">
              <div className="w-full border-t border-palladium" />
              <div className="grid grid-cols-[150px_1fr] items-center sm:grid-cols-[200px_1fr]">
                <p className="font-poppins text-[20px] font-medium leading-9 text-black sm:text-[24px]">
                  Total:
                </p>
                <p className="font-poppins text-[20px] font-normal leading-9 text-liberty-green sm:text-[24px]">
                  ₹{totalAmount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Panel 2: Coupon */}
      <section className="flex min-w-0 flex-col rounded-2xl bg-cloud-break px-[10px] py-5">
        <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7">
          <p className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]">
            Apply Coupon
          </p>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Enter coupon code (FIRST100 or HEALTH50)"
              className="w-full min-w-0 flex-1 rounded-[10px] border border-orochimaru px-[10px] py-5 font-poppins text-[16px] leading-[30px] text-dim-grey outline-none placeholder:text-dim-grey sm:text-[20px]"
            />

            {/* Apply button with shine */}
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="group relative flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap rounded-[15px] bg-biloxi-blue px-10 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-white hover:bg-medium-persian-blue sm:px-[79px]"
            >
              <span className="relative z-10">Apply</span>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-transform duration-1500 ease-in-out group-hover:translate-x-[450%] motion-reduce:transition-none"
              />
            </button>
          </div>

          {couponMessage && (
            <p className="font-lato text-sm text-liberty-green">{couponMessage}</p>
          )}
          {couponError && (
            <p className="font-lato text-sm text-whero-red">{couponError}</p>
          )}
        </div>
      </section>

      {/* Panel 3: Insurance */}
      <section className="flex min-w-0 flex-col rounded-2xl bg-cloud-break px-[10px] py-5">
        <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]">
            Do you want to use insurance?
          </p>

          <div className="flex items-center gap-11">
            <RadioOption
              label="No"
              isSelected={useInsurance === "no"}
              onSelect={() => setUseInsurance("no")}
            />
            <RadioOption
              label="Yes"
              isSelected={useInsurance === "yes"}
              onSelect={() => setUseInsurance("yes")}
            />
          </div>
        </div>
      </section>

      {/* Upgrade to Premium box */}
      <section className="flex flex-col items-end gap-[6px] rounded-[10px] border border-goldenrod bg-cream px-[31px] py-[17px]">
        <h3 className="self-stretch font-poppins text-[20px] font-medium leading-[30px] text-sunset-tangerine">
          Upgrade to Premium
        </h3>

        <p className="self-stretch font-poppins text-[16px] font-normal leading-[27px] text-black sm:text-[18px]">
          Get priority doctor access, faster consultations, and exclusive discounts.
        </p>

        <div className="flex flex-wrap items-start gap-[6px]">
          <button
            type="button"
            className="flex items-center justify-center whitespace-nowrap rounded-[15px] bg-biloxi-blue px-5 py-[5px] font-lato text-[16px] font-normal leading-[30px] text-white hover:bg-medium-persian-blue"
          >
            Try Now
          </button>

          <button
            type="button"
            className="flex items-center justify-center whitespace-nowrap rounded-[15px] border border-biloxi-blue bg-white px-5 py-[5px] font-lato text-[16px] font-normal leading-[30px] text-biloxi-blue hover:bg-alice-blue"
          >
            No Thanks
          </button>
        </div>
      </section>

      {/* Back and OK, Let's Go buttons */}
      <div className="flex w-full flex-wrap justify-end gap-[22px]">
        <button
          type="button"
          onClick={onBack}
          className="flex w-full max-w-[218px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] border border-biloxi-blue bg-orochimaru/10 px-6 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-biloxi-blue hover:bg-alice-blue"
        >
          Back
        </button>

        <button
          type="button"
          disabled={confirming}
          onClick={handleConfirm}
          className="group relative flex w-full max-w-[218px] cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap rounded-[15px] bg-biloxi-blue px-6 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-white transition-colors hover:bg-medium-persian-blue disabled:opacity-60"
        >
          <span className="relative z-10">
            {confirming ? "Confirming..." : "OK, Let's Go"}
          </span>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-transform duration-1500 ease-in-out group-hover:translate-x-[450%] motion-reduce:transition-none"
          />
        </button>
      </div>
    </div>
  );
};

export default PricingStep;

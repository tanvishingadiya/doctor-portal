/* Get Started imports */
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";

import plusIcon from "../../../../assets/icons/patient/plus_blue.svg";
import blueTickIcon from "../../../../assets/icons/patient/blue_tick_icon.svg";

import { bookingData } from "../../../../data/patient/appointmentData";
import { appointmentBookingInitialValues } from "../../../../formik/initialValues/appointmentBookingInitialValues";
import appointmentBookingSchema from "../../../../formik/validationSchema/appointmentBookingSchema";
import {
  bookAppointment,
  demoLoginPatient,
} from "../../../../services/patient/appointmentservice";

const getTomorrowDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
};

/* Get Started Step: Step 1 of booking — submits POST /api/appointments */
const GetStartedStep = ({ docId, onBack, onNext }) => {
  const [guestAdded, setGuestAdded] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const selectedDocId = Number(docId) || null;
  const [scheduledDate, setScheduledDate] = useState(getTomorrowDate());
  const [scheduledTime, setScheduledTime] = useState("10:00 AM");

  const handleDemoLogin = async () => {
    try {
      setSubmitError("");
      await demoLoginPatient();
      setNeedsAuth(false);
    } catch (error) {
      setSubmitError(error.message || "Demo login failed");
    }
  };

  return (
    <Formik
      enableReinitialize={true}
      initialValues={appointmentBookingInitialValues}
      validationSchema={appointmentBookingSchema}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          setSubmitError("");
          setNeedsAuth(false);
          if (!selectedDocId) {
            throw new Error("Choose a doctor from the doctor list before booking.");
          }
          const dependentLabel = bookingData.dependents.find(
            (d) => d.id === values.selectedDependent
          )?.label;

          const created = await bookAppointment({
            doc_id: selectedDocId,
            visit_for: values.visitFor,
            dependent_name:
              values.visitFor === "dependent"
                ? dependentLabel || values.selectedDependent
                : null,
            symptoms: values.symptoms,
            contact_phone: values.phoneNumber,
            contact_email: values.email,
            guest_email: values.guestEmail || null,
            scheduled_date: scheduledDate,
            scheduled_time: scheduledTime,
          });

          onNext(created);
        } catch (error) {
          if (error.status === 401 || error.status === 403) {
            setNeedsAuth(true);
          }
          setSubmitError(error.message || "Could not create appointment");
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ values, setFieldValue, isSubmitting }) => (
        <Form noValidate className="flex min-w-0 flex-col gap-[30px]">
          {submitError && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-whero-red/40 bg-cream px-4 py-3 font-lato text-sm text-whero-red">
              <span>{submitError}</span>
              {needsAuth && (
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="cursor-pointer rounded-lg bg-biloxi-blue px-4 py-1.5 font-lato text-sm text-white hover:bg-medium-persian-blue"
                >
                  Connect Demo Patient (demopatient@telemed.com)
                </button>
              )}
            </div>
          )}

          {/* Panel 1: Who is this visit for? */}
          <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
            <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-black">
              Get Started
            </h3>

            <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7">
              <p className="font-lato text-[18px] font-medium leading-[22px] text-black">
                Who is this visit for?
              </p>

              {/* Myself and Dependent options */}
              <div className="flex flex-col gap-5">
                {bookingData.visitFor.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setFieldValue("visitFor", option.id);
                    }}
                    aria-pressed={values.visitFor === option.id}
                    className="flex w-full cursor-pointer items-center gap-5 rounded-[10px] border border-orochimaru px-[10px] py-5 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-azul bg-white">
                      {values.visitFor === option.id && (
                        <img
                          src={blueTickIcon}
                          alt=""
                          aria-hidden="true"
                          className="h-4 w-4 object-contain"
                        />
                      )}
                    </span>

                    <span className="font-poppins text-[16px] font-normal leading-6 text-dim-grey">
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>

              <ErrorMessage
                name="visitFor"
                component="p"
                className="font-lato text-sm text-red"
              />
            </div>

            {/* Dependent card */}
            {values.visitFor === "dependent" && (
              <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7">
                <p className="font-lato text-[18px] font-medium leading-[22px] text-black">
                  Select Dependent
                </p>

                {bookingData.dependents.map((dependent) => (
                  <button
                    key={dependent.id}
                    type="button"
                    onClick={() => {
                      setFieldValue("selectedDependent", dependent.id);
                    }}
                    aria-pressed={values.selectedDependent === dependent.id}
                    className="flex w-full cursor-pointer items-center gap-5 rounded-[10px] border border-orochimaru px-[10px] py-5 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-azul bg-white">
                      {values.selectedDependent === dependent.id && (
                        <img
                          src={blueTickIcon}
                          alt=""
                          aria-hidden="true"
                          className="h-4 w-4 object-contain"
                        />
                      )}
                    </span>

                    <span className="font-poppins text-[16px] font-normal leading-6 text-dim-grey">
                      {dependent.label}
                    </span>
                  </button>
                ))}

                <ErrorMessage
                  name="selectedDependent"
                  component="p"
                  className="font-lato text-sm text-red"
                />

                <button
                  type="button"
                  className="flex w-full items-center gap-1 rounded-[10px] border border-orochimaru px-[10px] py-5 text-left font-poppins text-[16px] text-azul"
                >
                  <img
                    src={plusIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 object-contain"
                  />
                  <span>Add New Dependent</span>
                </button>
              </div>
            )}
          </section>

          {/* Panel 2: Symptoms */}
          <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
            <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7">
              <label
                htmlFor="symptoms"
                className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]"
              >
                What are your symptoms?
              </label>

              <Field
                as="textarea"
                id="symptoms"
                name="symptoms"
                rows={6}
                placeholder={bookingData.symptomsPlaceholder}
                className="w-full resize-none rounded-[10px] border border-orochimaru px-[10px] py-5 font-lato text-[16px] leading-[19px] text-dim-grey outline-none placeholder:text-dim-grey"
              />

              <ErrorMessage
                name="symptoms"
                component="p"
                className="font-lato text-sm text-red"
              />
            </div>
          </section>

          {/* Panel 2B: Schedule & Doctor Slot */}
          <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
            <div className="grid min-w-0 grid-cols-1 gap-5 rounded-2xl bg-white px-[14px] py-7 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <label className="font-poppins text-[16px] text-black">
                  Selected Doctor ID
                </label>
                <input
                  type="text"
                  value={selectedDocId || "Choose a doctor first"}
                  readOnly
                  aria-readonly="true"
                  className="w-full rounded-[10px] border border-orochimaru bg-gray-50 px-[10px] py-3 font-poppins text-[16px] text-dim-grey outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-poppins text-[16px] text-black">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-[10px] border border-orochimaru px-[10px] py-3 font-poppins text-[16px] text-dim-grey outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-poppins text-[16px] text-black">
                  Preferred Time
                </label>
                <select
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full rounded-[10px] border border-orochimaru px-[10px] py-3 font-poppins text-[16px] text-dim-grey outline-none"
                >
                  <option value="9:00 AM">9:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="2:00 PM">2:00 PM</option>
                  <option value="4:30 PM">4:30 PM</option>
                </select>
              </div>
            </div>
          </section>

          {/* Panel 3: Contact details */}
          <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
            <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7">
              <p className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]">
                Where can the doctor contact you?
              </p>

              {/* Phone number */}
              <div className="flex flex-col gap-3">
                <label
                  htmlFor="phoneNumber"
                  className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]"
                >
                  Phone Number
                </label>

                <Field
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  placeholder={bookingData.phonePlaceholder}
                  className="w-full rounded-[10px] border border-orochimaru px-[10px] py-5 font-poppins text-[16px] leading-[30px] text-dim-grey outline-none placeholder:text-dim-grey sm:text-[20px]"
                />

                <ErrorMessage
                  name="phoneNumber"
                  component="p"
                  className="font-lato text-sm text-red"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-3">
                <label
                  htmlFor="email"
                  className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]"
                >
                  Email
                </label>

                <Field
                  id="email"
                  name="email"
                  type="email"
                  placeholder={bookingData.emailPlaceholder}
                  className="w-full rounded-[10px] border border-orochimaru px-[10px] py-5 font-poppins text-[16px] leading-[30px] text-dim-grey outline-none placeholder:text-dim-grey sm:text-[20px]"
                />

                <ErrorMessage
                  name="email"
                  component="p"
                  className="font-lato text-sm text-red"
                />
              </div>
            </div>
          </section>

          {/* Panel 4: Invite someone */}
          <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
            <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white px-[14px] py-7">
              <p className="font-poppins text-[18px] font-normal leading-9 text-black sm:text-[24px]">
                Would you like to invite someone to join your visit?
              </p>

              {/* Add Guest button */}
              {!guestAdded && (
                <button
                  type="button"
                  onClick={() => setGuestAdded(true)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] border border-orochimaru px-[10px] py-5 text-left font-poppins text-[18px] font-normal leading-9 text-azul sm:text-[24px]"
                >
                  <img
                    src={plusIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                  />
                  Add Guest
                </button>
              )}

              {/* Guest email field */}
              {guestAdded && (
                <div className="flex flex-col gap-3">
                  <label
                    htmlFor="guestEmail"
                    className="font-poppins text-[18px] font-normal leading-9 text-black"
                  >
                    Guest Email
                  </label>

                  <Field
                    id="guestEmail"
                    name="guestEmail"
                    type="email"
                    placeholder="example@email.com"
                    className="w-full rounded-[10px] border border-orochimaru px-[10px] py-5 font-poppins text-[16px] leading-[30px] text-dim-grey outline-none placeholder:text-dim-grey"
                  />

                  <ErrorMessage
                    name="guestEmail"
                    component="p"
                    className="font-lato text-sm text-red"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setGuestAdded(false);
                      setFieldValue("guestEmail", "");
                    }}
                    className="cursor-pointer self-start font-poppins text-[16px] text-red"
                  >
                    Remove Guest
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Back and Continue buttons */}
          <div className="flex w-full justify-end gap-[22px]">
            <button
              type="button"
              onClick={onBack}
              className="flex w-full max-w-[218px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] border border-biloxi-blue bg-orochimaru/10 px-6 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-biloxi-blue hover:bg-alice-blue"
            >
              Back
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative flex w-full max-w-[218px] cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap rounded-[15px] bg-biloxi-blue px-6 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-white transition-colors hover:bg-medium-persian-blue disabled:opacity-60"
            >
              <span className="relative z-10">
                {isSubmitting ? "Saving..." : "Continue"}
              </span>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-transform duration-1500 ease-in-out group-hover:translate-x-[450%] motion-reduce:transition-none"
              />
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default GetStartedStep;

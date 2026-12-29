//---------------------Imports----------------//

import { useEffect, useState } from "react";
import { Field, Form, Formik } from "formik";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import Button from "../../common/Button";
import uploadIcon from "../../../assets/icons/doctor/session_action_upload.svg";
import { supportTicketInitialValues } from "../../../formik/initialValues/supportTicket.initialvalues";
import {
  createDoctorSupportTicket,
  getDoctorSupportMetadata,
} from "../../../services/doctor/supportApi";

const SupportTicketForm = () => {
  const queryClient = useQueryClient();
  const [attachment, setAttachment] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState("");

  useEffect(() => {
    let active = true;
    getDoctorSupportMetadata()
      .then((metadata) => { if (active) setCategories(metadata.categories || []); })
      .catch((error) => { if (active) setCategoriesError(error.response?.data?.message || "Could not load ticket categories."); });
    return () => { active = false; };
  }, []);

  const submitTicket = useMutation({
    mutationFn: async (values) => {
      const ticket = await createDoctorSupportTicket({
        categoryId: values.issueType,
        priority: values.priority,
        subject: values.subject,
        description: values.description,
      }, attachment);
      return ticket;
    },
    onSuccess: async () => {
      setAttachment(null);
      setFeedback({ type: "success", text: "Support ticket submitted." });
      await queryClient.invalidateQueries({ queryKey: ["doctor", "support-tickets"] });
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ["doctor", "support-tickets"] });
      setFeedback({
        type: "error",
        text: error.response?.data?.message || error.message || "Could not submit support ticket.",
      });
    },
  });

  return (
    <Formik
      initialValues={supportTicketInitialValues}
      onSubmit={async (values, { resetForm }) => {
        setFeedback(null);
        setIsSubmitting(true);
        try {
          await submitTicket.mutateAsync(values);
          resetForm();
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      {({ resetForm }) => (
        <Form noValidate id="raise-support-ticket" className="scroll-mt-6 rounded-xl bg-himalayan-white px-4 py-5 640:px-6 640:py-6 min-[900px]:px-[3.2%] min-[900px]:py-[30px]">
          <h2 className="mb-[22px] font-poppins text-[20px] font-medium leading-[30px] text-black 640:mb-[33px]">Raise a Support Ticket</h2>
          <div className="grid grid-cols-1 gap-y-5 min-[700px]:grid-cols-2 min-[700px]:gap-x-[5%] min-[700px]:gap-y-[30px]">
            <div className="flex flex-col gap-2.5 font-poppins text-[18px] leading-[27px] text-black">
              <label htmlFor="support-issue-type">Issue Type</label>
              <Field as="select" id="support-issue-type" name="issueType" className="min-h-[54px] w-full rounded-xl border border-shadow-gargoyle bg-white px-4 font-poppins text-[16px] text-dove-grey focus:border-biloxi-blue focus:outline-none focus:ring-2 focus:ring-biloxi-blue/20 640:px-[26px]">
                <option value="">{categories.length ? "Select a category" : "Loading categories…"}</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </Field>
              {categoriesError ? <p role="alert" className="text-sm text-whero-red">{categoriesError}</p> : null}
            </div>
            <fieldset className="font-poppins text-[18px] leading-[27px] text-black">
              <legend className="mb-[20px]">Priority</legend>
              <div className="flex w-full flex-nowrap items-center gap-x-1 640:gap-x-5">
                {["Low", "Medium", "High"].map((priority) => (
                  <label key={priority} className="inline-flex items-center gap-2 font-poppins text-[16px] text-dove-grey">
                    <Field id={`support-priority-${priority.toLowerCase()}`} className="size-[25px] accent-biloxi-blue" name="priority" type="radio" value={priority} />{priority}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-2.5 font-poppins text-[18px] leading-[27px] text-black">
              <label htmlFor="support-subject">Subject</label>
              <Field id="support-subject" name="subject" type="text" maxLength={120} placeholder="Enter Subject" className="min-h-[54px] w-full rounded-[10px] border border-shadow-gargoyle bg-white px-4 font-poppins text-[16px] text-liberty-blue placeholder:text-dove-grey focus:border-biloxi-blue focus:outline-none focus:ring-2 focus:ring-biloxi-blue/20 640:px-9" />
            </div>
            <div className="flex flex-col gap-2.5 font-poppins text-[18px] leading-[27px] text-black">
              <label htmlFor="support-attachment">Attachments</label>
              <label htmlFor="support-attachment" className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] border border-shadow-gargoyle bg-white px-4 text-[16px] text-dove-grey 640:px-[38px]">
                <span className="truncate">{attachment?.name || "Upload Files (PDF, PNG, JPG; max 5 MB)"}</span>
                <img src={uploadIcon} alt="" className="h-6 w-6 shrink-0 object-contain" />
              </label>
              <input id="support-attachment" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" className="sr-only" onChange={(event) => setAttachment(event.target.files?.[0] || null)} />
            </div>
            <div className="min-[700px]:col-span-2">
              <div className="flex flex-col gap-2.5 font-poppins text-[18px] leading-[27px] text-black">
                <label htmlFor="support-description">Description</label>
                <Field id="support-description" name="description" as="textarea" rows={4} maxLength={1000} placeholder="Write a message here" className="min-h-[140px] w-full resize-y rounded-[10px] border border-shadow-gargoyle bg-white px-5 py-4 font-poppins text-[16px] text-liberty-blue placeholder:text-dove-grey focus:border-biloxi-blue focus:outline-none focus:ring-2 focus:ring-biloxi-blue/20 640:min-h-[162px] 640:px-9 640:py-[22px]" />
              </div>
            </div>
            {feedback && <p role={feedback.type === "error" ? "alert" : "status"} className={`col-span-full m-0 text-center ${feedback.type === "error" ? "text-red-600" : "text-green-700"}`}>{feedback.text}</p>}
            <div className="col-span-full mt-6 flex w-full justify-center gap-3 640:mt-7 640:gap-[22px]">
              <Button className="h-[54px] w-[48%] max-w-[218px] cursor-pointer rounded-[15px] border border-biloxi-blue bg-biloxi-blue font-lato text-base text-white disabled:cursor-wait disabled:opacity-60 640:h-[60px] 640:text-[20px]" type="submit" variant="unstyled" size="unstyled" disabled={isSubmitting || !categories.length} shine>{isSubmitting ? "Submitting…" : "Submit"}</Button>
              <button className="h-[54px] w-[48%] max-w-[218px] cursor-pointer rounded-[15px] border border-biloxi-blue bg-transparent font-lato text-base text-biloxi-blue 640:h-[60px] 640:text-[20px]" type="button" onClick={() => { resetForm(); setAttachment(null); setFeedback(null); }}>Cancel</button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default SupportTicketForm;

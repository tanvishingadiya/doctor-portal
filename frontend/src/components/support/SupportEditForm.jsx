// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { supportEditInitialValues } from "../../formik/initialValues/supportEdit.initialvalues.js";
import { supportEditValidationSchema } from "../../formik/validationSchema/supportEdit.validation.js";
import { editStatusOptions, agentOptions } from "../../data/support/SupportTicketsData.js";
import Button from "../common/Button.jsx";

// -------------------------------------------------------- Custom Dropdown ------------------------------------------------//
const FormDropdown = ({ label, name, value, options, onChange }) => {
  
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full flex-1 flex flex-col gap-2.5">
      <label className="font-poppins text-base sm:text-lg text-blackberry-black">
        {label}
      </label>

      <div className="relative w-full">
        {/* ----------------------------------------------- Outside Click Backdrop ----------------------------------------------- */}
        {/* Invisible full-screen layer that closes the menu when clicking outside */}
        {isOpen && (
          <div onClick={() => setIsOpen(false)} className="fixed inset-0 z-40" />
        )}

        {/* ----------------------------------------------- Dropdown Trigger Box ----------------------------------------------- */}
        <div className="w-full h-12 sm:h-14 rounded-xl border border-shadow-gargoyle bg-white flex items-center justify-between">
          {/* Shows selected value or fallback placeholder */}
          <span className="pl-4 sm:pl-5 font-poppins text-sm sm:text-base text-noble-black truncate">
            {value || "Select option"}
          </span>

          {/* Toggles dropdown open/closed and rotates the arrow indicator */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-12 sm:w-14 h-full border-l border-dim-grey flex items-center justify-center cursor-pointer"
          >
            <span className={`w-2.5 h-2.5 border-r-2 border-b-2 border-blackberry-black ${isOpen ? "-rotate-135 translate-y-0.5" : "rotate-45 -translate-y-0.5"}`} />
          </button>
        </div>

        {/* ----------------------------------------------- Dropdown Options List ----------------------------------------------- */}
        {/* Renders selectable options floating below the trigger box */}
        {isOpen && (
          <div className="absolute top-full left-0 mt-2 w-full bg-white border border-bellflower-blue rounded-xl shadow-lg py-2 z-50 max-h-56 overflow-y-auto">
            {options.map((option) => (
              <div
                key={option}
                onClick={() => {
                  // Updates Formik field value and closes the menu
                  onChange(name, option);
                  setIsOpen(false);
                }}
                className={`px-4 sm:px-5 py-2.5 font-poppins text-sm cursor-pointer hover:bg-venerable-white ${
                  value === option ? "bg-venerable-white text-biloxi-blue font-medium" : "text-blackberry-black"
                }`}
              >
                {option}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Displays Yup validation error for this field */}
      <ErrorMessage name={name} component="div" className="text-xs text-whero-red font-lato" />
    </div>
  );
};

// -------------------------------------------------------- Support Edit Form ----------------------------------------------//
const SupportEditForm = ({ ticket, onSaveSuccess, onCancel, allowAssignment = true, allowedStatusOptions = editStatusOptions, saveError = "" }) => {
  const formInitialValues = {
    ...supportEditInitialValues,
    status: ticket?.status || supportEditInitialValues.status,
  };

  return (
    <div className="w-full bg-venerable-white rounded-2xl py-4 sm:py-5 px-3 sm:px-6 flex flex-col gap-4 font-poppins">

      {/* ----------------------------------------------- Form Heading ----------------------------------------------- */}
      <div className="w-full h-8 flex items-center px-2">
        <h3 className="font-poppins font-medium text-lg sm:text-xl text-blackberry-black">
          Edit
        </h3>
      </div>

      {/* ----------------------------------------------- Formik Form Container ----------------------------------------------- */}
      {/* Handles form state, Yup validation, and reinitialization when ticket changes */}
      <Formik
        initialValues={formInitialValues}
        validationSchema={supportEditValidationSchema}
        onSubmit={(values) => onSaveSuccess?.(values)}
        enableReinitialize
      >
        {({ values, setFieldValue }) => (
          <Form className="w-full flex flex-col gap-4">

            {/* ----------------------------------------------- Input Fields Card ----------------------------------------------- */}
            <div className="w-full bg-white rounded-2xl p-4 sm:p-6 md:p-7 flex flex-col items-center">
              <div className="w-full flex flex-col gap-5">

                {/* ----------------------------------------------- Dropdowns Row ----------------------------------------------- */}
                <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-5 py-2 sm:py-4">

                  {/* Updates ticket status in Formik state */}
                  <FormDropdown
                    label="Change Status"
                    name="status"
                    value={values.status}
                  options={allowedStatusOptions}
                    onChange={setFieldValue}
                  />

                  {/* Assigns ticket to a support agent in Formik state */}
                  {allowAssignment && <FormDropdown
                    label="Assign to Agent"
                    name="assignedAgent"
                    value={values.assignedAgent}
                    options={agentOptions}
                    onChange={setFieldValue}
                  />}

                </div>

                {saveError ? <p role="alert" className="m-0 text-sm text-whero-red">{saveError}</p> : null}

                {/* ----------------------------------------------- Internal Note Field ----------------------------------------------- */}
                <div className="w-full flex flex-col gap-2">
                  <label htmlFor="internalNote" className="font-poppins text-base sm:text-lg text-blackberry-black">
                    Internal Note
                  </label>
                  {/* Multi-line note connected to Formik for internal staff remarks */}
                  <Field
                    as="textarea"
                    id="internalNote"
                    name="internalNote"
                    rows={3}
                    placeholder="Add internal note (not visible to user)"
                    className="w-full min-h-[96px] rounded-xl border border-shadow-gargoyle py-3 pl-4 sm:pl-6 pr-4 sm:pr-5 font-poppins text-sm sm:text-base text-black placeholder-shadow-gargoyle outline-none resize-none bg-white focus:border-biloxi-blue"
                  />
                  {/* Shows validation error if internal note fails rules */}
                  <ErrorMessage name="internalNote" component="div" className="text-xs text-whero-red font-lato" />
                </div>

              </div>
            </div>

            {/* ----------------------------------------------- Action Buttons ----------------------------------------------- */}
            <div className="w-full flex items-center justify-center gap-3 sm:gap-6 pt-3 pb-2">
              {/* Submits validated form values */}
              <Button
                type="submit"
                shine
                className="!w-[46%] sm:!w-[35%] !max-w-[200px] !h-11 sm:!h-14 !rounded-xl !bg-biloxi-blue hover:!bg-medium-persian-blue !text-white font-lato !text-base sm:!text-xl cursor-pointer"
              >
                Save
              </Button>

              {/* Discards changes and triggers parent cancel handler */}
              <Button
                type="button"
                variant="outline"
                shine
                onClick={onCancel}
                className="!w-[46%] sm:!w-[35%] !max-w-[200px] !h-11 sm:!h-14 !rounded-xl !border !border-biloxi-blue !bg-white hover:!bg-venerable-white !text-biloxi-blue font-lato !text-base sm:!text-xl cursor-pointer"
              >
                Cancel
              </Button>
            </div>

          </Form>
        )}
      </Formik>

    </div>
  );
};

export default SupportEditForm;

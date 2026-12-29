// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { profileInitialValues } from "../../../formik/initialValues/SupportProfile.initialvalues.js";
import { profileValidationSchema } from "../../../formik/validationSchema/SupportProfile.validation.js";
import maleAvatar from "../../../assets/images/doctor/male.png";
import editIcon from "../../../assets/icons/support/edit_icon.svg";
import ConfirmModal from "../../../components/support/ConfirmModel.jsx";
import ShineButton from "../../../components/common/Button";

// -------------------------------------------------------- Constants ---------------------------------------------------- //

// All profile input fields with their labels, Formik names, and placeholder text
const fields = [
  { label: "First Name", name: "firstName", placeholder: "Amit" },
  { label: "Last Name", name: "lastName", placeholder: "Patel" },
  { label: "Email Address", name: "email", placeholder: "amitpatel@gmail.com" },
  { label: "Contact Number", name: "contactNumber", placeholder: "9876543210" },
  { label: "Gender", name: "gender", placeholder: "Male" },
  { label: "City", name: "city", placeholder: "Vadodara" },
  { label: "State", name: "state", placeholder: "Gujarat" },
  { label: "Country", name: "country", placeholder: "India" },
];

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const Profile = () => {
  // Tracks whether the save confirmation popup is open
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="bg-white px-3 pb-6 pt-4 font-poppins 768:px-[1px] 768:pt-1">
      {/* ----------------------------------------------- Profile Card ----------------------------------------------- */}

      <div className="rounded-2xl bg-himalayan-white p-4 768:p-6 ">
        {/* Formik handles field values, Yup validation, and opens the confirmation popup on submit */}
        <Formik
          initialValues={profileInitialValues}
          validationSchema={profileValidationSchema}
          onSubmit={() => setShowConfirm(true)}
        >
          <Form className="flex flex-col gap-5">
            {/* Profile avatar with the small edit icon button anchored at the bottom-right corner */}
            <div className="relative h-24 w-24">
              <img src={maleAvatar} alt="Profile" className="h-full w-full rounded-full object-cover" />
              <button type="button" className="absolute -right-1 bottom-0 h-8 w-8 cursor-pointer">
                <img src={editIcon} alt="edit" />
              </button>
            </div>

            {/* ----------------------------------------------- Form Inputs ----------------------------------------------- */}

            {/* Responsive grid: single column on mobile, two columns from md screens upward */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {fields.map((item) => (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <label htmlFor={item.name} className="font-lato text-lg font-medium leading-[22px] text-black">
                    {item.label} <span className="text-red">*</span>
                  </label>

                  {/* Connects the input to Formik state via the field name */}
                  <Field
                    id={item.name}
                    name={item.name}
                    placeholder={item.placeholder}
                    className="h-11 w-full rounded-xl border border-shadow-gargoyle bg-white px-4 font-poppins text-sm text-noble-black outline-none placeholder:font-poppins placeholder:text-dove-grey focus:border-biloxi-blue"
                  />

                  {/* Validation error message shown below the input if invalid */}
                  <ErrorMessage name={item.name} component="div" className="font-lato text-xs text-red" />
                </div>
              ))}
            </div>

            {/* ----------------------------------------------- Save Action ----------------------------------------------- */}

            {/* Validates all fields first, then triggers the confirmation modal */}
            <div className="flex w-full  justify-center">
              <ShineButton type="submit" variant="primary" size="lg" shine={true}>Save Changes</ShineButton>
            </div>
          </Form>
        </Formik>
      </div>

      {/* ----------------------------------------------- Confirmation Popup ----------------------------------------------- */}

      {/* Opens after clicking Save Changes; closes when confirmed or cancelled */}
      <ConfirmModal
        isOpen={showConfirm}
        onConfirm={() => setShowConfirm(false)}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default Profile;
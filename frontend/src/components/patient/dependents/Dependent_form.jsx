
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { useNavigate } from "react-router-dom";
import blue_tick_icon from "../../../assets/icons/patient/blue_tick_icon.svg"
import down_arrowhead from "../../../assets/icons/patient/down_arrowhead.svg"
import { dependentValidationSchema } from '../../../formik/validationSchema/Dependent.validation'
import { dependentsInitialValues } from '../../../formik/initialValues/dependent.initalvalues'
import Button from "../../common/Button";

const relationships = ["Child", "Spouse", "Parent", "Guardian", "Other"];
const genders = ["Male", "Female", "Other"];

const Dependent_form = () => {
  const navigate = useNavigate();

  return (
    <Formik
      initialValues={{ ...dependentsInitialValues }}
      validationSchema={dependentValidationSchema}
      onSubmit={(values) => {
        navigate('/dependents')
      }}
    >
      {({ values, errors, touched }) => (
        <Form noValidate className="flex flex-col gap-6 w-[99%] min-w-0 mx-auto font-poppins pt-4 px-2 sm:px-3">

          <fieldset className='min-w-0 shrink-0 bg-cloud-break rounded-xl p-3 sm:p-4'>

            {/* Basic Information */}
            <h3 className='pt-1 pb-4 font-medium text-[clamp(18px,1.1vw,20px)]'>
              Basic Information
            </h3>

            <div className="grid grid-cols-1 1024:grid-cols-2 gap-x-8 gap-y-6 bg-white rounded-xl px-4 py-5 sm:px-6 lg:px-8">

              <div>
                <label htmlFor="firstname" className="block text-[clamp(16px,0.9vw,18px)] mb-2">
                  First Name
                </label>
                <Field id="firstname" name="firstname" type="text" placeholder="Enter first name" className="h-12 w-full rounded-lg border border-shadow-gargoyle bg-white px-4 py-2 text-[clamp(14px,0.85vw,16px)] outline-none" />
                <ErrorMessage name="firstname" component="span" className="text-red" />
              </div>

              <div>
                <label htmlFor="lastname" className="block text-[clamp(16px,0.9vw,18px)] mb-2">
                  Last Name
                </label>
                <Field id="lastname" name="lastname" type="text" placeholder="Enter last name" className="h-12 w-full rounded-lg border border-shadow-gargoyle bg-white px-4 py-2 text-[clamp(14px,0.85vw,16px)] outline-none" />
                <ErrorMessage name="lastname" component="span" />
              </div>

              <div>
                <label htmlFor="date" className="block text-[clamp(16px,0.9vw,18px)] mb-2">
                  Date
                </label>
                <Field id="date" name="date" type="date" placeholder="Select Date" className="h-12 w-full rounded-lg border border-shadow-gargoyle bg-white px-4 py-2 text-[clamp(14px,0.85vw,16px)] outline-none" />
                <ErrorMessage name="date" component="span" />
              </div>

              <div>
                <label htmlFor="gender" className="block text-[clamp(16px,0.9vw,18px)] mb-2">
                  Gender
                </label>

                <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-1">
                  <label className='flex items-center gap-2 text-[clamp(14px,0.85vw,16px)] text-dim-gray'>
                    <Field type="radio" name="gender" value="Male" className="h-5 w-5 accent-cerulean-blue" />
                    Male
                  </label>

                  <label className='flex items-center gap-2 text-[clamp(14px,0.85vw,16px)] text-dim-gray'>
                    <Field type="radio" name="gender" value="Female" className="h-5 w-5 accent-cerulean-blue" />
                    Female
                  </label>

                  <label className='flex items-center gap-2 text-[clamp(14px,0.85vw,16px)] text-dim-gray'>
                    <Field type="radio" name="gender" value="Other" className="h-5 w-5 accent-cerulean-blue" />
                    Other
                  </label>
                </div>
              </div>

            </div>
          </fieldset>

          {/* Relationship (one choice only) */}
          <fieldset className='min-w-0 shrink-0 bg-cloud-break rounded-xl p-3 sm:p-4'>

            <h3 className='pt-1 pb-4 font-medium text-[clamp(18px,1.1vw,20px)]'>
              Relationship
            </h3>

            <div className="grid grid-cols-1 1024:grid-cols-6 gap-3 bg-white rounded-xl p-3 sm:p-4">

              <label className='min-h-[70px] flex items-center gap-3 rounded-lg border border-platinum px-3 py-3 text-[clamp(20px,1.2vw,24px)] 1024:col-span-3 cursor-pointer'>
                <Field type="radio" name="relationship" value="Child" className="sr-only" />
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-royal-blue">
                  {values.relationship === "Child" && (
                    <img src={blue_tick_icon} alt="" className="h-3 w-3" />
                  )}
                </span>
                Child
              </label>

              <label className='min-h-[70px] flex items-center gap-3 rounded-lg border border-platinum px-3 py-3 text-[clamp(20px,1.2vw,24px)] 1024:col-span-3 cursor-pointer'>
                <Field type="radio" name="relationship" value="Spouse" className="sr-only" />
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-royal-blue">
                  {values.relationship === "Spouse" && (
                    <img src={blue_tick_icon} alt="" className="h-3 w-3" />
                  )}
                </span>
                Spouse
              </label>

              <label className='min-h-[70px] flex items-center gap-3 rounded-lg border border-platinum px-3 py-3 text-[clamp(20px,1.2vw,24px)] 1024:col-span-2 cursor-pointer'>
                <Field type="radio" name="relationship" value="Parent" className="sr-only" />
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-royal-blue">
                  {values.relationship === "Parent" && (
                    <img src={blue_tick_icon} alt="" className="h-3 w-3" />
                  )}
                </span>
                Parent
              </label>

              <label className='min-h-[70px] flex items-center gap-3 rounded-lg border border-platinum px-3 py-3 text-[clamp(20px,1.2vw,24px)] 1024:col-span-2 cursor-pointer'>
                <Field type="radio" name="relationship" value="Guardian" className="sr-only" />
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-royal-blue">
                  {values.relationship === "Guardian" && (
                    <img src={blue_tick_icon} alt="" className="h-3 w-3" />
                  )}
                </span>
                Guardian
              </label>

              <label className='min-h-[70px] flex items-center gap-3 rounded-lg border border-platinum px-3 py-3 text-[clamp(20px,1.2vw,24px)] 1024:col-span-2 cursor-pointer'>
                <Field type="radio" name="relationship" value="Other" className="sr-only" />
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-royal-blue">
                  {values.relationship === "Other" && (
                    <img src={blue_tick_icon} alt="" className="h-3 w-3" />
                  )}
                </span>
                Other
              </label>

            </div>
          </fieldset>

          {/* Contact Details */}
          <fieldset className='min-w-0 shrink-0 bg-cloud-break rounded-xl p-3 sm:p-4'>

            <h3 className='pt-1 pb-4 font-medium text-[clamp(18px,1.1vw,20px)]'>
              Contact Details
            </h3>

            <div className="grid grid-cols-1 1024:grid-cols-2 gap-x-7 gap-y-6 bg-white rounded-xl p-4 sm:px-6 sm:py-5 lg:px-8">

              <div>
                <label htmlFor="ph_number" className="block text-[clamp(16px,0.9vw,18px)] mb-2">
                  Phone Number
                </label>
                <Field id="ph_number" name="ph_number" type="text" placeholder="Enter phone number" className="h-12 w-full rounded-lg border border-shadow-gargoyle bg-white px-4 py-2 text-[clamp(14px,0.85vw,16px)] outline-none" />
                <ErrorMessage name="ph_number" component="span" />
              </div>

              <div>
                <label htmlFor="emergency_number" className="block text-[clamp(16px,0.9vw,18px)] mb-2">
                  Emergency Contact
                </label>
                <Field id="emergency_number" name="emergency_number" type="text" placeholder="Enter emergency contact" className="h-12 w-full rounded-lg border border-shadow-gargoyle bg-white px-4 py-2 text-[clamp(14px,0.85vw,16px)] outline-none" />
                <ErrorMessage name="emergency_number" component="span" />
              </div>

            </div>
          </fieldset>

          {/* Buttons */}
          <div className="flex flex-col 1024:flex-row justify-end gap-3 pb-4 shrink-0">

            <Button
              size="lg"
              shine
              className="h-12 w-full 1024:w-[clamp(120px,11.5vw,190px)] rounded-xl bg-cerulean-blue px-8 text-[clamp(18px,0.9vw,20px)] text-white"
            >
              Save
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="h-12 w-full 1024:w-[clamp(120px,11.5vw,190px)] rounded-xl border border-cerulean-blue bg-white px-8 text-[clamp(18px,0.9vw,20px)] text-cerulean-blue hover:bg-cloud-break"
            >
              Cancel
            </Button>

          </div>

        </Form>
      )}
    </Formik>
  );
};

export default Dependent_form;

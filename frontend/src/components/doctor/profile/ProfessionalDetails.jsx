//---------------------Imports----------------//

import { ErrorMessage, Field, Form, Formik } from "formik";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import apiClient from "../../../services/api/client";
import SaveButton from "./SaveButton";
import FilterDropdown from "../appointments/FilterDropdown";

import { getDoctorProfessionalInitialValues } from "../../../formik/initialValues/doctorProfessional.initialvalues";
import { doctorProfessionalValidationSchema } from "../../../formik/validationSchema/doctorProfessional.validation";

//---------------------Professional Options----------------//

const specialtyOptions = [
  { value: "Allergist", label: "Allergist" },
  { value: "Family Medicine", label: "Family Medicine" },
  { value: "Pediatrics", label: "Pediatrics" },
  { value: "General Surgeon", label: "General Surgeon" },
  { value: "Cardiologist", label: "Cardiologist" },
  { value: "Neurologist", label: "Neurologist" },
  { value: "Gynecologist", label: "Gynecologist" },
  { value: "Pediatrician", label: "Pediatrician" },
  { value: "Orthopedic", label: "Orthopedic" },
  { value: "Dermatologist", label: "Dermatologist" },
];

const languageOptions = [
  { value: "English", label: "English" },
  { value: "Hindi", label: "Hindi" },
  { value: "Gujarati", label: "Gujarati" },
  { value: "Marathi", label: "Marathi" },
  { value: "Punjabi", label: "Punjabi" },
  { value: "Bengali", label: "Bengali" },
  { value: "Malayalam", label: "Malayalam" },
  { value: "Telugu", label: "Telugu" },
  { value: "Tamil", label: "Tamil" },
  { value: "Kannada", label: "Kannada" },
];

//---------------------Professional Details----------------//

const ProfessionalDetails = (props) => {
  const queryClient = useQueryClient();

  const saveProfessional = useMutation({
    mutationFn: async (values) => {
      const response = await apiClient.patch(
        "/api/doctor/profile/professional",
        {
          specialties: values.specialties,
          yearsOfExperience: Number(values.yearsOfExperience),
          qualifications: values.qualifications.trim(),
          medicalRegistrationNumber:
            values.medicalRegistrationNumber.trim(),
          clinicName: values.clinicName.trim(),
          languages: values.languages,
          consultationFees: Number(values.consultationFees),
          bio: values.bio.trim(),
        }
      );

      return response.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["doctor", "profile"] }),
  });

  return (
    <Formik
      enableReinitialize
      initialValues={getDoctorProfessionalInitialValues(props.professional)}
      validationSchema={doctorProfessionalValidationSchema}
      onSubmit={(values) => saveProfessional.mutateAsync(values)}
    >
      {(formikProps) => {
        //---------------------Update Selections----------------//

        const updateSelection = (name, values) => {
          formikProps.setFieldValue(name, values);
          formikProps.setFieldTouched(name, true, false);
        };

        //---------------------Specialty Functions----------------//

        const handleAddSpecialty = (option) => {
          const selected = formikProps.values.specialties;

          if (!selected.includes(option)) {
            updateSelection("specialties", [...selected, option]);
          }
        };

        const handleRemoveSpecialty = (option) => {
          const selected = formikProps.values.specialties.filter(
            (item) => item !== option
          );

          updateSelection("specialties", selected);
        };

        //---------------------Language Functions----------------//

        const handleAddLanguage = (option) => {
          const selected = formikProps.values.languages;

          if (!selected.includes(option)) {
            updateSelection("languages", [...selected, option]);
          }
        };

        const handleRemoveLanguage = (option) => {
          const selected = formikProps.values.languages.filter(
            (item) => item !== option
          );

          updateSelection("languages", selected);
        };

        //---------------------Professional Details UI----------------//

        return (
          <Form
            noValidate
            className="mx-auto flex w-full flex-col gap-8 rounded-[16px] bg-himalayan-white px-4 pb-8 pt-0 640:px-6 1024:px-8"
          >
            {/* Section heading. */}
            <div className="flex min-h-[74px] w-full shrink-0 items-center border-b border-ground-truth py-3">
              <h2 className="font-poppins text-[18px] font-semibold leading-[27px] text-black">
                Professional Details
              </h2>
            </div>

            {/* Professional details form fields. */}
            <div className="flex w-full flex-col gap-8">
              {/*---------------------Specialty----------------//*/}

              <div
                className="mx-auto w-full max-w-[90%] 1024:mx-0 1024:max-w-[93.8%]"
                title="Click to edit"
              >
                <label
                  htmlFor="professional-specialties"
                  className="mb-[10px] block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  Specialty
                </label>

                <Field name="specialties">
                  {({ field }) => (
                    <FilterDropdown
                      ariaLabel="Choose specialties"
                      options={specialtyOptions}
                      multiple
                      selectedValues={field.value}
                      onChange={handleAddSpecialty}
                      onRemove={handleRemoveSpecialty}
                    />
                  )}
                </Field>

                <ErrorMessage
                  name="specialties"
                  component="p"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/*---------------------Experience and Qualifications----------------//*/}

              <div className="mx-auto grid w-full max-w-[90%] grid-cols-1 gap-x-5 gap-y-6 640:grid-cols-2 1024:mx-0 1024:max-w-[93.8%] 1800:gap-y-0">
                {/* Years of Experience. */}
                <div className="flex w-full flex-col gap-2.5">
                  <label
                    htmlFor="professional-yearsOfExperience"
                    className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                  >
                    Years of Experience
                  </label>

                  <Field
                    id="professional-yearsOfExperience"
                    name="yearsOfExperience"
                    type="number"
                    inputMode="numeric"
                    required
                    title="Click to edit"
                    className="min-h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20"
                  />

                  <ErrorMessage
                    name="yearsOfExperience"
                    component="p"
                    className="font-lato text-xs leading-4 text-whero-red"
                  />
                </div>

                {/* Qualifications. */}
                <div className="flex w-full flex-col gap-2.5">
                  <label
                    htmlFor="professional-qualifications"
                    className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                  >
                    Qualifications
                  </label>

                  <Field
                    id="professional-qualifications"
                    name="qualifications"
                    type="text"
                    required
                    title="Click to edit"
                    className="min-h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20"
                  />

                  <ErrorMessage
                    name="qualifications"
                    component="p"
                    className="font-lato text-xs leading-4 text-whero-red"
                  />
                </div>
              </div>

              {/*---------------------Clinic and Languages----------------//*/}

              <div className="flex w-full flex-col gap-[42px]">
                {/* Medical registration number and clinic name. */}
                <div className="mx-auto grid w-full max-w-[90%] grid-cols-1 gap-x-5 gap-y-6 640:grid-cols-2 1024:mx-0 1024:max-w-[93.8%] 1800:gap-y-0">
                  {/* Medical Registration Number. */}
                  <div className="flex w-full flex-col gap-2.5">
                    <label
                      htmlFor="professional-medicalRegistrationNumber"
                      className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                    >
                      Medical Registration Number
                    </label>

                    <Field
                      id="professional-medicalRegistrationNumber"
                      name="medicalRegistrationNumber"
                      type="text"
                      required
                      title="Click to edit"
                      className="min-h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20"
                    />

                    <ErrorMessage
                      name="medicalRegistrationNumber"
                      component="p"
                      className="font-lato text-xs leading-4 text-whero-red"
                    />
                  </div>

                  {/* Clinic or Hospital Name. */}
                  <div className="flex w-full flex-col gap-2.5">
                    <label
                      htmlFor="professional-clinicName"
                      className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                    >
                      Clinic / Hospital Name
                    </label>

                    <Field
                      id="professional-clinicName"
                      name="clinicName"
                      type="text"
                      required
                      title="Click to edit"
                      className="min-h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20"
                    />

                    <ErrorMessage
                      name="clinicName"
                      component="p"
                      className="font-lato text-xs leading-4 text-whero-red"
                    />
                  </div>
                </div>

                {/* Languages multi-select dropdown. */}
                <div
                  className="mx-auto w-full max-w-[90%] 1024:mx-0 1024:max-w-[93.8%]"
                  title="Click to edit"
                >
                  <label
                    htmlFor="professional-languages"
                    className="mb-[10px] block font-poppins text-[18px] font-medium leading-[27px] text-black"
                  >
                    Languages
                  </label>

                  <Field name="languages">
                    {({ field }) => (
                      <FilterDropdown
                        ariaLabel="Choose languages"
                        options={languageOptions}
                        multiple
                        selectedValues={field.value}
                        onChange={handleAddLanguage}
                        onRemove={handleRemoveLanguage}
                      />
                    )}
                  </Field>

                  <ErrorMessage
                    name="languages"
                    component="p"
                    className="font-lato text-xs leading-4 text-whero-red"
                  />
                </div>
              </div>

              {/*---------------------Consultation Fees----------------//*/}

              <div className="mx-auto w-full max-w-[90%] 1024:mx-0 1024:max-w-[93.8%]">
                <div className="flex w-full flex-col gap-2.5">
                  <label
                    htmlFor="professional-consultationFees"
                    className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                  >
                    Consultation Fees
                  </label>

                  <Field
                    id="professional-consultationFees"
                    name="consultationFees"
                    type="number"
                    inputMode="decimal"
                    required
                    title="Click to edit"
                    className="min-h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20"
                  />

                  <ErrorMessage
                    name="consultationFees"
                    component="p"
                    className="font-lato text-xs leading-4 text-whero-red"
                  />
                </div>
              </div>

              {/*---------------------Professional Bio----------------//*/}

              <div className="mx-auto w-full max-w-[90%] 1024:mx-0 1024:max-w-[93.8%]">
                <div className="flex w-full flex-col gap-2.5">
                  <label
                    htmlFor="professional-bio"
                    className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                  >
                    Short Professional Bio
                  </label>

                  <Field
                    id="professional-bio"
                    name="bio"
                    as="textarea"
                    rows={3}
                    required
                    title="Click to edit"
                    className="h-[54px] min-h-[54px] w-full resize-y rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20"
                  />

                  <ErrorMessage
                    name="bio"
                    component="p"
                    className="font-lato text-xs leading-4 text-whero-red"
                  />
                </div>
              </div>

              {saveProfessional.isError && (
                <p
                  role="alert"
                  className="text-center font-lato text-sm text-whero-red"
                >
                  {saveProfessional.error?.response?.data?.message ||
                    "Could not save professional details. Please try again."}
                </p>
              )}

              {saveProfessional.isSuccess && (
                <p
                  role="status"
                  className="text-center font-lato text-sm text-green-700"
                >
                  Professional details saved.
                </p>
              )}

              <SaveButton
                label={
                  saveProfessional.isPending ? "Saving..." : "Save Changes"
                }
                type="submit"
                disabled={
                  formikProps.isSubmitting || saveProfessional.isPending
                }
                variant="professional-profile"
              />
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default ProfessionalDetails;
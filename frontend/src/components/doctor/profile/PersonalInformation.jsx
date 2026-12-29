//---------------------Imports----------------//

import { useEffect, useRef, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import Button from "../../common/Button";

import doctorPhoto from "../../../assets/images/doctor/standard_doctor_avatar.png";
import profileEditIcon from "../../../assets/icons/doctor/profile_edit.svg";

import apiClient from "../../../services/api/client";
import { authStore } from "../../../services/store/authStore";
import { getDoctorProfileInitialValues } from "../../../formik/initialValues/doctorProfile.initialvalues";
import { doctorProfileValidationSchema } from "../../../formik/validationSchema/doctorProfile.validation";
import { isEditableProfileField } from "../../../utils/doctor/profileUtils";

//---------------------Personal Information----------------//

const PersonalInformation = (props) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const localPhotoUrlRef = useRef(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoNotice, setPhotoNotice] = useState(null);

  useEffect(() => {
    let active = true;
    let remotePhotoUrl = null;
    const photoUrl = props.profile?.photoUrl;

    if (!photoUrl) return undefined;

    const token = authStore.getToken();
    const baseURL = (apiClient.defaults.baseURL || "").replace(/\/$/, "");
    fetch(`${baseURL}${photoUrl}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load the profile photo.");
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        remotePhotoUrl = URL.createObjectURL(blob);
        if (localPhotoUrlRef.current) {
          URL.revokeObjectURL(localPhotoUrlRef.current);
          localPhotoUrlRef.current = null;
        }
        setPhotoPreviewUrl(remotePhotoUrl);
      })
      .catch(() => {
        if (active && !localPhotoUrlRef.current) setPhotoPreviewUrl(null);
      });

    return () => {
      active = false;
      if (remotePhotoUrl) URL.revokeObjectURL(remotePhotoUrl);
    };
  }, [props.profile?.photoUrl]);

  useEffect(
    () => () => {
      if (localPhotoUrlRef.current) URL.revokeObjectURL(localPhotoUrlRef.current);
    },
    [],
  );

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validType = ["image/jpeg", "image/png"].includes(file.type);
    const validExtension = /\.(jpe?g|png)$/i.test(file.name);
    if ((!validType && !validExtension) || file.size > 5 * 1024 * 1024) {
      setPhotoNotice({ type: "error", text: "Choose a PNG or JPG image up to 5 MB." });
      return;
    }

    setUploadingPhoto(true);
    setPhotoNotice(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = authStore.getToken();
      const baseURL = (apiClient.defaults.baseURL || "").replace(/\/$/, "");
      const response = await fetch(`${baseURL}/api/doctor/profile/photo`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Could not upload the profile photo.");
      }

      if (localPhotoUrlRef.current) URL.revokeObjectURL(localPhotoUrlRef.current);
      localPhotoUrlRef.current = URL.createObjectURL(file);
      setPhotoPreviewUrl(localPhotoUrlRef.current);
      setPhotoNotice({ type: "success", text: "Profile photo updated." });
      await queryClient.invalidateQueries({ queryKey: ["doctor", "profile"] });
    } catch (error) {
      setPhotoNotice({ type: "error", text: error.message || "Could not upload the profile photo." });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const saveProfile = useMutation({
    mutationFn: async (values) => {
      const response = await apiClient.patch("/api/doctor/profile/personal", {
        firstName: values.firstName,
        lastName: values.lastName,
        mobile: values.mobile,
        address: values.address,
        country: values.country,
        state: values.state,
      });

      return response.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["doctor", "profile"] }),
  });

  return (
    <Formik
      enableReinitialize
      initialValues={getDoctorProfileInitialValues(props.profile)}
      validationSchema={doctorProfileValidationSchema}
      onSubmit={(values) => saveProfile.mutateAsync(values)}
    >
      {({ isSubmitting }) => (
        <Form noValidate className="mx-auto flex w-full flex-col gap-6 rounded-2xl bg-himalayan-white px-4 py-5 640:gap-8 640:px-6 640:py-6 1024:px-8 1024:pb-8 1024:pt-0">

          {/*---------------------Profile Photo----------------//*/}

          <div className="flex w-full flex-col items-center gap-6 640:gap-8">

            {/* Section heading. */}
            <div className="flex w-full items-center border-b border-ground-truth py-[18px] 640:py-[23px]">
              <h2 className="font-poppins text-[18px] font-semibold leading-[27px] text-black">
                Personal Information
              </h2>
            </div>

            {/* Doctor profile photo and edit icon. */}
            <div className="relative size-24 shrink-0 640:h-[106px] 640:w-[109px]">
              <img
                src={photoPreviewUrl || doctorPhoto}
                alt="Doctor avatar with stethoscope"
                className="size-24 rounded-full bg-lilac-murmur object-cover 640:size-[100px]"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile photo"
                title="Change profile photo (PNG or JPG, max 5 MB)"
                className="absolute bottom-0 right-0 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-biloxi-blue shadow-sm hover:bg-medium-persian-blue disabled:cursor-wait disabled:opacity-70 640:left-[77px] 640:top-[52px] 640:bottom-auto 640:right-auto 640:size-[34px]"
              >
                <img src={profileEditIcon} alt="" className="h-4 w-4" />
              </button>
            </div>
          </div>

          {photoNotice && (
            <p
              role={photoNotice.type === "error" ? "alert" : "status"}
              className={`mx-auto w-full rounded-lg border px-4 py-3 font-lato text-sm 640:max-w-[93.8%] ${
                photoNotice.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-green-200 bg-green-50 text-green-800"
              }`}
            >
              {photoNotice.text}
            </p>
          )}

          {/*---------------------Profile Form Fields----------------//*/}

          <div className="mx-auto flex w-full flex-col gap-6 640:max-w-[93.8%] 640:gap-7 1024:gap-8">

            {/* Arrange profile fields in two columns on larger screens. */}
            <div className="grid w-full grid-cols-1 gap-x-5 gap-y-6 768:grid-cols-2 768:gap-y-7 1024:gap-y-8">

              {/* First Name. */}
              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="profile-firstName"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  First Name{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  title="Click to edit"
                  aria-describedby="profile-firstName-error"
                  className="h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="firstName"
                  component="p"
                  id="profile-firstName-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/* Last Name. */}
              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="profile-lastName"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  Last Name{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  title="Click to edit"
                  aria-describedby="profile-lastName-error"
                  className="h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="lastName"
                  component="p"
                  id="profile-lastName-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/* Email Address. */}
              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="profile-email"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  Email Address{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  disabled={!isEditableProfileField("email")}
                  title="This field is read-only"
                  aria-describedby="profile-email-error"
                  className="h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="email"
                  component="p"
                  id="profile-email-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/* Mobile Number. */}
              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="profile-mobile"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  Mobile Number{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-mobile"
                  name="mobile"
                  type="tel"
                  autoComplete="tel"
                  disabled={!isEditableProfileField("mobile")}
                  title="Click to edit"
                  aria-describedby="profile-mobile-error"
                  className="h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="mobile"
                  component="p"
                  id="profile-mobile-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/* Address. */}
              <div className="flex flex-col gap-2.5 768:col-span-2">
                <label
                  htmlFor="profile-address"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  Address{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-address"
                  name="address"
                  as="textarea"
                  rows={4}
                  autoComplete="street-address"
                  disabled={!isEditableProfileField("address")}
                  title="This field is read-only"
                  aria-describedby="profile-address-error"
                  className="h-[100px] w-full resize-y rounded-[10px] border border-overcast-concrete bg-white px-[14px] py-[14px] font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="address"
                  component="p"
                  id="profile-address-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/* Country of Practice. */}
              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="profile-country"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  Country of Practice{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-country"
                  name="country"
                  type="text"
                  autoComplete="country-name"
                  title="Click to edit"
                  aria-describedby="profile-country-error"
                  className="h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[16px] leading-[19px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="country"
                  component="p"
                  id="profile-country-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>

              {/* State of Practice. */}
              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="profile-state"
                  className="block font-poppins text-[18px] font-medium leading-[27px] text-black"
                >
                  State of Practice{" "}
                  <span aria-hidden="true" className="ml-[3px] text-whero-red">
                    *
                  </span>
                </label>

                <Field
                  id="profile-state"
                  name="state"
                  type="text"
                  autoComplete="address-level1"
                  title="Click to edit"
                  aria-describedby="profile-state-error"
                  className="h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white px-[13px] py-3 font-lato text-[18px] leading-[22px] text-black outline-none focus:border-biloxi-blue focus:ring-1 focus:ring-biloxi-blue/20 disabled:cursor-not-allowed disabled:bg-cloud-gray disabled:text-black"
                />

                <ErrorMessage
                  name="state"
                  component="p"
                  id="profile-state-error"
                  className="font-lato text-xs leading-4 text-whero-red"
                />
              </div>
            </div>

            {saveProfile.isError && (
              <p role="alert" className="text-center font-lato text-sm text-whero-red">
                {saveProfile.error?.response?.data?.message ||
                  "Could not save profile. Please try again."}
              </p>
            )}

            {saveProfile.isSuccess && (
              <p role="status" className="text-center font-lato text-sm text-green-700">
                Personal information saved.
              </p>
            )}

            {/*---------------------Save Button----------------//*/}

            <div className="flex w-full justify-center pt-0">
              <Button
                type="submit"
                disabled={isSubmitting || saveProfile.isPending}
                shine
                variant="unstyled"
                size="unstyled"
                className="flex h-[60px] w-full max-w-[218px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] bg-biloxi-blue px-6 font-lato text-xl font-normal leading-[30px] text-white transition-colors hover:bg-medium-persian-blue focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveProfile.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default PersonalInformation;

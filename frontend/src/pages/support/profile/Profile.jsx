// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useEffect, useRef, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { profileInitialValues } from "../../../formik/initialValues/SupportProfile.initialvalues.js";
import { profileValidationSchema } from "../../../formik/validationSchema/SupportProfile.validation.js";
import maleAvatar from "../../../assets/images/doctor/male.png";
import editIcon from "../../../assets/icons/support/edit_icon.svg";
import ConfirmModal from "../../../components/support/ConfirmModel.jsx";
import {
  fetchSupportProfile,
  getSupportToken,
  updateSupportProfile,
} from "../../../services/support/mySupportApi.js";

const PROFILE_STORAGE_KEY = "support_profile_v1";

// -------------------------------------------------------- Form Fields Data -----------------------------------------------//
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

const readStoredProfile = () => {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { values: profileInitialValues, avatar: maleAvatar };
    const parsed = JSON.parse(raw);
    return {
      values: { ...profileInitialValues, ...(parsed.values || {}) },
      avatar: parsed.avatar || maleAvatar,
    };
  } catch {
    return { values: profileInitialValues, avatar: maleAvatar };
  }
};

// -------------------------------------------------------- Component -----------------------------------------------//
const Profile = () => {
  const hasToken = Boolean(getSupportToken());
  const initialStored = readStoredProfile();

  const [formValues, setFormValues] = useState(
    hasToken ? profileInitialValues : initialStored.values
  );
  const [avatarUrl, setAvatarUrl] = useState(
    hasToken ? maleAvatar : initialStored.avatar
  );
  const [customImage, setCustomImage] = useState(null);
  const [pendingValues, setPendingValues] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const persistLocalProfile = (values, avatar) => {
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({ values, avatar })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  useEffect(() => {
    if (!hasToken) return undefined;

    let active = true;

    (async () => {
      await Promise.resolve();
      if (!active) return;

      setLoading(true);
      setError("");

      try {
        const response = await fetchSupportProfile();
        if (!active) return;
        const data = response.data || {};
        setFormValues({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          email: data.email || "",
          contactNumber: data.contactNumber || "",
          gender: data.gender || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "",
        });
        setAvatarUrl(data.profileImage || maleAvatar);
        setCustomImage(data.profileImage || null);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load profile");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [hasToken]);

  const handleSubmit = (values) => {
    setError("");
    setPendingValues(values);
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    if (!pendingValues || saving) return;

    if (!hasToken) {
      setFormValues(pendingValues);
      persistLocalProfile(pendingValues, avatarUrl);
      setPendingValues(null);
      setShowConfirm(false);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...pendingValues,
        ...(customImage !== null ? { profileImage: customImage } : {}),
      };
      const response = await updateSupportProfile(payload);
      const updated = response.data || pendingValues;

      setFormValues({
        firstName: updated.firstName || "",
        lastName: updated.lastName || "",
        email: updated.email || "",
        contactNumber: updated.contactNumber || "",
        gender: updated.gender || "",
        city: updated.city || "",
        state: updated.state || "",
        country: updated.country || "",
      });
      if (updated.profileImage) {
        setAvatarUrl(updated.profileImage);
      }
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
      setPendingValues(null);
      setShowConfirm(false);
    }
  };

  const handleCancel = () => {
    setPendingValues(null);
    setShowConfirm(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setCustomImage(reader.result);
        if (!hasToken) {
          persistLocalProfile(formValues, reader.result);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white px-3 pb-6 pt-4 font-poppins md:px-5 md:pt-5">
      <div className="rounded-2xl bg-venerable-white p-4 md:p-5">
        {loading && (
          <p className="mb-4 text-sm text-dim-grey">Loading profile...</p>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-whero-red/40 bg-white px-4 py-2.5 text-sm text-whero-red">
            {error}
          </div>
        )}

        {/* ----------------------------------------------- Profile Form ----------------------------------------------- */}
        <Formik
          initialValues={formValues}
          validationSchema={profileValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          <Form className="flex flex-col gap-5">
            {/* ----------------------------------------------- Profile Photo ----------------------------------------------- */}
            <div className="relative h-24 w-24">
              <img src={avatarUrl} alt="Profile" className="h-full w-full rounded-full object-cover" />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                className="absolute -right-1 bottom-0 h-8 w-8 cursor-pointer"
              >
                <img src={editIcon} alt="edit" />
              </button>
            </div>

            {/* ----------------------------------------------- Input Fields ----------------------------------------------- */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {fields.map((item) => (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <label htmlFor={item.name} className="font-lato text-lg font-medium leading-[22px] text-black">
                    {item.label} <span className="text-red">*</span>
                  </label>

                  <Field
                    id={item.name}
                    name={item.name}
                    placeholder={item.placeholder}
                    className="h-11 w-full rounded-xl border border-shadow-gargoyle bg-white px-4 text-sm text-noble-black outline-none focus:border-biloxi-blue"
                  />

                  <ErrorMessage name={item.name} component="div" className="font-lato text-xs text-red" />
                </div>
              ))}
            </div>

            {/* ----------------------------------------------- Submit Button ----------------------------------------------- */}
            <button
              type="submit"
              disabled={loading || saving}
              className="h-11 w-fit cursor-pointer rounded-xl bg-biloxi-blue px-6 text-sm text-white hover:bg-primaryBlueHover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </Form>
        </Formik>
      </div>

      {/* ----------------------------------------------- Confirm Popup ----------------------------------------------- */}
      <ConfirmModal isOpen={showConfirm} onConfirm={handleConfirm} onCancel={handleCancel} />
    </div>
  );
};

export default Profile;

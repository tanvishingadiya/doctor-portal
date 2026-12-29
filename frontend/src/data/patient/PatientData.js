// ---------------------------------All imports-------------------------------------//
import dashboard from "../../assets/icons/patient/dashboard.svg";
import appointment from "../../assets/icons/general/appointment_icon.svg";
import doctor from "../../assets/icons/patient/doctor_icon.svg";
import message from "../../assets/icons/general/message_icon.svg";
import myhealth from "../../assets/icons/patient/myhealth_icon.svg";
import record from "../../assets/icons/patient/record_icon.svg";
import device from "../../assets/icons/patient/device_icon.svg";
import community from "../../assets/icons/patient/community_icon.svg";
import insurance from "../../assets/icons/patient/insurancebilling_icon.svg";
import dependents from "../../assets/icons/patient/dependents_icon.svg";
import preferences from "../../assets/icons/patient/preferences_icon.svg";
import quickactions from "../../assets/icons/patient/quickactions_icon.svg";
import help from "../../assets/icons/patient/help_icon.svg";
import profile from "../../assets/icons/general/profile_icon.svg";
import profileicon from "../../assets/images/doctor/patient_avatar.png";
import logoutIcon from "../../assets/icons/general/logout_icon.svg";
import photoIcon from "../../assets/icons/patient/photo_icon.svg";
import videoIcon from "../../assets/icons/patient/video_icon.svg";
import articleIcon from "../../assets/icons/patient/article_icon.svg";
import linkIcon from "../../assets/icons/patient/link_icon.svg";
import hashtagIcon from "../../assets/icons/patient/hashtag_icon.svg";
import tagDoctorIcon from "../../assets/icons/patient/tag_doctor_icon.svg";
import thumbnailIcon from "../../assets/icons/patient/thumbnail_icon.svg";

// Sidebar navigation menu items for the patient portal
export const patientMenu = [
    { name: "Dashboard", path: "/patient/dashboard", icon: dashboard },
    { name: "Appointments", path: "/patient/appointments", icon: appointment },
    { name: "Doctors", path: "/patient/doctors", icon: doctor },
    { name: "Messages", path: "/patient/messages", icon: message },
    { name: "My Health", path: "/patient/my-health", icon: myhealth },
    { name: "Records", path: "/patient/records", icon: record },
    { name: "Devices", path: "/patient/devices", icon: device },
    { name: "Community", path: "/patient/community", icon: community },
    { name: "Insurance & Billing", path: "/patient/insurance-billing", icon: insurance },
    { name: "Dependents", path: "/patient/dependents", icon: dependents },
    { name: "Preferences", path: "/patient/preferences", icon: preferences },
    { name: "Quick Actions", path: "/patient/quick-actions", icon: quickactions },
    { name: "Help", path: "/patient/help", icon: help },
    { name: "Profile", path: "/patient/profile", icon: profile },
    { name: "Logout", path: "/patient/logout", icon: logoutIcon },
];

// Default signed-in patient profile displayed in the header and Add Post form
export const patientProfile = {
    name: "Aarav Shah",
    role: "Patient",
    avatar: profileicon,
};

// Post format tabs and input placeholders used in the Add Post form
export const postTypes = [
    {
        id: "Text",
        label: "Text",
        placeholder: "Write something...",
    },
    {
        id: "Photo",
        label: "Photo",
        placeholder: "Add a photo to share your moment",
        inputIcon: photoIcon,
    },
    {
        id: "Video",
        label: "Video",
        placeholder: "Share a video update",
        inputIcon: videoIcon,
    },
    {
        id: "Article",
        label: "Article",
        placeholder: "Add a short description...",
        inputIcon: articleIcon,
    },
    {
        id: "Link",
        label: "Link",
        placeholder: "Paste a link here",
        inputIcon: linkIcon,
    },
];

// Metadata option chips shown at the bottom of the Add Post form
export const postMetadataChips = [
    { id: "hashtags", label: "Hashtags", icon: hashtagIcon },
    { id: "tagDoctor", label: "Tag doctor", icon: tagDoctorIcon },
    { id: "thumbnail", label: "Thumbnail", icon: thumbnailIcon },
];
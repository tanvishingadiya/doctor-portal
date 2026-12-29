
// ---- New Notification form: values when the page opens and after a notification is sent ----
export const notificationInitialValues = { title: "", audience: "all", message: "" };

// ---- Notification history: audience = value of audienceOptions, unread = shows the red dot ----
export const notificationHistory = [
    { id: 1, title: "Scheduled Maintenance", time: "5 mins ago", message: "Platform will be down from 2 AM to 4 AM", audience: "all", unread: true },
    { id: 2, title: "New Feature Update", time: "30 mins ago", message: "New dashboard features added", audience: "providers", unread: false },
    { id: 3, title: "New Feature Update", time: "10:30 am", message: "New dashboard features added", audience: "patients", unread: false },
    { id: 4, title: "Scheduled Maintenance", time: "10:30 am", message: "Platform will be down from 2 AM to 4 AM", audience: "region", unread: false },
    { id: 5, title: "New Feature Update", time: "30 mins ago", message: "New dashboard features added", audience: "providers", unread: false },
    { id: 6, title: "New Feature Update", time: "10:30 am", message: "New dashboard features added", audience: "patients", unread: false },
];

// -------------------------------------------------------- Target audience options ----------------------------------------------------//

// One object per radio button
export const notificationAudiences = [
    { id: 1, label: 'All Users', value: 'all' },
    { id: 2, label: 'Providers', value: 'providers' },
    { id: 3, label: 'Patients', value: 'patients' },
    { id: 4, label: 'Specific Region', value: 'region' },
]
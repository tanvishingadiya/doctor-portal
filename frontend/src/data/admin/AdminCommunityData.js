// top tabs, each tab shows its own table
export const communityTabs = [
  { key: "feed", label: "Feed Moderation" },
  { key: "blog", label: "Blog Approvals" },
  { key: "group", label: "Group Management" },
  { key: "reported", label: "Reported Content Review" },
];

// table settings per tab: columns (title, data key, width in %), table min width and text size
// big = true gives the larger text and taller rows used in the blog, group and reported tables
export const communityTables = {
  feed: {
    big: false,
    minWidth: "min-w-[1797px]",
    columns: [
      { title: "Post ID", key: "id", width: "w-[19.5%]" },
      { title: "User", key: "user", width: "w-[18.7%]" },
      { title: "Content Preview", key: "content", width: "w-[19.5%]" },
      { title: "Date", key: "date", width: "w-[13.9%]" },
      { title: "Status", key: "status", width: "w-[14.5%]" },
    ],
    actionsWidth: "w-[13.9%]",
  },
  blog: {
    big: true,
    minWidth: "min-w-[1797px]",
    columns: [
      { title: "Blog ID", key: "id", width: "w-[19.5%]" },
      { title: "Author", key: "author", width: "w-[18.7%]" },
      { title: "Title", key: "title", width: "w-[19.5%]" },
      { title: "Date", key: "date", width: "w-[13.9%]" },
      { title: "Status", key: "status", width: "w-[14.5%]" },
    ],
    actionsWidth: "w-[13.9%]",
  },
  group: {
    big: true,
    minWidth: "min-w-[1797px]",
    columns: [
      { title: "Group ID", key: "id", width: "w-[19.5%]" },
      { title: "Name", key: "name", width: "w-[18.7%]" },
      { title: "Members", key: "members", width: "w-[19.5%]" },
      { title: "Created On", key: "date", width: "w-[13.9%]" },
      { title: "Status", key: "status", width: "w-[14.5%]" },
    ],
    actionsWidth: "w-[13.9%]",
  },
  reported: {
    big: true,
    minWidth: "min-w-[1886px]",
    columns: [
      { title: "Report ID", key: "id", width: "w-[18.6%]" },
      { title: "Content Type", key: "type", width: "w-[17.8%]" },
      { title: "Reported By", key: "reportedBy", width: "w-[18.6%]" },
      { title: "Reason", key: "reason", width: "w-[18.6%]" },
      { title: "Date", key: "date", width: "w-[13.3%]" },
    ],
    actionsWidth: "w-[13.3%]",
  },
};

// action icons shown in each row (only the eye works), "pending" rows of the blog table get one extra icon
export const communityActions = {
  feed: ["eye","block", "ban"],
  blog: ["eye", "block"],
  blogPending: ["approve", "eye", "block"],
  group: ["eye", "block"],
  reported: ["eye", "block", "yellowWarning", "restricted"],
};

// feed rows
const feedA = { id: "POST-10234", user: "Aarav Patel", content: "Tips for managing anxiety…", date: "12 Mar 2026", status: "Active" };
const feedB = { id: "POST-1025", user: "Neha Sharma", content: "This platform is useless…", date: "13 Mar 2026", status: "Reported" };

// blog rows
const blogA = { id: "BLOG-20341", author: "Dr. Aarav Patel", title: "Skincare Basics", date: "12 Mar 2026", status: "Active" };
const blogB = { id: "BLOG-20358", author: "Dr. Arjun Shah", title: "Understanding Heart Health", date: "13 Mar 2026", status: "Pending" };

// group rows
const groupA = { id: "GRP-30121", name: "Diabetes Support Group", members: "120", date: "01 Feb 2026", status: "Active" };
const groupB = { id: "GRP-30145", name: "Mental Wellness Circle", members: "85", date: "10 Feb 2026", status: "Reported" };

// reported content rows
const reportA = { id: "RPT-40112", type: "Post", reportedBy: "Neha Sharma", reason: "Inappropriate content", date: "15 Mar 2026" };
const reportB = { id: "RPT-40112", type: "Post", reportedBy: "Aarav Patel", reason: "Misleading information", date: "15 Mar 2026" };

const withKeys = (rows) => rows.map((row, index) => ({ ...row, rowKey: `${row.id}-${index}` }));

export const communityRows = {
  feed: withKeys([feedA, feedA, feedB, feedA, feedA, feedB, feedB, feedB]),
  blog: withKeys([blogA, blogB, blogB, blogA, blogA, blogB, blogB, blogA]),
  group: withKeys([groupA, groupA, groupB, groupA, groupA, groupB, groupB, groupB]),
  reported: withKeys([reportA, reportA, reportA, reportA, reportB, reportB, reportB, reportB]),
};

// side panel per tab: title, rows (label, value) and buttons
// preview: true puts the grey "Content Preview" box after that row
// popup is the key of the popup that the button opens
export const communitySidebars = {
  feed: {
    title: "Feed Post",
    details: [
      { label: "User:", value: "Aarav Patel" },
      { label: "Content:", value: "Tips for managing anxiety during exams include regular breaks and mindfulness.", preview: true },
      { label: "Date:", value: "12 Mar 2026" },
      { label: "Status:", value: "Active" },
    ],
    buttons: [{ label: "Remove Post", popup: "remove", variant: "primary" }],
  },
  blog: {
    title: "Blog",
    details: [
      { label: "Author:", value: "Aarav Patel" },
      { label: "Title:", value: "Skincare Basics for Summer" },
      { label: "Content:", value: "Maintaining hydration and sunscreen use is essential…" },
      { label: "Date:", value: "12 Mar 2026" },
      { label: "Status:", value: "Pending" },
    ],
    buttons: [
      { label: "Remove", popup: "remove", variant: "primary" },
      { label: "Approve", popup: "approve", variant: "light" },
    ],
  },
  group: {
    title: "Group",
    details: [
      { label: "Name:", value: "Diabetes Support Group" },
      { label: "Members:", value: "120" },
      { label: "Created On:", value: "12 Mar 2026" },
      { label: "Description:", value: "A safe space for diabetes patients to share experiences." },
      { label: "Status:", value: "Pending" },
    ],
    buttons: [
      { label: "Remove", popup: "remove", variant: "primary" },
      { label: "Warn User", popup: "warn", variant: "light" },
    ],
  },
  reported: {
    title: "Reported Content",
    details: [
      { label: "Content Type:", value: "Post" },
      { label: "User:", value: "Neha Sharma" },
      { label: "Created On:", value: "12 Mar 2026" },
      { label: "Content:", value: "Tips for managing anxiety during exams include regular breaks and mindfulness.", preview: true },
      { label: "Status:", value: "Active" },
      { label: "Reported By:", value: "Aarav Patel" },
      { label: "Reason:", value: "Inappropriate language" },
      { label: "Reported On:", value: "15 Mar 2026" },
    ],
    // first button is shown alone on the top row
    topButton: { label: "Suspend Account", popup: "suspend", variant: "coral" },
    buttons: [
      { label: "Warn User", popup: "warn", variant: "light" },
      { label: "Remove", popup: "remove", variant: "primary" },
    ],
  },
};

// popup content, icon is chosen in the popup component
export const communityPopups = {
  remove: {
    title: "Remove Content",
    text: "This post will be permanently removed from the platform",
    confirm: "Remove",
    confirmVariant: "primary",
  },
  approve: {
    title: "Approve Content",
    text: "This content will be approved and made visible to users",
    confirm: "Approve",
    confirmVariant: "primary",
  },
  warn: {
    title: "Warn User",
    text: "Are you sure? You want to suspend Dr. Riya Mehta’s Account?",
    confirm: "Send Warning",
    confirmVariant: "primary",
    hasMessage: true,
  },
  suspend: {
    title: "Suspend Account",
    text: "Are you sure? You want to suspend Dr. Riya Mehta’s Account?",
    confirm: "Suspend",
    confirmVariant: "danger",
  },
};

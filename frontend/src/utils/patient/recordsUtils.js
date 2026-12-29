

// Accept plain text or common object labels and fall back to an em dash.
export const getMedicalHistoryDescription = (item) => {
  if (typeof item === "string") return item;

  return item?.description || item?.name || item?.title || "—";
};
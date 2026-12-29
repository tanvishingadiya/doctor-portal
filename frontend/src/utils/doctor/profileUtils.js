//---------------------Editable Profile Fields----------------//
const editableProfileFields = [
  "firstName",
  "lastName",
  "mobile",
  "address",
  "country",
  "state",
];

//---------------------Check Editable Field----------------//
export const isEditableProfileField = (field) =>
  editableProfileFields.includes(field);

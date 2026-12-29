export const validateAddNote = (values) => {
                const errors = {};

                if (!values.note?.trim()) {
                    errors.note = "Enter a note before saving.";
                }

                if (values.note.length > 500) {
                    errors.note = "Note must be 500 characters or fewer.";
                }

                return errors;
            };

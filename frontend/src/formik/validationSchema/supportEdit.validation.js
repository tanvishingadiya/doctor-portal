import * as Yup from 'yup';

export const supportEditValidationSchema = Yup.object().shape({
  status: Yup.string()
    .required('Status is required'),
  assignedAgent: Yup.string()
    .required('Agent is required'),
  internalNote: Yup.string()
    .trim()
    .max(500, 'Internal note cannot exceed 500 characters')
});
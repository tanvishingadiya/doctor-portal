// Error text for a form field. Use it as the component of Formik's <ErrorMessage>:
//   <ErrorMessage name="email" component={FieldError} />
// mt-1 = 4px gap between the input and its error.
export default function FieldError({ children, className = '' }) {
  return (
    <p role="alert" className={`mt-1 font-lato text-sm text-whero-red ${className}`}>
      {children}
    </p>
  )
}

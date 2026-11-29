/** A field's error, or nothing: no line is kept empty for errors (forms.md step 2; FormField shows errors for the shared fields). */
export const formErrorMessage = (name: string, errors: any) => {
  const error = errors[name]?.message;
  return error ? <small className="p-error">{error.toString()}</small> : null;
}

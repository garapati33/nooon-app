type ErrorHandlerProps = { message: string; code: string };

// "NOT_FOUND", "Organization not found."
// "FORBIDDEN", "Organization awaiting approval."
// "NOT_AUTHORIZED", "You are not authorized."

// "NOT_FOUND", "Hotel not found."
// "FORBIDDEN", "Organization awaiting approval."
// "NOT_AUTHORIZED", "You are not authorized."

export function ErrorHandler(props: ErrorHandlerProps) {
  const { message, code } = props;

  return <div>{message}</div>;
}

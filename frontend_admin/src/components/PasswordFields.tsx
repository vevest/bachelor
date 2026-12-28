import { useState } from "react";
import { Checkbox } from "webcoreui/react";
import { Field } from "./ValidatedForm";

export default function PasswordFields() {
  const [visible, setVisible] = useState(false);
  const [length, setLength] = useState(0);
  const props = {
    type: visible ? "text" as const : "password" as const,
    autoComplete: "new-password",
    minLength: 8,
    maxLength: 50,
    required: true,
  };

  return (
    <>
      <Field
        {...props}
        name="account_password"
        label="New password"
        subText={length >= 8 ? "✓ Password length accepted" : "Use 8–50 characters."}
        onChange={(e) => setLength(e.currentTarget.value.length)}
      />
      <Field {...props} name="account_password_confirm" label="Confirm password" />
      <Checkbox label="Show passwords" onChange={(e) => setVisible(e.currentTarget.checked)} />
    </>
  );
}

import { createContext, useContext, useId, useState, type ComponentProps } from "react";
import { Input, Textarea } from "webcoreui/react";
import { fieldError } from "../utils/validations";

type Errors = Record<string, string>;
const FormErrors = createContext<Errors>({});

function validate(form: HTMLFormElement) {
  const errors: Errors = {};
  const password = String(new FormData(form).get("account_password") ?? "");
  for (const field of form.elements) {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)
      || !field.name || field.disabled || field.type === "checkbox") continue;

    const error = fieldError(field.name, field.value, password)
      || (field.maxLength >= 0 && field.value.length > field.maxLength
        ? `Use at most ${field.maxLength} characters.` : field.validationMessage);
    if (error) errors[field.name] = error;
  }
  return errors;
}

export function ValidatedForm({ onSubmit, ...props }: ComponentProps<"form">) {
  const [errors, setErrors] = useState<Errors>({});

  return (
    <FormErrors.Provider value={errors}>
      <form
        {...props}
        noValidate
        method="post"
        onReset={() => setErrors({})}
        onBlur={(e) => {
          const field = e.target;
          if (!field.name) return;
          const error = validate(e.currentTarget)[field.name];
          setErrors((previous) => ({ ...previous, [field.name]: error }));
        }}
        onChange={(e) => {
          const current = validate(e.currentTarget);
          setErrors((previous) => {
            const next: Errors = {};
            for (const name of Object.keys(previous)) next[name] = current[name];
            if (e.target.name === "account_password_confirm") {
              next.account_password_confirm = current.account_password_confirm;
            }
            return next;
          });
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const current = validate(e.currentTarget);
          setErrors(current);
          const [name] = Object.keys(current);
          if (name) {
            const first = e.currentTarget.elements.namedItem(name);
            if (first instanceof HTMLElement) first.focus();
            return;
          }
          onSubmit?.(e);
        }}
      />
    </FormErrors.Provider>
  );
}

function useError(name?: string) {
  const id = useId();
  const error = useContext(FormErrors)[name ?? ""];
  return {
    attrs: error ? { "aria-invalid": true, "aria-describedby": id } : {},
    message: error && <small className="field-error" id={id} role="alert">{error}</small>,
  };
}

export function Field(props: ComponentProps<typeof Input>) {
  const { attrs, message } = useError(props.name);
  return <div><Input {...props} {...attrs} />{message}</div>;
}

export function TextField(props: ComponentProps<typeof Textarea>) {
  const { attrs, message } = useError(props.name);
  return <div><Textarea {...props} {...attrs} />{message}</div>;
}

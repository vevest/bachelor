import { useState, type SubmitEvent } from "react";
import { Button, Card, Grid, Badge } from "webcoreui/react";
import { validToken } from "../utils/validations";
import { Field, ValidatedForm } from "./ValidatedForm";
import PasswordFields from "./PasswordFields";

export default function SignupForm() {
  const token = new URLSearchParams(window.location.search).get("token");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    if (pending || !validToken(token)) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setPending(true);
    setError("");
    try {
      const response = await fetch(
        import.meta.env.PUBLIC_BACKEND_BASE_URL + "/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ ...data, token }),
        },
      );
      if (response.ok) {
        const result = await response.json();
        setSuccess(result.message);
      } else if (response.status === 409) {
        setError("This username, email or service is already registered.");
      } else if (response.status === 400) {
        setError(
          "Check your details and make sure your invitation is still valid.",
        );
      } else {
        setError("Could not create your account. Please try again.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <h1>Sign up</h1>
      {!validToken(token) ? (
        <Badge theme="alert">
          This invitation is invalid. Please request a new link.
        </Badge>
      ) : success ? (
        <Badge theme="success">{success}</Badge>
      ) : (
        <ValidatedForm onSubmit={onSubmit}>
          <Grid>
            <Field
              label="Username"
              name="account_username"
              autoComplete="username"
              minLength={2}
              maxLength={20}
              required
            />
            <Field
              label="Email"
              name="account_email"
              type="email"
              autoComplete="email"
              maxLength={255}
              required
            />
            <PasswordFields />
            {error && <Badge theme="alert">{error}</Badge>}
            <Button type="submit" disabled={pending}>
              {pending ? "Creating account..." : "Sign up"}
            </Button>
          </Grid>
        </ValidatedForm>
      )}
    </Card>
  );
}

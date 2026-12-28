import { Field, ValidatedForm } from "./ValidatedForm";
import PasswordFields from "./PasswordFields";
import { validToken } from "../utils/validations";
import { useEffect, useState, type SubmitEvent } from "react";
import { Button, Card, Grid } from "webcoreui/react";

export default function PasswordForm({ mode }: { mode: "forgot" | "reset" }) {
  const resetting = mode === "reset";
  const [token, setToken] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!resetting) return;

    const url = new URL(window.location.href);
    const value = url.searchParams.get("token") ?? "";
    setToken(validToken(value) ? value : "");
  }, [resetting]);

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || (resetting && !token)) return;

    const data = Object.fromEntries(new FormData(e.currentTarget));
    setPending(true);
    setError("");
    try {
      const response = await fetch(
        import.meta.env.PUBLIC_BACKEND_BASE_URL + "/" + mode + "-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(resetting ? { ...data, token } : data),
        },
      );

      if (response.ok) {
        setSuccess(true);
        if (resetting) {
          window.history.replaceState(null, "", window.location.pathname);
          setToken(null);
        }
      } else if (response.status === 400 && !resetting) {
        setError("Please enter a valid email address.");
      } else if (response.status === 400) {
        const { error } = await response.json();
        if (error === "Invalid or expired reset token" || error === "Invalid reset token") {
          setToken("");
        } else {
          setError("Enter matching passwords between 8 and 50 characters.");
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <Grid>
        <h1>{resetting ? "Reset password" : "Forgot password?"}</h1>
        {success ? (
          <p role="status">
            {resetting
              ? "Your password has been updated. You can now log in."
              : "If an account exists for that email, you'll receive a reset link. The link expires in one hour."}
          </p>
        ) : resetting && token === "" ? (
          <>
            <p role="alert">This reset link is invalid or has expired.</p>
            <Button href="/forgot-password">Request a new link</Button>
          </>
        ) : resetting && token === null ? (
          <p role="status">Reading reset link...</p>
        ) : (
          <ValidatedForm method="post" onSubmit={onSubmit}>
            <Grid>
              {resetting ? (
                <PasswordFields />
              ) : (
                <>
                  <p>Enter your account email to request a password reset link.</p>
                  <Field
                    label="Email"
                    type="email"
                    name="account_email"
                    autoComplete="email"
                    maxLength={255}
                    required
                  />
                </>
              )}
              {error && <p role="alert">{error}</p>}
              <Button type="submit" disabled={pending}>
                {resetting
                  ? pending ? "Saving..." : "Save new password"
                  : pending ? "Sending..." : "Send reset link"}
              </Button>
            </Grid>
          </ValidatedForm>
        )}
        <Button theme="flat" href="/login">Back to login</Button>
      </Grid>
    </Card>
  );
}

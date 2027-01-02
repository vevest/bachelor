import { Field, ValidatedForm } from "./ValidatedForm";
import { Button, Card, Grid, Badge } from "webcoreui/react";
import { useEffect, useState, type SubmitEvent } from "react";
import { checkLogin } from "../utils/checkLogin.utils";

export default function LoginForm() {
  const [checking, setChecking] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        if (await checkLogin({ signal: controller.signal })) {
          window.location.replace("/");
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
        setError("Could not check your session. You can still try logging in.");
      }
      setChecking(false);
    }

    checkSession();
    return () => controller.abort();
  }, []);

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;

    const data = Object.fromEntries(new FormData(e.currentTarget));
    setPending(true);
    setError("");

    try {
      const response = await fetch(
        import.meta.env.PUBLIC_BACKEND_BASE_URL + "/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(data),
        },
      );

      if (response.ok) {
        window.location.replace("/");
        return;
      }

      if (response.status === 403) {
        setError("Please verify your email before logging in.");
      } else if (response.status === 400) {
        setError("Check your username or email and password.");
      } else {
        setError("Could not log in. Please try again.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    }
    setPending(false);
  }

  if (checking) return <p role="status">Checking your session...</p>;

  return (
    <Card>
      <h1>Login</h1>
      <Grid>
        <ValidatedForm onSubmit={onSubmit}>
          <Grid>
            <Field
              type="text"
              label="Username or email"
              name="account_login"
              maxLength={255}
              autoComplete="username"
              required
            />
            <Field
              type="password"
              label="Password"
              name="account_password"
              minLength={8}
              maxLength={50}
              autoComplete="current-password"
              required
            />
            {error && (
              <Badge role="alert" theme="alert">
                {error}
              </Badge>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? "Logging in..." : "Log in"}
            </Button>
          </Grid>
        </ValidatedForm>
        <Button theme="flat" href="/forgot-password">
          Forgot password?
        </Button>
      </Grid>
    </Card>
  );
}

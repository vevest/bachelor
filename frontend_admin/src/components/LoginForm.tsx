import { Button, Card, Grid, Input } from "webcoreui/react";

export default function LoginForm() {
  return (
    <Card>
      <h1>Login</h1>
      <Grid>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            //DONE: tilføj post funktion
            const formdata = new FormData(e.target);
            const data = Object.fromEntries(formdata);
            console.log(data);
            const req = fetch(
              import.meta.env.PUBLIC_BACKEND_BASE_URL + "/login",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(data),
              },
            )
              .then((res) => res)
              .then((d) => {
                console.log(d);
                if (d.status == 201) {
                  e.target.reset();
                }
              });

            console.log(req);
          }}
        >
          <Grid>
            <Input type="text" placeholder="" label="Email" name="email" />
            <Input
              type="text"
              placeholder=""
              label="Password"
              name="password"
            />
            <Button>login</Button>
          </Grid>
        </form>
        <Button theme="flat" href="/forgot-password">
          forgot Password
        </Button>
      </Grid>
    </Card>
  );
}

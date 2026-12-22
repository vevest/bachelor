import { Button, Card, Grid, Input } from "webcoreui/react";

export default function SignupForm() {
  const urlSearchParams = new URLSearchParams(window.location.search);
  const token = urlSearchParams.get("token");
  console.log(token);

  return token ? (
    <Card>
      <h1>Sign Up</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          //DONE: tilføj post funktion
          const formdata = new FormData(e.target);
          formdata.set("token", token);
          const data = Object.fromEntries(formdata);
          console.log(data);
          const req = fetch(
            import.meta.env.PUBLIC_BACKEND_BASE_URL + "/signup",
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
          <Input type="text" placeholder="" label="Username" name="username" />
          <Input type="text" placeholder="" label="Email" name="email" />
          <Input type="text" placeholder="" label="Password" name="password" />
          <Input
            type="text"
            placeholder=""
            label="Repeat password"
            name="repeat_password"
          />
          <Button>Sign Up</Button>
        </Grid>
      </form>
    </Card>
  ) : (
    "error: couldn't find signup token"
  );
}

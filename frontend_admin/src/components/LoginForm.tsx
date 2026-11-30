import { Button, Card, Grid, Input } from "webcoreui/react";

export default function LoginForm() {
  return (
    <Card>
      <h1>Login</h1>

      <form>
        <Grid>
          <Input type="text" placeholder="" label="Email" />
          <Input type="text" placeholder="" label="Password" />
          <Button>login</Button>
        </Grid>
      </form>
    </Card>
  );
}

import { Button, Card, Grid, Input, OTPInput } from "webcoreui/react";

export default function SignupForm() {
  return (
    <Card>
      <h1>Sign Up</h1>

      <form>
        <Grid>
          <OTPInput length={5}></OTPInput>
          <Input type="text" placeholder="" label="Username" />
          <Input type="text" placeholder="" label="Email" />
          <Input type="text" placeholder="" label="Password" />
          <Input type="text" placeholder="" label="Repeat password" />
          <Button>Sign Up</Button>
        </Grid>
      </form>
    </Card>
  );
}

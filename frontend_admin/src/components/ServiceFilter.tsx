import { Checkbox, Collapsible, Button, Grid } from "webcoreui/react";
import { accommodations } from "../types/accommodation.type";

export default function ServiceFilter() {
  return (
    <Collapsible
      on={<Button>Show filters</Button>}
      off={<Button>Close</Button>}
      maxHeight="1000px"
    >
      <Grid>
        {accommodations.map((accommodation) => {
          return <Checkbox label={accommodation.label}></Checkbox>;
        })}
      </Grid>
    </Collapsible>
  );
}

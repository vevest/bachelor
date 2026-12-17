import { Checkbox, Collapsible, Button, Grid } from "webcoreui/react";
import { accommodations } from "../types/accommodation.type";

export default function ServiceFilter({
  onChange,
}: {
  onChange: (e: any) => void;
}) {
  return (
    <Collapsible
      on={<Button>Show filters</Button>}
      off={<Button>Close</Button>}
      maxHeight="1000px"
    >
      <form onChange={onChange} onLoad={onChange}>
        <Grid>
          {accommodations.map((accommodation) => {
            return (
              <Checkbox
                label={accommodation.label}
                name={accommodation.id}
                checked={true}
                key={accommodation.id}
              ></Checkbox>
            );
          })}
        </Grid>
      </form>
    </Collapsible>
  );
}

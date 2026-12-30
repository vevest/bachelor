import { Grid } from "webcoreui/react";
import { accommodations } from "../types/accommodation.type";
import CheckboxCard from "./CheckboxCard";

type Props = {
  selected: string[];
  disabled?: boolean;
  onChange: (ids: string[]) => void;
};

export default function PreferenceGrid({ selected, disabled, onChange }: Props) {
  return (
    <Grid column={{ xs: 2 }} gap="sm">
      {accommodations.map((item) => {
        const checked = selected.includes(item.id);
        return (
          <CheckboxCard
            key={item.id}
            item={item}
            checked={checked}
            disabled={disabled}
            onToggle={() => onChange(checked
              ? selected.filter((id) => id !== item.id)
              : [...selected, item.id])}
          />
        );
      })}
    </Grid>
  );
}

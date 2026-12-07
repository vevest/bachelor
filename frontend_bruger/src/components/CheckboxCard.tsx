import { useEffect, useState } from "react";
import { Card, Checkbox } from "webcoreui/react";
import { getSetting, setSetting } from "../utils/localDB";

type CheckboxCardProps = {
  label: string;
  value: string;
  checked: boolean;
};

export default function CheckboxCard(props: CheckboxCardProps) {
  const [checked, setChecked] = useState(false);

  // Load saved preference from IndexedDB
  useEffect(() => {}, []);

  return (
    <Card>
      <Checkbox
        label={props.label}
        name={props.value}
        checked={props.checked}
        onChange={(e) => {
          console.log(e.target.checked);
        }}
      />
    </Card>
  );
}

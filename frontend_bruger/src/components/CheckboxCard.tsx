import { useEffect, useState } from "react";
import { Card, Checkbox } from "webcoreui/react";
import { getSetting, setCheckboxSetting } from "../utils/localDB";

type CheckboxCardProps = {
  label: string;
  value: string;
};

export default function CheckboxCard(props: CheckboxCardProps) {
  const [checked, setChecked] = useState(false);

   // Load saved preference from IndexedDB
  useEffect(() => {
    getSetting("accommodations").then((accommodations) => {
      setChecked(accommodations?.[props.value] ?? false);
    })
    .catch(console.error);
  }, [props.value]);

  return (
    <Card>
      <Checkbox 
        label={props.label} 
        value={props.value} 
        checked={checked} 
        onChange={(e) => {
          const isChecked = e.currentTarget.checked;
           setChecked(isChecked);
           void setCheckboxSetting(props.value, isChecked).catch(console.error);
        }}
      />
    </Card>
  );
}

import { Button, Icon, Image } from "webcoreui/react";
import type { accommodation } from "../types/accommodation.type";
import { accommodationIcons } from "../utils/accommodationIcons";

type CheckboxCardProps = {
  item: accommodation;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
};

export default function CheckboxCard({ item, checked, disabled, onToggle }: CheckboxCardProps) {
  const icon = accommodationIcons[`../assets/icons/${item.accommodation_icon}`];
  return (
    <Button
      type="button"
      className="preference"
      theme={checked ? "secondary" : "outline"}
      aria-pressed={checked}
      disabled={disabled}
      onClick={onToggle}
    >
      {icon && <Image src={icon} width={32} height={32} alt="" />}
      <span>{item.label}</span>
      {checked && <Icon type="check" size={18} />}
    </Button>
  );
}

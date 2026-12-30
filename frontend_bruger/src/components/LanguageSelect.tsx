import { Select } from "webcoreui/react";
import { languages, type language } from "../types/language.type";

const list = languages.map((language: language) => {
  return {
    name: language.title,
    value: language.languageCode,
    icon: language.icon,
  };
});

type languageSelectProps = {
  value?: string;
  disabled?: boolean;
  onChange: (key: "language", value: string) => void | Promise<void>;
};

export default function LanguageSelect(props: languageSelectProps) {
  return (
    <Select
      key={props.value}
      name="selectLanguage"
      label="Preferred language"
      value={props.value ?? "en"}
      disabled={props.disabled}
      updateValue={false}
      itemGroups={[{ items: list }]}
      required
      showSearchBar={false}
      showSearchBarIcon={false}
      onChange={(e) => {
        if (list.some((item) => item.value === e.value)) {
          void props.onChange("language", e.value);
        }
      }}
    />
  );
}

import { Icon, Input } from "webcoreui/react";
import type { service } from "../types/service.type";
import { useState } from "react";

export default function SearchBar({
  onSearch,
}: {
  onSearch: (e: any) => void;
}) {
  return (
    <Input onChange={onSearch}>
      <Icon type="search"></Icon>
    </Input>
  );
}

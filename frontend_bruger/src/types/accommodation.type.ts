export type accommodation = {
  id: string;
  label: string | null;
  iconPath?: string;
};

export const accommodations: accommodation[] = [
  { id: "1", label: "A hot meal" },
  { id: "2", label: "A place to sleep" },
  { id: "3", label: "A shower" },
  { id: "4", label: "Clean clothes" },
  { id: "5", label: "Medical care" },
  { id: "6", label: "Advice and guidance" },
  { id: "7", label: "A place to wash clothes" },
];

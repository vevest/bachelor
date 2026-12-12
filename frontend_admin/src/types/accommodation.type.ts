export type accommodation = {
  id: string;
  label: string;
  icon?: string;
  accommodation_icon?: string;
};

// IDs match accommodation_types in db
export const accommodations: accommodation[] = [
  { id: "1", label: "Food" },
  { id: "2", label: "Shelter" },
  { id: "3", label: "Shower" },
  { id: "4", label: "Clothes" },
  { id: "5", label: "Healthcare" },
  { id: "6", label: "Counselling" },
  { id: "7", label: "Laundry" },
  { id: "8", label: "Pets" },
];

export type accommodation = {
  id: string;
  label: string;
  accommodation_icon?: string;
};

export const accommodations: accommodation[] = [
  { id: "1", accommodation_icon: "meal.svg", label: "A hot meal" },
  { id: "2", accommodation_icon: "shelter.svg", label: "A place to sleep" },
  { id: "3", accommodation_icon: "shower.svg", label: "A shower" },
  { id: "4", accommodation_icon: "clothes.svg", label: "Clean clothes" },
  { id: "5", accommodation_icon: "health.svg", label: "Medical care" },
  { id: "6", accommodation_icon: "advice.svg", label: "Advice and guidance" },
  { id: "7", accommodation_icon: "laundry.svg", label: "A place to wash clothes" },
];

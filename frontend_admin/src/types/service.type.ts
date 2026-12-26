import type { accommodation } from "./accommodation.type";
import type { OpeningHours } from "./openingHours.type";

// Extra row details for updating opening hours in the admin app.
export type OpeningHourRow = {
  opening_hours_pk: string;
  day_name_fk: number; // Database: Monday = 1 ... Sunday = 7
  day_name: string;
  open: number; // 0 or 1
  start_time: string; // HH:mm
  end_time: string; // HH:mm
};

export type service = {
  service_pk: string;
  organisation_fk: string;
  service_name: string;
  service_logo: string;
  open: boolean;
  service_open_until: string | null;
  service_accommodations: accommodation[];
  service_street: string;
  service_street_number: string;
  service_zip: string;
  service_city: string;
  service_phone: string;
  service_email: string;
  service_needs_cpr: boolean;
  service_website: string;
  service_cvr: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  service_description: string;
  opening_hours: OpeningHours;
  opening_hours_rows: OpeningHourRow[];
  opening_hours_note: string;
  service_news: {
    title: string;
    date: string;
    description: string;
  }[];
  service_long: string;
  service_lat: string;
  service_lon: string;
  service_slug: string;
};

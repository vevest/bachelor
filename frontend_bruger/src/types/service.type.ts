
import type { accommodation } from './accommodation.type'
import type { OpeningHours } from './openingHours.type'

export type service = {
  service_pk: string
  service_slug: string
  organisation_fk: string
  service_name: string
  service_logo: string
  service_is_open: boolean
  service_open_until: string | null
  service_accommodations: accommodation[]
  service_street: string
  service_street_number: string
  service_zip: string
  service_city: string
  service_phone: string
  service_email: string
  service_needs_cpr: boolean
  service_website: string
  service_cvr: string
  created_at: string
  updated_at: string
  deleted_at: string | null
  service_description: string
  opening_hours: OpeningHours
  service_news: {
    title: string
    date: string
    description: string
  }[]
  service_long: string
  service_lat: string
}

export type ServiceResult = {
  service_pk: string;
  service_name: string;
  service_street: string;
  service_street_number: string;
  service_zip: string;
  service_city: string;
  service_description: string | null;
  match_count: number;
  service_accommodations: accommodation[];
  service_is_open: boolean;
  service_open_until: string | null;
  opening_hours: OpeningHours;
};

export type ServicesResponse = {
  services: ServiceResult[];
  total: number;
};

// Omit reuses the rest from "ServiceResult" and only adds the extra things needed for single service info page
export type SingleServiceResult = Omit<ServiceResult, "match_count"> & {
  service_logo: string | null;
  service_phone: string | null;
  service_email: string | null;
  service_needs_cpr: boolean;
  service_website: string | null;
  service_cvr: string | null;
};

export type SingleServiceResponse = {
  service: SingleServiceResult;
};
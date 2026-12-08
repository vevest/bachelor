import type { OpeningHours, Weekday } from "../types/openingHours.type"
import type { service } from "../types/service.type"

type openingHoursResponse={
          "closes": string,
      "day_name_fk": Weekday,
      "open": boolean,
      "opening_hours_pk": string,
      "opens": string,
      "service_fk": string,
      "updated_at": string
}
type accommodationResponse={
      "accommodation_icon": string,
      "accommodation_pk": number,
      "accommodation_text": string,
      "service_fk": string
}
type serviceResponse ={
    "created_at": string,
  "deleted_at": null,
  "opening_hours": openingHoursResponse[],
  "opening_hours_note": null,
  "organisation_fk": string,
  "service_accommodations": accommodationResponse[],
  "service_city":string,
  "service_cvr": string,
  "service_email": string,
  "service_logo": string,
  "service_name": string,
  "service_needs_cpr": boolean,
  "service_phone": string,
  "service_pk": string,
  "service_street": string,
  "service_street_number": string,
  "service_website": string,
  "service_zip": string,
  "updated_at": null
}
function isOpen(opening_hours:openingHoursResponse[]){
    let open=false
    const today = new Date(Date.now());
    const weekday: Weekday = today.getDay() as Weekday;
    const todaysHours = opening_hours.filter((i)=>{i.day_name_fk==weekday})
    if (todaysHours[0].closes == todaysHours[0].opens){
        open = true
        return open
    }
    todaysHours.forEach((j)=>{
        const openingTime=new Date()
    })
    today.getTime()
    
    console.log()
}
export function parseService(serviceRaw:serviceResponse){
const service:service={
      service_pk:serviceRaw.service_pk,
      organisation_fk: serviceRaw.organisation_fk,
      service_name:serviceRaw.service_name,
      service_logo: serviceRaw.service_logo,
      open: serviceRaw.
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
      service_news: {
        title: string;
        date: string;
        description: string;
      }[];
      service_long: string;
      service_lat: string;
}
}
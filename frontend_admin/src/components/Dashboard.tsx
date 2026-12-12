import {Button, Card, Checkbox, Flex, Grid, Input, Textarea,} from "webcoreui/react";
import type { service, OpeningHourRow } from "../types/service.type";
import type { Weekday } from "../types/openingHours.type";
import { accommodations } from "../types/accommodation.type";
import { weekdayToString } from "../utils/weekdayToString";
import { updateService } from "../utils/api";
import { useState } from "react";
import type { SubmitEvent } from "react";

export default function Dashboard({ service }: { service: service }) {
  const descriptionMaxLength = 500;

  const [details, setDetails] = useState(service);
  const [openingHours, setOpeningHours] = useState<OpeningHourRow[]>(
    service.opening_hours_rows ?? [],
  );
  const [selectedAccommodations, setSelectedAccommodations] = useState<string[]>(
    service.service_accommodations.map((item) => item.id),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const updateInfo = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await updateService(service.service_pk, {
        language: "en",
        service_name: details.service_name,
        service_description: details.service_description,
        opening_hours_note: details.opening_hours_note,
        service_street: details.service_street,
        service_street_number: details.service_street_number,
        service_zip: details.service_zip,
        service_city: details.service_city,
        service_phone: details.service_phone,
        service_email: details.service_email,
        service_website: details.service_website,
        service_needs_cpr: details.service_needs_cpr ? 1 : 0,
        service_accommodations: selectedAccommodations.map(Number),
        opening_hours: openingHours.map((hour) => ({
          opening_hours_pk: hour.opening_hours_pk,
          open: hour.open,
          start_time: hour.start_time,
          end_time: hour.end_time,
        })),
      });
      setMessage("Service updated successfully");
    } catch (ex) {
      setMessage(ex instanceof Error ? ex.message : "Failed to update service");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={updateInfo}>
        <Grid>
          <Card>
            <Grid>
              <h3>Service information</h3>
              <Input
                label="Service name"
                name="service_name"
                value={details.service_name}
                maxLength={100}
                onChange={(e) => setDetails({ ...details, service_name: e.target.value })}
              />
              <h3>Description</h3>
              <Textarea
                name="service_description"
                value={details.service_description}
                subText={`${details.service_description.length}/${descriptionMaxLength}`}
                maxLength={descriptionMaxLength}
                rows={14}
                onChange={(e) => setDetails({ ...details, service_description: e.target.value })}
              />
            </Grid>
          </Card>

          <OpeningHoursWeek
            openingHours={openingHours}
            onChange={(updatedHour) =>
              setOpeningHours(
                openingHours.map((hour) =>
                  hour.opening_hours_pk === updatedHour.opening_hours_pk
                    ? updatedHour
                    : hour,
                ),
              )
            }
          />

          <Card>
            <Grid>
              <h3>Opening hours note</h3>
              <Textarea
                name="opening_hours_note"
                value={details.opening_hours_note}
                rows={4}
                onChange={(e) => setDetails({ ...details, opening_hours_note: e.target.value })}
              />
            </Grid>
          </Card>

          <ContactInfo
            details={details}
            onChange={(changes) => setDetails({ ...details, ...changes })}
          />

          <Card>
            <Grid>
              <h3>Accommodations</h3>
              {accommodations.map((accommodation) => (
                <Checkbox
                  key={accommodation.id}
                  label={accommodation.label}
                  name={accommodation.id}
                  checked={selectedAccommodations.includes(accommodation.id)}
                  onChange={(e) =>
                    setSelectedAccommodations(
                      e.target.checked
                        ? [...selectedAccommodations, accommodation.id]
                        : selectedAccommodations.filter((id) => id !== accommodation.id),
                    )
                  }
                />
              ))}
              <Checkbox
                label="CPR required"
                name="service_needs_cpr"
                checked={details.service_needs_cpr}
                onChange={(e) =>
                  setDetails({ ...details, service_needs_cpr: e.target.checked })
                }
              />
            </Grid>
          </Card>

          <Button disabled={saving}>{saving ? "Saving..." : "Update info"}</Button>
          {message && <p role="status">{message}</p>}
        </Grid>
      </form>
    </Card>
  );
}

function ContactInfo({
  details,
  onChange,
}: {
  details: service;
  onChange: (changes: Partial<service>) => void;
}) {
  return (
    <Card>
      <Grid>
        <h3>Contact information</h3>
        <Input
          label="Street"
          name="service_street"
          value={details.service_street}
          maxLength={50}
          onChange={(e) => onChange({ service_street: e.target.value })}
        />
        <Input
          label="Street number"
          name="service_street_number"
          value={details.service_street_number}
          maxLength={8}
          onChange={(e) => onChange({ service_street_number: e.target.value })}
        />
        <Input
          label="ZIP code"
          name="service_zip"
          value={details.service_zip}
          maxLength={4}
          onChange={(e) => onChange({ service_zip: e.target.value })}
        />
        <Input
          label="City"
          name="service_city"
          value={details.service_city}
          maxLength={25}
          onChange={(e) => onChange({ service_city: e.target.value })}
        />
        <Input
          label="Phone"
          name="service_phone"
          value={details.service_phone}
          maxLength={15}
          onChange={(e) => onChange({ service_phone: e.target.value })}
        />
        <Input
          label="Email"
          name="service_email"
          value={details.service_email}
          maxLength={25}
          onChange={(e) => onChange({ service_email: e.target.value })}
        />
        <Input
          label="Website"
          name="service_website"
          value={details.service_website}
          maxLength={255}
          onChange={(e) => onChange({ service_website: e.target.value })}
        />
      </Grid>
    </Card>
  );
}

function OpeningHoursWeek({
  openingHours,
  onChange,
}: {
  openingHours: OpeningHourRow[];
  onChange: (openingHour: OpeningHourRow) => void;
}) {
  return (
    <Card>
      <Grid>
        <h3>Opening Hours</h3>
        {openingHours.map((hour) => (
          <OpeningHoursDay
            openingHour={hour}
            onChange={onChange}
            key={hour.opening_hours_pk}
          />
        ))}
      </Grid>
    </Card>
  );
}

function OpeningHoursDay({
  openingHour,
  onChange,
}: {
  openingHour: OpeningHourRow;
  onChange: (openingHour: OpeningHourRow) => void;
}) {
  const weekday = weekdayToString((openingHour.day_name_fk - 1) as Weekday);

  return (
    <Flex alignment={{ horizontal: "between", vertical: "center" }}>
      <span>{weekday}</span>
      <Flex alignment={{ horizontal: "evenly", vertical: "center" }}>
        <Checkbox
          label="Open"
          checked={openingHour.open === 1}
          onChange={(e) =>
            onChange({ ...openingHour, open: e.target.checked ? 1 : 0 })
          }
        />
        <Input
          value={openingHour.start_time}
          maxLength={5}
          style={{ width: "5rem" }}
          name={weekday + "_opens"}
          onChange={(e) => onChange({ ...openingHour, start_time: e.target.value })}
        />
        -
        <Input
          value={openingHour.end_time}
          maxLength={5}
          style={{ width: "5rem" }}
          name={weekday + "_closes"}
          onChange={(e) => onChange({ ...openingHour, end_time: e.target.value })}
        />
      </Flex>
    </Flex>
  );
}

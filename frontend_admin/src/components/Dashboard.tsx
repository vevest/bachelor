import { Field, ValidatedForm, TextField } from "./ValidatedForm";
import { hoursError, serviceEmailMaxLength } from "../utils/validations";
import { Button, Card, Checkbox, Flex, Grid, Icon } from "webcoreui/react";
import { useState, type SubmitEvent } from "react";
import type { service, OpeningHourRow } from "../types/service.type";
import type { Weekday } from "../types/openingHours.type";
import { accommodations } from "../types/accommodation.type";
import { weekdayToString } from "../utils/weekdayToString";
import { updateService } from "../utils/api";

const descriptionMaxLength = 1024;
const contactFields = [
  { name: "service_street", label: "Street", maxLength: 50 },
  { name: "service_street_number", label: "Street number", maxLength: 8 },
  { name: "service_zip", inputMode: "numeric", label: "ZIP code", maxLength: 4 },
  { name: "service_city", label: "City", maxLength: 25 },
  { name: "service_phone", type: "tel", label: "Phone (optional)", maxLength: 15 },
  { name: "service_email", type: "email", label: "Email", maxLength: serviceEmailMaxLength },
  { name: "service_website", type: "url", label: "Website (optional)", maxLength: 255 },
] as const;

export default function Dashboard({ service }: { service: service }) {
  const [descriptionLength, setDescriptionLength] = useState(
    service.service_description.length,
  );
  const [openingHours, setOpeningHours] = useState(service.opening_hours_rows ?? []);
  const scheduleError = hoursError(openingHours);
  const [noteLength, setNoteLength] = useState(service.opening_hours_note.length);
  const [serviceSlug, setServiceSlug] = useState(service.service_slug);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function updateHour(updated: OpeningHourRow) {
    setOpeningHours((hours) =>
      hours.map((hour) =>
        hour.opening_hours_pk === updated.opening_hours_pk ? updated : hour,
      ),
    );
  }

  async function updateInfo(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving || scheduleError) return;

    const data = new FormData(e.currentTarget);
    const ids = data.getAll("service_accommodations");
    if (new Set(ids).size !== ids.length || ids.some((id) => !accommodations.some((item) => item.id === id))) {
      setMessage("Please select valid accommodations.");
      return;
    }
    const contact = Object.fromEntries(
      contactFields.map(({ name }) => [name, data.get(name)]),
    );

    setSaving(true);
    setMessage("");
    try {
      const updated = await updateService(serviceSlug, {
        language: "en",
        service_name: data.get("service_name"),
        service_description: data.get("service_description"),
        opening_hours_note: data.get("opening_hours_note"),
        ...contact,
        service_accommodations: ids.map(Number),
        opening_hours: openingHours.map(({ opening_hours_pk, open, start_time, end_time }) => ({
          opening_hours_pk,
          open,
          start_time,
          end_time,
        })),
      });
      setServiceSlug(updated.service_slug);
      setMessage("Service updated successfully");
    } catch (ex) {
      setMessage(ex instanceof Error ? ex.message : "Failed to update service");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ValidatedForm onSubmit={updateInfo} onInput={() => setMessage("")}>
      <Grid gap="default">
        <Grid column={{ md: 2 }} gap="default" className="dashboard-columns">
          <Grid gap="default">
            <Card>
              <Grid gap="md">
                <h2>Service information</h2>
                <Field
                  label="Service name"
                  name="service_name"
                  value={service.service_name}
                  maxLength={100}
                  required
                />
                <TextField
                  label="Description"
                  name="service_description"
                  value={service.service_description}
                  subText={`${descriptionLength}/${descriptionMaxLength}`}
                  maxLength={descriptionMaxLength}
                  rows={6}
                  onChange={(e) => setDescriptionLength(e.currentTarget.value.length)}
                />
              </Grid>
            </Card>

            <Card>
              <Grid gap="md">
                <h2>Contact information</h2>
                <Grid column={{ xs: 2 }} gap="md" className="contact-fields">
                  {contactFields.map((field) => (
                    <Field
                      key={field.name}
                      {...field}
                      required={field.name !== "service_phone" && field.name !== "service_website"}
                      value={service[field.name]}
                    />
                  ))}
                </Grid>
              </Grid>
            </Card>

            <Card>
              <Grid gap="md">
                <h2>Accommodations</h2>
                <Grid column={2} gap="sm" className="dashboard-options">
                  {accommodations.map(({ id, label }) => (
                    <Checkbox
                      key={id}
                      label={label}
                      name="service_accommodations"
                      value={id}
                      checked={service.service_accommodations.some((item) => item.id === id)}
                    />
                  ))}
                </Grid>
              </Grid>
            </Card>
          </Grid>

          <Card>
            <Grid gap="md">
              <h2>Opening hours</h2>
              <small>
                Use 00:00–00:00 for a 24-hour day. If closing time is earlier
                than opening time, the service closes the next day.
              </small>
              <div className="opening-hours">
                {openingHours.map((hour) => (
                  <OpeningHoursDay
                    key={hour.opening_hours_pk}
                    openingHour={hour}
                    onChange={updateHour}
                  />
                ))}
                {!openingHours.length && <p>No opening hours have been set.</p>}
              </div>
              {scheduleError && <p className="field-error" role="alert">{scheduleError}</p>}
              <TextField
                label="Opening hours note (optional)"
                name="opening_hours_note"
                value={service.opening_hours_note}
                maxLength={1024}
                subText={`${noteLength}/1024`}
                onChange={(e) => setNoteLength(e.currentTarget.value.length)}
                rows={4}
              />
            </Grid>
          </Card>
        </Grid>

        <Flex wrap="wrap" alignment={{ horizontal: "end", vertical: "center" }}>
          {message && <p role="status">{message}</p>}
          <Button type="submit" theme="info" disabled={saving || !!scheduleError}>
            <Icon type="check" size={18} />
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </Flex>
      </Grid>
    </ValidatedForm>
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
    <div className="hours-day" role="group" aria-label={weekday}>
      <Flex gap="xs" wrap="wrap" alignment={{ horizontal: "between", vertical: "center" }}>
        <strong>{openingHour.day_name || weekday}</strong>
        <Checkbox
          label="Open"
          checked={openingHour.open === 1}
          onChange={(e) =>
            onChange({
              ...openingHour,
              open: e.target.checked ? 1 : 0,
              start_time: openingHour.start_time || "00:00",
              end_time: openingHour.end_time || "00:00",
            })
          }
        />
      </Flex>
      <div className="hours-times">
        <Field
          label="Opens"
          key={`start-${openingHour.open}`}
          value={openingHour.start_time}
          type="time"
          disabled={!openingHour.open}
          required={!!openingHour.open}
          aria-label={weekday + " opens"}
          name={openingHour.opening_hours_pk + "_opens"}
          onChange={(e) => onChange({ ...openingHour, start_time: e.target.value })}
        />
        <Field
          label="Closes"
          key={`end-${openingHour.open}`}
          value={openingHour.end_time}
          type="time"
          disabled={!openingHour.open}
          required={!!openingHour.open}
          aria-label={weekday + " closes"}
          name={openingHour.opening_hours_pk + "_closes"}
          onChange={(e) => onChange({ ...openingHour, end_time: e.target.value })}
        />
      </div>
    </div>
  );
}

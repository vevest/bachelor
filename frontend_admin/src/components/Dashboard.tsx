import { Field, ValidatedForm, TextField } from "./ValidatedForm";
import { hoursError, serviceEmailMaxLength } from "../utils/validations";
import { Button, Card, Checkbox, Grid } from "webcoreui/react";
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
  { name: "service_phone", type: "tel", label: "Phone", maxLength: 15 },
  { name: "service_email", type: "email", label: "Email", maxLength: serviceEmailMaxLength },
  { name: "service_website", type: "url", label: "Website", maxLength: 255 },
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
    <Card>
      <ValidatedForm onSubmit={updateInfo}>
        <Grid>
          <Card>
            <Grid>
              <h3>Service information</h3>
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
                rows={14}
                onChange={(e) => setDescriptionLength(e.currentTarget.value.length)}
              />
            </Grid>
          </Card>

          <OpeningHoursWeek
            openingHours={openingHours}
            onChange={updateHour}
            error={scheduleError}
          />

          <Card>
            <TextField
              label="Opening hours note"
              name="opening_hours_note"
              value={service.opening_hours_note}
              maxLength={1024}
              subText={`${noteLength}/1024`}
              onChange={(e) => setNoteLength(e.currentTarget.value.length)}
              rows={4}
            />
          </Card>

          <Card>
            <Grid>
              <h3>Contact information</h3>
              {contactFields.map((field) => (
                <Field
                  key={field.name}
                  {...field}
                  required={field.name !== "service_phone" && field.name !== "service_website"}
                  value={service[field.name]}
                />
              ))}
            </Grid>
          </Card>

          <Card>
            <Grid>
              <h3>Accommodations</h3>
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
          </Card>

          <Button type="submit" disabled={saving || !!scheduleError}>
            {saving ? "Saving..." : "Update info"}
          </Button>
          {message && <p role="status">{message}</p>}
        </Grid>
      </ValidatedForm>
    </Card>
  );
}

function OpeningHoursWeek({
  error,
  openingHours,
  onChange,
}: {
  error: string;
  openingHours: OpeningHourRow[];
  onChange: (openingHour: OpeningHourRow) => void;
}) {
  return (
    <Card>
      <section className="opening-hours">
        <h3>Opening hours</h3>
        <p>Use 00:00–00:00 for 24 hours. An earlier closing time means the next day.</p>
        {error && <p className="field-error" role="alert">{error}</p>}
        {openingHours.map((hour) => (
          <OpeningHoursDay
            openingHour={hour}
            onChange={onChange}
            key={hour.opening_hours_pk}
          />
        ))}
      </section>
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
    <div className="hours-day" role="group" aria-label={weekday}>
      <div className="hours-heading">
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
      </div>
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

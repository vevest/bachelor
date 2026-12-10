
import {
  Button,
  Card,
  Checkbox,
  Flex,
  Grid,
  Input,
  Textarea,
} from "webcoreui/react";
import type { service } from "../types/service.type";
import { useState } from "react";
import {
  weekdayDictionary,
  type OpeningInterval,
  type Weekday,
} from "../types/openingHours.type";
import { accommodations } from "../types/accommodation.type";
import type { SubmitEvent } from "react";

export default function Dashboard({ service }: { service: service }) {
  const [descriptionLength, setDescriptionLength] = useState(0);
  const descriptionMaxLength = 500;

  const updateDescriptionLength = (e: any) => {
    setDescriptionLength(e.target.value.length);
  };

  const updateInfo = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    fetch("/edit-service", {
      method: "POST",
      headers: {
        auth: "Example",
      },
      body: JSON.stringify(data),
    });
    console.log(data);
  };

  const weekly = Object.fromEntries(
    Array.from({ length: 7 }, (_, day) => [
      String(day),
      (Array.isArray(service.opening_hours) ? service.opening_hours : [])
        .filter((hour) => hour.open === 1 && hour.day_name_fk % 7 === day)
        .map((hour) => ({
          opens: hour.start_time,
          closes: hour.end_time,
        })),
    ]),
  ) as Record<Weekday, OpeningInterval[]>;

  return (
    <Card>
      <form
        onSubmit={(e) => {
          updateInfo(e);
        }}
      >
        <Grid>
          <Card>
            <Grid>
              <h3>Description</h3>
              <Textarea
                value={service.service_description}
                subText={`${descriptionLength}/${descriptionMaxLength}`}
                onChange={updateDescriptionLength}
                maxLength={descriptionMaxLength}
                name="description"
                rows={14}
              ></Textarea>
            </Grid>
          </Card>

          <OpeningHoursWeek
            week={weekly}
          ></OpeningHoursWeek>

          <ContactInfo
            address={`${service.service_street} ${service.service_street_number}, ${service.service_zip} ${service.service_city}`}
            phone={service.service_phone}
            email={service.service_email}
          ></ContactInfo>

          <Card>
            <Grid>
              {accommodations.map((accommodation) => {
                return (
                  <Checkbox
                    label={accommodation.label}
                    name={accommodation.id}
                    checked={service.service_accommodations
                      .map((i) => {
                        return i.id;
                      })
                      .includes(accommodation.id)}
                    key={accommodation.id}
                  ></Checkbox>
                );
              })}
            </Grid>
          </Card>

          <Button>Update info</Button>
        </Grid>
      </form>
    </Card>
  );
}

function ContactInfo({
  address,
  phone,
  email,
}: {
  address: string;
  phone: string;
  email: string;
}) {
  return (
    <Card>
      <Grid>
        <h3>Contact information</h3>
        <Input label="address" value={address} name="address"></Input>
        <Input label="phone" value={phone} name="phone"></Input>
        <Input label="email" value={email} name="email"></Input>
      </Grid>
    </Card>
  );
}

function OpeningHoursWeek({
  week,
}: {
  week: Record<Weekday, OpeningInterval[]>;
}) {
  return (
    <Card>
      <Grid>
        <h3>Opening Hours</h3>
        {Object.entries(week).map((day) => {
          return (
            <OpeningHoursDay openingHours={day} key={day[0]}></OpeningHoursDay>
          );
        })}
      </Grid>
    </Card>
  );
}

function OpeningHoursDay({
  openingHours,
}: {
  openingHours: [string, OpeningInterval[]];
}) {
  const weekday = weekdayDictionary[Number(openingHours[0])];

  return (
    <Grid>
      {openingHours[1].map((interval) => {
        return (
          <Flex
            alignment={{ horizontal: "between" }}
            key={weekday + interval.opens}
          >
            <span>{weekday}</span>
            <Flex alignment={{ horizontal: "evenly", vertical: "center" }}>
              <Input
                value={interval.opens}
                maxLength={5}
                style={{ width: "4rem" }}
                name={weekday + "_opens"}
              ></Input>
              -
              <Input
                value={interval.closes}
                maxLength={5}
                style={{ width: "4rem" }}
                name={weekday + "_closes"}
              ></Input>
            </Flex>
          </Flex>
        );
      })}
    </Grid>
  );
}

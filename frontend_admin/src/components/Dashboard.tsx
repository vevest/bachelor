import {
  Card,
  Checkbox,
  Flex,
  Grid,
  Group,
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

export default function Dashboard({ service }: { service: service }) {
  const [descriptionLength, setDescriptionLength] = useState(0);
  const descriptionMaxLength = 500;
  const updateDescriptionLength = (e: any) => {
    setDescriptionLength(e.target.value.length);
  };
  return (
    <Card>
      <form>
        <Grid>
          <Card>
            <Grid>
              <h3>Description</h3>
              <Textarea
                value={service.service_description}
                subText={`${descriptionLength}/${descriptionMaxLength}`}
                onChange={updateDescriptionLength}
                maxLength={descriptionMaxLength}
                rows={14}
              ></Textarea>
            </Grid>
          </Card>

          <OpeningHoursWeek
            week={service.opening_hours.weekly}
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
        <Input label="address" value={address}></Input>
        <Input label="phone" value={phone}></Input>
        <Input label="email" value={email}></Input>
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
              ></Input>
              -
              <Input
                value={interval.closes}
                maxLength={5}
                style={{ width: "4rem" }}
              ></Input>
            </Flex>
          </Flex>
        );
      })}
    </Grid>
  );
}

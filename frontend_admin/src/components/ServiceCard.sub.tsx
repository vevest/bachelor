import { Button, Card, Flex, Grid, List } from "webcoreui/react";
import type { service } from "../types/service.type";
import OpeningHoursToday from "./OpenUntil.sub";


export default function ServiceCard({ service }: { service: service }) {
  const address = `${service.service_street} ${service.service_street_number}, ${service.service_zip} ${service.service_city}`;

  const list = [
    {
      items: [
        { name: service.service_phone, icon: "" },
        { name: service.service_email, icon: "" },
        { name: address, icon: "" },
      ],
    },
  ];
  //! Temporary
  const weekdayDictionary = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];
  const items = Object.entries(service.opening_hours.weekly)
    .filter(([, hours]) => hours.length > 0)
    .map(([day, hours]) => {
      const times = hours.map(({ opens, closes }) =>
        opens === "00:00" && closes === "00:00" ? "Open 24 hours" : `${opens}–${closes}`,
      );
      return { name: `${weekdayDictionary[Number(day)]}: ${times.join(", ")}` };
    });
  return (
    <Card>
      <Grid>
        <Card>
          <OpeningHoursToday
            openingHours={service.opening_hours}
          ></OpeningHoursToday>
        </Card>
        <h2>{service.service_name}</h2>
        <Grid>
          <Grid>
            <span>
              <b>Description</b>
            </span>
            <Card>
              <p>{service.service_description}</p>
            </Card>
            <span>
              <b>Opening hours</b>
            </span>
            {items.length > 0 ? (
              <List itemGroups={[{ items }]}></List>
            ) : (
              false
            )}
          </Grid>
          <span>
            <b>Contact info</b>
          </span>
          <List itemGroups={list}></List>
        </Grid>
        <Button>See more</Button>
      </Grid>
    </Card>
  );
}

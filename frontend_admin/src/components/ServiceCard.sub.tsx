import { Button, Card, Flex, Grid, List } from "webcoreui/react";
import type { service } from "../types/service.type";
import OpeningHoursToday from "./OpenUntil.sub";
import { useEffect, useState } from "react";

export default function ServiceCard({ service }: { service: service }) {
  const address = `${service.service_street} ${service.service_street_number}, ${service.service_zip} ${service.service_city}`;
  const [openingHours, setOpeningHours] = useState([{ items: [{ name: "" }] }]);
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
  //! Temporary
  useEffect(() => {
    console.log(service);
    if (service) {
      setOpeningHours([
        {
          items: Object.entries(service.opening_hours.weekly)
            .map((e) => {
              if (e[1].length == 0) {
                return "";
              }
              return `${weekdayDictionary[Number(e[0])]}: ${e[1][0]["opens"]}-${e[1][0]["closes"]}`;
            })
            .filter((e) => {
              return e.length > 0;
            })
            .map((e) => {
              return { name: e };
            }),
        },
      ]);
    }
  }, [service]);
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
            {openingHours[0].items.length > 1 ? (
              <List itemGroups={openingHours}></List>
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

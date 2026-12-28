import { isFullDay, weekdayToString } from "../utils/openingHours.utils";
import type { Weekday } from "../types/openingHours.type";
import { Badge, Button, Card, Flex, Grid } from "webcoreui/react";
import type { service } from "../types/service.type";
import IsOpen from "./IsOpen";

export default function SingleServiceCard({ service }: { service: service }) {
  return (
    <Card className="service_info">
      <Flex
        direction="row"
        alignment={{ horizontal: "between", vertical: "center" }}
      >
        <button className="back-btn" onClick={() => window.history.back()}>
          Go back
        </button>
        <IsOpen openingHours={service.opening_hours}></IsOpen>
      </Flex>

      <Flex
        direction="row"
        alignment={{ horizontal: "between", vertical: "end" }}
      >
        <h2>{service.service_name}</h2>
        {service.service_logo && (
          <img
            className="service_logo"
            src={service.service_logo}
            alt={`${service.service_name} logo`}
          />
        )}
      </Flex>

      <p className="service_description">{service.service_description}</p>

      <Grid className="service_info_grid">
        <ul className="opening_hours">
          <h3>Opening hours</h3>
          {Object.entries(service.opening_hours.weekly).map(([day, hours]) => (
            <li key={day}>
              <p className="opening_day">{weekdayToString(Number(day) as Weekday)}</p>
              <p className="opening_hours">
                {hours.map((hour) => isFullDay(hour)
                  ? "Open 24 hours" : `${hour.opens}–${hour.closes}`).join(", ") || "Closed"}
              </p>
            </li>
          ))}
        </ul>

        <ul className="accommodations">
          <h3>Accommodations</h3>
          {service.service_accommodations.map((item) => (
            <li key={item.id}>
              <img
                className="service_icon"
                src={"../src/assets/icons/" + item.accommodation_icon}
                alt="{item.label}"
              />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>

        <Button
          className="info_action"
          onClick={() =>
            (window.location.href = `/map?service=${service.service_pk}`)
          }
        >
          Directions
        </Button>
      </Grid>
    </Card>
  );
}

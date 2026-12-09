import { Badge, Button, Card, Flex, Grid } from "webcoreui/react";
import type { service } from "../types/service.type";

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
        <Badge
          className="open_badge"
          theme={service.open ? "success" : "alert"}
        >
          {service.open ? "Open" : "Closed"}
        </Badge>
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
          {Object.entries(service.opening_hours.weekly).map(([day, hours]) => {
            return hours.length > 0 ? (
              <li
                key={`${service.service_pk}_${day}_${hours[0].opens}_${hours[0].closes}`}
              >
                <p className="opening_day">{day}</p>

                <p className="opening_hours">
                  {hours[0].opens + "-" + hours[0].closes}
                </p>
              </li>
            ) : (
              <p>closed</p>
            );
          })}
        </ul>

        <ul className="accommodations">
          <h3>Accommodations</h3>
          {service.service_accommodations.map((item) => (
            <li key={item.id}>
              <img
                className="service_icon"
                src={"/icons/" + item.accommodation_icon}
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

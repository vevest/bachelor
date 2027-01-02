import { useEffect, useState } from "react";
import { Badge, Button, Card, Flex, Grid, Icon, Image } from "webcoreui/react";
import type { service } from "../types/service.type";
import { accommodationIcons } from "../utils/accommodationIcons";
import { isFullDay } from "../utils/openingHours.utils";
import {
  addressToGoogleMaps,
  hasLocation,
  serviceAddress,
} from "../utils/serviceAddress";
import OpenUntil from "./OpenUntil";

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type Props = { service: service };

export default function SingleServiceCard({ service }: Props) {
  const [now, setNow] = useState<Date>();
  const address = serviceAddress(service);
  const logo = service.service_logo?.trim();

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="service-page">
      <Grid gap="default">
        <Flex
          wrap="wrap"
          gap="sm"
          alignment={{ horizontal: "between", vertical: "center" }}
        >
          <Button
            theme="flat"
            onClick={() => {
              if (document.referrer.startsWith(window.location.origin + "/")) {
                window.history.back();
              } else {
                window.location.href = "/feed";
              }
            }}
          >
            <Icon type="chevron-left" size={16} />
            Go back
          </Button>
          {now && <OpenUntil openingHours={service.opening_hours} now={now} />}
        </Flex>

        <Card>
          <Grid gap="md">
            <Flex alignment={{ vertical: "center" }} gap="md">
              {logo && (
                <Image
                  src={logo}
                  alt=""
                  width={56}
                  height={56}
                  style={{ objectFit: "contain" }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
              <Grid gap="xs" className="service-details">
                <h1>{service.service_name}</h1>
                {service.service_description?.trim() && (
                  <p>{service.service_description}</p>
                )}
              </Grid>
            </Flex>
            {address && <p>{address}</p>}
            {hasLocation(service) && (
              <Flex>
                <Button
                  theme="info"
                  href={
                    addressToGoogleMaps(service) ??
                    `/map?service=${encodeURIComponent(service.slug)}`
                  }
                >
                  Directions via google maps
                  <Icon type="chevron-right" size={16} />
                </Button>
              </Flex>
            )}
          </Grid>
        </Card>

        <Grid column={{ sm: 2 }} gap="default" className="service-columns">
          <Hours service={service} today={now ? (now.getDay() + 6) % 7 : -1} />
          <Grid gap="default">
            {service.service_accommodations.length > 0 && (
              <Card>
                <Grid gap="md">
                  <h2>What’s available</h2>
                  <Flex wrap="wrap" gap="sm">
                    {service.service_accommodations.map((item) => {
                      const icon =
                        accommodationIcons[
                          `../assets/icons/${item.accommodation_icon}`
                        ];
                      return (
                        <Badge theme="outline" key={item.id}>
                          {icon && (
                            <Image src={icon} width={24} height={24} alt="" />
                          )}
                          {item.label}
                        </Badge>
                      );
                    })}
                  </Flex>
                </Grid>
              </Card>
            )}
            <Contact service={service} />
          </Grid>
        </Grid>

        {!!service.service_news?.length && (
          <Grid gap="md">
            <h2>Service updates</h2>
            {service.service_news.map((post, index) => (
              <Card Element="article" key={index}>
                <Grid gap="sm">
                  <small>
                    <time dateTime={post.date}>{post.date}</time>
                  </small>
                  <h3>{post.title}</h3>
                  <p>{post.description}</p>
                </Grid>
              </Card>
            ))}
          </Grid>
        )}
      </Grid>
    </main>
  );
}

function Hours({ service, today }: Props & { today: number }) {
  return (
    <Card>
      <Grid gap="md">
        <h2>Opening hours</h2>
        <Grid gap="sm">
          {Object.entries(service.opening_hours.weekly).map(([day, hours]) => (
            <Flex
              key={day}
              wrap="wrap"
              gap="xs"
              alignment={{ horizontal: "between", vertical: "start" }}
            >
              {Number(day) === today ? (
                <Badge theme="info" aria-current="date">
                  {weekdays[today]}
                </Badge>
              ) : (
                <span>{weekdays[Number(day)]}</span>
              )}
              <Grid gap="xxs">
                {!hours.length && <span>Closed</span>}
                {hours.map((hour) => (
                  <span key={hour.opens}>
                    {isFullDay(hour)
                      ? "Open 24 hours"
                      : `${hour.opens}–${hour.closes}${hour.closes < hour.opens ? " (+1 day)" : ""}`}
                  </span>
                ))}
              </Grid>
            </Flex>
          ))}
        </Grid>
        {service.opening_hours_note?.trim() && (
          <p>{service.opening_hours_note}</p>
        )}
      </Grid>
    </Card>
  );
}

function Contact({ service }: Props) {
  const phone = service.service_phone?.trim();
  const email = service.service_email?.trim();
  const website = service.service_website?.trim();
  const canCall = /^\+?[\d -]+$/.test(phone) && /\d/.test(phone);
  const canEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const canVisit = /^https?:\/\//i.test(website) && URL.canParse(website);
  if (!canCall && !canEmail && !canVisit) return null;

  return (
    <Card>
      <Grid gap="md">
        <h2>Contact</h2>
        {canCall && <a href={`tel:${phone.replace(/[ -]/g, "")}`}>{phone}</a>}
        {canEmail && <a href={`mailto:${email}`}>{email}</a>}
        {canVisit && <a href={website}>{website}</a>}
      </Grid>
    </Card>
  );
}

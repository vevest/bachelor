import { Badge, Button, Card, Flex, Grid } from "webcoreui/react";
import type { ServiceResult } from "../types/service.type";
import Icon from './Icon.astro';
import OpeningHoursToday from './OpenUntil';

const descriptionMaxLength = 100;

type Props = {
    service: ServiceResult;
};

export default function ServiceCard({ service }: Props) {
    const description = service.service_description ?? "";

    return (
        <Card>
            <Grid>
                <Card flat={true}>   
                    <Flex alignment={{ horizontal: "between" }}>
                        <span>
                            {service.service_is_open ? service.service_open_until ? `Open until ${service.service_open_until}` : "Open 24 hours" : "Closed"}
                        </span>

                        <Badge theme={service.service_is_open ? "success" : "alert"}>
                            {service.service_is_open ? "Open" : "Closed"}
                        </Badge>
                    </Flex>
                </Card>

                <Card>
                    <h2>{service.service_name}</h2>
                    <p>
                        {description.substring(0, descriptionMaxLength)}
                        {description.length > descriptionMaxLength ? "..." : ""}
                    </p>
                </Card>

                <Flex>
                    <Card>
                        {service.service_accommodations.map((accommodation) => (
                            <img key={accommodation.id} src={accommodation.iconPath} alt={accommodation.label ?? ""} width={40} height={40}/>
                        ))}
                    </Card>

                    <Card>
                        <Grid>
                            <Button href={`/services/${service.service_pk}`}>
                                See more
                            </Button>
                            <Button href={`/map?service=${service.service_pk}`}>
                                Directions
                            </Button>
                        </Grid>
                    </Card>
                </Flex>
            </Grid>
        </Card>
    );
}
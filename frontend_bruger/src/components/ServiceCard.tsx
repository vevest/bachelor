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


{/* <style>
    .service_card {
        background-color: white;
        max-width: 400px;
        margin: auto;
    }

    .service_card_grid {
        display: grid;
        grid-template-columns: 2fr 1fr;
        grid-template-rows: 1fr 1fr 2.5fr;
        max-height: 16rem;
        gap: 0;
    }

    .service_logo {
        max-width: 7.5rem;
        object-fit: contain;
        place-self: start;
    }

    .open_badge {
        text-align: center;
        place-self: start end;
        padding: 0.7rem 0.9rem;
        border-radius: 0.2rem;
        font-size: 0.7rem;
    }

    h2 {
        font-size: 1.2rem;
        margin-top: 0;
        margin-bottom: 0;
    }

    .opening_hours {
        font-size: 0.7rem;
        text-align: end;
        place-self: start end;
        margin-top: 0.1rem;
        margin-bottom: 0;
    }

    .accommodations {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
        list-style: none;
        padding: 0 0.2rem 0 0;
        margin: 0;
    }

    .accommodations li {
        display: flex;
        flex-direction: row;
        column-gap: 0.4rem;
        align-items: center;
        margin-bottom: 0;
        span {
            font-size: 0.8rem;
        }
    }

    .card_icon {
        width: 2.3rem;
        height: 2.3rem;
        object-fit: contain;
    }

    .card_actions {
        display: flex;
        flex-direction: column;
        place-self: end;
        row-gap: 1rem;

        button {
            background-color: #5F368D;
            color: white;
            border-radius: 0.3rem;
            padding: 0.9rem 0.7rem;
        }
    }

</style> */}
import { useEffect, useState } from 'react'
import { Badge, Button, Card, Flex, Grid } from 'webcoreui/react'
import { getSingleService } from '../utils/api'
import type { SingleServiceResult } from '../types/service.type'

interface Props {service_pk: string}

export default function SingleServiceCard({service_pk}: Props) {
    const [service, setService] = useState<SingleServiceResult | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function loadService() {
            try {
                const data = await getSingleService(service_pk)
                setService(data.service)
            } catch (ex) {
                setError('Failed to load service')
                console.error(ex)
            } finally {
                setLoading(false)
            }
        }
        loadService()
    }, [service_pk])

    if (loading) return <p>Loading service...</p>
    if (error) return <p>{error}</p>
    if (!service) return <p>Service not found</p>

    return (
        <Card className="service_info">
            <Flex direction="row" alignment={{ horizontal: 'between', vertical: 'center' }}>
                <button className="back-btn" onClick={() => window.history.back()}>
                    Go back
                </button>
                <Badge className="open_badge" theme={service.service_is_open ? 'success' : 'alert'}>
                    {service.service_is_open ? 'Open' : 'Closed'}
                </Badge>
            </Flex>

            <Flex direction="row" alignment={{ horizontal: 'between', vertical: 'end' }}>
                <h2>{service.service_name}</h2>
                {service.service_logo && (
                    <img className="service_logo" src={service.service_logo} alt={`${service.service_name} logo`}/>
                )}
            </Flex>

            <p className="service_description">{service.service_description}</p>

            <Grid className="service_info_grid">
                <ul className="opening_hours">
                    <h3>Opening hours</h3>
                    {Object.entries(service.opening_hours).map(([day, hours]) => (
                        <li key={day}>
                            <p className="opening_day">{day}</p>
                            <p className="opening_hours">{hours}</p>
                        </li>
                    ))}
                </ul>

                <ul className="accommodations">
                    <h3>Accommodations</h3>
                    {service.service_accommodations.map((item) => (
                        <li key={item.id}>
                            <img className="service_icon" src={item.iconPath} alt="{item.label}" />
                            <span>{item.label}</span>
                        </li>
                    ))}
                </ul>

                <Button className="info_action" onClick={() => window.location.href = `/map?service=${service.service_pk}`}>
                    Directions
                </Button>
            </Grid>
        </Card>
    )
}

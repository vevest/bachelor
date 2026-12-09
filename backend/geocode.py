import os

import requests


def geocode_service(conn, service_pk):
    with conn.cursor() as cursor:
        cursor.execute(
            """
            SELECT service_street, service_street_number, service_zip, service_city
            FROM services
            WHERE service_pk = %s
            """,
            (service_pk,),
        )
        address = cursor.fetchone()

    # Release the read transaction before waiting on the API.
    conn.commit()

    if address is None or any(
        part is None or not str(part).strip() for part in address
    ):
        return False

    street, number, zip_code, city = (str(part).strip() for part in address)
    response = requests.get(
        "https://api.danskadresseapi.dk/dawa/adgangsadresser",
        headers={"Authorization": f"Bearer {os.environ['DANSKADRESSE_API_KEY']}"},
        params={
            "q": f"{street} {number}, {zip_code} {city}",
            "vejnavn": street,
            "husnr": number,
            "postnr": zip_code,
            "srid": 4326,
            "per_side": 2,
        },
        timeout=10,
    )
    response.raise_for_status()
    matches = response.json()

    if len(matches) != 1:
        return False

    point = matches[0].get("adgangspunkt") or {}
    coordinates = point.get("koordinater")
    if not coordinates or len(coordinates) != 2:
        return False

    lon, lat = coordinates

    with conn.cursor() as cursor:
        cursor.execute(
            """
            UPDATE services
            SET service_coords_lon = %s,
                service_coords_lat = %s
            WHERE service_pk = %s
              AND service_street        <=> %s
              AND service_street_number <=> %s
              AND service_zip           <=> %s
              AND service_city          <=> %s
            """,
            (lon, lat, service_pk, *address),
        )
        updated = cursor.rowcount > 0

    conn.commit()
    return updated
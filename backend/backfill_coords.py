import os

import mysql.connector
import requests
import x
from geocode import geocode_service


def main():
    conn, initial_cursor = x.db()
    initial_cursor.close()
   
    updated = skipped = failed = 0

    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT service_pk
                FROM services
                WHERE service_coords_lon IS NULL
                   OR service_coords_lat IS NULL
                ORDER BY service_pk
            """)
            services = cursor.fetchall()
        conn.commit()

        for (service_pk,) in services:
            try:
                if geocode_service(conn, service_pk):
                    updated += 1
                else:
                    skipped += 1
                    print(f"{service_pk}: no coordinates saved")
            except requests.RequestException as exc:
                failed += 1
                print(f"{service_pk}: API request failed ({type(exc).__name__})")

                if exc.response is not None and exc.response.status_code in (401, 403, 429):
                    print(f"Stopped after API status {exc.response.status_code}.")
                    break

        print(f"Updated {updated}, skipped {skipped}, API failures {failed}.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
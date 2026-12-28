import json
import uuid
from datetime import datetime

from flask import request, jsonify, session
from app import app
from utils import db, geocode, validations
from icecream import ic

# First makring the big SQL statement that has to be used in both get requests
# Shared SELECT used by both GET endpoints; filter by slug or account service ID.
SERVICES_QUERY = """
            WITH daily_hours AS (
                SELECT h.service_fk, (h.day_name_fk - 1) AS weekday,
                       JSON_ARRAYAGG(
                           JSON_OBJECT(
                               'opens', TIME_FORMAT(h.start_time, '%H:%i'),
                               'closes', TIME_FORMAT(h.end_time, '%H:%i')
                           )
                           ORDER BY h.start_time, h.end_time
                       ) AS intervals
                FROM opening_hours AS h
                WHERE h.open = 1
                GROUP BY h.service_fk, (h.day_name_fk - 1)
            ),
            weekly_hours AS (
                SELECT service_fk,
                       JSON_OBJECTAGG(weekday, JSON_QUERY(intervals, '$')) AS weekly
                FROM daily_hours
                GROUP BY service_fk
            )
            SELECT s.*, hours.weekly AS weekly_hours,
                CAST(s.service_coords_lat AS CHAR) AS service_lat,
                CAST(s.service_coords_lon AS CHAR) AS service_lon,
                   (
                        SELECT JSON_ARRAYAGG(
                            JSON_OBJECT(
                                'opening_hours_pk', opening_hours.opening_hours_pk,
                                'day_name_fk', opening_hours.day_name_fk,
                                'open', opening_hours.open,
                                'start_time', TIME_FORMAT(opening_hours.start_time, '%H:%i'),
                                'end_time', TIME_FORMAT(opening_hours.end_time, '%H:%i'),
                                'day_name', day_names.day_name
                            )
                            ORDER BY opening_hours.day_name_fk, opening_hours.start_time
                        )
                        FROM opening_hours
                        JOIN day_names
                            ON opening_hours.day_name_fk = day_names.day_name_pk
                        WHERE opening_hours.service_fk = s.service_pk
                    ) AS opening_hours_rows,
                    (
                        SELECT opening_hours_notes_trans.opening_hours_note
                        FROM opening_hours_notes
                        LEFT JOIN opening_hours_notes_trans
                            ON opening_hours_notes_trans.opening_hours_note_fk = opening_hours_notes.opening_hours_note_pk
                            AND opening_hours_notes_trans.lang_fk = lang.lang_pk
                        WHERE opening_hours_notes.service_fk = s.service_pk
                        LIMIT 1
                    ) AS opening_hours_note,
                    (
                        SELECT JSON_ARRAYAGG(
                            JSON_OBJECT(
                                'id', CAST(a.accommodation_fk AS CHAR),
                                'label', COALESCE(t.accommodation_text, ''),
                                'accommodation_icon', kinds.accommodation_icon
                            )
                            ORDER BY a.accommodation_fk
                        )
                        FROM accommodations AS a
                        JOIN accommodation_types AS kinds
                            ON kinds.accommodation_pk = a.accommodation_fk
                        LEFT JOIN accommodation_trans AS t
                            ON t.accommodation_fk = a.accommodation_fk AND t.lang_fk = lang.lang_pk
                        WHERE a.service_fk = s.service_pk
                    ) AS service_accommodations,
                    (
                        SELECT t.service_description
                        FROM service_descriptions AS d
                        JOIN service_description_trans AS t
                            ON t.service_description_fk = d.service_description_pk
                            AND t.lang_fk = lang.lang_pk
                        WHERE d.service_fk = s.service_pk
                        ORDER BY d.service_description_pk
                        LIMIT 1
                    ) AS service_description,
                    (
                        SELECT JSON_ARRAYAGG(
                            JSON_OBJECT(
                                'title', t.post_title,
                                'date', CAST(DATE(p.created_at) AS CHAR),
                                'description', t.post_content
                            )
                            ORDER BY p.created_at DESC, p.post_pk
                        )
                        FROM posts AS p
                        JOIN post_trans AS t
                            ON t.post_fk = p.post_pk AND t.lang_fk = lang.lang_pk
                        WHERE p.service_fk = s.service_pk AND p.post_visible = 1
                    ) AS service_news
            FROM (SELECT lang_pk FROM langs WHERE lang = %s LIMIT 1) AS lang
            LEFT JOIN services AS s ON s.deleted_at = '0000-00-00 00:00:00'
            LEFT JOIN weekly_hours AS hours ON hours.service_fk = s.service_pk
            WHERE (%s IS NULL OR s.service_slug = %s)
              AND (%s IS NULL OR s.service_pk = %s)
            ORDER BY s.service_name, s.service_pk
            """


def _map_service(row):
    weekly = {str(day): [] for day in range(7)}
    weekly.update(json.loads(row["weekly_hours"] or "{}"))

    return {
        "service_pk": row["service_pk"],
        "organisation_fk": row["organisation_fk"],
        "service_name": row["service_name"],
        "service_logo": row["service_logo"] or "",
        "service_accommodations": json.loads(row["service_accommodations"] or "[]"),
        "service_street": row["service_street"],
        "service_street_number": row["service_street_number"],
        "service_zip": row["service_zip"],
        "service_city": row["service_city"],
        "service_phone": row["service_phone"],
        "service_email": row["service_email"],
        "service_website": row["service_website"],
        "service_cvr": row["service_cvr"],
        "created_at": str(row["created_at"] or ""),
        "updated_at": str(row["updated_at"] or ""),
        "deleted_at": None,
        "service_description": row["service_description"] or "",
        "opening_hours": {"weekly": weekly},
        "opening_hours_rows": json.loads(row["opening_hours_rows"] or "[]"),
        "opening_hours_note": row["opening_hours_note"] or "",
        "service_news": json.loads(row["service_news"] or "[]"),
        "service_lon": row["service_lon"] or "",
        "service_lat": row["service_lat"] or "",
        "service_slug": row["service_slug"] or "",
    }



# get all services
@app.get("/services")
def get_services():
    try:
        # Validate input
        language = validations.validate_language({"language": request.args.get("language", "en")})

        # Connect to database
        connection, cursor = db.db()

        # Get all services
        cursor.execute(SERVICES_QUERY, (language, None, None, None, None))
        rows = cursor.fetchall()

        if not rows:
            return jsonify({"error": "Language not found"}), 400
       
        if rows[0]["service_pk"] is None:
            return jsonify([]), 200
        return jsonify([_map_service(row) for row in rows]), 200
    
    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500
    
    finally:
        if "cursor" in locals(): cursor.close()
        if "connection" in locals(): connection.close()



# get single service
@app.get("/account/service")
@app.get("/services/<service_slug>")
def get_single_service(service_slug=None):
    try:
        service_pk = None
        if service_slug is None:
            account = session.get("account")
            if not account:
                return jsonify({"error": "Authentication required"}), 401
            service_pk = account.get("service_fk")
            if not service_pk:
                return jsonify({"error": "No service assigned"}), 404
        elif not service_slug or len(service_slug) > 100:
            raise Exception("Invalid service_slug", 400)
        language = validations.validate_language({"language": request.args.get("language", "en")})

        # Connect to database
        connection, cursor = db.db()

        # Get selected service
        cursor.execute(SERVICES_QUERY, (
            language, service_slug, service_slug, service_pk, service_pk
        ))
        services = cursor.fetchall()

        if not services:
            return jsonify({"error": "Service not found"}), 404
        if len(services) > 1:
            return jsonify({"error": "Service slug is not unique"}), 409

        response = jsonify(_map_service(services[0]))
        if service_pk:
            response.headers["Cache-Control"] = "private, no-store"
        return response, 200

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "connection" in locals(): connection.close()


# update service
@app.post("/services/<service_slug>")
def post_services(service_slug):
    try:
        account = session.get("account")
        if not account:
            return jsonify({"error": "Authentication required"}), 401

        service_slug = validations.validate_service_slug(service_slug)
        data = validations.validate_json()
        language = validations.validate_language(data)

        # Validate supplied fields before opening the database connection
        if "service_name" in data:
            service_name = validations.validate_service_name(data["service_name"])
        if "service_street" in data:
            service_street = validations.validate_service_street(data["service_street"])
        if "service_street_number" in data:
            service_street_number = validations.validate_service_street_number(data["service_street_number"])
        if "service_zip" in data:
            service_zip = validations.validate_service_zip(data["service_zip"])
        if "service_city" in data:
            service_city = validations.validate_service_city(data["service_city"])
        if "service_phone" in data or "phone" in data:
            service_phone = validations.validate_service_phone(data.get("service_phone", data.get("phone")))
        if "service_email" in data or "email" in data:
            service_email = validations.validate_service_email(data.get("service_email", data.get("email")))
        if "service_website" in data:
            service_website = validations.validate_service_website(data["service_website"])
        if "service_description" in data or "description" in data:
            description = validations.validate_service_description(data.get("service_description", data.get("description")))
        if "opening_hours_note" in data:
            note = validations.validate_opening_hours_note(data["opening_hours_note"])
        if "service_accommodations" in data:
            accommodation_pks = validations.validate_service_accommodations(data["service_accommodations"])
        if "opening_hours" in data:
            opening_hours = validations.validate_opening_hours(data["opening_hours"])

        # Build SQL update for the fields supplied in the request
        updates = []
        values = []

        if "service_name" in data:
            updates.append("service_name = %s")
            values.append(service_name)
        if "service_street" in data:
            updates.append("service_street = %s")
            values.append(service_street)
        if "service_street_number" in data:
            updates.append("service_street_number = %s")
            values.append(service_street_number)
        if "service_zip" in data:
            updates.append("service_zip = %s")
            values.append(service_zip)
        if "service_city" in data:
            updates.append("service_city = %s")
            values.append(service_city)
        if "service_phone" in data or "phone" in data:
            updates.append("service_phone = %s")
            values.append(service_phone)
        if "service_email" in data or "email" in data:
            updates.append("service_email = %s")
            values.append(service_email)
        if "service_website" in data:
            updates.append("service_website = %s")
            values.append(service_website)

        # Connect to database
        connection, cursor = db.db()

        # get service_pk for service with service_slug
        q = """
        SELECT service_pk
        FROM services
        WHERE service_slug = %s
            AND deleted_at = '0000-00-00 00:00:00'
        FOR UPDATE
        """
        cursor.execute(q, (service_slug,))
        services = cursor.fetchall()
        if not services:
            return jsonify({"error": "Service not found"}), 404
        if len(services) > 1:
            return jsonify({"error": "Service slug is not unique"}), 409

        service_pk = services[0]["service_pk"]

        if account.get("service_fk") != service_pk:
            return jsonify({"error": "You cannot edit this service"}), 403

        if "service_accommodations" in data and accommodation_pks:
            cursor.execute("SELECT accommodation_pk FROM accommodation_types")
            valid_ids = {row["accommodation_pk"] for row in cursor.fetchall()}
            if not set(accommodation_pks).issubset(valid_ids):
                raise Exception("Unknown accommodation ID", 400)

        # Get language for translatable fields
        q = """
        SELECT lang_pk
        FROM langs
        WHERE lang = %s
        """
        cursor.execute(q, (language,))
        lang = cursor.fetchone()
        if not lang:
            return jsonify({"error": "Language not found"}), 400
        lang_pk = lang["lang_pk"]

        # Update service fields
        if updates:
            q = f"""
            UPDATE services
            SET {', '.join(updates)}, updated_at = CURRENT_TIMESTAMP
            WHERE service_pk = %s
            """
            cursor.execute(q, (*values, service_pk))

        # Update description in selected language
        if "service_description" in data or "description" in data:
            q = """
            SELECT service_description_pk
            FROM service_descriptions
            WHERE service_fk = %s
            ORDER BY service_description_pk
            LIMIT 1
            """
            cursor.execute(q, (service_pk,))
            description_row = cursor.fetchone()

            if description_row:
                description_pk = description_row["service_description_pk"]
            else:
                description_pk = str(uuid.uuid4())
                q = """
                INSERT INTO service_descriptions (service_description_pk, service_fk)
                VALUES (%s, %s)
                """
                cursor.execute(q, (description_pk, service_pk))

            q = """
            INSERT INTO service_description_trans
                (service_description_fk, lang_fk, service_description)
            VALUES (%s, %s, %s)
            ON DUPLICATE KEY UPDATE service_description = VALUES(service_description)
            """
            cursor.execute(q, (description_pk, lang_pk, description))

        # Update opening hours note in selected language
        if "opening_hours_note" in data:
            q = """
            SELECT opening_hours_note_pk
            FROM opening_hours_notes
            WHERE service_fk = %s
            """
            cursor.execute(q, (service_pk,))
            note_row = cursor.fetchone()

            if note_row:
                note_pk = note_row["opening_hours_note_pk"]
            else:
                note_pk = str(uuid.uuid4())
                q = """
                INSERT INTO opening_hours_notes (opening_hours_note_pk, service_fk)
                VALUES (%s, %s)
                """
                cursor.execute(q, (note_pk, service_pk))

            q = """
            INSERT INTO opening_hours_notes_trans
                (opening_hours_note_fk, lang_fk, opening_hours_note)
            VALUES (%s, %s, %s)
            ON DUPLICATE KEY UPDATE opening_hours_note = VALUES(opening_hours_note)
            """
            cursor.execute(q, (note_pk, lang_pk, note))

        # update accommodations
        if "service_accommodations" in data:
            q = """
            DELETE FROM accommodations
            WHERE service_fk = %s
            """
            cursor.execute(q, (service_pk,))

            for accommodation_pk in set(accommodation_pks):
                q = """
                INSERT INTO accommodations (accommodation_fk, service_fk)
                VALUES (%s, %s)
                """
                cursor.execute(q, (accommodation_pk, service_pk))

        # update opening-hours
        if "opening_hours" in data:
            q = """
            SELECT opening_hours_pk, day_name_fk, open,
                   TIME_FORMAT(start_time, '%H:%i') AS start_time,
                   TIME_FORMAT(end_time, '%H:%i') AS end_time
            FROM opening_hours
            WHERE service_fk = %s
            FOR UPDATE
            """
            cursor.execute(q, (service_pk,))
            validations.validate_week(cursor.fetchall(), opening_hours)

            for opening_hour in opening_hours:
                opening_hours_pk = opening_hour["opening_hours_pk"]
                q = """
                UPDATE opening_hours
                SET open = %s,
                    start_time = %s,
                    end_time = %s
                WHERE opening_hours_pk = %s
                    AND service_fk = %s
                """
                cursor.execute(q, (
                    int(opening_hour["open"]), opening_hour["start_time"],
                    opening_hour["end_time"], opening_hours_pk, service_pk
                ))

        # update timestamp for when serive was last updated
        if not updates:
            q = """
            UPDATE services
            SET updated_at = CURRENT_TIMESTAMP
            WHERE service_pk = %s
            """
            cursor.execute(q, (service_pk,))

        # read slug again bc in case service_name chenged, service_slug also changes
        q = """
        SELECT service_slug
        FROM services
        WHERE service_pk = %s
        """
        cursor.execute(q, (service_pk,))
        updated_slug = cursor.fetchone()["service_slug"]

        connection.commit()
        return jsonify({
            "message": "Service updated",
            "service_pk": service_pk,
            "service_slug": updated_slug
        }), 200

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()

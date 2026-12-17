import json
import uuid
from datetime import datetime

from flask import request, jsonify, session
from app import app
from icecream import ic
import x
from utils.db import db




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
        "service_needs_cpr": bool(row["service_needs_cpr"]),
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
        "slug": row["service_slug"] or "",
    }


@app.get("/services")
@app.post("/services/<service_pk>")
def api_services(service_pk=None):
    try:
        # Validate input
        if service_pk:
            service_pk = x.validate_uuid4(service_pk)

        if request.method == "POST":
            # Authentication: login must store the authenticated account ID in session
            # TODO: Authentication disabled bc login api has to be made
            # account_pk = session.get("account_pk")
            # if not account_pk:
            #     return jsonify({"error": "Authentication required"}), 401

            data = request.get_json(silent=True)
            if not isinstance(data, dict):
                return jsonify({"error": "Expected a JSON object"}), 400

            # Reject unknown fields rather than silently ignoring edits
            allowed_fields = {
                "language", "service_name", "service_street", "service_street_number",
                "service_zip", "service_city", "service_phone", "service_email",
                "service_website", "service_needs_cpr", "service_description",
                "description", "phone", "email", "opening_hours_note",
                "service_accommodations", "opening_hours",
            }
            unknown_fields = set(data) - allowed_fields
            if unknown_fields:
                return jsonify({"error": f"Unknown fields: {', '.join(sorted(unknown_fields))}"}), 400
            if not (set(data) - {"language"}):
                return jsonify({"error": "No fields to update"}), 400

            language = x.validate_language({"language": data.get("language", "en")})
        else:
            language = x.validate_language({"language": request.args.get("language", "en")})

        # Connect to database
        db, cursor = x.db()

        if request.method == "GET":
            # Get all services (existing optimized query)
            cursor.execute("""
                WITH daily_hours AS (
                    SELECT h.service_fk, MOD(h.day_name_fk, 7) AS weekday,
                           JSON_ARRAYAGG(
                               JSON_OBJECT(
                                   'opens', TIME_FORMAT(h.start_time, '%H:%i'),
                                   'closes', TIME_FORMAT(h.end_time, '%H:%i')
                               )
                               ORDER BY h.start_time, h.end_time
                           ) AS intervals
                    FROM opening_hours AS h
                    WHERE h.open = 1
                    GROUP BY h.service_fk, MOD(h.day_name_fk, 7)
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
                ORDER BY s.service_name, s.service_pk
            """, (language,))
            rows = cursor.fetchall()

            if not rows:
                return jsonify({"error": "Language not found"}), 400

            if rows[0]["service_pk"] is None:
                return jsonify([]), 200

            return jsonify([_map_service(row) for row in rows]), 200

        if request.method == "POST":
            # Check account role and whether this account may edit the service
            # TODO: Authentication disabled bc login api has to be made
            # q = """
            # SELECT account_pk, service_fk, account_role
            # FROM accounts
            # WHERE account_pk = %s
            # """
            # cursor.execute(q, (account_pk,))
            # account = cursor.fetchone()

            # if not account:
            #     return jsonify({"error": "Account not found"}), 401

            # # Role 0: admin for one service. Role 1: owner for all services.
            # if account["account_role"] not in (0, 1) or (
            #     account["account_role"] == 0 and account["service_fk"] != service_pk
            # ):
            #     return jsonify({"error": "You cannot edit this service"}), 403

            # Ensure the service exists and has not been deleted
            q = """
            SELECT service_pk
            FROM services
            WHERE service_pk = %s
                AND deleted_at = '0000-00-00 00:00:00'
            FOR UPDATE
            """
            cursor.execute(q, (service_pk,))
            if not cursor.fetchone():
                return jsonify({"error": "Service not found"}), 404

            # Get language for descriptions and opening hours notes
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

            # Update provided fields in services (without overwriting omitted ones)
            fields = {
                "service_name": 100,
                "service_street": 50,
                "service_street_number": 8,
                "service_zip": 4,
                "service_city": 25,
                "service_phone": 15,
                "service_email": 25,
                "service_website": 255,
            }
            updates = []
            values = []
            for field, max_length in fields.items():
                if field in data:
                    value = data[field]
                    if not isinstance(value, str) or len(value) > max_length:
                        raise Exception(f"Invalid {field}", 400)
                    updates.append(f"{field} = %s")
                    values.append(value)

            if "service_needs_cpr" in data:
                if data["service_needs_cpr"] not in (0, 1, True, False):
                    raise Exception("Invalid service_needs_cpr", 400)
                updates.append("service_needs_cpr = %s")
                values.append(int(data["service_needs_cpr"]))

            # Allow the field names currently used by Dashboard.tsx
            for input_name, field, max_length in (
                ("phone", "service_phone", 15),
                ("email", "service_email", 25),
            ):
                if input_name in data and field not in data:
                    value = data[input_name]
                    if not isinstance(value, str) or len(value) > max_length:
                        raise Exception(f"Invalid {input_name}", 400)
                    updates.append(f"{field} = %s")
                    values.append(value)

            if updates:
                q = f"""
                UPDATE services
                SET {', '.join(updates)}, updated_at = CURRENT_TIMESTAMP
                WHERE service_pk = %s
                """
                cursor.execute(q, (*values, service_pk))

            # Update service description in selected language
            if "service_description" in data or "description" in data:
                description = data.get("service_description", data.get("description"))
                if not isinstance(description, str) or len(description) > 1024:
                    raise Exception("Invalid service description", 400)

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
                note = data["opening_hours_note"]
                if not isinstance(note, str) or len(note) > 1024:
                    raise Exception("Invalid opening hours note", 400)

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

            # Update selected accommodations
            if "service_accommodations" in data:
                accommodations = data["service_accommodations"]
                if not isinstance(accommodations, list):
                    raise Exception("Invalid accommodations", 400)

                accommodation_pks = []
                for accommodation in accommodations:
                    if isinstance(accommodation, dict):
                        accommodation = accommodation.get("accommodation_pk", accommodation.get("id"))
                    try:
                        accommodation_pk = int(accommodation)
                    except (TypeError, ValueError):
                        raise Exception("Invalid accommodation ID", 400)
                    if accommodation_pk < 1:
                        raise Exception("Invalid accommodation ID", 400)
                    accommodation_pks.append(accommodation_pk)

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

            # Update existing opening-hours rows (identified by opening_hours_pk)
            if "opening_hours" in data:
                opening_hours = data["opening_hours"]
                if not isinstance(opening_hours, list):
                    raise Exception("Invalid opening hours", 400)

                q = """
                SELECT opening_hours_pk
                FROM opening_hours
                WHERE service_fk = %s
                """
                cursor.execute(q, (service_pk,))
                valid_hours = {row["opening_hours_pk"] for row in cursor.fetchall()}

                for opening_hour in opening_hours:
                    if not isinstance(opening_hour, dict):
                        raise Exception("Invalid opening hours", 400)

                    opening_hours_pk = opening_hour.get("opening_hours_pk")
                    start_time = opening_hour.get("start_time")
                    end_time = opening_hour.get("end_time")
                    is_open = opening_hour.get("open")

                    if opening_hours_pk not in valid_hours or is_open not in (0, 1, True, False):
                        raise Exception("Invalid opening hours", 400)
                    try:
                        datetime.strptime(start_time, "%H:%M")
                        datetime.strptime(end_time, "%H:%M")
                    except (TypeError, ValueError):
                        raise Exception("Invalid opening hours time", 400)

                    q = """
                    UPDATE opening_hours
                    SET open = %s,
                        start_time = %s,
                        end_time = %s
                    WHERE opening_hours_pk = %s
                        AND service_fk = %s
                    """
                    cursor.execute(q, (int(is_open), start_time, end_time, opening_hours_pk, service_pk))

            # Update timestamp even when edits only affect related tables
            if not updates:
                q = """
                UPDATE services
                SET updated_at = CURRENT_TIMESTAMP
                WHERE service_pk = %s
                """
                cursor.execute(q, (service_pk,))

            # Save all changes in one transaction
            db.commit()
            return jsonify({"message": "Service updated", "service_pk": service_pk}), 200

    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()


@app.get("/services")
def get_services():
    try:
        #------------------- validation -------------------
        

        #------------------- Handle data -------------------
        return
        
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()

@app.post("/services/<service_pk>")
def post_services():
    try:
        #------------------- validation -------------------
        #? check authentication
        #? run validation

        #------------------- Handle data -------------------
        #? send data to db etc.
        return
        
    except Exception as ex:
        ic(ex)
        if "db" in locals():
            db.rollback()
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()

from flask import request, jsonify
from app import app
from icecream import ic
import x

@app.get("/get-services")
def api_get_services():
    try:
        # Validate input
        lang = x.validate_language({"language": request.args.get("language", "en")})

        # Connect to database
        db, cursor = x.db()

        # Get selected language
        q = """
        SELECT lang_pk
        FROM langs
        WHERE lang = %s
        """
        cursor.execute(q, (lang,))
        lang = cursor.fetchone()

        if not lang:
            return jsonify({"error": "Language not found"}), 400

        lang_pk = lang["lang_pk"]

        # Get all services with opening hours notes
        q = """
        SELECT
            services.*,
            opening_hours_notes_trans.opening_hours_note
        FROM services
        LEFT JOIN opening_hours_notes
            ON opening_hours_notes.service_fk = services.service_pk
        LEFT JOIN opening_hours_notes_trans
            ON opening_hours_notes_trans.opening_hours_note_fk = opening_hours_notes.opening_hours_note_pk
            AND opening_hours_notes_trans.lang_fk = %s
        WHERE services.deleted_at = '0000-00-00 00:00:00'
        ORDER BY services.service_name ASC
        """
        cursor.execute(q, (lang_pk,))
        services = cursor.fetchall()

        # Get accommodations for all services
        q = """
        SELECT
            accommodations.service_fk,
            accommodation_types.*,
            accommodation_trans.accommodation_text
        FROM accommodations
        JOIN accommodation_types
            ON accommodation_types.accommodation_pk = accommodations.accommodation_fk
        LEFT JOIN accommodation_trans
            ON accommodation_trans.accommodation_fk = accommodation_types.accommodation_pk
            AND accommodation_trans.lang_fk = %s
        """
        cursor.execute(q, (lang_pk,))
        accommodations = cursor.fetchall()

        # Get opening hours for all services
        q = """
SELECT
    opening_hours_pk,
    service_fk,
    day_name_fk,
    open,
    TIME_FORMAT(start_time, '%H:%i:%s') AS opens,
    TIME_FORMAT(end_time, '%H:%i:%s') AS closes,
    updated_at
FROM opening_hours
"""
        cursor.execute(q)
        opening_hours = cursor.fetchall()

        # Attach data to each service
        for service in services:
            # set accommodations and opening hours for service to array
            service["service_accommodations"] = []
            service["opening_hours"] = []

            # accommodations for service
            for accommodation in accommodations:
                if accommodation["service_fk"] == service["service_pk"]:
                    service["service_accommodations"].append(accommodation)

            # opening hours for service
            for opening_hour in opening_hours:
                if opening_hour["service_fk"] == service["service_pk"]:
                    service["opening_hours"].append(opening_hour)

        # Return all services
        return jsonify(services), 200

    except Exception as ex:
        ic(ex)

        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400

        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()

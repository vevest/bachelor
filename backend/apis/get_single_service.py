from flask import request, jsonify
from app import app
from icecream import ic
import x

@app.route("/get-single-service/<service_pk>", methods=["GET"])
def api_get_single_service(service_pk):
    try:
        # Validate input
        service_pk = x.validate_uuid4(service_pk)
        lang = x.validate_language({"language": request.args.get("language", "en")})

        # Connect to database
        db, cursor = x.db()

        # Get selected language
        q = """SELECT lang_pk FROM langs WHERE lang = %s"""
        
        cursor.execute(q, (lang,))
        lang = cursor.fetchone()

        if not lang:
            return jsonify({"error": "Language not found"}), 400

        lang_pk = lang["lang_pk"]

        # Get selected service
        q = """
        SELECT
            services.service_pk,
            services.service_name,
            services.service_logo,
            services.service_street,
            services.service_street_number,
            services.service_zip,
            services.service_city,
            services.service_phone,
            services.service_email,
            services.service_needs_cpr,
            services.service_website,
            services.service_cvr,
            service_description_trans.service_description
        FROM services
        LEFT JOIN service_descriptions
            ON service_descriptions.service_fk = services.service_pk
        LEFT JOIN service_description_trans
            ON service_description_trans.service_description_fk = service_descriptions.service_description_pk
            AND service_description_trans.lang_fk = %s
        WHERE services.service_pk = %s AND services.deleted_at = '0000-00-00 00:00:00'
        """

        cursor.execute(q, (lang_pk, service_pk))
        service = cursor.fetchone()

        if not service:
            return jsonify({"error": "Service not found"}), 404

        # Get accommodations belonging to selected service
        q = """
        SELECT
            accommodation_types.accommodation_pk,
            accommodation_types.accommodation_icon,
            accommodation_trans.accommodation_text
        FROM accommondations
        JOIN accommodation_types
            ON accommodation_types.accommodation_pk = accommondations.accommodation_fk
        LEFT JOIN accommodation_trans
            ON accommodation_trans.accommodation_fk = accommodation_types.accommodation_pk
            AND accommodation_trans.lang_fk = %s
        WHERE accommondations.service_fk = %s
        """

        cursor.execute(q, (lang_pk, service_pk))
        accommodations = cursor.fetchall()

        # Add accommodations to service
        service["service_accommodations"] = []
        for accommodation in accommodations:
            service["service_accommodations"].append({
                "id": str(accommodation["accommodation_pk"]),
                "label": accommodation["accommodation_text"],
                "iconPath": "/icons/" + accommodation["accommodation_icon"]
            })

        # Get opening hours for selected service
        q = """
        SELECT
            opening_hours.service_fk,
            opening_hours.day_name_fk,
            day_names.day_name,
            opening_hours.open,
            opening_hours.start_time,
            opening_hours.end_time
        FROM opening_hours
        JOIN day_names
            ON opening_hours.day_name_fk = day_names.day_name_pk
        WHERE opening_hours.service_fk = %s
        """
        cursor.execute(q, (service_pk,))
        opening_hours = cursor.fetchall()

        # Add opening hours and open status to service
        service["opening_hours"] = x.prepare_opening_hours(opening_hours)
        service_is_open, service_open_until = x.service_open_or_closed(opening_hours)
        
        service["service_is_open"] = service_is_open
        service["service_open_until"] = service_open_until

        return jsonify({"service": service}), 200

    except Exception as ex:
        ic(ex)
        # Validation errors
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        
        # System error
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()



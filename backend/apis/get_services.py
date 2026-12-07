from flask import request, jsonify
from app import app
from icecream import ic
import x

@app.route("/get-services", methods=["POST"])
def api_get_services():
    try:
        # Validate input
        filters = x.validate_json()
        lang = x.validate_language(filters)

        # Connect to database
        db, cursor = x.db()

        # SQL query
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


        # Get all services
        q = """
        SELECT
            services.*,
            service_description_trans.service_description
        FROM services
        LEFT JOIN service_descriptions
            ON service_descriptions.service_fk = services.service_pk
        LEFT JOIN service_description_trans
            ON service_description_trans.service_description_fk = service_descriptions.service_description_pk
            AND service_description_trans.lang_fk = %s
        WHERE services.deleted_at = '0000-00-00 00:00:00'
        ORDER BY services.service_name ASC
        """

        cursor.execute(q, (lang_pk,))
        services = cursor.fetchall()

        # Get accommodations belonging to all services
        if services:
            service_pk = [service["service_pk"] for service in services]

            placeholders = ", ".join(["%s"] * len(service_pk))

            q = f"""
            SELECT *
            FROM accommondations
            JOIN accommodation_types
                ON accommodation_types.accommodation_pk = accommondations.accommodation_fk
            LEFT JOIN accommodation_trans
                ON accommodation_trans.accommodation_fk = accommodation_types.accommodation_pk
                AND accommodation_trans.lang_fk = %s
            WHERE accommondations.service_fk IN ({placeholders})
            """
            cursor.execute(q,(lang_pk, *service_pk))
            service_accommodations = cursor.fetchall()

            # Initialize accommodation arrays and attach accommodations to their services
            for service in services:
                service["service_accommodations"] = []
                
                for accommodation in service_accommodations:  
                    if accommodation["service_fk"] == service["service_pk"]:
                        service["service_accommodations"].append({
                            "id": str(accommodation["accommodation_pk"]),
                            "label": accommodation["accommodation_text"],
                            "iconPath": "/icons/" + accommodation["accommodation_icon"]
                        })
        
        # Get opening hours for all services
        if services:
            service_pk = [service["service_pk"] for service in services]

            placeholders = ", ".join(["%s"] * len(service_pk))

            q = f"""
            SELECT *
            FROM opening_hours
            JOIN day_names
                ON opening_hours.day_name_fk = day_names.day_name_pk
            WHERE opening_hours.service_fk IN ({placeholders})
            """

            cursor.execute(q, service_pk)
            opening_hours = cursor.fetchall()

            # Add opening hours and open status to services
            for service in services:
                service_hours = [opening_hour for opening_hour in opening_hours if opening_hour["service_fk"] == service["service_pk"]]

                service["opening_hours"] = x.prepare_opening_hours(service_hours)
                service_is_open, service_open_until = x.service_open_or_closed(service_hours)

                service["service_is_open"] = service_is_open
                service["service_open_until"] = service_open_until

        return jsonify({"services": services, "total": len(services)}), 200
    
    except Exception as ex:
        ic(ex)
        # Validation errors
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({ "error": ex.args[0]}), 400

        # System error
        return jsonify({ "error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()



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
        accommodation_pk = x.validate_accommodations(filters)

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


        # Get services filtered by selected accommodations
        if accommodation_pk:
            placeholders = ", ".join(["%s"] * len(accommodation_pk))

            q = f"""
            SELECT
                services.service_pk,
                services.service_name,
                services.service_street,
                services.service_street_number,
                services.service_zip,
                services.service_city,
                service_description_trans.service_description,
                (SELECT COUNT(DISTINCT accommondations.accommodation_fk)
                    FROM accommondations
                    WHERE accommondations.service_fk = services.service_pk
                    AND accommondations.accommodation_fk IN ({placeholders})) AS match_count
                
            FROM services
            LEFT JOIN service_descriptions
                ON service_descriptions.service_fk = services.service_pk

            LEFT JOIN service_description_trans
                ON service_description_trans.service_description_fk = service_descriptions.service_description_pk 
                AND service_description_trans.lang_fk = %s
            WHERE services.deleted_at = '0000-00-00 00:00:00'
                AND EXISTS ( SELECT 1 FROM accommondations WHERE accommondations.service_fk = services.service_pk
                AND accommondations.accommodation_fk IN ({placeholders}))

            ORDER BY match_count DESC, services.service_name ASC
            """

            params = (
                *accommodation_pk,
                lang_pk,
                *accommodation_pk
            )
        
        # If no accommodations selected -> get all services
        else:
            q = """
            SELECT
                services.service_pk,
                services.service_name,
                services.service_street,
                services.service_street_number,
                services.service_zip,
                services.service_city,
                service_description_trans.service_description,
                0 AS match_count
            FROM services
            LEFT JOIN service_descriptions
                ON service_descriptions.service_fk = services.service_pk
            LEFT JOIN service_description_trans
                ON service_description_trans.service_description_fk = service_descriptions.service_description_pk
                AND service_description_trans.lang_fk = %s
            WHERE services.deleted_at = '0000-00-00 00:00:00'
            ORDER BY services.service_name ASC
            """

            params = (lang_pk,)
        
        cursor.execute(q, params)
        services = cursor.fetchall()

        # Get accommodations belonging to selected service
        if services:
            service_pk = [service["service_pk"] for service in services]

            placeholders = ", ".join(["%s"] * len(service_pk))

            q = f"""
            SELECT
                accommondations.service_fk,
                accommodation_types.accommodation_pk,
                accommodation_types.accommodation_icon,
                accommodation_trans.accommodation_text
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
        
        # If service is selected -> Get opening hours for service
        if services:
            service_pk = [service["service_pk"] for service in services]

            placeholders = ", ".join(["%s"] * len(service_pk))

            q = f"""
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
            WHERE opening_hours.service_fk IN ({placeholders})
            """

            cursor.execute(q, service_pk)
            opening_hours = cursor.fetchall()

            # Add opening hours and open status to services
            for service in services:
                opening_hours = [opening_hour for opening_hour in opening_hours if opening_hour["service_fk"] == service["service_pk"]]
                
                service["opening_hours"] = x.prepare_opening_hours(opening_hours)
                service_is_open, service_open_until = x.service_open_or_closed(opening_hours)
            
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



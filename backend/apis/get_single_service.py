
# from flask import request, jsonify
# from app import app
# from icecream import ic
# import x

# @app.get("/get-single-service/<service_pk>")
# def api_get_single_service(service_pk):
#     try:
#         # Validate input
#         service_pk = x.validate_uuid4(service_pk)
#         lang = x.validate_language({"language": request.args.get("language", "en")})

#         # Connect to database
#         db, cursor = x.db()

#         # Get selected language
#         q = """
#         SELECT lang_pk
#         FROM langs
#         WHERE lang = %s
#         """

#         cursor.execute(q, (lang,))
#         lang = cursor.fetchone()

#         if not lang:
#             return jsonify({"error": "Language not found"}), 400

#         lang_pk = lang["lang_pk"]

#         # Get single service with opening hours note
#         q = """
#         SELECT
#             services.*,
#             opening_hours_notes_trans.opening_hours_note,
#             service_description_trans.service_description
#         FROM services
#         LEFT JOIN service_descriptions
#             ON service_descriptions.service_fk = services.service_pk
#         LEFT JOIN service_description_trans
#             ON service_description_trans.service_description_fk = service_descriptions.service_description_pk
#             AND service_description_trans.lang_fk = %s
#         LEFT JOIN opening_hours_notes
#             ON opening_hours_notes.service_fk = services.service_pk
#         LEFT JOIN opening_hours_notes_trans
#             ON opening_hours_notes_trans.opening_hours_note_fk = opening_hours_notes.opening_hours_note_pk
#             AND opening_hours_notes_trans.lang_fk = %s
#         WHERE services.service_pk = %s
#             AND services.deleted_at = '0000-00-00 00:00:00'
#         """

#         cursor.execute(q, (lang_pk, lang_pk, service_pk))
#         service = cursor.fetchone()

#         if not service:
#             return jsonify({"error": "Service not found"}), 404

#         # Get accommodations for selected service
#         q = """
#         SELECT
#             accommodation_types.*,
#             accommodation_trans.accommodation_text
#         FROM accommodations
#         JOIN accommodation_types
#             ON accommodation_types.accommodation_pk = accommodations.accommodation_fk
#         LEFT JOIN accommodation_trans
#             ON accommodation_trans.accommodation_fk = accommodation_types.accommodation_pk
#             AND accommodation_trans.lang_fk = %s
#         WHERE accommodations.service_fk = %s
#         """
#         cursor.execute(q, (lang_pk, service_pk))
#         accommodations = cursor.fetchall()

#         # Get opening hours for selected service
#         q = """
#         SELECT
#             opening_hours.opening_hours_pk,
#             opening_hours.service_fk,
#             opening_hours.day_name_fk,
#             opening_hours.open,
#             TIME_FORMAT(opening_hours.start_time, '%H:%i') AS start_time,
#             TIME_FORMAT(opening_hours.end_time, '%H:%i') AS end_time,
#             opening_hours.updated_at,
#             day_names.day_name
#         FROM opening_hours
#         JOIN day_names
#             ON opening_hours.day_name_fk = day_names.day_name_pk
#         WHERE opening_hours.service_fk = %s
#         """
#         cursor.execute(q, (service_pk,))
#         opening_hours = cursor.fetchall()

#         # Get posts belonging to selected service
#         q = """
#         SELECT
#             posts.*,
#             post_trans.post_title,
#             post_trans.post_content
#         FROM posts
#         LEFT JOIN post_trans
#             ON post_trans.post_fk = posts.post_pk
#             AND post_trans.lang_fk = %s
#         WHERE posts.service_fk = %s
#             AND posts.post_visible = 1
#         ORDER BY posts.created_at DESC
#         """
#         cursor.execute(q, (lang_pk, service_pk))
#         posts = cursor.fetchall()

#         # Attach data to service
#         service["service_accommodations"] = accommodations
#         service["opening_hours"] = opening_hours
#         service["posts"] = posts

#         return jsonify({"service": service}), 200

#     except Exception as ex:
#         ic(ex)
#         # Validation errors
#         if len(ex.args) > 1 and ex.args[1] == 400:
#             return jsonify({"error": ex.args[0]}), 400

#         # System error
#         return jsonify({"error": "An unexpected error occurred"}), 500

#     finally:
#         if "cursor" in locals(): cursor.close()
#         if "db" in locals(): db.close()

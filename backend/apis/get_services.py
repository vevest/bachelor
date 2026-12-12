import json

from flask import request, jsonify
from app import app
from icecream import ic
import x

# @app.get("/get-services-old")
# def api_get_services():
#     try:
#         # Validate input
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

#         # Get all services with opening hours notes
#         q = """
#         SELECT
#             services.*,
#             opening_hours_notes_trans.opening_hours_note
#         FROM services
#         LEFT JOIN opening_hours_notes
#             ON opening_hours_notes.service_fk = services.service_pk
#         LEFT JOIN opening_hours_notes_trans
#             ON opening_hours_notes_trans.opening_hours_note_fk = opening_hours_notes.opening_hours_note_pk
#             AND opening_hours_notes_trans.lang_fk = %s
#         WHERE services.deleted_at = '0000-00-00 00:00:00'
#         ORDER BY services.service_name ASC
#         """
#         cursor.execute(q, (lang_pk,))
#         services = cursor.fetchall()

#         # Get accommodations for all services
#         q = """
#         SELECT
#             accommodations.service_fk,
#             accommodation_types.*,
#             accommodation_trans.accommodation_text
#         FROM accommodations
#         JOIN accommodation_types
#             ON accommodation_types.accommodation_pk = accommodations.accommodation_fk
#         LEFT JOIN accommodation_trans
#             ON accommodation_trans.accommodation_fk = accommodation_types.accommodation_pk
#             AND accommodation_trans.lang_fk = %s
#         """
#         cursor.execute(q, (lang_pk,))
#         accommodations = cursor.fetchall()

#         # Get opening hours for all services
#         q = """
#         SELECT
#             opening_hours_pk,
#             service_fk,
#             day_name_fk,
#             open,
#             TIME_FORMAT(start_time, '%H:%i:%s') AS opens,
#             TIME_FORMAT(end_time, '%H:%i:%s') AS closes,
#             updated_at
#         FROM opening_hours
#         """
#         cursor.execute(q)
#         opening_hours = cursor.fetchall()

#         # Attach data to each service
#         for service in services:
#             # set accommodations and opening hours for service to array
#             service["service_accommodations"] = []
#             service["opening_hours"] = []

#             # accommodations for service
#             for accommodation in accommodations:
#                 if accommodation["service_fk"] == service["service_pk"]:
#                     service["service_accommodations"].append(accommodation)

#             # opening hours for service
#             for opening_hour in opening_hours:
#                 if opening_hour["service_fk"] == service["service_pk"]:
#                     service["opening_hours"].append(opening_hour)

#         # Return all services
#         return jsonify(services), 200

#     except Exception as ex:
#         ic(ex)

#         if len(ex.args) > 1 and ex.args[1] == 400:
#             return jsonify({"error": ex.args[0]}), 400

#         return jsonify({"error": "An unexpected error occurred"}), 500

#     finally:
#         if "cursor" in locals(): cursor.close()
#         if "db" in locals(): db.close()


# def _map_service(row):
#     weekly = {str(day): [] for day in range(7)}
#     weekly.update(json.loads(row["weekly_hours"] or "{}"))

#     is_open, open_until = x.service_open_or_closed(
#         {
#             "day_name_fk": day,
#             "open": True,
#             "start_time": interval["opens"],
#             "end_time": interval["closes"],
#         }
#         for day in range(1, 8)
#         for interval in weekly[str(day % 7)]
#     )

#     return {
#         "service_pk": row["service_pk"],
#         "organisation_fk": row["organisation_fk"],
#         "service_name": row["service_name"],
#         "service_logo": row["service_logo"] or "",
#         "open": is_open,
#         "service_open_until": open_until,
#         "service_accommodations": json.loads(row["service_accommodations"] or "[]"),
#         "service_street": row["service_street"],
#         "service_street_number": row["service_street_number"],
#         "service_zip": row["service_zip"],
#         "service_city": row["service_city"],
#         "service_phone": row["service_phone"],
#         "service_email": row["service_email"],
#         "service_needs_cpr": bool(row["service_needs_cpr"]),
#         "service_website": row["service_website"],
#         "service_cvr": row["service_cvr"],
#         "created_at": str(row["created_at"] or ""),
#         "updated_at": str(row["updated_at"] or ""),
#         "deleted_at": None,
#         "service_description": row["service_description"] or "",
#         "opening_hours": {"weekly": weekly},
#         "service_news": json.loads(row["service_news"] or "[]"),
#         "service_long": row["service_lon"] or "",
#         "service_lat": row["service_lat"] or "",
#         "service_lon": row["service_lon"] or "",
#     }


# @app.get("/get-services")
# def api_get_services_optimized():
#     try:
#         language = x.validate_language({"language": request.args.get("language", "en")})
#         db, cursor = x.db()

#         # Aggregate intervals per weekday before building the weekly object.
#         cursor.execute("""
#             WITH daily_hours AS (
#                 SELECT h.service_fk, MOD(h.day_name_fk, 7) AS weekday,
#                        JSON_ARRAYAGG(
#                            JSON_OBJECT(
#                                'opens', TIME_FORMAT(h.start_time, '%H:%i'),
#                                'closes', TIME_FORMAT(h.end_time, '%H:%i')
#                            )
#                            ORDER BY h.start_time, h.end_time
#                        ) AS intervals
#                 FROM opening_hours AS h
#                 WHERE h.open = 1
#                 GROUP BY h.service_fk, MOD(h.day_name_fk, 7)
#             ),
#             weekly_hours AS (
#                 SELECT service_fk,
#                        JSON_OBJECTAGG(weekday, JSON_QUERY(intervals, '$')) AS weekly
#                 FROM daily_hours
#                 GROUP BY service_fk
#             )
#             SELECT s.*, hours.weekly AS weekly_hours,
#                    CAST(s.service_coords_lat AS CHAR) AS service_lat,
#                    CAST(s.service_coords_lon AS CHAR) AS service_lon,
#                    (
#                        SELECT JSON_ARRAYAGG(
#                            JSON_OBJECT(
#                                'id', CAST(a.accommodation_fk AS CHAR),
#                                'label', COALESCE(t.accommodation_text, ''),
#                                'accommodation_icon', kinds.accommodation_icon
#                            )
#                            ORDER BY a.accommodation_fk
#                        )
#                        FROM accommodations AS a
#                        JOIN accommodation_types AS kinds
#                            ON kinds.accommodation_pk = a.accommodation_fk
#                        LEFT JOIN accommodation_trans AS t
#                            ON t.accommodation_fk = a.accommodation_fk AND t.lang_fk = lang.lang_pk
#                        WHERE a.service_fk = s.service_pk
#                    ) AS service_accommodations,
#                    (
#                        SELECT t.service_description
#                        FROM service_descriptions AS d
#                        JOIN service_description_trans AS t
#                            ON t.service_description_fk = d.service_description_pk
#                           AND t.lang_fk = lang.lang_pk
#                        WHERE d.service_fk = s.service_pk
#                        ORDER BY d.service_description_pk
#                        LIMIT 1
#                    ) AS service_description,
#                    (
#                        SELECT JSON_ARRAYAGG(
#                            JSON_OBJECT(
#                                'title', t.post_title,
#                                 'date', CAST(DATE(p.created_at) AS CHAR),
#                                 'description', t.post_content
#                            )
#                            ORDER BY p.created_at DESC, p.post_pk
#                        )
#                        FROM posts AS p
#                        JOIN post_trans AS t ON t.post_fk = p.post_pk AND t.lang_fk = lang.lang_pk
#                        WHERE p.service_fk = s.service_pk AND p.post_visible = 1
#                    ) AS service_news
#             FROM (SELECT lang_pk FROM langs WHERE lang = %s LIMIT 1) AS lang
#             LEFT JOIN services AS s ON s.deleted_at = '0000-00-00 00:00:00'
#             LEFT JOIN weekly_hours AS hours ON hours.service_fk = s.service_pk
#             ORDER BY s.service_name, s.service_pk
#         """, (language,))
#         rows = cursor.fetchall()

#         if not rows:
#             return jsonify({"error": "Language not found"}), 400
#         if rows[0]["service_pk"] is None:
#             return jsonify([]), 200

#         return jsonify([_map_service(row) for row in rows]), 200

#     except Exception as ex:
#         ic(ex)
#         if len(ex.args) > 1 and ex.args[1] == 400:
#             return jsonify({"error": ex.args[0]}), 400
#         return jsonify({"error": "An unexpected error occurred"}), 500

#     finally:
#         if "cursor" in locals():
#             cursor.close()
#         if "db" in locals():
#             db.close()

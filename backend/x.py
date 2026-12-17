from flask import request, make_response, render_template
import mysql.connector
import re 
import json
import time
import os
import uuid
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo
from werkzeug.utils import secure_filename
from functools import wraps
from icecream import ic
ic.configureOutput(prefix=f'----- | ', includeContext=True)

############# Connect to DB #################
def db():
    try:
        db = mysql.connector.connect(
            host="mariadb",
            user="root",
            password="password",
            database="webapp"
        )
        cursor = db.cursor(dictionary=True)
        return db, cursor
    except Exception as e:
        print(e, flush=True)
        raise Exception("App exception - Database under maintenance", 500)


############# Cache handling #################
def no_cache(view):
    @wraps(view)
    def no_cache_view(*args, **kwargs):
        response = make_response(view(*args, **kwargs))
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response
    return no_cache_view



######################################################################
####                          HELPERS                             ####
######################################################################

#################### Convert time to minutes ####################
# def time_to_minutes(opening_hours):
#     if opening_hours is None:
#         return None

#     if isinstance(opening_hours, timedelta):
#         return int(opening_hours.total_seconds() // 60)

#     if isinstance(opening_hours, time):
#         return opening_hours.hour * 60 + opening_hours.minute

#     hours, minutes = str(opening_hours).split(":")[:2]
#     return int(hours) * 60 + int(minutes)



# #################### Prepare opening hours ####################
# def prepare_opening_hours(opening_hours):
#     opening_hours_dict = {}

#     always_open = (
#         len(opening_hours) == 7 and all(
#             opening_hour["open"]
#             and time_to_minutes(opening_hour["start_time"]) == 0
#             and time_to_minutes(opening_hour["end_time"]) == 0
#             for opening_hour in opening_hours
#         )
#     )
#     for opening_hour in opening_hours:
#         day = opening_hour["day_name"].lower()

#         if not opening_hour["open"]:
#             opening_hours_dict[day] = "Closed"
#             continue

#         start_time = time_to_minutes(opening_hour["start_time"])
#         end_time = time_to_minutes(opening_hour["end_time"])

#         if start_time is None or end_time is None:
#             opening_hours_dict[day] = "Opening hours unavailable"

#         elif start_time == 0 and end_time == 0:
#             opening_hours_dict[day] = ("Open 24/7" if always_open else "Open 24 hours")

#         else:
#             start_text = f"{start_time // 60:02d}:{start_time % 60:02d}"
#             end_text = f"{end_time // 60:02d}:{end_time % 60:02d}"
#             opening_hours_dict[day] = f"{start_text}-{end_text}"

#     return opening_hours_dict


# #################### Calculate if service is open or closed ####################
# def service_open_or_closed(opening_hours):
#     now = datetime.now(ZoneInfo("Europe/Copenhagen"))
#     current_day = now.isoweekday()
#     current_time = now.hour * 60 + now.minute
#     previous_day = 7 if current_day == 1 else current_day - 1

#     for opening_hour in opening_hours:
#         if not opening_hour["open"]:
#             continue

#         day = opening_hour["day_name_fk"]
#         start_time = time_to_minutes(opening_hour["start_time"])
#         end_time = time_to_minutes(opening_hour["end_time"])

#         if start_time is None or end_time is None:
#             continue

#         # If service Open 24 hours
#         if day == current_day and start_time == 0 and end_time == 0:
#             return True, None

#         # Service regular opening hours 
#         if day == current_day and start_time < end_time:
#             if start_time <= current_time < end_time:
#                 return True, f"{end_time // 60:02d}:{end_time % 60:02d}"

#         # If service Opening hours continuing past midnight
#         if start_time > end_time:
#             if day == current_day and current_time >= start_time:
#                 return True, f"{end_time // 60:02d}:{end_time % 60:02d}"

#             if day == previous_day and current_time < end_time:
#                 return True, f"{end_time // 60:02d}:{end_time % 60:02d}"

#     return False, None










######################################################################
####                        VALIDATIONS                           ####
######################################################################

#################### Validate JSON ####################
def validate_json():
    filters = request.get_json(silent=True)

    if not isinstance(filters, dict):
        raise Exception("Invalid JSON filters", 400)

    return filters

#################### Validate uuid4 ####################
REGEX_UUID4 = "^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$"
def validate_uuid4(uuid4 = ""):
    if not uuid4:
        uuid4 = request.values.get("uuid4", "").strip()
    if not re.match(REGEX_UUID4, uuid4): raise Exception("Webapp exception - Invalid uuid4", 400)
    return uuid4


#################### Validate language ####################
ALLOWED_LANGUAGES = {"bg", "da", "en", "es", "pl", "ro"}
def validate_language(filters):
    language = filters.get("language", "en")

    if not isinstance(language, str):
        raise Exception("Invalid language", 400)

    if language not in ALLOWED_LANGUAGES:
        raise Exception("Invalid language", 400)

    return language


#################### Validate accommodations ####################
ALLOWED_ACCOMMODATIONS = set(range(1, 9))
def validate_accommodations(filters):
    accommodations = filters.get("accommodations", [])
    
    if not isinstance(accommodations, list):
        raise Exception("Invalid accommodations", 400)

    if not all(isinstance(accommodation, str) and accommodation.isascii() and accommodation.isdecimal() for accommodation in accommodations):
        raise Exception("Invalid accommodation ID", 400)

    accommodation_ids = sorted(set( int(accommodation) for accommodation in accommodations))
    
    if not set(accommodation_ids).issubset(ALLOWED_ACCOMMODATIONS):
        raise Exception("Invalid accommodation ID", 400)
    return accommodation_ids
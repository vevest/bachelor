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


##############################
def no_cache(view):
    @wraps(view)
    def no_cache_view(*args, **kwargs):
        response = make_response(view(*args, **kwargs))
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response
    return no_cache_view


###################### Validate JSON #########################
def validate_json():
    filters = request.get_json(silent=True)

    if not isinstance(filters, dict):
        raise Exception("Invalid JSON filters", 400)

    return filters


###################### Validate language #########################
ALLOWED_LANGUAGES = {"bg", "da", "en", "es", "pl", "ro"}
def validate_language(filters):
    language = filters.get("language", "en")

    if not isinstance(language, str):
        raise Exception("Invalid language", 400)

    if language not in ALLOWED_LANGUAGES:
        raise Exception("Invalid language", 400)

    return language


###################### Validate accommodations #########################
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
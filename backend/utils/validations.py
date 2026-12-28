from flask import request
from urllib.parse import urlsplit
import re

#################### JSON ####################
def validate_json():
    filters = request.get_json(silent=True)
    if not isinstance(filters, dict):
        raise Exception("Invalid JSON filters", 400)
    return filters


#################### Language ####################
ALLOWED_LANGUAGES = {"bg", "da", "en", "es", "pl", "ro"}
ADMIN_LANGUAGE = "en"
def validate_language(filters):
    language = filters.get("language", "en")
    if not isinstance(language, str):
        raise Exception("Invalid language", 400)
    if language not in ALLOWED_LANGUAGES:
        raise Exception("Invalid language", 400)
    return language


###################### Service accommodations #########################
def validate_service_accommodations(service_accommodations):
    if not isinstance(service_accommodations, list):
        raise Exception("Invalid accommodations", 400)
    accommodation_pks = []
    for accommodation in service_accommodations:
        if isinstance(accommodation, dict):
            accommodation = accommodation.get("accommodation_pk", accommodation.get("id"))
        if isinstance(accommodation, str) and re.fullmatch(r"[1-9][0-9]{0,2}", accommodation):
            accommodation = int(accommodation)
        if type(accommodation) is not int or not 1 <= accommodation <= 255:
            raise Exception("Invalid accommodation ID", 400)
        accommodation_pk = accommodation
        if accommodation_pk in accommodation_pks:
            raise Exception("Duplicate accommodation ID", 400)
        accommodation_pks.append(accommodation_pk)
    return accommodation_pks


###################### Service slug #########################
SERVICE_SLUG_MIN = 1
SERVICE_SLUG_MAX = 100
def validate_service_slug(service_slug):
    if not isinstance(service_slug, str) or len(service_slug.strip()) < SERVICE_SLUG_MIN or len(service_slug) > SERVICE_SLUG_MAX:
        raise Exception("Invalid service_slug", 400)
    return service_slug


###################### Service name #########################
SERVICE_NAME_MIN = 2
SERVICE_NAME_MAX = 100
def validate_service_name(service_name):
    if isinstance(service_name, str):
        service_name = service_name.strip()
    if not isinstance(service_name, str) or len(service_name.strip()) < SERVICE_NAME_MIN or len(service_name) > SERVICE_NAME_MAX:
        raise Exception("Invalid service_name", 400)
    return service_name


###################### Service description #########################
SERVICE_DESCRIPTION_MAX = 1024
def validate_service_description(service_description):
    if not isinstance(service_description, str) or len(service_description) > SERVICE_DESCRIPTION_MAX:
        raise Exception("Invalid service description", 400)
    return service_description


###################### Service email #########################
SERVICE_EMAIL_MAX = 50
REGEX_SERVICE_EMAIL = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
def validate_service_email(service_email):
    if not isinstance(service_email, str):
        raise Exception("Invalid service_email", 400)
    service_email = service_email.strip().lower()
    if len(service_email) > SERVICE_EMAIL_MAX or not re.match(REGEX_SERVICE_EMAIL, service_email):
        raise Exception("Invalid service_email", 400)
    return service_email

###################### Service phone #########################
SERVICE_PHONE_MAX = 15
def validate_service_phone(service_phone):
    if isinstance(service_phone, str):
        service_phone = service_phone.strip()
    if not isinstance(service_phone, str) or len(service_phone) > SERVICE_PHONE_MAX:
        raise Exception("Invalid service_phone", 400)
    if service_phone and not re.fullmatch(r"\+?[0-9](?:[ -]?[0-9]){6,14}", service_phone):
        raise Exception("Invalid service_phone", 400)
    return service_phone


###################### Service street #########################
SERVICE_STREET_MIN = 2
SERVICE_STREET_MAX = 50
def validate_service_street(service_street):
    if isinstance(service_street, str):
        service_street = service_street.strip()
    if not isinstance(service_street, str) or len(service_street.strip()) < SERVICE_STREET_MIN or len(service_street) > SERVICE_STREET_MAX:
        raise Exception("Invalid service_street", 400)
    return service_street


###################### Service street number #########################
SERVICE_STREET_NUMBER_MIN = 1
SERVICE_STREET_NUMBER_MAX = 8
def validate_service_street_number(service_street_number):
    if isinstance(service_street_number, str):
        service_street_number = service_street_number.strip()
    if not isinstance(service_street_number, str) or len(service_street_number.strip()) < SERVICE_STREET_NUMBER_MIN or len(service_street_number) > SERVICE_STREET_NUMBER_MAX:
        raise Exception("Invalid service_street_number", 400)
    return service_street_number


###################### Service zip #########################
SERVICE_ZIP = 4
def validate_service_zip(service_zip):
    if isinstance(service_zip, str):
        service_zip = service_zip.strip()
    if not isinstance(service_zip, str) or not re.fullmatch(r"[0-9]{4}", service_zip):
        raise Exception("Invalid service_zip", 400)
    return service_zip


###################### Service city #########################
SERVICE_CITY_MIN = 2
SERVICE_CITY_MAX = 25
def validate_service_city(service_city):
    if isinstance(service_city, str):
        service_city = service_city.strip()
    if not isinstance(service_city, str) or len(service_city.strip()) < SERVICE_CITY_MIN or len(service_city) > SERVICE_CITY_MAX:
        raise Exception("Invalid service_city", 400)
    return service_city


###################### Service website #########################
SERVICE_WEBSITE_MAX = 255
def validate_service_website(service_website):
    if isinstance(service_website, str):
        service_website = service_website.strip()
    if not isinstance(service_website, str) or len(service_website) > SERVICE_WEBSITE_MAX:
        raise Exception("Invalid service_website", 400)
    if service_website:
        try:
            url = urlsplit(service_website)
            if (url.scheme not in ("http", "https") or not url.hostname
                    or url.username is not None or url.port == 0
                    or re.search(r"[\s\\]", service_website)):
                raise ValueError()
        except ValueError:
            raise Exception("Invalid service_website", 400)
    return service_website


###################### Opening hours note #########################
OPENING_HOURS_NOTE_MAX = 1024
def validate_opening_hours_note(opening_hours_note):
    if not isinstance(opening_hours_note, str) or len(opening_hours_note) > OPENING_HOURS_NOTE_MAX:
        raise Exception("Invalid opening hours note", 400)
    return opening_hours_note


###################### Opening hours #########################
def validate_opening_hours(opening_hours):
    if not isinstance(opening_hours, list):
        raise Exception("Invalid opening hours", 400)
    
    ids = set()
    for hour in opening_hours:
        if not isinstance(hour, dict):
            raise Exception("Invalid opening hours", 400)
        pk = hour.get("opening_hours_pk")
        if not isinstance(pk, str) or not pk or pk in ids:
            raise Exception("Invalid or duplicate opening hours ID", 400)
        ids.add(pk)
        if type(hour.get("open")) not in (int, bool) or hour["open"] not in (0, 1):
            raise Exception("Invalid opening hours", 400)
        for key in ("start_time", "end_time"):
            value = hour.get(key)
            if not isinstance(value, str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", value):
                raise Exception("Use HH:mm for opening hours", 400)
    return opening_hours


def minutes(value):
    hour, minute = value.split(":")
    return int(hour) * 60 + int(minute)


def validate_week(stored, changes):
    # Use the database weekday and include unchanged rows in partial updates.
    rows = {row["opening_hours_pk"]: row for row in stored}
    for change in changes:
        pk = change["opening_hours_pk"]
        if pk not in rows:
            raise Exception("Invalid opening hours ID", 400)
        rows[pk] = dict(change, day_name_fk=rows[pk]["day_name_fk"])

    intervals = []
    week = 7 * 1440
    for row in rows.values():
        if not row["open"]:
            continue
        start = minutes(row["start_time"])
        end = minutes(row["end_time"])
        if start == end and start != 0:
            raise Exception("Use 00:00–00:00 for a 24-hour day", 400)
        day = (row["day_name_fk"] - 1) * 1440
        stop = day + end + (1440 if end <= start else 0)
        intervals.append((day + start, min(stop, week)))
        if stop > week:
            intervals.append((0, stop - week))

    intervals.sort()
    for previous, current in zip(intervals, intervals[1:]):
        if current[0] < previous[1]:
            raise Exception("Opening hours overlap", 400)


###################### Signup token #########################
SIGNUP_TOKEN_LENGTH = 43
def validate_signup_token(token):
    if not isinstance(token, str) or len(token) != SIGNUP_TOKEN_LENGTH or not re.fullmatch(r"[A-Za-z0-9_-]+", token):
        raise Exception("Invalid signup token", 400)
    return token


###################### Account email #########################
ACCOUNT_EMAIL_MAX = 255
REGEX_ACCOUNT_EMAIL = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
def validate_account_email(account_email):
    if not isinstance(account_email, str):
        raise Exception("Invalid account_email", 400)
    account_email = account_email.strip().lower()
    if len(account_email) > ACCOUNT_EMAIL_MAX or not re.match(REGEX_ACCOUNT_EMAIL, account_email):
        raise Exception("Invalid account_email", 400)
    return account_email


###################### Account username #########################
ACCOUNT_USERNAME_MIN = 2
ACCOUNT_USERNAME_MAX = 20
REGEX_ACCOUNT_USERNAME = f"^.{{{ACCOUNT_USERNAME_MIN},{ACCOUNT_USERNAME_MAX}}}$"
def validate_account_username(account_username):
    if not isinstance(account_username, str):
        raise Exception("Invalid account_username", 400)
    account_username = account_username.strip()
    if "@" in account_username or not re.fullmatch(REGEX_ACCOUNT_USERNAME, account_username):
        raise Exception("Invalid account_username", 400)
    return account_username


###################### Account password #########################
ACCOUNT_PASSWORD_MIN = 8
ACCOUNT_PASSWORD_MAX = 50
REGEX_ACCOUNT_PASSWORD = f"^.{{{ACCOUNT_PASSWORD_MIN},{ACCOUNT_PASSWORD_MAX}}}$"
def validate_account_password(account_password):
    if not isinstance(account_password, str):
        raise Exception("Invalid account_password", 400)
    if not re.match(REGEX_ACCOUNT_PASSWORD, account_password):
        raise Exception("Invalid account_password", 400)
    return account_password


###################### Account password confirm #########################
def validate_account_password_confirm(account_password_confirm, account_password):
    if account_password_confirm != account_password:
        raise Exception("Passwords do not match", 400)
    return account_password_confirm


###################### Account verification token #########################
ACCOUNT_VERIFICATION_TOKEN_LENGTH = 43
def validate_account_verification_token(token):
    if not isinstance(token, str) or len(token) != ACCOUNT_VERIFICATION_TOKEN_LENGTH or not re.fullmatch(r"[A-Za-z0-9_-]+", token):
        raise Exception("Invalid verification token", 400)
    return token


###################### Account login #########################
def validate_account_login_input(value):
    if not isinstance(value, str):
        raise Exception("Invalid login credentials", 400)
    value = value.strip()
    if "@" in value:
        return validate_account_email(value)
    return validate_account_username(value)


###################### Password reset token #########################
ACCOUNT_RESET_TOKEN_LENGTH = 43
def validate_account_reset_token(token):
    if not isinstance(token, str) or len(token) != ACCOUNT_RESET_TOKEN_LENGTH or not re.fullmatch(r"[A-Za-z0-9_-]+", token):
        raise Exception("Invalid reset token", 400)
    return token
from flask import request

#################### JSON ####################
def validate_json():
    filters = request.get_json(silent=True)

    if not isinstance(filters, dict):
        raise Exception("Invalid JSON filters", 400)

    return filters


#################### Language ####################
ALLOWED_LANGUAGES = {"bg", "da", "en", "es", "pl", "ro"}
def validate_language(filters):
    language = filters.get("language", "en")

    if not isinstance(language, str):
        raise Exception("Invalid language", 400)

    if language not in ALLOWED_LANGUAGES:
        raise Exception("Invalid language", 400)

    return language


#################### Accommodations ####################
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


# validate account username


# validate account password


# validate account password confirm?


# validate service post


# validate service description


# validate service name (input)


# validate service email (input)


# validate service phone (input)


# validate service adress (input)


# validate opening hours (input)


# validate search
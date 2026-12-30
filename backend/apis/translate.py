import json
from flask import request, jsonify
from app import app
from icecream import ic
from utils import validations, db


def get_language(lang):
    language = validations.validate_language({"language": lang})
    if language:
        return language
    else:
        return "en"
def get_all_languages():
    try:
        connection, cursor = db.db()
        q = """
            SELECT langs.*
            FROM langs
            """
        cursor.execute(q,)
        langs = cursor.fetchall()
        if len(langs) > 0:
            return langs
        else:
            raise Exception(("no languages found"))
    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500
    finally:
        if "cursor" in locals():
            cursor.close()
        if "db" in locals():
            connection.close()    
    
         
@app.post("/translate")
def api_translate():
    try:
        data= request.form["data"]
        language = get_language(request.form["language"])
        if data and language:
            return f"[{language}] {data}", 200
        else:
            raise Exception("data or language not found")
             
    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
      return

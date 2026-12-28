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
        content_type = request.form["type"]
        connection, cursor = db.db()
        language = get_language(request.form["language"])
        if content_type == "post":
                post_title=request.form["title"]
                post_content=request.form["content"]
                post_service=request.form["service_pk"]
                post_pk = request.form["post_pk"]
                class Content:
                    def __init__(self,title,content,language,service,post_id):
                        self.title = title
                        self.content = content
                        self.language = language
                        self.service = service
                        self.post_pk = post_id

                post_data=Content(post_title,post_content,language,post_service,post_pk)
                languages=get_all_languages()
                
                for lang in languages:
                    title_translation = "["+lang.lang+"]"+post_data.title
                    content_translation = "["+lang.lang+"]"+post_data.content
                    translation = Content(title_translation,content_translation,lang,post_data.service,post_data.post_pk)
                    q = """
                            INSERT INTO post_trans(post_fk,lang_fk,post_title,post_content)
                            VALUES (%s,%s,%s,%s)
                            """
                    cursor.execute(q, (translation.post_pk,lang.lang_pk,translation.title,translation.content))    
                return ("translated into "+ len(languages)+ " languages"), 200
        elif content_type == "service":
            service_description=request.form["description"]
            service_description_pk = request.form["description_pk"]
           
            class Content:
                def __init__(self,description,language,description_pk):
                    self.description = description
                    self.language = language
                    self.description_pk= description_pk
                             
            service_data=Content(service_description,language,service_description_pk)
            languages=get_all_languages()
                
            for lang in languages:
                description_translation = "["+lang.lang+"]"+service_data.description
                translation = Content(description_translation,lang,service_data.description_pk)
                q = """
                    UPDATE service_description_trans
                    SET service_description=%s
                    WHERE service_description_fk = %s AND lang_fk = %s
                    """
                cursor.execute(q, (translation.description,translation.description_pk,lang.lang_pk))    
            return ("translated into "+ len(languages)+ " languages"), 200
        else:
            raise Exception("content type not found")
             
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

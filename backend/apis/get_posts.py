from flask import request, jsonify
from app import app
from icecream import ic
import x

@app.get("/get-service-posts/<service_pk>")
def api_get_service_posts(service_pk):
    try:
        # Validate input
        lang = x.validate_language({"language": request.args.get("language", "en")})

        # Connect to db
        db, cursor = x.db()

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

        # Get posts belonging to selected service
        q = """
        SELECT
            posts.*,
            post_trans.post_title,
            post_trans.post_content
        FROM posts
        LEFT JOIN post_trans
            ON post_trans.post_fk = posts.post_pk
            AND post_trans.lang_fk = %s
        WHERE posts.service_fk = %s
            AND posts.post_visible = 1
        ORDER BY posts.created_at DESC
        """
        cursor.execute(q, (lang_pk, service_pk))
        posts = cursor.fetchall()

        # Return posts
        return jsonify({"posts": posts}), 200

    except Exception as ex:
        ic(ex)

        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400

        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()
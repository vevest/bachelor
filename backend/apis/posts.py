from flask import request, jsonify
from app import app
from icecream import ic
import uuid
import x

# @app.get("/get-service-posts/<service_pk>")
# def api_get_service_posts(service_pk):
#     try:
#         # Validate input
#         lang = x.validate_language({"language": request.args.get("language", "en")})

#         # Connect to db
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

#         # Return posts
#         return jsonify({"posts": posts}), 200

#     except Exception as ex:
#         ic(ex)

#         if len(ex.args) > 1 and ex.args[1] == 400:
#             return jsonify({"error": ex.args[0]}), 400

#         return jsonify({"error": "An unexpected error occurred"}), 500

#     finally:
#         if "cursor" in locals(): cursor.close()
#         if "db" in locals(): db.close()


from flask import request, jsonify
from app import app
from icecream import ic
import uuid
import x


@app.get("/get-service-posts/<service_pk>")
@app.post("/create-post/<service_pk>")
@app.post("/edit-post/<post_pk>")
@app.delete("/delete-post/<post_pk>")
def api_posts(service_pk=None, post_pk=None):
    try:
        # Validate input
        # TODO: Validation should be moved to x.py
        if service_pk is not None:
            try:
                uuid.UUID(service_pk)
            except (ValueError, TypeError):
                raise Exception("Invalid service_pk", 400)

        if post_pk is not None:
            try:
                uuid.UUID(post_pk)
            except (ValueError, TypeError):
                raise Exception("Invalid post_pk", 400)

        # Validation for different methods 
        # TODO: Validation should be moved to x.py
        if request.method == "GET":
            lang = x.validate_language({
                "language": request.args.get("language", "en")
            })

        elif request.method == "POST" and service_pk is not None:
            # CREATE POST
            data = request.get_json(silent=True)

            if not isinstance(data, dict):
                raise Exception("Expected a JSON object", 400)

            # TODO: Move validation to x.py
            post_title = data.get("post_title", "")
            post_content = data.get("post_content", "")

            if not isinstance(post_title, str) or not 1 <= len(post_title.strip()) <= 100:
                raise Exception("Invalid post title", 400)

            if not isinstance(post_content, str) or not 1 <= len(post_content.strip()) <= 500:
                raise Exception("Invalid post content", 400)

            post_title = post_title.strip()
            post_content = post_content.strip()

        elif request.method == "POST" and post_pk is not None:
            # EDIT POST
            data = request.get_json(silent=True)

            if not isinstance(data, dict):
                raise Exception("Expected a JSON object", 400)

            # TODO: Move validation to x.py
            post_title = data.get("post_title", "")
            post_content = data.get("post_content", "")

            if not isinstance(post_title, str) or not 1 <= len(post_title.strip()) <= 100:
                raise Exception("Invalid post title", 400)

            if not isinstance(post_content, str) or not 1 <= len(post_content.strip()) <= 500:
                raise Exception("Invalid post content", 400)

            post_title = post_title.strip()
            post_content = post_content.strip()

        # TODO: Verify account permissions for CREATE, EDIT and DELETE

        # Connect to db
        db, cursor = x.db()


        ############### GET posts ###############
        if request.method == "GET":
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


        ############### CREATE post ###############
        elif request.method == "POST" and service_pk is not None:

            # Set language to English when admin user
            lang_pk = 3

            # Create post
            post_pk = str(uuid.uuid4())

            q = """
            INSERT INTO posts (
                post_pk,
                service_fk,
                post_visible
            )
            VALUES (%s, %s, %s)
            """
            cursor.execute(q, (post_pk, service_pk, 1))

            # Create post translation
            q = """
            INSERT INTO post_trans (
                post_fk,
                lang_fk,
                post_title,
                post_content
            )
            VALUES (%s, %s, %s, %s)
            """
            cursor.execute(q, (post_pk, lang_pk, post_title, post_content))

            response = {
                "message": "Post created",
                "post_pk": post_pk
            }
            status = 201


        ############### EDIT post ###############
        elif request.method == "POST" and post_pk is not None:

            # Set language to English when admin user
            lang_pk = 3

            # Check that post exists
            q = """
            SELECT post_fk
            FROM post_trans
            WHERE post_fk = %s
                AND lang_fk = %s
            """
            cursor.execute(q, (post_pk, lang_pk))

            if not cursor.fetchone():
                return jsonify({"error": "Post not found"}), 404

            # Update post
            q = """
            UPDATE post_trans
            SET post_title = %s,
                post_content = %s
            WHERE post_fk = %s
                AND lang_fk = %s
            """
            cursor.execute(q, (post_title, post_content, post_pk, lang_pk))

            response = {
                "message": "Post updated",
                "post_pk": post_pk
            }
            status = 200


        ############### DELETE post ###############
        elif request.method == "DELETE":

            q = """
            DELETE FROM posts
            WHERE post_pk = %s
            """
            cursor.execute(q, (post_pk,))

            if cursor.rowcount == 0:
                return jsonify({"error": "Post not found"}), 404

            response = {
                "message": "Post deleted",
                "post_pk": post_pk
            }
            status = 200

        # Save changes
        db.commit()

        return jsonify(response), status

    except Exception as ex:
        ic(ex)

        if "db" in locals():
            db.rollback()

        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400

        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "db" in locals(): db.close()

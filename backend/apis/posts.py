
from flask import request, jsonify, session
from app import app
from icecream import ic
import uuid
from utils import validations, db


###################### Get posts #########################
@app.get("/posts/<service_slug>")
def get_posts(service_slug):
    try:
        # Validate language
        lang = request.args.get("language", "en")
        if lang not in validations.ALLOWED_LANGUAGES:
            raise Exception("Invalid language", 400)

        # Connect to db
        connection, cursor = db.db()

        # Find service by slug
        q = """
            SELECT service_pk
            FROM services
            WHERE service_slug = %s
        """
        cursor.execute(q, (service_slug,))
        
        service = cursor.fetchone()
        if not service:
            raise Exception("Service not found", 404)

        # Get selected language
        q = """
            SELECT lang_pk
            FROM langs
            WHERE lang = %s
        """
        cursor.execute(q, (lang,))
        language = cursor.fetchone()

        if not language:
            raise Exception("Language not found", 400)

        # Get visible posts belonging to service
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
        cursor.execute(q, (language["lang_pk"], service["service_pk"]))
        posts = cursor.fetchall()
        return jsonify({"posts": posts}), 200

    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] in (400, 404):
            return jsonify({"error": ex.args[0]}), ex.args[1]
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()


###################### Create post #########################
@app.post("/posts/<service_slug>")
def create_post(service_slug):
    try:
        # Check if account is logged in
        account = session.get("account")
        if not account:
            raise Exception("Unauthorized", 401)

        # Validate JSON data
        data = validations.validate_json()

        # Validate post inputs
        post_title = data.get("post_title", "")
        post_content = data.get("post_content", "")

        if not isinstance(post_title, str) or not 1 <= len(post_title.strip()) <= 100:
            raise Exception("Invalid post title", 400)
        
        if not isinstance(post_content, str) or not 1 <= len(post_content.strip()) <= 500:
            raise Exception("Invalid post content", 400)

        post_title = post_title.strip()
        post_content = post_content.strip()

        # Connect to db
        connection, cursor = db.db()

        # Find service by slug
        q = """
            SELECT service_pk
            FROM services
            WHERE service_slug = %s
        """
        cursor.execute(q, (service_slug,))
        
        service = cursor.fetchone()
        if not service:
            raise Exception("Service not found", 404)

        # Check if account still exists and has access to service
        q = """
            SELECT service_fk
            FROM accounts
            WHERE account_pk = %s
        """
        cursor.execute(q, (account["account_pk"],))
        db_account = cursor.fetchone()

        if not db_account:
            raise Exception("Unauthorized", 401)

        if db_account["service_fk"] != service["service_pk"]:
            raise Exception("Forbidden", 403)

        # Set language to English
        lang_pk = 3

        # Generate post UUID
        post_pk = str(uuid.uuid4())

        # Create post
        q = """
            INSERT INTO posts (
                post_pk,
                service_fk,
                post_visible
            )
            VALUES (%s, %s, %s)
        """
        cursor.execute(q, (post_pk, service["service_pk"], 1))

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
        connection.commit()

        return jsonify({
            "message": "Post created",
            "post_pk": post_pk
        }), 201

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()
        if len(ex.args) > 1 and ex.args[1] in (400, 401, 403, 404):
            return jsonify({"error": ex.args[0]}), ex.args[1]
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()



###################### Edit post #########################
@app.put("/posts/<post_pk>")
def edit_post(post_pk):
    try:
        # Check if account is logged in
        account = session.get("account")
        if not account:
            raise Exception("Unauthorized", 401)

        # Validate post_pk
        try:
            uuid.UUID(post_pk)
        except (ValueError, TypeError):
            raise Exception("Invalid post_pk", 400)

        # Validate JSON data
        data = validations.validate_json()

        # Validate post inputs
        post_title = data.get("post_title", "")
        post_content = data.get("post_content", "")

        if not isinstance(post_title, str) or not 1 <= len(post_title.strip()) <= 100:
            raise Exception("Invalid post title", 400)

        if not isinstance(post_content, str) or not 1 <= len(post_content.strip()) <= 500:
            raise Exception("Invalid post content", 400)

        post_title = post_title.strip()
        post_content = post_content.strip()

        # Connect to db
        connection, cursor = db.db()

        # Find post and its service
        q = """
            SELECT service_fk
            FROM posts
            WHERE post_pk = %s
        """
        cursor.execute(q, (post_pk,))
        post = cursor.fetchone()

        if not post:
            raise Exception("Post not found", 404)

        # Check if account still exists and has access to post's service
        q = """
            SELECT service_fk
            FROM accounts
            WHERE account_pk = %s
        """
        cursor.execute(q, (account["account_pk"],))
        db_account = cursor.fetchone()

        if not db_account:
            raise Exception("Unauthorized", 401)

        if db_account["service_fk"] != post["service_fk"]:
            raise Exception("Forbidden", 403)

        # Set language to English
        lang_pk = 3

        # Check if post translation exists
        q = """
            SELECT post_fk
            FROM post_trans
            WHERE post_fk = %s
                AND lang_fk = %s
        """
        cursor.execute(q, (post_pk, lang_pk))

        if not cursor.fetchone():
            raise Exception("Post translation not found", 404)

        # Update post
        q = """
            UPDATE post_trans
            SET post_title = %s,
                post_content = %s
            WHERE post_fk = %s
                AND lang_fk = %s
        """
        cursor.execute(q, (post_title, post_content, post_pk, lang_pk))

        # Delete old post translation so they can be regenerated
        q = """
            DELETE FROM post_trans
            WHERE post_fk = %s
                AND lang_fk != %s
        """
        cursor.execute(q, (post_pk, lang_pk))

        connection.commit()

        return jsonify({
            "message": "Post updated",
            "post_pk": post_pk
        }), 200

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()
        if len(ex.args) > 1 and ex.args[1] in (400, 401, 403, 404):
            return jsonify({"error": ex.args[0]}), ex.args[1]
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()



###################### Delete post #########################
@app.delete("/posts/<post_pk>")
def delete_post(post_pk):
    try:
        # Check if account is logged in
        account = session.get("account")
        if not account:
            raise Exception("Unauthorized", 401)

        # Validate post_pk
        try:
            uuid.UUID(post_pk)
        except (ValueError, TypeError):
            raise Exception("Invalid post_pk", 400)

        # Connect to db
        connection, cursor = db.db()

        # Find post and its service
        q = """
            SELECT service_fk
            FROM posts
            WHERE post_pk = %s
        """
        cursor.execute(q, (post_pk,))
        post = cursor.fetchone()

        if not post:
            raise Exception("Post not found", 404)

        # Check if account still exists and has access to post's service
        q = """
            SELECT service_fk
            FROM accounts
            WHERE account_pk = %s
        """
        cursor.execute(q, (account["account_pk"],))
        db_account = cursor.fetchone()

        if not db_account:
            raise Exception("Unauthorized", 401)

        if db_account["service_fk"] != post["service_fk"]:
            raise Exception("Forbidden", 403)

        # Delete post
        q = """
            DELETE FROM posts
            WHERE post_pk = %s
                AND service_fk = %s
        """
        cursor.execute(q, (post_pk, account["service_fk"]))

        if cursor.rowcount != 1:
            raise Exception("Post not found", 404)

        connection.commit()

        return jsonify({
            "message": "Post deleted",
            "post_pk": post_pk
        }), 200

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()
        if len(ex.args) > 1 and ex.args[1] in (400, 401, 403, 404):
            return jsonify({"error": ex.args[0]}), ex.args[1]
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()

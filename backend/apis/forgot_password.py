import secrets
import hashlib
from datetime import datetime, timedelta, timezone
from werkzeug.security import generate_password_hash

from flask import jsonify, render_template
from icecream import ic

from app import app
from utils import db, validations
from utils.send_email import send_email

###################### Forgot password #########################
@app.post("/forgot-password")
def forgot_password():
    try:
        # Validate JSON data
        data = validations.validate_json()
        account_email = validations.validate_account_email(data.get("account_email"))

        # connect to db
        connection, cursor = db.db()

        # find account by email from user input
        q = """
            SELECT account_pk
            FROM accounts
            WHERE account_email = %s
        """
        cursor.execute(q, (account_email,))
        account = cursor.fetchone()

        # if account with email excist -> generate reset token
        if account:
            reset_token = secrets.token_urlsafe(32)
            account_reset_token_hash = hashlib.sha256(reset_token.encode()).hexdigest()
            account_reset_expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(hours=1)

            # save reset token and update reset token expiration time
            q = """
                UPDATE accounts
                SET account_reset_token_hash = %s,
                    account_reset_expires_at = %s
                WHERE account_pk = %s
            """
            cursor.execute(q, (account_reset_token_hash, account_reset_expires_at, account["account_pk"]))
            connection.commit()
            
            # Create reset link
            reset_link = f"http://localhost:4321/reset-password?token={reset_token}"

            # Render email template
            html_content = render_template("reset_password.html", reset_link=reset_link)

             # Send reset email
            try:
                send_email(
                    to_email=account_email,
                    subject="Reset your password",
                    template=html_content
                )
            except Exception as ex:
                ic(ex)

        # Return neutral success message
        return jsonify({
            "message": "If an account with that email exists, a password reset link has been sent"
        }), 200

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()

        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400
        
        return jsonify({"error": "An unexpected error occurred"}), 500
    
    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()



###################### Reset password #########################
@app.post("/reset-password")
def reset_password():
    try:
        # validate JSON data
        data = validations.validate_json()

        # validate reset token
        reset_token = validations.validate_account_reset_token(data.get("token"))

        # validate new password
        account_password = validations.validate_account_password(data.get("account_password"))
        account_password_confirm = validations.validate_account_password_confirm(data.get("account_password_confirm"), account_password)

        # hash reset token so we can compare token to reset token in db
        account_reset_token_hash = hashlib.sha256(reset_token.encode()).hexdigest()
        # hash new password
        account_password_hash = generate_password_hash(account_password)

        # connect to db
        connection, cursor = db.db()
        
        # update password if reset token is valid
        q = """
            UPDATE accounts
            SET account_password_hash = %s,
                account_reset_token_hash = NULL,
                account_reset_expires_at = NULL
            WHERE account_reset_token_hash = %s
                AND account_reset_expires_at > CURRENT_TIMESTAMP
        """
        cursor.execute(q, (account_password_hash, account_reset_token_hash))

        # if password was not updated
        if cursor.rowcount != 1:
            raise Exception("Invalid or expired reset token", 400)
        
        connection.commit()
        return jsonify({"message": "Password updated successfully"}), 200

    except Exception as ex:
        ic(ex)
        if "connection" in locals():
            connection.rollback()

        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400

        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()
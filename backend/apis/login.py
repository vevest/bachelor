from flask import jsonify, session
from werkzeug.security import check_password_hash
from icecream import ic

from app import app
from utils import db, validations


###################### Login #########################
@app.get("/session")
def login_status():
    response = jsonify({"logged_in": bool(session.get("account"))})
    response.headers["Cache-Control"] = "no-store"
    return response


@app.post("/login")
def login():
    try:
        # Check if account is already logged in
        if session.get("account"):
            return jsonify({"message": "Already logged in"}), 200
        
        # Validate JSON data
        data = validations.validate_json()

        # Validate login credentials
        account_login = validations.validate_account_login_input(data.get("account_login"))
        account_password = validations.validate_account_password(data.get("account_password"))

        # Connect to db
        connection, cursor = db.db()

        # Find account by username or email
        q = """ 
            SELECT account_pk, service_fk, account_username,
                account_email, account_password_hash,
                account_email_verified_at
            FROM accounts
            WHERE account_username = %s OR account_email = %s
        """
        cursor.execute(q, (account_login, account_login))

        accounts = cursor.fetchall()
        account = accounts[0] if accounts else None

        # Check if account exists and password is correct
        if not account or not check_password_hash(account["account_password_hash"], account_password):
            raise Exception("Invalid username/email or password", 400)

        # Check if email is verified
        if account["account_email_verified_at"] is None:
            raise Exception("Email has not been verified", 403)

        # Store account in session, first clear old session to store fresh session
        session.clear()

        session["account"] = {
            "account_pk": account["account_pk"],
            "service_fk": account["service_fk"],
            "account_username": account["account_username"]
        }
        return jsonify({"message": "Logged in successfully"}), 200

    except Exception as ex:
        ic(ex)
        if len(ex.args) > 1 and ex.args[1] in (400, 403):
            return jsonify({"error": ex.args[0]}), ex.args[1]
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals():
            cursor.close()
        if "connection" in locals():
            connection.close()
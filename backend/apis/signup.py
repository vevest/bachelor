import secrets
import hashlib
import uuid
from datetime import datetime, timedelta, timezone
from werkzeug.security import generate_password_hash
from icecream import ic
from flask import jsonify, render_template, request
from app import app
from utils import db, validations
from utils.send_email import send_email
from scripts.generate_signup_qr import generate_signup_qr

#? hvad er pointen ved at hashe vores token?
############## Generate signup token #################
def generate_signup_token(service_pk):
    try:
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        signup_token_pk = str(uuid.uuid4())
        expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=7)

        # Connect to database
        connection, cursor = db.db()
        q = """
            INSERT INTO signup_tokens (signup_token_pk, service_fk, token_hash, expires_at)
            VALUES (%s, %s, %s, %s)
        """
        cursor.execute(q, (signup_token_pk, service_pk, token_hash, expires_at))

        # TODO ! HUSK AT ERSTATTE MED ENV VARIABLE I PRODUCTION
        # Create signup URL
        signup_url = f"http://localhost:4322/signup?token={token}"

        # Generate QR code
        qr_path = generate_signup_qr(signup_url)
        
        connection.commit()
        return qr_path
    
    except Exception as ex:
        ic(ex)
        raise

    finally:
        if "cursor" in locals(): cursor.close()
        if "connection" in locals(): connection.close()


################# Verify signup token #################
def verify_signup_token(token):
    try:
        # Validate token
        token = validations.validate_signup_token(token)

        # Hash token
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        
        # Connect to db and check if token is still valid
        connection, cursor = db.db()

        q = """
            SELECT signup_token_pk, service_fk
            FROM signup_tokens
            WHERE token_hash = %s
                AND used_at IS NULL
                AND expires_at > CURRENT_TIMESTAMP
        """
        cursor.execute(q, (token_hash,))
        signup_token = cursor.fetchone()

        if not signup_token:
            raise Exception("Invalid or expired signup token", 400)

        return signup_token["service_fk"]

    except Exception as ex:
        ic(ex)
        if "connection" in locals(): connection.rollback()
        raise
        
    finally:
        if "cursor" in locals(): cursor.close()
        if "connection" in locals(): connection.close()


############## Signup ##############
@app.post("/signup")
def signup():
    account_created = False
    try:
        # validate data from signup form
        data = validations.validate_json()
        
        # validate token 
        token = validations.validate_signup_token(data.get("token"))
        
        # get service that the account should be attached to
        service_pk = verify_signup_token(token)

        # Validate account inputs
        account_email = validations.validate_account_email(data.get("account_email"))
        account_username = validations.validate_account_username(data.get("account_username"))
        account_password = validations.validate_account_password(data.get("account_password"))
        account_password_confirm = validations.validate_account_password_confirm(data.get("account_password_confirm"), account_password)

        # Generate account UUID
        account_pk = str(uuid.uuid4())

        # Hash password
        account_password_hash = generate_password_hash(account_password)

        # Generate email verification token with expiration time
        verification_token = secrets.token_urlsafe(32)
        verification_token_hash = hashlib.sha256(verification_token.encode()).hexdigest()
        verification_expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(hours=24)

        # TODO ! OBS ERSTAT URL MED ENV VARIABEL
        # Create email verification link
        verify_link = f"http://localhost:4322/verify-email?token={verification_token}"

        # Add verification link to email template
        html_content = render_template(
            "verify_email.html",
            verify_link=verify_link
        )

        # Connect to db
        connection, cursor = db.db()
#? hvorfor er token hash med i account? skulle det ikke være account_token_fk?
        q = """
            INSERT INTO accounts (account_pk, service_fk, account_username, account_email, account_password_hash, account_verification_token_hash, account_verification_expires_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        cursor.execute(q, (account_pk, service_pk, account_username, account_email, account_password_hash, verification_token_hash, verification_expires_at))

        # Find the signup token by its hash and service, and set used_at to current time
        # Only update if the token has not been used or expired
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        q = """
            UPDATE signup_tokens
            SET used_at = CURRENT_TIMESTAMP
            WHERE token_hash = %s
                AND service_fk = %s
                AND used_at IS NULL
                AND expires_at > CURRENT_TIMESTAMP
        """
        cursor.execute(q, (token_hash, service_pk))
        # Check that exactly one token was updated
        if cursor.rowcount != 1:
            raise Exception("Invalid or expired signup token", 400)

        # Save account and mark signup token as used
        connection.commit()
        account_created = True

        # Send email with verification link
        send_email(
            to_email=account_email,
            subject="Verify your email",
            template=html_content
        )

        return jsonify({
            "message": "A verification link has been sent to your email"
        }), 201

    except Exception as ex:
        ic(ex)
        if "connection" in locals() and not account_created:
            connection.rollback()

        # Account created but email could not be sent
        #? man skal vel også rollback hvis verificationsemail ikke kan sendes?
        if account_created:
            return jsonify({
                "message": "Account created, but verification email could not be sent"
            }), 201

        if len(ex.args) > 1 and ex.args[1] == 400:
            return jsonify({"error": ex.args[0]}), 400

        if getattr(ex, "errno", None) == 1062:
            return jsonify({"error": "Username, email or service already registered"}), 409

        if len(ex.args) > 1 and ex.args[1] == 409:
            return jsonify({"error": ex.args[0]}), 409

        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        if "cursor" in locals(): cursor.close()
        if "connection" in locals(): connection.close()




###################### Verify email #########################
@app.post("/verify-email")
def verify_email():
    try:
         # Validate verification token
        data = validations.validate_json()
        token = validations.validate_account_verification_token(data.get("token"))

        # Hash token
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        # Connect to database
        connection, cursor = db.db()

        # Verify email and remove verification token
        q = """
            UPDATE accounts
            SET account_email_verified_at = CURRENT_TIMESTAMP,
                account_verification_token_hash = NULL,
                account_verification_expires_at = NULL
            WHERE account_verification_token_hash = %s
                AND account_verification_expires_at > CURRENT_TIMESTAMP
                AND account_email_verified_at IS NULL
        """
        cursor.execute(q, (token_hash,))

        # Check if account was verified
        if cursor.rowcount != 1:
            raise Exception("Invalid or expired verification token", 400)
        
        connection.commit()
        return jsonify({"message": "Email verified successfully"}), 200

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
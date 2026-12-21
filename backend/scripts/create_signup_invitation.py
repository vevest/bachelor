from apis.signup import generate_signup_token
from utils import db
from icecream import ic


if __name__ == "__main__":
    try:
        service_pk = input("Enter service UUID: ").strip()

        # Connect to database
        connection, cursor = db.db()

        q = """
            SELECT service_pk
            FROM services
            WHERE service_pk = %s
        """
        cursor.execute(q, (service_pk,))
        service = cursor.fetchone()

        # check if service exists
        if not service:
            raise Exception("Service not found", 404)

        # Check if service already has an account
        q = """
            SELECT account_pk
            FROM accounts
            WHERE service_fk = %s
        """
        cursor.execute(q, (service_pk,))
        account = cursor.fetchone()

        # if service already has account -> throw error
        if account:
            raise Exception("Service already has an account", 409)

        # Generate signup invitation
        qr_path = generate_signup_token(service_pk)
        print(f"Signup QR code generated: {qr_path}")

    except Exception as ex:
        ic(ex)
        raise

    finally:
        if "cursor" in locals(): cursor.close()
        if "connection" in locals(): connection.close()
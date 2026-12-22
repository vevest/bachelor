from flask import jsonify, session
from icecream import ic
from app import app

###################### Logout #########################
@app.post("/logout")
def logout():
    try:
        # Clear account session
        session.clear()
        return jsonify({"message": "Logged out successfully"}), 200
    
    except Exception as ex:
        ic(ex)
        return jsonify({"error": "An unexpected error occurred"}), 500

    finally:
        pass

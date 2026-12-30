from flask import Flask, render_template, request, session, redirect, url_for, jsonify, send_from_directory
from flask_session import Session
from flask_cors import CORS
import os

from icecream import ic
ic.configureOutput(prefix=f'----- | ', includeContext=True)


app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]
CORS(
    app,
    origins=[
        "http://localhost:4321",
        "http://localhost:4322"
    ],
    supports_credentials=True
)
app.config["SESSION_TYPE"] = "filesystem"
Session(app)

@app.get("/")
def index():
    return render_template("index.astro")




#############################################
####          Apis from folder          #####
#############################################
import apis.services
import apis.posts
import apis.signup
import apis.login
import apis.logout
import apis.forgot_password
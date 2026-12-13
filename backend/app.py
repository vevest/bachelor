from flask import Flask, render_template, request, session, redirect, url_for, jsonify, send_from_directory
from flask_session import Session
from flask_cors import CORS

from icecream import ic
ic.configureOutput(prefix=f'----- | ', includeContext=True)


app = Flask(__name__)
CORS(app, origins=["http://localhost:4321"], supports_credentials=True)

@app.get("/")
def index():
    return render_template("index.astro")




#############################################
####          Apis from folder          #####
#############################################
######## Service ########
import apis.get_services
import apis.services
import apis.get_single_service


######### Post #########
import apis.get_posts


##### Authentication #####
import apis.signup
import apis.login
import apis.email_auth
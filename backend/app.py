from flask import Flask, render_template, request, session, redirect, url_for, jsonify, send_from_directory
from flask_session import Session

from icecream import ic
ic.configureOutput(prefix=f'----- | ', includeContext=True)


app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.astro")




#############################################
####          Apis from folder          #####
#############################################
######## Service ########
import apis.get_services
import apis.get_single_service
import apis.edit_service
import apis.delete_service


######### Post #########
import apis.get_posts
import apis.create_post
import apis.edit_post
import apis.delete_post


##### Map & Settings #####
import apis.get_map
import apis.get_settings


##### Authentication #####
import apis.signup
import apis.login
import apis.verify_email
import apis.forgot_password
import apis.logout
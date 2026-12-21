


#############################################################################
# @app.route("/verify-account", methods=["GET"])
# def verify_account():
#     try:
#         user_verification_key = x.validate_uuid4_without_dashes(request.args.get("key", ""))
#         user_verified_at = int(time.time())
#         db, cursor = x.db()
#         q = "UPDATE users SET user_verification_key = '', user_verified_at = %s WHERE user_verification_key = %s"
#         cursor.execute(q, (user_verified_at, user_verification_key))
#         db.commit()
#         if cursor.rowcount != 1: raise Exception(x.lans("Invalid_key"), 400)
#         return redirect( url_for('login') )
#     except Exception as ex:
#         ic(ex)
#         if "db" in locals(): db.rollback()
#         # User errors
#         if len(ex.args) > 1 and ex.args[1] == 400: 
#             return ex.args[0], 400    

#         # System or developer error
#         return x.lans("Cannot_verify_user")

#     finally:
#         if "cursor" in locals(): cursor.close()
#         if "db" in locals(): db.close()



#############################################################################
# @app.route("/forgot-password", methods=["GET", "POST"])
# def forgot_password():
#     try:
#         lan = "english"
#         if session.get("user"):
#             lan = session["user"].get("user_language", "english")

#         if request.method == "GET":
#             return render_template("forgot_password.html", lan=lan)

#         # POST
#         # validate email format 
#         try:
#             user_email = x.validate_user_email("english") 
#         except Exception as ex:
#             # if not valid email
#             ic(ex)
#             toast_error = render_template(
#                 "___toast_error.html", 
#                 message=x.lans("Invalid_email"),
#                 lan=lan
#             )
#             return f"""<mixhtml mix-update="#toast">{ toast_error }</mixhtml>""", 400

#         # create reset key if valid user email if user excist
#         user_reset_key = create_user_reset_key(user_email)

#         if user_reset_key:
#             reset_link = f"http://127.0.0.1/reset-password?key={user_reset_key}"
#             html_content = render_template(
#                 "_email_reset_password.html",
#                 user_reset_key=user_reset_key,
#                 reset_link=reset_link
#             )
#             x.send_email(
#                 user_email,
#                 "Reset your password",
#                 html_content
#             )
#             ic("Reset email sent")

#         # neutral succes message, for better safety
#         toast_ok = render_template(
#             "___toast_ok.html", 
#             message=x.lans("If_an_account_with_that_email_exists_a_reset_link_has_been_sent"),
#             lan=lan
#         )
#         return f"""<mixhtml mix-bottom="#toast">{ toast_ok }</mixhtml>"""

#     except Exception as ex:
#         ic(ex)
#         toast_error = render_template(
#             "___toast_error.html", 
#             message=x.lans("System_under_maintenance"),
#             lan=lan if "lan" in locals() else "english"
#         )
#         return f"""<mixhtml mix-bottom="#toast">{ toast_error }</mixhtml>""", 500

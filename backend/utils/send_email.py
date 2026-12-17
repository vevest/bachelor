import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from icecream import ic

###################### Send email #########################
def send_email(to_email, subject, template,lan="en"): 
    try:
        sender_email = "Vvevest@gmail.com"
        password = "sayq hyqz sppy mhiv" 
        
        # Create the email message
        message = MIMEMultipart()
        message["From"] = "X clone"
        message["To"] = to_email
        message["Subject"] = subject

        # Body of the email
        message.attach(MIMEText(template, "html"))

        # Connect to Gmail's SMTP server and send the email
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()  # Upgrade the connection to secure
            server.login(sender_email, password)
            server.sendmail(sender_email, to_email, message.as_string())
        ic("Email sent successfully!")

        return "email sent"
       
    except Exception as ex:
        ic(ex)
        raise Exception("Cannot send email", 500)
    finally:
        pass
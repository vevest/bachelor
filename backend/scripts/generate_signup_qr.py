import qrcode
from pathlib import Path
import uuid

QR_DIR = Path(__file__).resolve().parent.parent / "qrcodes"

def generate_signup_qr(signup_url):
    qr = qrcode.make(signup_url)

    filename = f"signup_{uuid.uuid4().hex}.png"
    file_path = QR_DIR / filename

    qr.save(file_path)
    return str(file_path)
import unittest

from utils import validations as v


def row(pk, day, start, end, opened=1):
    return dict(opening_hours_pk=pk, day_name_fk=day, open=opened,
                start_time=start, end_time=end)


class ValidationTests(unittest.TestCase):
    def invalid(self, validator, *args):
        with self.assertRaises(Exception) as caught:
            validator(*args)
        self.assertEqual(caught.exception.args[1], 400)

    def test_account(self):
        self.assertEqual(v.validate_account_login_input(" Alice "), "Alice")
        self.assertEqual(v.validate_account_login_input(" A@B.DK "), "a@b.dk")
        self.invalid(v.validate_account_username, "a@b")
        self.invalid(v.validate_account_email, "a@b")
        self.invalid(v.validate_account_password, "1234567")
        self.assertEqual(v.validate_account_password(" abcdef "), " abcdef ")
        self.invalid(v.validate_account_password_confirm, "new", "old")
        for validate in (v.validate_signup_token, v.validate_account_reset_token,
                         v.validate_account_verification_token):
            validate("a" * 41 + "-_")
            self.invalid(validate, "x" * 42)
            self.invalid(validate, "!" * 43)

    def test_contact(self):
        v.validate_service_zip("0123")
        self.invalid(v.validate_service_zip, "abcd")
        v.validate_service_phone("+45 12 34 56 78")
        v.validate_service_phone("")
        self.invalid(v.validate_service_phone, "test")
        v.validate_service_website("https://example.dk/path")
        v.validate_service_website("")
        for url in ("example.dk", "ftp://example.dk", "http://", "https://a:abc"):
            self.invalid(v.validate_service_website, url)
        self.invalid(v.validate_service_accommodations, [1, "1"])
        self.invalid(v.validate_service_accommodations, [True])
        self.assertEqual(v.validate_service_accommodations([]), [])

    def test_full_day_and_closed(self):
        full = row("a", 1, "00:00", "00:00")
        closed = row("b", 1, "00:00", "00:00", 0)
        v.validate_week([full, closed], [])
        self.invalid(v.validate_week, [full, closed], [dict(closed, open=1)])
        self.invalid(v.validate_week, [row("c", 2, "09:00", "09:00")], [])

    def test_week_boundary_and_partial_update(self):
        sunday = row("a", 7, "22:00", "06:00")
        monday = row("b", 1, "06:00", "12:00")
        v.validate_week([sunday, monday], [])
        # Submitted weekday cannot move a row to avoid an overlap.
        change = dict(monday, start_time="05:59", day_name_fk=3)
        self.invalid(v.validate_week, [sunday, monday], [change])
        self.invalid(v.validate_week, [sunday], [monday])

    def test_invalid_times_and_ids(self):
        valid = row("a", 1, "09:00", "17:00")
        v.validate_opening_hours([valid])
        self.invalid(v.validate_opening_hours, [valid, valid])
        for time in ("", "24:00", "01:60", "8:00", None):
            self.invalid(v.validate_opening_hours, [dict(valid, start_time=time)])

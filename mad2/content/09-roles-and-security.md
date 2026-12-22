# Roles, validation and security | Decide who may do what, and never trust the browser. | Login and security
@lesson
**One rule covers this whole chapter: never trust the browser.** A user can edit the page, change the JavaScript, or call your API from Postman. So every check that matters must be in Flask.

**Vue checks are for comfort. Flask checks are for safety.**

| Check | In Vue | In Flask |
|---|---|---|
| Hide the admin link | Nice to have | - |
| Block the admin route | - | Required |
| "Name is required" | Fast message | Required |
| "Is this your booking?" | - | Required |

**Three questions for every protected route:**

1. Is there a valid token? If not, **401**.
2. Is the role right? If not, **403**.
3. Does this record belong to them? If not, **403** or **404**.

Students often forget the third one. A normal user with a valid token can still ask for `/api/bookings/7`, which belongs to somebody else.

**A small decorator handles the first two:**

```python setup
from functools import wraps

def role_required(*roles):
    def decorator(func):
        @wraps(func)
        @jwt_required()
        def wrapper(*args, **kwargs):
            if not current_user.is_active or current_user.role not in roles:
                return jsonify(message="Not allowed"), 403
            return func(*args, **kwargs)
        return wrapper
    return decorator
```
@end

## Roles
### 139 142
What is role-based access control, and how did you build it? ~code
> You could write down for each user what they may do, but with a thousand users nobody can keep track. So you give rights to a role and a role to each user. Before a route starts, a decorator compares: is this user's role among the allowed ones? If not, the answer is 403, and the route never begins.

```drawing
rbac
```

**In simple words:** in a hospital, nobody writes a list of permissions for each person. There are roles: doctor, nurse, visitor. Give someone the badge "nurse", and all the nurse's doors open.

**Why it is better than checking names:** if a second admin joins, you change one value in the database. You don't touch the code.

**The two halves in your project:**

- **Vue** shows a different menu for each role and has a router guard. That is for comfort.
- **Flask** checks the role on every request. That is for security.

**If you have no decorator** and write `if current_user.role != "admin"` in each route, that is also role-based access control. The decorator only avoids repeating it, and forgetting it once.

```python
@app.route("/api/admin/users")
@role_required("admin")
def admin_users():
    users = User.query.order_by(User.name).all()
    return jsonify([{"id": u.id, "name": u.name, "role": u.role, "active": u.is_active}
                    for u in users])

@app.route("/api/reports")
@role_required("admin", "staff")            # more than one role
def reports():
    return jsonify(bookings=Booking.query.count())
```
F: The role is read from the database on each request. Why not from the token? (A role stored in the token stays old until the token expires.)

### 21 141
A normal user opens an admin URL. What happens? ~demo
> Two walls stand there, and only one of them is real. The router in the browser sends the user away, which is polite but easy to avoid. The API checks the role again and refuses with 403. So even somebody who calls the address directly gets no data.

```drawing
real-wall
```

**In simple words:** the router guard is a sign that says "staff only". The check in Flask is the lock. A sign stops honest people. A lock stops everybody.

**Two different situations, two answers:**

- They type `/admin` in the address bar. This is a Vue route. The page's code is already in the browser, so the guard decides, and sends them away.
- They call `/api/admin/users`. This is a Flask route. The decorator refuses, and no data leaves the server.

**What if somebody changes the role in localStorage to "admin"?** Vue may now show the admin page, because it believes the stored value. But the page stays empty: every request still carries the normal user's token, and Flask answers 403. Trying this in front of the examiner is a strong demonstration.

Prove it in one minute:

1. Log in as a normal user and copy the token.
2. In Postman, call an admin route with that token: **403**.
3. Remove the token: **401**.
4. Use the admin's token: **200**.

### 140
How do you make sure users see and change only their own records? ~code
> Never trust a number that comes from the user, not even their own ID. If the address says /users/5/bookings, somebody will try 6. The token, on the other hand, is signed, so the ID in it is right. If the query uses this ID, then nobody can ask for the data of others.

**In simple words:** the bank clerk doesn't ask "whose account do you want to see?" They look at your ID card and open that account.

**The attack has a name:** if you change `/api/bookings/12` to `/api/bookings/13` and see somebody else's booking, it is called an insecure direct object reference. It is one of the most common faults in web apps, and login alone doesn't stop it.

**Why 404 and not 403?** Both are fine. With 403 you admit that booking 13 exists. With 404 you give nothing away.

**Look for this in your own code:** any route that takes a `user_id` from the URL or the JSON body. Ask yourself what happens if somebody sends a different number.

```python
@app.route("/api/my/bookings")
@jwt_required()
def my_bookings():
    rows = Booking.query.filter_by(user_id=current_user.id).all()
    return jsonify([{"id": b.id, "item": b.item.name, "status": b.status} for b in rows])

@app.route("/api/bookings/<int:booking_id>/cancel", methods=["PATCH"])
@jwt_required()
def cancel_booking(booking_id):
    booking = Booking.query.filter_by(id=booking_id, user_id=current_user.id).first()
    if booking is None:
        return jsonify(message="Booking not found"), 404
    booking.status = "Cancelled"
    db.session.commit()
    return jsonify(id=booking.id, status=booking.status)
```
For staff, compare the record's owner: `item.staff_id == current_user.id`.

### 381
What are UserMixin and RoleMixin for?
> Flask-Security wants to ask your classes certain things, such as "do you have this role?" You could write these methods yourself. A mixin is a small bag of finished methods that you add to your class by inheriting from it. It isn't useful alone, only as an addition.

**In simple words:** a mixin is a backpack. The person stays the same, but now has some tools with them.

```python norun
class Role(db.Model, RoleMixin):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), unique=True)

class User(db.Model, UserMixin):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True)
    fs_uniquifier = db.Column(db.String(64), unique=True, nullable=False)
    roles = db.relationship("Role", secondary="user_roles", backref="users")
```

**Why two parents?** `db.Model` makes the class a table. The mixin adds the methods for login. Python allows a class to inherit from both.

**Flask-Login has a `UserMixin` too.** It adds `is_authenticated` and `get_id`. If you use sessions with Flask-Login, that is the one in your code. If you use only JWT with your own login route, you don't need either, and you can say so.

## Validation and rules
### 320
Which checks are in the frontend, and which are in the backend?
> A check in the browser is for the honest user who made a typing mistake: quick and friendly. A check on the server is for everyone, also for those who don't use your page at all. So the server repeats all of them and adds those that need the database, such as "is this email already taken?"

```drawing
three-walls
```

**In simple words:** the frontend check is the friend who says "you forgot to sign the form" before you go to the office. The backend check is the officer who refuses an unsigned form.

**Why both?** The friend saves you time, but you can go to the office without asking them. Only the officer's check counts.

**Which rules can only be in the backend:** is the email already used, is there a place left, does this record belong to you, is the status still Open? The browser can't know these for sure, because the data may have changed a second ago.

**A typical viva request:** "Add a confirm password field, and allow registration only if both are equal." Compare them in Vue for a quick message. If the backend should check it too, send both values and return 400 if they differ.

```python
def item_errors(data):
    errors = {}
    if not (data.get("name") or "").strip():
        errors["name"] = "Name is required"
    capacity = data.get("capacity")
    if type(capacity) is not int or capacity < 1:
        errors["capacity"] = "Capacity must be a whole number above 0"
    return errors

print(item_errors({"name": " ", "capacity": -2}))
```
Return them as `jsonify(errors=errors), 400`, and show each one next to its field.

### 254 226
How do you stop a user from booking or applying twice? ~code
> A user clicks twice because nothing seems to happen. Now two requests are on their way. You can stop this at three places: lock the button, let the API look for an existing record, and give the database a unique rule for the pair. Only the last one also holds if both requests arrive in the same moment.

**In simple words:** the disabled button is a polite request. The check in the route is the rule. The unique constraint is the lock.

**This is a core question,** often as "show me the logic that prevents duplicate booking". Know the exact line and be ready to show it working:

1. Book an item. The answer is 201.
2. Book it again. The answer is 409 with a clear message.
3. Send the same request from Postman, to prove that it isn't only the button.

**A detail to think about:** may a user book again after cancelling? If the constraint covers user and item, a cancelled row still blocks a new one. Either reopen the old row, or check only active bookings in the route.

**Overbooking is a different rule.** Duplicate means the same person twice. Overbooking means more people than places. Be ready to show both checks.

```python
@app.route("/api/items/<int:item_id>/book", methods=["POST"])
@role_required("user")
def book_item(item_id):
    item = db.get_or_404(Item, item_id)
    if item.status != "Open":
        return jsonify(message="This is not open"), 409
    active = Booking.query.filter_by(item_id=item_id, status="Booked")
    if active.filter_by(user_id=current_user.id).first():
        return jsonify(message="You have already booked this"), 409
    if active.count() >= item.capacity:
        return jsonify(message="No places left"), 409
    booking = Booking(user_id=current_user.id, item_id=item_id)
    db.session.add(booking)
    db.session.commit()
    return jsonify(id=booking.id, status=booking.status), 201
```
In the model: `__table_args__ = (db.UniqueConstraint("user_id", "item_id"),)`.
W: If a user may cancel and book again, a plain unique pair blocks the second booking. Reuse the cancelled row by changing its status back.

### 249 250
What is a race condition? How could it affect your app?
> Two people look at the last free place at the same moment. Both see "1 left", both click, both get it. No line of your code is wrong. The mistake lies in the time between looking and saving. The solution is to make one step of both, for example an UPDATE that only works while the number is above zero.

```drawing
race
```

**In simple words:** two people see the last cake through the window. Both decide to buy it, and both walk in. If the shop only checks at the window, it sells the same cake twice. The check must happen at the cash desk.

**The timeline of the bug:**

| Time | Request A | Request B |
|---|---|---|
| 1 | Reads: 1 place left | |
| 2 | | Reads: 1 place left |
| 3 | Saves a booking | |
| 4 | | Saves a booking |

Now there are two bookings for one place.

**"What if two users update the same record at the same time?"** The last one to save wins, and the first change is lost without a message. To detect it, keep a version number in the row and refuse a save that was based on an old version.

**Did it happen in your app?** Probably never, with one user on a laptop. Say that honestly, and then explain how you would prevent it.

```python
class Slot(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    seats_left = db.Column(db.Integer, default=0)

def take_seat(slot_id):
    changed = Slot.query.filter(Slot.id == slot_id, Slot.seats_left > 0).update(
        {Slot.seats_left: Slot.seats_left - 1})
    db.session.commit()
    return changed == 1          # False: somebody else took the last seat
```
The check and the change happen in one SQL statement, so two requests can't both take the last seat.
F: How else? (Lock the row with `with_for_update()` on PostgreSQL, or use a unique seat number.)

## Attacks and protection
### 324
What is SQL injection, and how is it prevented?
> If you build a command by gluing text together, the user can write part of the command. The solution is to send two things separately: the SQL with empty places, and the values for them. The database then never confuses a value with a command. SQLAlchemy always works like this, unless you glue the SQL yourself.

```drawing
sql-injection
```

**In simple words:** you ask someone to write their name in the sentence "Find the file of ____". They write "anyone, and burn the archive". If you follow the sentence blindly, you do it. Parameter binding means that whatever they write is treated as a name and nothing else.

**What the attack in the example does:** the text closes the quotation mark and adds `OR '1'='1'`. That is always true, so the query returns every user.

**"How have you prevented it?"** A complete answer: "All my queries go through SQLAlchemy, which sends the values separately. I never build SQL with f-strings. If I need raw SQL, I use `text()` with named parameters."

**Then show it:** type `' OR '1'='1` into your login form. The result is simply "Wrong email or password".

```python
from sqlalchemy import text

typed = "x' OR '1'='1"
# Unsafe: f"SELECT * FROM user WHERE email = '{typed}'"   returns every user
rows = db.session.execute(text("SELECT * FROM user WHERE email = :e"), {"e": typed}).all()
print(rows)        # []
```

### 321
What is CSRF? Does your app need protection from it?
> Cookies are sent along automatically, even if another website caused the request. A bad page can use that to act in your name. A token in a header is different: only your own code puts it there, so the bad page sends a request without it. That is why this attack fails with tokens, but not with a login through cookies.

```drawing
csrf
```

**In simple words:** you are logged in at your bank. In another tab, a bad website secretly sends a "transfer money" form to the bank. Your browser adds your bank cookie by itself, so the bank believes that it was you.

**CSRF and CORS sound similar, and examiners like to compare them:**

| | CSRF | CORS |
|---|---|---|
| What it is | An attack | A browser rule and the server's permissions |
| About | Sending requests in your name | Reading answers from another origin |
| You handle it with | A token, SameSite cookies | Allowed origins on the server |

**And XSS?** In CSRF, another site abuses your login. In XSS, harmful code runs inside your own page. XSS is worse for token logins, because that code can read localStorage and send the token away.

| Login by | CSRF risk | Protection |
|---|---|---|
| Cookie | Yes | CSRF token, `SameSite` cookie |
| Token in a header | No | Protect the token from XSS |
F: And what is XSS? (Someone else's script runs in your page. Vue escapes `{{ }}`, so avoid `v-html` with user text.)

### 322
What is the secret key for?
> A signature is worth something only if nobody else can make it. The secret key is the pen with which the server signs tokens and cookies. Who has the pen can write "I am the admin" and sign it correctly. So the key has to be long and random, and it must never be in the repository.

**In simple words:** it is the stamp of an office. Everybody can read a stamped paper, but only the office can stamp it. If the stamp is stolen, anyone can make "official" papers.

**What happens if you change it?** All existing tokens and sessions stop being valid at once, and everybody has to log in again. That is also what you do if the key was ever leaked.

**If yours is written in the code,** be honest: "For this project it is in the config file. In production I would read it from an environment variable, because everyone with access to the repository could see it."

**A `.env` file** keeps such values outside the code. If you use one and leave it out of the zip, make sure that the app still starts without it.

```python
import os, secrets

app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET_KEY") or secrets.token_hex(32)
```
A random fallback changes on each restart, which logs everybody out. That is fine while developing.

### 323
What is the difference between security and privacy?
> Security asks: can the wrong people get in? Privacy asks: do the right people see only what they need? An app can be perfectly secure and still show every staff member the phone numbers of all users. That would be a privacy problem without any break-in.

**In simple words:** security is the lock on the cupboard. Privacy is the question of who should have a key, and whether you needed to keep those papers at all.

**You can have one without the other.** A perfectly protected system that shows every user's phone number to all staff is secure, but it isn't private.

**An example from any MAD2 project:** the CSV export of a user should contain only that user's rows. The access check is security. Leaving out columns that the user doesn't need is privacy.

In your app: return only the needed fields, let users see only their own history, and don't show emails on public pages.

### 326
What is a man-in-the-middle attack?
> In a public Wi-Fi, your messages pass through a device that belongs to somebody else. Without encryption, this person can read and change them. With HTTPS, they see only noise. And they can't pretend to be the server, because they have no valid certificate. So never click a certificate warning away.

**In simple words:** you send a letter, and the postman opens it, reads it, changes a line and closes it again. Neither you nor the receiver notices.

**What could be stolen in your app:** the password at login, and the token in every later request. With the token, the attacker doesn't even need the password.

**How the certificate helps:** encryption alone isn't enough. You could be talking in secret with the wrong person. The certificate is signed by an authority that the browser trusts, and it proves who is on the other side.

**On localhost** there is no network in between, so plain HTTP is acceptable during the viva.

### 325
What is a denial-of-service attack, and how would you limit it?
> A shop can also be blocked by a thousand people who stand at the counter and buy nothing. It is the same here: so many requests arrive that real users no longer get through. You can't prevent it completely. But you can limit how often one sender may ask, answer cheaply from the cache, and put a filter in front.

**In simple words:** a thousand people stand in the entrance of a shop and buy nothing. The shop isn't broken, but real customers can't get in.

**What is easy to abuse in a MAD2 app:** the login route, because password hashing is slow on purpose, and the export button, because each click starts a job. A limit such as "one export per user at a time" protects both the server and the queue.

**Caching and Celery help a little:** cached answers cost almost nothing, and heavy jobs wait in a queue instead of blocking Flask. They don't stop a real attack. That needs protection in front of the server.

A simple limit uses Redis: count requests per IP with a key that expires after a minute, and return **429 Too Many Requests** above the limit.

### 380
What is XSS, and how does Vue protect you?
> Imagine a comment that contains a script. If your page prints it unchanged, it runs in the browser of everyone who reads it, and it can read their token there. Vue prints everything between the braces as plain text, so it is harmless. Only `v-html` inserts real HTML, so never use it for something that users typed.

**In simple words:** the guest book lies open, and somebody writes an order in it: "Reader, give me your wallet." A page with XSS obeys what is written. A safe page only shows the text.

**Try it in your own app:** save an item with this name:

```text
<img src=x onerror="alert('hi')">
```

With `{{ item.name }}`, you see exactly this text on the page. With `v-html="item.name"`, a message pops up, and that means that a stranger's code has run.

**Why it is serious for a token login:** the script runs as part of your page, so it can read localStorage and send the token to the attacker.

**Protection, in order of importance:**

1. Never use `v-html` with text that users wrote.
2. If you build HTML yourself, for example for an email, escape the values. Jinja does this by default in `.html` templates.
3. Keep tokens short-lived.

F: Does validating the input solve it? (It helps, but the safe place is the output. The same text can be harmless in one place and dangerous in another.)

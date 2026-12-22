# Login, sessions and roles | Know who the user is, and what they may do. | Login, security and APIs
@lesson
**Two questions guard every page:**

1. **Who are you?** That is *authentication*: checking the email and password.
2. **Are you allowed?** That is *authorization*: checking the role.

At an airport, showing your passport is authentication. The boarding pass that lets you into one gate only is authorization.

**How login works, step by step:**

1. At registration, store a **hash** of the password, never the password.
2. At login, find the user by email, hash what they typed, and compare.
3. If it matches, remember them: `session["user_id"] = user.id`.
4. On every protected page, read the session and check the role.
5. At logout, clear the session.

```python
from werkzeug.security import generate_password_hash, check_password_hash

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        user = User.query.filter_by(email=request.form.get("email")).first()
        if user and check_password_hash(user.password_hash, request.form.get("password", "")):
            session["user_id"] = user.id
            return redirect(url_for("home"))
        flash("Wrong email or password", "danger")
    return render_template("login.html")
```

**Many projects have extra gates.** An account may need the admin's *approval* before its dashboard opens, and a *blocked* user must be stopped even with the right password.

**Hiding a button is not security.** A normal user can still type `/admin/users` in the address bar. The route itself must check the role.
@end

## Authentication and authorization
### 156 22
What is the difference between authentication and authorization?
> Two questions come one after the other. First: who are you? The login answers it, with an email and a password. That is authentication. Second: are you allowed to do this? The role or the ownership of a record answers it. That is authorization. You can pass the first and still fail the second.

```drawing
two-gates
```

**In simple words:** at a hotel, the reception checks your ID: that is authentication. The key card then opens your own room and not the others: that is authorization.

**Which one is each of these?**

- Typing a password → authentication
- "Only admins can delete" → authorization
- An OTP on your phone → authentication
- "You can cancel only your own booking" → authorization

**Show both in your code.** Authentication is the line with `check_password_hash`. Authorization is the line that compares a role or an owner.

**Without the first, the second is impossible.** You can't decide what someone may do before you know who they are.

| | Authentication | Authorization |
|---|---|---|
| Question | Who are you? | May you do this? |
| In my app | Login route | Role check on admin routes |
| Failure | 401 or back to login | 403 Forbidden |
T: A normal user with the right password is authenticated. Opening the admin dashboard still fails, because they are not authorized.
F: Where exactly in your code does each check happen? | Is checking that a booking belongs to the user authentication or authorization? (Authorization.)

### 102 312
Walk me through your login route.
> A login route has two jobs, so it accepts two methods. With GET, it only shows the form. With POST, it checks: does this email exist, does the password fit the stored hash, is the account active? If all is well, it remembers the user's ID in the session. From then on, every page knows who is there. If not, it says only "wrong email or password", without revealing which one.

**In simple words:** login has two halves. First, find out whether the person is who they say they are. Second, make sure you can recognise them on the next page.

**Trace it with real values:**

1. The user opens `/login`. The method is GET, so the function skips the `if` and shows the form.
2. They type `asha@mail.com` and a password, and press the button. Now it is a POST.
3. The query finds Asha's row, or None.
4. `check_password_hash` hashes the typed password in the same way as before, and compares.
5. The other gates: is the account approved, or blocked?
6. `session["user_id"] = 3`, and a redirect to the right dashboard.

**Why check `user and check_password_hash(...)` in this order?** If `user` is None, Python stops at the first part. The other way round, `None.password_hash` would crash.

```python
from werkzeug.security import check_password_hash

@app.route("/signin", methods=["GET", "POST"])
def signin():
    if request.method == "GET":
        return render_template("login.html")

    user = User.query.filter_by(email=request.form.get("email")).first()
    if user is None or not check_password_hash(user.password_hash, request.form.get("password", "")):
        flash("Wrong email or password", "danger")
        return redirect(url_for("signin"))
    if user.is_blacklisted:
        flash("Your account is blocked", "danger")
        return redirect(url_for("signin"))
    if user.role == "staff" and not user.is_approved:
        flash("Waiting for admin approval", "warning")
        return redirect(url_for("signin"))

    session["user_id"] = user.id
    pages = {"admin": "admin_dashboard", "staff": "staff_dashboard", "user": "user_dashboard"}
    return redirect(url_for(pages[user.role]))
```
W: Use the same message for a wrong email and a wrong password. Otherwise an attacker learns which emails exist.

### 154
How does Flask-Login work?
> After the login, every page has to find out who the user is. You could read the session and load the user in each route by hand. Flask-Login does it for you: it stores the ID at login, loads the user at the start of each request, and gives you `current_user`. `login_required` then closes a page for visitors.

**In simple words:** Flask-Login is a doorman with a good memory. You check the ID once and tell the doorman, "this is Asha". From then on, the doorman recognises Asha on every page.

**What each part does:**

| Part | Job |
|---|---|
| `LoginManager` | The doorman, connected to your app |
| `user_loader` | "Given this ID, how do I find the person?" You write it |
| `login_user(user)` | Remember this person |
| `current_user` | The person who sent this request |
| `@login_required` | Nobody passes without being known |
| `logout_user()` | Forget this person |
| `login_view` | Where to send people who aren't logged in |

**What it doesn't do:** it doesn't check the password, it doesn't hash it, and it doesn't know about roles. Those are your code.

**What is `current_user` for a visitor?** An anonymous user object, not None. So test `current_user.is_authenticated`.

```python login
from flask_login import LoginManager, UserMixin, login_user, login_required, current_user

login_manager = LoginManager(app)
login_manager.login_view = "login"          # where to send visitors

@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))

@app.route("/my-profile")
@login_required
def my_profile():
    return f"Hello {current_user.name}"
```
The model needs `class User(UserMixin, db.Model)`.
W: `login_required` checks only that someone is logged in. It does not check the role.

### 155
What happens if someone opens a protected URL without logging in?
> Hiding a link doesn't lock the door, because everybody can type an address. So the route itself must look first: is somebody logged in? If not, it sends the visitor to the login and never reaches the code that shows data. This check is needed on each protected route.

**In simple words:** knowing where the staff room is doesn't let you in. The door has to be locked, not only missing from the map.

**What happens step by step with Flask-Login:**

1. The browser asks for `/dashboard` without a valid session cookie.
2. The decorator runs before your function and sees an anonymous user.
3. It redirects to the login page, and adds where the person wanted to go: `/login?next=/dashboard`.
4. Your function's code never runs.

**With your own session check,** the same happens in two lines at the top of the route. Whichever you use, test every protected page once. A single forgotten one is a real security hole.

Demonstrate it: open a private window and paste your dashboard's URL. You should land on the login page.
F: And after logout, what does the browser's Back button show? (Possibly a cached copy. Clicking anything sends you to login.)

### 153 200
How do you implement role-based access? ~code
> A user's role is just a value in the database. It becomes a protection only when something checks it before the page does its work. Usually that is a decorator that compares the role and answers 403 if it doesn't fit. Hiding the admin menu is friendly, but it protects nothing.

**In simple words:** everyone in a hospital wears a badge. The badge says doctor, nurse or visitor. At the medicine room, a guard reads the badge. That is role-based access: permission depends on the role, not on the person's name.

**Why a decorator, and not an `if` in each route?** One place to write, one place to correct, and a clear label above each route that shows who may enter.

**Why does this decorator have three levels of functions?** Because it takes an argument:

1. `role_required("admin")` is called first, and remembers the role.
2. It returns the real decorator, which receives your function.
3. That returns the wrapper, which runs at every request.

**401 or 403?** Not logged in: redirect to login, or 401. Logged in with the wrong role: 403.

```python
from functools import wraps
from flask import abort

def role_required(role):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            user = db.session.get(User, session.get("user_id") or 0)
            if user is None:
                return redirect(url_for("login"))
            if user.role != role:
                abort(403)
            return func(*args, **kwargs)
        return wrapper
    return decorator

@app.route("/admin/users")
@role_required("admin")
def admin_users():
    return render_template("users.html", users=User.query.all())
```
Choosing the correct dashboard with an `if` after login is only navigation. The check above is the security.
F: How would you prove it works? (Log in as a normal user and type an admin URL.) | What if a user has the right role but opens someone else's record? (The role check passes, so the route must also compare the owner.)

### 190
Write a simple decorator that protects a route. ~code
> The check "is somebody logged in?" is needed in front of many routes. A decorator puts it into one function that you wrap around each route. The wrapper runs first. If nobody is logged in, it redirects, and the route never starts. The order matters: `@app.route` stands on top, so that Flask registers the wrapped version.

```drawing
decorator
```

**In simple words:** you are building the guard from the *decorator* card, and this guard asks only one question: "are you logged in?"

**Write it in this order, and you won't get lost:**

1. `def login_required(view):` takes the route function.
2. `@wraps(view)` and `def wrapper(*args, **kwargs):` inside it.
3. The check, with a redirect if it fails.
4. `return view(*args, **kwargs)` if all is well.
5. `return wrapper` at the end, at the same indentation as step 2.

**The two returns that people forget** are in steps 4 and 5. Without step 4, every protected page is empty and Flask complains about None. Without step 5, the route is registered as None.

```python
from functools import wraps

def login_needed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("login"))
        return func(*args, **kwargs)
    return wrapper

@app.route("/history")
@login_needed
def history():
    return "Your bookings"
```
- `*args, **kwargs` pass on URL values such as `item_id`.
- `@wraps` keeps the original name. Without it, two protected routes would both be called `wrapper` and Flask raises an endpoint error.
- `@app.route` must be the **top** line, so that Flask registers the protected version.

### 385
Is the admin authenticated or authorized?
> These words don't describe two kinds of people, but two checks that everyone goes through. The admin logs in with a password too (authentication). After that, the role allows more than others have (authorization). A normal user passes the first check just as well and has fewer rights at the second.

**In simple words:** the school principal shows an ID card at the gate like every teacher: authentication. The principal can also open the record room: authorization.

**Why is this a trick question?** It sounds as if you must choose one. The two words answer different questions, so both can be true at once.

| Person | Authenticated? | Authorized for the admin page? |
|---|---|---|
| Visitor, not logged in | No | No |
| Normal user, logged in | Yes | No |
| Admin, logged in | Yes | Yes |
| Admin, not logged in yet | No | No |

**The last row is worth saying aloud.** Even the admin gets nothing before logging in, because the app doesn't know yet who it is.

### 386
What is UserMixin?
> Flask-Login asks your User class certain questions: is this user logged in? Is the account active? What is the ID? Your class must be able to answer them. UserMixin is a small class with ready answers, and you get them by inheriting from it.

**In simple words:** a *mixin* is a spice mix that you add to a dish. It isn't a meal by itself, but it adds something that your dish was missing.

```python login
from flask_login import UserMixin

class Member(UserMixin):
    def __init__(self, id):
        self.id = id

print(Member(3).is_authenticated, Member(3).get_id())     # True 3
```

**In a model you write both:** `class User(UserMixin, db.Model)`. The class gets its columns from `db.Model`, and its login abilities from `UserMixin`.

**What each one is for:**

- `is_authenticated`: True for a real user, and False for a visitor.
- `is_active`: return False to refuse a blocked account.
- `is_anonymous`: the opposite of a real user.
- `get_id()`: the ID as text, which is stored in the session.

If you manage the login with `session["user_id"]` yourself, you don't need it.

### 388
How does your app create the admin? ~code
> Nobody can register as an admin, or everybody would. So the first admin must come from the code. At startup, the app looks if an admin exists and creates one if not. The question "is there one already?" is important, because the code runs at every start.

**In simple words:** a new building comes with one master key. The keys for everybody else are made later, by the person who has the master key.

```python
from werkzeug.security import generate_password_hash

def create_admin():
    if User.query.filter_by(role="admin").first():
        return                                  # already there
    admin = User(name="Admin", email="admin@app.com", role="admin",
                 password_hash=generate_password_hash("change-me"))
    db.session.add(admin)
    db.session.commit()

with app.app_context():
    db.create_all()
    create_admin()
```

**Three questions about these lines:**

- *What if the check is missing?* The second start fails, because the email must be unique.
- *What is the difference between `add` and `commit` here?* `add` prepares the row, and `commit` saves it. Without the commit, there is no admin.
- *Is it fine to have the password in the code?* For a course project, yes. In a real app it would come from an environment variable.

**A typical task:** "Delete the database and make the admin with another email and password, automatically at startup." Change the values here, delete the file, and start the app. If your admin comes from a separate script, move the call into `app.py`.

## Sessions and cookies
### 162
How does Flask's session work?
> Flask needs a place to remember that you are logged in, and it chooses your own browser. The session is a small dictionary inside a cookie. So that you can't change "user 5" into "user 1", Flask adds a signature made with its secret key. You can read the content, but any change breaks the signature.

```drawing
signed-cookie
```

**In simple words:** the session is a sealed, transparent envelope that you give to the visitor to carry. Everyone can see what is inside, but if anyone opens it, the seal breaks and you don't accept it.

**Use it like a dictionary:**

- Put in: `session["user_id"] = user.id`
- Read: `session.get("user_id")`
- Remove one: `session.pop("user_id", None)`
- Empty it: `session.clear()`

**How long does it last?** Until the browser is closed, by default. With `session.permanent = True` it lasts for a set time, which is 31 days unless you change it.

**Why store only the ID and not the whole user?** The user's data can change: the admin may block them. If you load the user by ID at each request, you always have the current state.

```python
@app.route("/session-demo")
def session_demo():
    session["city"] = "Delhi"            # set
    city = session.get("city")            # read
    session.pop("city", None)             # remove one
    session.clear()                       # remove all: used in logout
    return city
```
The browser sends the cookie with each request, and Flask checks the signature before using it.

### 159
What is a cookie?
> A server forgets you after each request. So it gives your browser a small note and asks for it back every time. That note is a cookie. The browser stores it for this website and adds it to each request by itself. It is only text, not a program.

**In simple words:** a cookie is a cloakroom ticket. The website gives it to your browser, and your browser shows it at every visit.

**How it is set and sent back:**

1. The server's reply has a header: `Set-Cookie: theme=dark`.
2. The browser saves it for that site.
3. Every later request to that site has: `Cookie: theme=dark`.

**A cookie isn't dangerous code.** It is only text. The risk is that someone copies your login cookie, because then the server thinks they are you. That is why `HttpOnly` and `Secure` exist.

**Without your own cookies in the project?** You still have one if you use Flask's session. Show it in the developer tools.

See it: F12 → Application → Cookies. Flask's is called `session`.

Useful flags: `HttpOnly` means JavaScript can't read it, `Secure` means it is sent only over HTTPS, and `SameSite` limits sending it from other sites.

### 161
What is the difference between a cookie and a session?
> They aren't opposites. A cookie is a thing: a bit of text in the browser. A session is an idea: remembering somebody over several requests. The idea needs a thing to work with, and that is usually a cookie. Either the whole data is in it, as in Flask, or only a number that points to data on the server.

**In simple words:** the session is the *memory* of your visit. The cookie is the *paper* on which something about it is written.

**Two designs:**

1. **Server-side session:** the cookie holds only a random number. The data is on the server, under that number. Django and PHP work like this.
2. **Client-side session:** the data itself is in the cookie, with a signature. Flask does this by default.

**The advantage of Flask's way:** the server stores nothing, so it stays simple. **The cost:** the space is small, about 4 KB, and the user can read the content.

**"How did you manage sessions?"** is asked very often. Answer with three points: where you set it (login), where you read it (each protected route), and where you clear it (logout).

| | Plain cookie | Flask session |
|---|---|---|
| Stored | Browser | Browser, in a signed cookie |
| User can read it | Yes | Yes, it is encoded and not encrypted |
| User can change it | Yes | No, the signature breaks |
W: "Sessions are stored on the server" is true for many frameworks but **not** for Flask's default. So never put a password or secret in the session.

### 173
What is the SECRET_KEY for?
> The session lies in the user's browser, so Flask must notice if somebody changed it. It calculates a signature from the content and a key that only the server knows. If the content changes, the signature no longer fits. Whoever knows the key can make valid signatures, and so log in as anyone.

```drawing
signed-cookie
```

**In simple words:** it is the king's seal ring. Anyone can read a letter, but only the owner of the ring can seal it. If the ring is stolen, anyone can write orders in the king's name.

**What happens at each request:**

1. Flask reads the cookie: the data and its signature.
2. It calculates the signature again from the data and the secret key.
3. If the two are equal, the data is trusted. If not, Flask treats the session as empty.

**So if a user changes `user_id` from 3 to 1 in the cookie,** the signature no longer fits, and they are simply logged out.

**Without a key,** using `session` or `flash` gives a RuntimeError about the missing secret key.

```python
import os
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-key")
```
Generate one with `python -c "import secrets; print(secrets.token_hex(32))"`. If the key changes, everyone is logged out.

### 387
What is the difference between session and token authentication?
> Both prove that you have logged in. The difference is who carries the proof. A cookie is sent by the browser automatically, which is ideal for normal pages. A token is stored by a program, which adds it to each request itself. That works for mobile apps and separate frontends too, where no browser cookie helps.

**In simple words:** a session is a wristband at a festival. You wear it, and the guards see it without your doing anything. A token is a ticket that you hold in your hand and must show each time.

| | Session (Flask) | Token (JWT) |
|---|---|---|
| Sent by | The browser, automatically | Your JavaScript, in the `Authorization` header |
| Fits | Jinja pages | APIs and single-page apps |
| CSRF risk | Yes, because it is sent automatically | Hardly, if it is in a header |
| Logging out | Clear the cookie | Delete the token; it stays valid until it expires |

**"Why did you use sessions?"** A good reason: "My pages come from the same Flask server, so the browser handles the cookie for me, and I need no JavaScript for the login."

You will use tokens in MAD2, because the Vue frontend is separate from the Flask API.

## Passwords
### 174 180 169
Why hash passwords? How is hashing different from encryption?
> Databases get stolen. If the passwords stand there as text, all accounts are lost, and because people reuse passwords, their other accounts too. A hash is the result of a calculation that can't be turned back. At login, you do the same calculation with the typed password and compare the results. Encryption is different: whoever has the key can turn it back.

```drawing
hashing
```

**In simple words:** hashing is making juice from an orange. You can compare two juices, but you can't get the orange back. Encryption is a locked box: with the right key, the content comes out unchanged.

| | Hashing | Encryption |
|---|---|---|
| Direction | One way | Two ways |
| Needs a key | No | Yes |
| Good for | Passwords, checksums | Messages, HTTPS |
| Length of the result | Fixed | Depends on the input |

**Which method does your project use?** Look at the start of a stored hash. Werkzeug writes it there, for example `scrypt:32768:8:1$...`. So you can say: "Werkzeug's `generate_password_hash`, which uses scrypt with a random salt."

**"What does the admin see in the users table?"** Only the hash. Not even the admin can read a password, and that is the point.

```python
from werkzeug.security import generate_password_hash, check_password_hash

stored = generate_password_hash("Secret@123")
print(stored)                                  # scrypt:32768:8:1$...
print(check_password_hash(stored, "Secret@123")) # True
print(check_password_hash(stored, "wrong"))    # False
```
A **salt** is random text added before hashing, so two users with the same password get different hashes. Werkzeug adds and stores it for you.
F: If you hash the same password twice, are the results equal? (No, because the salt differs. So you can't compare with `==`.) | Why not use plain SHA-256? (It is too fast, so an attacker can try billions of guesses. Password hashes are made slow on purpose.)

### 2
How would a "forgot password" feature work?
> You can't send the old password, because you don't have it: only its hash is stored. So the user has to choose a new one, and you must be sure that it is really them. The proof is access to their mailbox. You send a link with a random, secret part that works only once and only for a short time.

**In simple words:** if you lose the key to a locker, the office can't tell you what the key looked like. It checks who you are, and gives you a new one.

**The steps, with the reason for each:**

1. The user types their email. *We need to know which account.*
2. The server makes a long random token, and stores its hash with a time limit. *It can't be guessed, and it doesn't work for ever.*
3. It sends a link with the token to that email. *Only the owner can read it.*
4. The user opens the link and types a new password.
5. The server checks the token, saves the new hash and deletes the token. *So the link works only once.*

**Flask can do the token part** with the `itsdangerous` package, which is installed with it.

The page should show the same message whether or not the email exists, so nobody can use it to find registered emails.

If your project doesn't have it, say so: "I haven't implemented it, but this is how it would work."
F: Without email, how could you do it? (The admin sets a temporary password, and the user must change it at the next login.)

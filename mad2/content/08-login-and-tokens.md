# Login and tokens | Prove who the user is on every request. | Login and security
@lesson
**HTTP remembers nothing, so every request must prove who is asking.** MAD1 used a session cookie. Most MAD2 projects use a **token**.

**A token is like a festival wristband.** You show your ID once at the gate and get a wristband. After that, you only show the wristband. It is signed, so you can't make your own, and it stops working after a while.

1. Vue sends the email and password to `POST /api/login`.
2. Flask compares the password with the stored **hash**.
3. If it matches, Flask creates a signed token and returns it.
4. Vue stores the token.
5. Vue sends it with each later request: `Authorization: Bearer <token>`.
6. Flask checks the signature and expiry before running the route.

**The setup, with Flask-JWT-Extended:**

```python setup
from flask_jwt_extended import (JWTManager, create_access_token,
                                jwt_required, current_user)

app.config["JWT_SECRET_KEY"] = "a-long-random-secret-from-the-environment"
jwt = JWTManager(app)

@jwt.user_lookup_loader
def load_user(header, payload):
    return db.session.get(User, int(payload["sub"]))     # becomes current_user
```

Now any route with `@jwt_required()` can use `current_user`.

**If you used Flask-Security instead,** the idea is the same. It gives you the login route, `@auth_required("token")`, `@roles_required("admin")` and `current_user`, and its usual header is `Authentication-Token`. Learn the names from your own code.
@end

## Logging in
### 135 34
What is the difference between authentication and authorization?
> These are two different questions. "Who are you?" is answered by the login: that is authentication. "Are you allowed to do this?" is answered by your role or by who owns the record: that is authorization. The status codes keep them apart: 401 means that I don't know you, and 403 means that I know you, but no.

```drawing
two-gates
```

**In simple words:** at a concert, the guard at the gate checks your ticket. That is authentication. Inside, another guard checks whether your ticket allows you backstage. That is authorization.

**This is the most important theory question,** so have your own example ready: "Login is authentication: I check the email and password. When a normal user opens an admin route, the login is fine, but the role isn't. That is authorization, and the answer is 403."

**Show both in the code.** First point to the login route, where the password is compared. Then point to the decorator on an admin route.

**One is not enough without the other.** With authentication only, every logged-in user could delete items. With authorization only, you wouldn't know whose role to check.

| | Authentication | Authorization |
|---|---|---|
| Question | Who are you? | May you do this? |
| In your API | `@jwt_required()` | `@role_required("admin")` |
| Failure | 401 | 403 |
F: A user changes their own booking. Which check stops them from changing someone else's? (Authorization: comparing the booking's owner with the current user.)

### 132
Walk me through your login code. ~code
> A login turns a password into a proof. The route looks up the email, checks the password against the stored hash, and if both fit, it writes a signed token: "this is user 5, valid until six o'clock". From now on, the token is enough. The error message is always the same, so that nobody can find out which emails exist.

**In simple words:** the route is a receptionist. They look up your name, check your ID against the record, and hand you a visitor badge, which is the token.

**Why one message for both errors?** If the page said "this email doesn't exist", an attacker could try addresses and learn who has an account.

**Why is the ID in the token turned into text?** The identity in a JWT is expected to be a string. Newer versions of the library refuse a number with "Subject must be a string".

**What to say line by line:**

1. Read the JSON. If there is none, use an empty dictionary, so nothing crashes.
2. Find the user by email.
3. Compare the password with the hash, never with a stored password.
4. Stop blocked accounts, even with a correct password.
5. Create the token and return it with the role.

**You will probably have to write this one by hand.** Practise exactly this route in Notepad.

```python
from werkzeug.security import check_password_hash

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    user = User.query.filter_by(email=data.get("email")).first()
    if user is None or not check_password_hash(user.password_hash, data.get("password", "")):
        return jsonify(message="Wrong email or password"), 401
    if not user.is_active:
        return jsonify(message="Your account is blocked"), 403
    user.last_login = datetime.now()
    db.session.commit()
    token = create_access_token(identity=str(user.id))
    return jsonify(token=token, role=user.role, name=user.name)
```
Vue uses the role only to choose the dashboard. The API checks it again on every request.
W: Use the same message for a wrong email and a wrong password. Otherwise an attacker learns which emails exist.

### 319 37
How do you store and check passwords?
> Assume that one day somebody steals your database. If the passwords stand there, every account is lost. So you store only the result of a calculation that can't be turned back. At the login you repeat the calculation with what was typed and compare. The salt makes sure that two equal passwords have different results.

```drawing
hashing
```

**In simple words:** hashing is like making juice. From the orange you get juice, but you can never get the orange back. To check whether someone has the same orange, you squeeze theirs and compare the juice.

**"You use both hashing and salt. Why both?"** They solve different problems:

- **Hashing** makes sure that nobody can read the password from the database.
- **Salt** makes sure that equal passwords don't look equal. Without it, an attacker could prepare a huge table of common passwords and their hashes, and compare them with all users at once.

**Is the salt secret?** No. It is stored next to the hash. Its job is only to be different for each user.

**Where does the salt sit?** The stored text looks like `scrypt:32768:8:1$salt$hash`: the method, the salt and the hash. `check_password_hash` reads the salt from it and repeats the calculation.

```python
from werkzeug.security import generate_password_hash, check_password_hash

stored = generate_password_hash("Secret@123")
print(check_password_hash(stored, "Secret@123"))    # True
print(check_password_hash(stored, "wrong"))         # False
```
A **salt** is random text added before hashing. It gives two users with the same password different hashes. Werkzeug adds and stores it for you.
F: Why not SHA-256 alone? (It is too fast, so an attacker can try billions of guesses. Password hashes are slow on purpose.)

### 138
What do the user datastore and fs_uniquifier do in Flask-Security?
> A token is valid until it expires, even if you change the password. So how can you cut off an old one? Flask-Security writes a random value of the user, the `fs_uniquifier`, into the token and compares it at each request. If you change this value in the database, all old tokens stop fitting. The user datastore is the object through which it reads and writes users.

**In simple words:** the user datastore is the clerk who knows the user table. Instead of searching the filing cabinet yourself, you ask the clerk to find a user, create one, or give one a role.

**Why does every user need a uniquifier?** The token must point to a user. If it only held the ID, you couldn't cancel it. With a random value, you change the value, and every old token for that user points to nobody.

**Where to see it in your code:** the `User` model has a column `fs_uniquifier`, unique and not null. When a user is created through the datastore, it is filled in for you. If you create a user by hand and forget it, the insert fails.

**`UserMixin` and `RoleMixin`** belong to the same library. They add methods such as `has_role` to your models, so that `@roles_required("admin")` can work.

```python norun
user_datastore = SQLAlchemyUserDatastore(db, User, Role)
security = Security(app, user_datastore)

user_datastore.create_user(email="a@mail.com", password=hash_password("secret"),
                           roles=["admin"])
```
If your project uses JWT with your own login route, you don't have these. Say so, and describe your own way of finding the user.

## How a token works
### 133
What is a JWT, and what is inside it?
> A JWT is a note that the server signs and gives to the browser. It has three parts: how it was signed, what it says (for example user 5), and the signature. Everyone can read it, so no secrets belong there. But nobody can change it, because then the signature no longer fits.

```drawing
jwt-parts
```

**In simple words:** a JWT is a festival wristband. It shows who you are and until when it is valid. The special seal shows that the organiser made it. Anyone can read the wristband, but nobody can make a new one without the seal.

**The most important misunderstanding:** the payload isn't encrypted. It is only encoded. Paste a token into a decoder and you can read it. So never put a password or other private data in it.

**What the signature does:** the server mixes the header and the payload with its secret key. If someone changes even one letter of the payload, the result no longer matches.

**Advantages and disadvantages,** which examiners like to ask:

- Good: the server stores nothing, it works across several servers, and it suits mobile apps.
- Bad: it is hard to cancel before it expires, and whoever steals it can use it.

```text
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiIzIn0 . 3kZ9...
      header               payload        signature
```
Typical payload: `{"sub": "3", "exp": 1767225600}`. `sub` is the user, and `exp` is the expiry time.
W: The payload is only **encoded**, not encrypted. Anyone can read it at jwt.io, so never put a password or private data in it.
F: Can a user change "sub" to the admin's ID? (They can edit the text, but the signature no longer matches, so the server rejects it.)

### 137 35
Follow the token from login to a protected request.
> The token is like a wristband at a festival. At the entrance (login) you show your ticket and get it. After that, you only show the wristband at each door. In the app, Vue adds it to every request, in the Authorization header. Flask checks the signature and the date before the route begins.

```drawing
token-flow
```

**In simple words:** login is getting the wristband. After that, you show it at every door, and nobody asks for your password again.

**The word "Bearer"** means "whoever carries this". It tells the server which kind of login proof follows. It must be there, with one space after it.

**What does the browser do by itself?** Nothing. That is the difference from cookies. Your code must add the header to every request, and that is why projects have one shared function or an Axios interceptor for it.

**Where it usually goes wrong:** the token is missing in one single call, because that component uses its own `fetch`. The page then shows a 401 for only that feature.

```javascript
const response = await fetch("/api/me", {
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});
```
```python
@app.route("/api/me")
@jwt_required()
def me():
    return jsonify(id=current_user.id, name=current_user.name, role=current_user.role)
```
Show it live: F12 → Network → click the request → Request Headers.
W: In Flask-JWT-Extended, a token that has been changed or cut gives **422**, not 401. If you see 422, check that you are sending the complete token.

### 134
What happens when a token expires, or when the user logs out?
> A token can't be taken back, because the server doesn't keep a list of them. It simply becomes invalid at some point. That is why it has an expiry date. Logging out just means that the browser throws it away. If you really have to lock a token, the server must remember it as cancelled, for example in Redis.

**In simple words:** throwing away your wristband doesn't destroy the seal. If someone copied it before, their copy still works until the festival ends.

**That is the honest weakness of JWT,** and saying it makes a good impression: "Logout in my app only removes the token from the browser. The server doesn't keep a list, so a stolen token would work until it expires. I keep the time short to limit the damage."

**What does the user notice?** If the token expires while they are working, the next click gives a 401. A good page then says "Please log in again" instead of showing an empty list.

**Know your own setting.** Find `JWT_ACCESS_TOKEN_EXPIRES`. If it isn't set, Flask-JWT-Extended uses 15 minutes, and that may surprise you in the middle of your demo.

Two common improvements:

- **Short access token and a refresh token:** the refresh token gets a new access token without asking for the password again.
- **Blocklist:** at logout, save the token's ID (`jti`) in Redis until its expiry, and check it on each request.
F: A user is blocked while logged in. Does their token still work? (Yes, unless the server also checks `is_active` on each request. Mine should.)

### 423
What is a refresh token?
> There is a conflict: a short-lived token is safer, but logging in every 15 minutes is annoying. So you use two. The access token opens the doors and soon expires. The refresh token does only one thing: it gets a new access token. If somebody steals the first, it is useless after a few minutes.

```drawing
refresh-token
```

```python
from flask_jwt_extended import create_access_token, create_refresh_token, get_jwt_identity, jwt_required

@app.post("/api/new-token")
@jwt_required(refresh=True)                       # only a refresh token is accepted here
def new_token():
    return {"token": create_access_token(identity=get_jwt_identity())}

refresh = create_refresh_token(identity="3")
reply = app.test_client().post("/api/new-token", headers={"Authorization": f"Bearer {refresh}"})
print(reply.status_code, "token" in reply.json)        # 200 True
```

**In simple words:** the day ticket and the member card. With the card, you get a new day ticket every morning.

**Where should it be stored?** Best in an HttpOnly cookie, because JavaScript can't read it there.

**Did you need it?** For the project, a single token with a sensible time is enough. Say that you know the idea.

## Sessions, tokens and storage
### 131 86
What is the difference between session-based and token-based login?
> The question is who remembers that you are logged in. With sessions it is the server, and the browser only carries a number in a cookie. With tokens, the proof itself lies in the browser, and the server only checks the signature. The first is easy to cancel. The second works with separate frontends and with several servers.

```drawing
session-or-token
```

**In simple words:** a session is a cloakroom. The server keeps your coat and gives you a number. A token is a passport. You carry everything yourself, and the officer only checks that it is genuine.

**Which one is better?** Neither. It depends on the app. For a classic website on one server, sessions are simple and easy to cancel. For a separate Vue frontend, a mobile app or several servers, tokens are easier.

**"What are the disadvantages of tokens?"** They can't be cancelled easily, they are larger than a session ID and are sent every time, and if they are kept in localStorage, a harmful script can read them.

**Does Flask-Security use tokens or sessions?** It supports both. If you send an `Authentication-Token` header, you use its token login. That token isn't a JWT, so don't call it one.

| | Session | Token (JWT) |
|---|---|---|
| Browser keeps | A cookie | The token |
| Sent | Automatically | By your code, in a header |
| Server keeps | Usually the session data | Only the secret key |
| Cancel at once | Easy | Needs a blocklist |
| Main risk | CSRF | Theft through XSS |

Flask's default session is a special case: the data is inside a signed cookie, not on the server.

### 136
Where do you store the token? What happens on refresh, in a new tab and on logout?
> After a refresh, everything in JavaScript's memory is gone. So the token needs a place that survives, usually `localStorage`. All tabs of the site share it. The disadvantage: every script on the page can read it. A cookie marked HttpOnly is hidden from scripts, but is sent automatically, which opens the door to CSRF.

**In simple words:** localStorage is a drawer in your house that stays after you leave. sessionStorage is a tray on the table that is cleared when you close the room, which is the browser tab.

**"Why sessionStorage and not localStorage?"** Examiners ask for the reason behind your own choice, so pick the sentence that fits:

- **localStorage:** "The user stays logged in after closing the browser, and a second tab works too."
- **sessionStorage:** "The login ends when the tab is closed, which is safer on a shared computer. And I can log in as the admin in one tab and as a user in another during the demo."

**What happens to localStorage after a month without use?** The data normally stays, because it has no expiry date. The token inside will have expired long before. Some browsers, such as Safari, may delete it sooner.

**Show it:** F12 → Application → Local Storage or Session Storage → your site.

| Stored in | After refresh | New tab | Script can read it |
|---|---|---|---|
| Vue data or store | Lost | No | Only the page's own code |
| sessionStorage | Kept | Not shared | Yes |
| localStorage | Kept | Yes | Yes |
| HttpOnly cookie | Kept | Yes | No |
F: The page still says "logged in" after a refresh, but calls give 401. Why? (The token has expired, but Vue only checked that it exists.)

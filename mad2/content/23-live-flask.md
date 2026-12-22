# Live coding: Flask APIs | Write a route from memory, and check its input. | Demo and live coding
@lesson
**Know this one route by heart.** Most tasks change only the middle:

```python
@app.route("/api/double", methods=["POST"])
def double():
    data = request.get_json(silent=True) or {}
    number = data.get("number")
    if type(number) is not int:
        return jsonify(message="number must be a whole number"), 400
    return jsonify(result=number * 2)
```

**Your checklist for each route:**

- The decorator has the right URL and **methods**
- The input is read from the right place
- Wrong input returns 400
- There is a `return` in every path
- It returns `jsonify(...)`, not a model object

**Test it right after writing.** For GET, open the URL in the browser. For the others, use Postman or Thunder Client.

**In Notepad, without autocomplete,** say your imports too: `from flask import Flask, request, jsonify`.
@end

## Basic routes
### 186
Write a complete Flask API from an empty file. ~code
> Every Flask API is built on the same skeleton: import, create the app, write a function with an address, start. In between is the actual work, which always goes in the same order: read, check, do, answer. If you know this order, you don't need to remember a whole file.

**In simple words:** it is the smallest shop that can still sell something: a door, one shelf and a cash desk.

**Learn these lines by heart,** because every Flask task begins with them:

1. `from flask import Flask, jsonify, request`
2. `app = Flask(__name__)`
3. `@app.route("/api/...", methods=["..."])`
4. `def name():`
5. `return jsonify(...), 200`
6. `if __name__ == "__main__": app.run(debug=True)`

**What is `__name__` doing there?** It tells Flask where this file is, so that it can find the templates and static files next to it.

**"Write a hello route"** needs only lines 1 to 6. If you have that, you have already shown that you can start from zero.

```python norun
from flask import Flask, jsonify, request

app = Flask(__name__)
notes = []

@app.route("/api/notes", methods=["GET"])
def list_notes():
    return jsonify(notes)

@app.route("/api/notes", methods=["POST"])
def add_note():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify(message="text is required"), 400
    note = {"id": len(notes) + 1, "text": text}
    notes.append(note)
    return jsonify(note), 201

if __name__ == "__main__":
    app.run(debug=True)
```
F: What happens to the notes when the server restarts? (They are lost, because they are only in memory. Use a database.)

### 192
Return JSON with a chosen status code, for success and for an error. ~code
> An answer consists of two parts: the content and the number. If you leave out the number, Flask sends 200, so "all is well". For an error, that would be misleading, because a program looks at the number first. So give it as a second value after the JSON.

**In simple words:** the JSON is the letter, and the number is the stamp on it: "delivered" or "refused".

**A typical task:** "Write a route that returns a JSON message with status success and code 200."

```python
@app.route("/api/ok")
def ok_status():
    return jsonify({"status": "success"}), 200
```

Notice the two different things called status: the word inside the JSON, and the HTTP code after the comma.

**Can you return a dictionary without `jsonify`?** Yes. Flask turns a returned dictionary or list into JSON by itself. `jsonify` makes it obvious, so you use it.

```python
@app.route("/api/check/<int:n>")
def check(n):
    if n > 100:
        return jsonify(message="Too large"), 400
    return jsonify(value=n, ok=True), 200
```

### 194
Write a greeting route and show its result in Vue with a button. ~code
> This is the smallest complete app: a button, an address, a function, an answer. The name travels in the address to Flask, and Flask gives back a sentence as JSON. Vue stores it, and the page shows it. If you understand this circle, every larger feature is a variation of it.

**In simple words:** you tell a doorman your name, and the doorman says "Hello, Asha!"

**What `<name>` does:** whatever stands at this place in the address becomes the function's argument. The two names must be the same. If the route says `<name>` and the function says `def hello(user)`, Flask raises a TypeError.

**Why `encodeURIComponent`?** A name may contain a space or a slash. This function makes it safe for an address.

```python
@app.route("/api/hello/<name>")
def hello(name):
    return jsonify(message=f"Hello, {name}!")
```
```vue
<template>
  <button @click="load">Greet</button>
  <p>{{ message }}</p>
</template>

<script>
export default {
  data() { return { message: "" }; },
  methods: {
    async load() {
      const response = await fetch(`/api/hello/${encodeURIComponent("Asha")}`);
      this.message = (await response.json()).message;
    },
  },
};
</script>
```

### 201
Read an ID from the query string, and handle a missing or wrong one. ~code
> What comes from an address is always text, or nothing at all. type=int does two things at once: it turns the text into a number and gives None if that isn't possible. So one check is enough for both mistakes, missing and wrong. The answer is then 400, because the sender made the mistake.

**In simple words:** a clerk asks for your number. If you give none, or say "blue", they politely ask again instead of fainting.

**`request.args["id"]` or `request.args.get("id")`?** With the square brackets, a missing value is answered with a 400 error page. With `.get` you receive `None` and decide for yourself. The second is better for a clear message.

**`if not item_id` is a trap,** because 0 would count as missing too. `is None` tests exactly what you mean.

```python
@app.route("/api/find")
def find():
    item_id = request.args.get("id", type=int)       # /api/find?id=2
    if item_id is None:
        return jsonify(message="id must be a whole number"), 400
    return jsonify(id=item_id)
```

### 235
Write one view that handles both GET and POST. ~code
> One address can have two meanings: show me the list (GET), and here is a new entry (POST). Flask can give both to the same function, and there you look at `request.method`. Two separate functions do the same and are often easier to read.

**In simple words:** one counter with two jobs: giving information and accepting forms. The clerk first looks at what you want.

**"Which methods does a route allow if you write nothing?"** Only GET (and, automatically, HEAD and OPTIONS). That is the reason for the 405 when you forget `methods=["POST"]`.

**One function or two?** With two separate functions for the same URL, each one stays short, and only the POST may need the admin check. In REST style both share the address, and only the method is different.

```python
@app.route("/api/all-items", methods=["GET", "POST"])
def all_items():
    if request.method == "GET":
        return jsonify([i.to_dict() for i in Item.query.all()])
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify(message="Name is required"), 400
    item = Item(name=data["name"])
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201
```
If only `GET` is listed, a POST gives **405 Method Not Allowed**.

### 236
Write separate POST and PUT routes. How are they different? ~code
> The difference is already visible in the address. POST goes to the collection /items, because the new thing doesn't have a number yet. PUT goes to /items/5, because you mean a certain one. So only PUT can fail because the thing doesn't exist.

**In simple words:** POST puts a new book on the shelf. PUT replaces the book at place 5.

**Three differences to point to in your code:** the URL with and without an ID, the status 201 and 200, and the line that loads the existing record first.

**"Write an edit route"** is the usual request. The steps: find the record or return 404, check who may change it, check the new values, assign them, commit, return the record. For dates, also check that the end isn't before the start.

```python
@app.route("/api/venues", methods=["POST"])
def create_venue():
    data = request.get_json()
    item = Item(name=data["name"], location=data.get("location"))
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201

@app.route("/api/venues/<int:item_id>", methods=["PUT"])
def replace_venue(item_id):
    item = db.get_or_404(Item, item_id)
    data = request.get_json()
    item.name, item.location = data["name"], data.get("location")
    db.session.commit()
    return jsonify(item.to_dict())
```

### 393
Write an edit route that also checks the start and end dates. ~code
> Two dates arrive as text, and texts can't tell you which day is earlier. So you turn them into real dates, and that can fail if somebody sends nonsense. Only then comes the actual rule: the end mustn't be before the start. Everything is checked before anything is changed.

```python
class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80))
    starts = db.Column(db.Date)
    ends = db.Column(db.Date)

db.create_all()
db.session.add(Event(id=1, name="Camp"))
db.session.commit()

@app.route("/api/events/<int:event_id>", methods=["PUT"])
def edit_event(event_id):
    event = db.session.get(Event, event_id)
    if event is None:
        return jsonify(message="Event not found"), 404
    data = request.get_json(silent=True) or {}
    try:
        starts = date.fromisoformat(data["starts"])        # "2027-01-05"
        ends = date.fromisoformat(data["ends"])
    except (KeyError, TypeError, ValueError):
        return jsonify(message="Send both dates as YYYY-MM-DD"), 400
    if ends < starts:
        return jsonify(message="The end can't be before the start"), 400
    event.starts, event.ends = starts, ends
    db.session.commit()
    return jsonify(id=event.id, starts=event.starts.isoformat(), ends=event.ends.isoformat())
```

**In simple words:** an edit is always the same five steps: find, read, check, change, save. Only the check in the middle is different for each task.

**Why check everything before changing anything?** If you assigned the start first and then found that the end is wrong, the object would already be half changed.

**What the three errors mean:** `KeyError` is a missing field, `TypeError` a value that isn't text, and `ValueError` a text that isn't a date.

**Add the protection** that your project needs: `@role_required("admin")`, or a check that the record belongs to the logged-in staff member.

## Small logic
### 183 196
Write an endpoint that adds two integers, and one that says odd or even. ~code
> The calculation is trivial, so it is really about the input. Is it there at all? Is it a number, or the text "5"? Only when that is clear do you calculate. "Even" means that nothing is left when you divide by two, and % is the sign for what is left.

**In simple words:** two tiny calculators behind an address.

**Why is `type(a) is not int` used and not `isinstance`?** In Python, `True` counts as a whole number. With `isinstance(True, int)` you get true, so somebody could send `true` as a number. This check is stricter. In the viva, `isinstance` is fine too.

**The remainder:** `n % 2` is what is left after dividing by 2. For 7 it is 1, so 7 is odd. This also works with 0 and with negative numbers in Python.

**If the numbers come from the URL,** use `/api/add/<int:a>/<int:b>`. Ask which way the examiner wants, because "write an API that adds two numbers" doesn't say.

```python
@app.route("/api/add", methods=["POST"])
def add():
    data = request.get_json(silent=True) or {}
    a, b = data.get("a"), data.get("b")
    if type(a) is not int or type(b) is not int:
        return jsonify(message="a and b must be whole numbers"), 400
    return jsonify(sum=a + b)

@app.route("/api/parity", methods=["POST"])
def parity():
    n = (request.get_json(silent=True) or {}).get("n")
    if type(n) is not int:
        return jsonify(message="n must be a whole number"), 400
    return jsonify(parity="even" if n % 2 == 0 else "odd")
```
From Vue, use `v-model.number`. Otherwise "2" and "3" arrive as text, and the route refuses them.

### 210
Take two integers from the URL and return the next eight Fibonacci numbers. ~code
> In the Fibonacci sequence, each number is the sum of the two before it. So you always need to remember only two. Eight times you do the same: add, write down, move on by one. In Python, moving on fits in one line, because it can change two variables at once.

**In simple words:** each number is the sum of the two before it. You carry two numbers in your hands, add them, drop the older one, and go on.

**The line `a, b = b, a + b`** changes both at once. Python calculates the right side completely before it assigns anything. If you write it in two lines, you need a helper variable.

**Test with 1 and 1:** 2, 3, 5, 8. If the first result is wrong, you probably stored the number before adding.

```python
@app.route("/api/fibonacci/<int:a>/<int:b>")
def fibonacci(a, b):
    result = []
    for _ in range(8):
        a, b = b, a + b
        result.append(b)
    return jsonify(result)          # /api/fibonacci/1/1 -> 2, 3, 5, 8, 13, 21, 34, 55
```
`<int:a>` doesn't accept negative numbers. For those, use `<int(signed=True):a>`.

## Login and roles
### 190
Write a registration endpoint. ~code
> Registration is a gate for strangers, so you trust nothing. Is everything there? Is the password long enough? Does the email exist already? Then the password becomes a hash, and the user is saved. The role isn't read from the request, or somebody would write "admin" there.

**In simple words:** opening an account at a bank: fill in the form, check that it is complete, check that you don't have one already, and lock the PIN in a safe.

**"Write the signup route in Notepad"** is one of the most frequent tasks. If you get nervous, remember four words: **read, check, save, answer.**

**The minimum that shows understanding:**

1. Read the name, email and password from the JSON.
2. If the email exists, return 409.
3. Create the user with `generate_password_hash(password)`.
4. `add`, `commit`, return 201.

**Two mistakes that examiners notice at once:** saving the plain password, and taking the role from the request. With the second, anybody could register as an admin.

```python
from werkzeug.security import generate_password_hash

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if not name or "@" not in email or len(password) < 8:
        return jsonify(message="Enter a name, a valid email and 8 or more characters"), 400
    if User.query.filter_by(email=email).first():
        return jsonify(message="This email is already registered"), 409
    user = User(name=name, email=email, role="user",
                password_hash=generate_password_hash(password))
    db.session.add(user)
    db.session.commit()
    return jsonify(id=user.id, name=user.name), 201
```

### 197
Write a login endpoint. ~code
> The route exchanges a password for a token. It searches by email, compares the password with the stored hash and then signs a token with the user's ID. For a wrong email and a wrong password, the answer is the same, so that nobody can test which emails are registered.

**In simple words:** the doorman compares your face with the photo, and gives you a badge.

**Write it in this order,** so that something sensible is on the screen at any moment:

```python norun
@app.route("/login", methods=["POST"])
def login():
    # 1. read the email and password
    # 2. find the user by email
    # 3. wrong user or wrong password: 401
    # 4. create a token
    # 5. return the token and the role
    pass
```

Then replace each comment with one or two lines.

**The function's argument order is a classic slip:** `check_password_hash(stored_hash, typed_password)`. The hash comes first. The other way round, it always says no, even for the right password.

**If your project uses Flask-Security,** the last lines are different: you return `user.get_auth_token()`. Write the version that you really use, and say so.

```python
from flask_jwt_extended import create_access_token
from werkzeug.security import check_password_hash

@app.route("/api/signin", methods=["POST"])
def signin():
    data = request.get_json(silent=True) or {}
    user = User.query.filter_by(email=data.get("email")).first()
    if not user or not check_password_hash(user.password_hash, data.get("password") or ""):
        return jsonify(message="Wrong email or password"), 401
    if not user.is_active:
        return jsonify(message="Your account is blocked"), 403
    return jsonify(token=create_access_token(identity=str(user.id)), role=user.role)
```
This is the most requested live code in MAD2. Practise it until you can write it in Notepad.

### 243 245
Protect a route by login and by role, and test it for each kind of user. ~code
> Protection has two layers: first the token (who is it?), then the role (may they?). Whether both work is shown only by trying all the cases: no token, wrong role, right role. The first gives 401, the second 403, and only the third gives data.

**In simple words:** two checks at the door: "do you have a ticket?" and "is it a VIP ticket?"

**Order of the decorators:** the route is on top, the checks are below. If you turn them round, the page works, but it isn't protected. This is dangerous because everything looks fine.

**Demonstrate the failure as well.** Everybody shows that the admin can enter. Showing the 403 for a normal user is what proves your security.

**If your project uses `@auth_required("token")` and `@roles_required("admin")`,** these are the ready-made versions from Flask-Security. The idea is exactly the same.

```python
@app.route("/api/admin/total")
@role_required("admin")
def admin_total():
    return jsonify(users=User.query.count())
```
| Sent with | Result |
|---|---|
| No token | 401 |
| User or staff token | 403 |
| Admin token | 200 |

If you are asked to write the check without your helper:
```python
@app.route("/api/admin/total-items")
@jwt_required()
def admin_total_items():
    if current_user.role != "admin":
        return jsonify(message="Admins only"), 403
    return jsonify(items=Item.query.count())
```

### 208
List the users who logged in during the last 15 minutes, for the admin only. ~code
> The database can't know who is "online". But you can write down the time at each login. Then the question becomes a comparison: is this time later than 15 minutes ago? Whoever never logged in has no time and doesn't appear, because an empty value fits no comparison.

**In simple words:** "who came in during the last quarter of an hour?" You look at the clock, go 15 minutes back, and take everybody after that.

**What must exist first:** a column such as `last_login`, and a line in the login route that fills it. If your project doesn't have it, say so and add both. That is part of the task.

**`timedelta`** is a length of time. You can subtract it from a moment and get an earlier moment. For "the last seven days", you write `timedelta(days=7)`.

```python
@app.route("/api/admin/recent-logins")
@role_required("admin")
def recent_logins():
    cutoff = datetime.now() - timedelta(minutes=15)
    users = User.query.filter(User.last_login >= cutoff).all()
    return jsonify([{"id": u.id, "name": u.name} for u in users])
```
W: Save and compare with the same clock. Mixing `datetime.now()` and UTC gives an answer that is wrong by 5 hours 30 minutes in India.

### 394
Write a decorator that allows only certain roles. ~code
> This decorator is special because it takes a value: `@role_required("admin")`. So there are three layers. The outer one remembers the allowed roles, the middle one takes the route, and the inner one runs at each request and does the check. Read it from the outside to the inside, and it loses its fright.

```drawing
role-decorator
```

```python
from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, current_user

def roles_allowed(*roles):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()              # no valid token: 401
            if current_user.role not in roles:
                return jsonify(message="You are not allowed to do this"), 403
            return func(*args, **kwargs)
        return wrapper
    return decorator

@app.route("/api/admin/names")
@roles_allowed("admin", "staff")
def all_names():
    return jsonify([u.name for u in User.query.all()])
```

**In simple words:** there are three layers, like a box in a box in a box. The first remembers *which roles*. The second remembers *which function*. The third does the work on each request.

**The three lines that people forget:**

1. `@wraps(func)`: without it, Flask sees several functions named `wrapper` and stops with an error.
2. `*args, **kwargs`: without them, routes with an ID in the URL fail.
3. `return` in front of `func(...)`: without it, the route returns nothing, and Flask answers with a 500.

**If you can't remember all of it,** write the check inside the route. Two lines, `if current_user.role != "admin":` and the 403, show the same understanding.

## Tasks and cache
### 198
Send a form from Vue to a route that creates a record. ~code
> A form that creates a record goes through both halves of your app. In Vue, all fields are collected in one object and sent as JSON. In Flask, they are checked and saved. The answer contains the new record with its ID, and with that Vue can add it to the list without loading everything again.

**In simple words:** it is the full round trip: form → JSON → route → database → JSON → list on the page.

**Why `push` the answer and not the form?** The answer contains the new ID that the database gave. Without it, the row has no key, and you couldn't delete it.

**The alternative:** call the function that loads the whole list again. That is one more request, but it always shows exactly what is in the database. Both are right.

**"Add a form for rubrics", "for courses", "for exams":** all of these are this example with other field names.

```vue
<template>
  <form @submit.prevent="save">
    <input v-model.trim="form.name" placeholder="Name" required>
    <input v-model.number="form.capacity" type="number" min="1">
    <button>Add</button>
  </form>
  <p>{{ error }}</p>
  <ul><li v-for="c in courses" :key="c.id">{{ c.name }}</li></ul>
</template>

<script>
export default {
  data() { return { form: { name: "", capacity: 1 }, courses: [], error: "" }; },
  methods: {
    async save() {
      const response = await fetch("/api/all-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(this.form),
      });
      const data = await response.json();
      if (!response.ok) { this.error = data.message; return; }
      this.courses.push(data);
      this.form = { name: "", capacity: 1 };
      this.error = "";
    },
  },
};
</script>
```

### 217
Write a Celery task and start it from a Flask route. ~code
> Two lines make a normal function into a job: the decorator, which makes it known to Celery, and the call with `delay` instead of brackets. The route then doesn't wait and answers 202, which means "accepted, not finished yet". The number of the job goes along, so that you can ask for it later.

**In simple words:** the task is the recipe, `delay` hangs the order on the rail, and the worker cooks.

**"Write a Celery task that adds two numbers"** is a typical task. The smallest answer is:

```python
@celery.task
def add_two(a, b):
    return a + b
print(add_two.delay(2, 3).id is not None)
```

**What is often misunderstood:** "a task triggered by an API call" doesn't belong in the beat schedule. The schedule is for the clock. Here, a route calls `delay`. Don't mix up the two.

```python
@celery.task
def square(n):
    return n * n

@app.route("/api/square/<int:n>", methods=["POST"])
def start_square(n):
    job = square.delay(n)
    return jsonify(job_id=job.id), 202

@app.route("/api/square/result/<job_id>")
def square_result(job_id):
    job = celery.AsyncResult(job_id)
    return jsonify(state=job.state, result=job.result if job.successful() else None)
```
Restart the worker after adding a task, or it says "unregistered task".

### 180
Write a schedule for an existing task. ~code
> The task and its time are two separate things. The function knows nothing about when it runs. The time stands in a table that beat reads, with the name of the task and a crontab. For testing, choose a short interval, or you will wait until tomorrow.

**In simple words:** you don't change the song. You only set the alarm that plays it.

**The three parts of an entry:** a name that you choose, the task's registered name, and the time. The second must match exactly. If it doesn't, beat sends it, and the worker says that it doesn't know the task.

**How to find the exact name:** look at the list that the worker prints at the start, under `[tasks]`.

```python
from celery.schedules import crontab

@celery.task(name="tasks.cleanup")
def cleanup():
    return "cleaned"

celery.conf.beat_schedule = {
    "nightly-cleanup": {"task": "tasks.cleanup", "schedule": crontab(hour=2, minute=30)},
}
```

### 218
Write an export of the user's own records as CSV. ~code
> A CSV file is just text: one line per row, with commas in between. Python's csv module takes care of the tricky cases, such as a comma inside a name. Whose data it is must come from the token. If there are very many rows, a worker should write it.

**In simple words:** the browser asks for a list, and Flask answers with a small file instead of a page.

**`io.StringIO` is a file in memory.** You write to it like to a normal file, but nothing is saved on the disk, so there is nothing to clean up.

**What tells the browser to download it?** The header `Content-Disposition: attachment`. Without it, the browser may simply show the text.

**Synchronous or not?** This version makes the user wait, and that is fine for a few hundred rows. Your project document probably asks for the version with Celery. Know both, and the reason for the difference.

```python
import csv, io
from flask import Response

@app.route("/api/my/bookings.csv")
@jwt_required()
def my_bookings_csv():
    text = io.StringIO()
    writer = csv.writer(text)
    writer.writerow(["Item", "Status"])
    for b in Booking.query.filter_by(user_id=current_user.id):
        writer.writerow([b.item.name, b.status])
    return Response(text.getvalue(), mimetype="text/csv",
                    headers={"Content-Disposition": "attachment; filename=bookings.csv"})
```
The Vue code that downloads it is in the chapter on reminders, reports and exports.

### 234
Add caching to a route, and show a hit and an invalidation. ~code
> With one line above the route, Flask remembers the answer for a while. You notice it because the function isn't run again, so its print stays silent. But after a change, the remembered answer is wrong. So whoever changes the data must also delete the memory.

**In simple words:** write the answer on the whiteboard, and wipe it off when it is no longer true.

**The three lines that matter:** the decorator with the time, the `print` that proves it, and the `delete` after the commit.

**The order of the decorators:** `@app.route` on top and `@cache.cached` directly above the function. If they are the other way round, Flask registers the function without the cache, and it is never used.

```python
@app.route("/api/names")
@cache.cached(timeout=30, key_prefix="names")
def names():
    print("reading from the database")
    return jsonify([i.name for i in Item.query.all()])

@app.route("/api/names/<name>", methods=["POST"])
def add_name(name):
    db.session.add(Item(name=name))
    db.session.commit()
    cache.delete("names")
    return jsonify(message="Added"), 201
```

### 240
Write a daily reminder email, and show who receives it. ~code
> "Tomorrow" is a condition like any other: the start date is equal to today plus one day. The task goes through the matches and sends one email for each. To see that it reaches the right people, you need two test cases: one for tomorrow and one for next week. Only the first may get mail.

**In simple words:** look into tomorrow's calendar, and write to everyone who is in it.

**Write the query first.** The email part is always the same. What the examiner wants to see is the filter: the date, the status, and the join that gets from the booking to the user.

**If there is only little time,** replace the email with a `print`: "Here I would call send_email." The logic is visible, and you can add the rest later.

```python
@celery.task
def remind_tomorrow():
    with app.app_context():
        tomorrow = date.today() + timedelta(days=1)
        rows = Booking.query.join(Item).filter(
            Item.start_date == tomorrow, Booking.status == "Booked").all()
        for b in rows:
            send_email(b.user.email, "See you tomorrow", f"<p>{b.item.name} is tomorrow.</p>")
        return [b.user.email for b in rows]
```
`send_email` is the short SMTP function from the chapter on reminders, reports and exports.

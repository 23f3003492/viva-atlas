# Setting up the Flask app | How the backend starts, and how its files are organised. | Flask APIs
@lesson
**A Flask backend needs four things:** the app, its settings, its extensions and its routes.

```python norun
# app.py
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)                       # 1. the app
app.config["SECRET_KEY"] = "change-me"      # 2. settings
CORS(app)                                   # 3. an extension

@app.route("/api/health")                   # 4. a route
def health():
    return jsonify(status="ok")

if __name__ == "__main__":
    app.run(debug=True)
```

Start it with `python app.py` and open `http://127.0.0.1:5000/api/health`.

**As the project grows, one file becomes hard to read.** So it is split:

- `models.py` for tables
- `routes.py` for endpoints, often as **blueprints**
- `tasks.py` for Celery jobs
- `config.py` for settings

**The usual trap is a circular import:** `app.py` imports `models.py`, which imports `app.py`. The fix is to create `db` in its own file and connect it later with `db.init_app(app)`.
@end

## Starting the app
### 103
How does your Flask app start?
> Flask first has to learn everything, and then it waits. Python reads your file from top to bottom: the app is created, the settings are loaded, the extensions are connected, and each decorator adds an address to a list. Only the last line starts the server. From then on, Flask answers from this list.

**In simple words:** starting the app is like opening a shop. You unlock the door (create the app), set the prices (settings), connect the electricity (extensions), put up the signs that say where everything is (routes), and only then let customers in (`app.run`).

**The order matters.** The configuration must be set before the extensions read it. If you set the database address after connecting SQLAlchemy, you get an error that no address was given.

**What `debug=True` does:** Flask restarts when you save a file, and it shows the full error in the browser. That is handy while developing. On a public server it is dangerous, because the error page can show your code and even let someone run Python in it.

**Where are the tables created?** Usually `db.create_all()` runs inside `with app.app_context():` at the start. It creates missing tables, but it doesn't change existing ones. That is why a new column doesn't appear by itself.

```python
print(app.url_map)      # every URL that Flask knows
```
If a route gives 404, check here first. A route in a file that is never imported is never registered.

### 107
What is an application factory?
> If the app is created as soon as a file is imported, every file that needs the app pulls in all the others, and soon two files wait for each other. A factory turns this around: the app is built when somebody calls a function. And you can build it differently for tests, for Celery or for real use.

**In simple words:** instead of keeping one finished car in the garage, you keep the instructions for building it. Whenever you need a car, you build one, in the colour you need.

**The circular import it avoids:** `app.py` imports `models.py` to know the tables. `models.py` imports `app.py` to get `db`. Each waits for the other, and Python stops with an ImportError. With a factory, `db` lives in its own file (often `extensions.py`), without an app. Both files import it, and nobody waits.

**You don't have to use one.** For a small project, a single `app.py` is fine. If you are asked why you don't have a factory, say: "My app needs only one configuration. I would add it when I write tests, because then I need a second app with a test database."

```python
from flask_sqlalchemy import SQLAlchemy

database = SQLAlchemy()                     # not tied to an app yet

def create_app(testing=False):
    new_app = Flask(__name__)
    new_app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite://" if testing else "sqlite:///app.db"
    database.init_app(new_app)              # connected here
    return new_app
```
In production, a WSGI server such as Gunicorn loads the app: `gunicorn "app:create_app()"`. The built-in server is only for development.
F: What is WSGI? (The standard way for a Python web server to call a Python app.)

### 228
What does if __name__ == "__main__" do?
> A Python file can be used in two ways: started directly, or imported by another file. Some code should run only in the first case, such as starting the server. Python tells you which case it is through `__name__`. Without this check, the Celery worker would start a second web server just by importing your app.

**In simple words:** the same file can be the main actor or a helper. When you run it, it is the main actor and does everything. When another file imports it, it only lends its functions.

**Try it yourself:** put `print(__name__)` in `app.py`. Run it, and it prints `__main__`. Import it from another file, and it prints `app`.

**Why it matters more in MAD2:** the Celery worker imports your app file to find the tasks. If `app.run()` stood there without this check, the worker would start a second web server and hang, or complain that the port is in use.

### 386
What is Flask, and why is it called a micro framework?
> A web server gets raw text from the network. Flask turns this into something pleasant: "for this address, call this function". What the function returns becomes the answer. It is called micro because it does only that. Everything else, such as a database or a login, is added when you need it.

**In simple words:** Flask is a switchboard. A request comes in, Flask looks at the address and connects it to the right function.

**What Flask itself gives you:** routes, the `request` object, responses, sessions, blueprints and Jinja templates.

**What you added, and with which package:**

| Need | Extension |
|---|---|
| Database | Flask-SQLAlchemy |
| Token login | Flask-JWT-Extended or Flask-Security |
| Calls from another address | Flask-CORS |
| Caching | Flask-Caching |

Open your `requirements.txt` and make sure that you can say one sentence about each line. "Which libraries did you use?" is often asked right after this.

**Compared with Django:** Django brings its own ORM, admin site and login. Flask lets you put these together yourself.

F: Is Flask a server? (It contains a small one for development. For real use you put a WSGI server such as Gunicorn in front.)

### 385
Why do we run the app with debug=True while developing?
> While you build, you change a file every minute and make many mistakes. Debug mode helps with both: it restarts by itself and shows exactly where the error is. But this error page shows your code to anyone who sees it, and even lets them run commands. So it belongs on your computer and nowhere else.

**In simple words:** debug mode is an open bonnet. While you repair the car, that is practical. You don't drive on the road like that.

**What you notice without it:** you change a route, reload the page, and nothing is different, because the old program is still running. You must stop and start it by hand.

**Debug mode helps only Flask.** The Celery worker doesn't restart by itself. After a change in a task, you must restart it, even with `debug=True`.

T: A route crashes. With debug on, the terminal and the response show the traceback. With debug off, the user only sees "Internal Server Error" with status 500.

### 422
What are environment variables, and what is a .env file?
> Some values don't belong in the code, because they are secret or because they differ from computer to computer. The code only asks for them by name, and the environment answers. A `.env` file is a comfortable place to keep them while developing. It must not be uploaded, or the secret is no secret any more.

```python
import os
os.environ["REDIS_URL"] = "redis://localhost:6379/1"        # normally set outside of the code
print(os.environ.get("REDIS_URL"), os.environ.get("MAIL_PASSWORD", "not set"))
# redis://localhost:6379/1 not set
```

**In simple words:** the code is the recipe. The environment says in which kitchen you are.

**In a Vue project with Vite,** the names must start with `VITE_`, such as `VITE_API_URL`, and you read them with `import.meta.env.VITE_API_URL`.

**Attention:** everything in the frontend can be seen by visitors, also these values. So never put a secret there, only addresses.

**Is it the same as a virtual environment?** No. That is a folder with Python packages.

## Routes
### 104
What is a decorator, and how does Flask use it?
> Many routes need the same check before they start. A decorator is a layer around a function: whoever calls the function passes through the layer first. `@jwt_required` is such a layer. `@app.route` is a little different, because it only writes the function into Flask's list. It must stand on top, so that the version with the check gets into the list.

```drawing
role-decorator
```

**In simple words:** a decorator is gift wrapping. The gift inside, your function, stays the same. The wrapping adds something around it, such as a check at the door.

**What the `@` really does:** writing `@timed` above `def slow()` is the same as writing `slow = timed(slow)` after it. The name now points to the wrapped version.

**The pieces of a custom decorator:**

1. The outer function receives your function.
2. The inner `wrapper` runs instead of it, with `*args, **kwargs`, so it accepts any arguments.
3. The wrapper does its check and then calls the original, or returns an error without calling it.
4. `@wraps(func)` keeps the original name. Without it, every route would be called `wrapper`, and Flask would refuse the second one.

**A decorator with a value,** such as `@role_required("admin")`, needs one more layer: a function that takes the role and returns the decorator.

**Why the order matters:** decorators apply from the bottom up. If `@app.route` were below the login check, Flask would register the unprotected function, and the check would never run.

```python
from functools import wraps
import time

def timed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(func.__name__, round(time.perf_counter() - start, 3), "seconds")
        return result
    return wrapper

@app.route("/api/slow")
@timed
def slow():
    return jsonify(done=True)
```
W: With caching, the login check must run **before** the cache. Put `@cache.cached` below the login decorator, or a visitor could receive a cached private response.

### 106 311
What are blueprints, and why use them?
> One file with eighty routes is like a book without chapters. A blueprint is a chapter: all routes for the admin in one file, all for the users in another. The app then puts them together and can set a common beginning, such as /api/admin, in front of a whole chapter.

**In simple words:** a blueprint is a chapter of a book. Each chapter is written in its own file, and the book, the app, puts them together.

**What you gain:** `admin.py` holds only admin routes, so you find things quickly. The prefix `/api/admin` is written once. Two people can also work on different files without conflicts.

**A blueprint does nothing by itself.** Until you call `app.register_blueprint(...)`, its routes don't exist, and every address in it gives 404. When a new route "doesn't work", check this first.

**If you didn't use them,** that is fine for a small app. Say when you would: "When my routes file passes a few hundred lines, I would split it by role."

```python
from flask import Blueprint

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

@admin_bp.route("/summary")
def summary():
    return jsonify(users=User.query.count())

app.register_blueprint(admin_bp)        # GET /api/admin/summary
```
F: What if two blueprints have a function with the same name? (It works. The endpoint names are `admin.summary` and `staff.summary`.)

### 108
What do url_for, redirect and render_template do?
> These three belong to apps in which the server makes the pages. `url_for` finds the address of a function. redirect sends the browser to another address. `render_template` builds a page from a file. In MAD2, Vue does most of this in the browser, so you need them rarely.

**In simple words:** `render_template` hands you the finished page. `redirect` tells you to go to another counter. `url_for` looks up where that counter is.

**Why use `url_for` instead of typing the address?** If you later change `/login` to `/signin`, every typed address breaks. `url_for("login")` uses the function's name, so it still works.

**In an API these are rare.** A route that returns JSON doesn't choose pages. That is Vue Router's job. The question often comes from MAD1, so give the short definition and then explain what replaced each one:

- `render_template` → a Vue component
- `redirect` → `this.$router.push(...)`
- `url_for` → a named route in Vue Router

In a Vue project you use them less. Flask returns JSON with `jsonify`, and Vue Router changes the page. `render_template` still helps for the monthly report's HTML and for emails.

### 356
How is a Jinja template different from a Vue template?
> Both fill gaps in HTML with values. The difference is when. Jinja does it once on the server, and then the page is finished, like a printed letter. Vue does it in the browser and stays connected to the data, like a display board. If the value changes, the page changes too.

**In simple words:** Jinja is a printed newspaper. What is printed stays. Vue is a live scoreboard. When the score changes, the board changes.

**They look similar on purpose:** both use `{{ }}`. If both are used in one file, they fight over it. Jinja reads the braces first, on the server, and replaces them with nothing or an error. The usual solution is to wrap the Vue part in `{% raw %}`, or to change Vue's delimiters. With `.vue` files the problem doesn't exist, because Flask never reads them.

**Which one did you use?** In most MAD2 projects, Jinja only serves the one entry page, or isn't used at all, except for the report's HTML. The project document usually doesn't allow Jinja for the interface itself, so be ready to show that your pages come from Vue.

| | Jinja | Vue |
|---|---|---|
| Runs | On the server | In the browser |
| Loop | `{% for x in items %}` | `v-for="x in items"` |
| Condition | `{% if ok %}` | `v-if="ok"` |
| After the data changes | Needs a new request | Updates by itself |

Jinja's inheritance (`{% extends "base.html" %}`) shares a layout between pages. Vue does this with a parent component and `<router-view>`.
W: Both use `{{ }}`. If one file goes through both, Jinja replaces them first and Vue sees nothing. Change Vue's delimiters or wrap that part in `{% raw %}`.

## Python you may be asked about
### 358
Which Python data structure would you use here: a list, dictionary, tuple or set?
> Ask what you want to do with the values. Keep them in order and add more? A list. Find one by its name? A dictionary. A small group that never changes? A tuple. Know whether something is in there, without duplicates? A set. An API mostly returns a list of dictionaries, because this becomes JSON directly.

```drawing
collections
```

**Think of real containers:** a list is a queue of people, where order matters. A dictionary is a phone book, where you look up a name. A tuple is a printed ticket that can't be changed. A set is a guest list, where each name appears once.

**The difference that examiners ask for most: list and tuple.** A list can change after you create it, and a tuple can't. Because it is fixed, a tuple can be used as a dictionary key and a list can't.

**Why a set is fast:** to check if 7 is in a list, Python looks at the items one after another. In a set it can jump almost directly to the answer. With thousands of IDs, that is a real difference.

**In your project, find one of each:** the list of dictionaries that you return as JSON, a dictionary such as `{"message": "Saved"}`, and a tuple, which is hidden in `return jsonify(...), 201`.

```python
names = ["Asha", "Ravi"]                    # list
user_data = {"id": 3, "name": "Asha"}       # dictionary
point = (28.6, 77.2)                        # tuple
booked_ids = {4, 7, 9}                      # set: fast "is it in here?"
print(7 in booked_ids)                      # True
```

### 357
What is the difference between __repr__ and __str__?
> If you print an object, Python doesn't know what you find interesting about it, and shows a memory address. With `__repr__` you say how the object should look for developers, for example User 5 Asha. `__str__` is the version for users. If only one exists, `__repr__` is the useful one, because it also appears in logs and lists.

**In simple words:** `__str__` is how you introduce yourself to a guest. `__repr__` is the name badge with your employee number, for colleagues who need to identify you exactly.

**What you see without them:** `<User object at 0x000001F3>`. That says nothing about which user it is. With `__repr__` the log shows `<User 3 asha@mail.com>`, and you find the problem faster.

**Never put secrets in it.** Logs are read by many people, so leave out the password hash and tokens.

**It has nothing to do with JSON.** `jsonify` doesn't use `__repr__` or `__str__`. For the API you need a method such as `to_dict`.

```python
class Tag:
    def __init__(self, name):
        self.name = name

    def __repr__(self):
        return f"<Tag {self.name}>"

    def __str__(self):
        return self.name

print(Tag("new"))        # new
print([Tag("new")])      # [<Tag new>]   a list uses repr
```

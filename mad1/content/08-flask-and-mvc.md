# Flask and MVC | The smallest working app, and how a real one is organised. | Python and Flask
@lesson
**This is a complete web app:**

```python
from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "Hello, world!"

if __name__ == "__main__":
    app.run(debug=True)
```

Line by line:

1. Import the Flask class.
2. Create the app. `__name__` tells Flask where to look for templates and static files.
3. "When someone opens `/`, run the function below."
4. The function returns what the browser shows.
5. Start the server, but only if this file is run directly.

Practise until you can write it from memory. It is one of the most common live tasks.

**MVC keeps a growing app tidy** by giving each part one job:

- **Model:** the data. Your SQLAlchemy classes.
- **View:** what the user sees. Your Jinja templates.
- **Controller:** the decisions. Your Flask route functions.

In the restaurant: the store room is the model, the plate on the table is the view, and the chef who decides what to cook is the controller.

**One click, from start to finish.** Follow the numbers:

```drawing
flask-request
```

The route is in the middle of everything. The browser never talks to the database, and the template never asks for data by itself.

**A typical folder:**

```text
my_app/
  app.py            creates the app and runs it
  models.py         User, Item, Booking
  routes/           admin.py, staff.py, user.py
  templates/        base.html, login.html, ...
  static/           style.css, images
  requirements.txt
```
@end

## The Flask app
### 91
What is Flask, and why is it called a microframework?
> A web server would have to read raw text from the network, find out what is wanted, and answer in the right format. Flask does this part for you. You only say "for this address, run this function". It is called micro because it stops there: a database or a login are added only if you need them.

**In simple words:** Flask is a receptionist. A visitor arrives with a request, the receptionist looks at the list, calls the right person (your function), and hands the answer back to the visitor.

**What Flask gives you:** routing, access to the request, templates through Jinja2, sessions, and a server for development.

**What it leaves to you:** the database, login, form handling and the folder structure. You add an extension or write it yourself.

**Why is this good for learning?** You see every part, because you put it there. In a bigger framework, much happens by itself, and it is easy to use it without understanding it.

Micro does not mean weak or limited to small apps. It means Flask doesn't decide for you.

Flask is built on two libraries: **Werkzeug** (requests, routing, development server) and **Jinja2** (templates).

### 85
What is the difference between Flask and Django?
> Both build websites in Python, with a different philosophy. Django is a furnished flat: admin panel, login and database tools are already there, in a fixed arrangement. Flask is an empty flat: you bring what you need and put it where you like. That is more work, but you see how everything fits together.

**In simple words:** Flask is an empty flat where you choose the furniture. Django is a furnished flat: you can move in today, but the kitchen is where they put it.

**What Django would have given you for free in this project:** user accounts, an admin site for all tables, protection against CSRF, and migrations.

**What you gained from Flask:** you wrote the login, the role checks and the admin pages yourself, so you can explain each one.

**If you are asked "which would you choose for a real company?"**, say it depends. For a small service or an API, Flask. For a large site with accounts, content and an admin team, Django saves weeks.

| | Flask | Django |
|---|---|---|
| Built-in ORM | No, use SQLAlchemy | Yes |
| Admin panel | No, build it | Yes |
| Structure | You decide | Fixed |
| Good for | Learning, small apps, APIs | Large apps quickly |

### 89
Explain Flask(__name__), if __name__ == "__main__" and app.run().
> These lines start your app. `Flask(__name__)` creates it and tells Flask in which folder to look for templates. The if asks: was this file started directly, or was it only imported by another one? The server should start only in the first case. `app.run()` then waits for requests.

**In simple words:** `Flask(__name__)` opens the shop and notes its address. The check at the bottom asks "am I the main shop, or did someone just borrow a book from me?" `app.run()` opens the doors to customers.

**What is `__name__`?** A variable that Python fills in for every file. For the file you run, it is `"__main__"`. For a file that is imported, it is the file's name.

**So what would happen without the check?** Suppose a script imports `app` to add an admin. The import would reach `app.run()`, the server would start, and your script would never continue.

**Useful settings of `run`:** `debug=True` for reloading, `port=5001` for another port, and `host="0.0.0.0"` to allow other devices on your network.

If another file does `import app`, then `__name__` becomes `"app"`, the check is false, and the server does not start by accident.

`debug=True` restarts the server when code changes and shows errors in the browser.
W: `app.run()` is for development only. A deployed app uses a server such as Gunicorn.

### 90
Where do you keep Flask configuration?
> An app has settings, such as the address of the database. If they are spread over the code, nobody finds them. Flask keeps them in one place, app.config, which works like a dictionary. Secrets shouldn't stand there as plain text, but come from the environment.

**In simple words:** configuration is the settings page of your app. The code says *how* it works, and the settings say *with what*: which database, which key, which mode.

**Why not write the values directly where they are needed?** If the database address appears in one place, changing it is one edit. If the secret key is outside the code, you can show the code to anyone.

**What an environment variable is:** a value that the operating system gives to a program when it starts. Python reads it with `os.environ.get("SECRET_KEY")`.

**An honest line if your key is in the code:** "For a local project I left it in the file. For a real deployment I would move it to an environment variable and create a new key."

```python
import os
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-key")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"
```
Development uses `debug=True` and a local database. Production turns debug off and must have a real secret key.

### 88
What is the application context? When do you need app.app_context()?
> Tools such as SQLAlchemy have to know which app they are working for, because in theory there could be several. During a request, Flask tells them automatically. In a script or at startup there is no request, so nobody has told them. with `app.app_context()` does it by hand: "For the next lines, this is the app."

**In simple words:** `db` is a tool shared by many possible apps. Before it can work, it must know *which* app's settings to use. The application context is the name badge that says "I am working for this app now".

**During a request, you never notice it.** Flask puts the badge on at the start of each request and takes it off at the end.

**Outside a request, nobody has put it on.** Creating the tables when the program starts is the usual case. No visitor has arrived yet, so you do it yourself:

1. `with app.app_context():` puts the badge on.
2. The lines inside, such as `db.create_all()`, know which database to use.
3. At the end of the block, the badge comes off.

**Two things live in it:** `current_app`, which is the active app, and `g`, a small place for keeping things during one request. Prepare it well if the line is in your code.

```python
with app.app_context():
    db.create_all()
```
Without it you get `RuntimeError: Working outside of application context`.

The **request context** is separate: it holds `request` and `session`, and exists only while a request is being handled.

### 193
How do you connect Flask to a database? ~code
> Four things have to happen, in this order. Flask must know where the database is (the address in the config). SQLAlchemy must be connected to the app. The tables must be described (the models). And they must be created once, which needs the app context.

**In simple words:** you need four things to use a new phone: the phone, a number, contacts, and a first call. Here these are the `db` object, the database address, your models, and `create_all()`.

**Read the address:** `sqlite:///app.db` has two parts. `sqlite` is the kind of database, and `app.db` is the file. Three slashes mean a path inside your project. For another database only this line changes, for example `postgresql://user:password@host/name`.

**Two ways to connect `db` and the app:** `SQLAlchemy(app)` in a single file, or `db = SQLAlchemy()` in one file and `db.init_app(app)` in another. The second avoids circular imports when the project has many files.

```python models
from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"
db = SQLAlchemy(app)

class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)

with app.app_context():
    db.create_all()          # creates tables that don't exist yet
```
The file `app.db` appears inside the `instance/` folder.
W: The models must be defined or imported **before** `create_all()`, or no tables are created.

### 373
What is the difference between Flask and Flask-SQLAlchemy?
> Flask only knows requests and responses. It has no idea what a database is. SQLAlchemy knows databases, but nothing about web requests. Flask-SQLAlchemy is the adapter between the two: it reads the address from Flask's config and opens and closes a session for each request.

**In simple words:** Flask is a phone without a camera. SQLAlchemy is a camera made for any device. Flask-SQLAlchemy is the clip that attaches this camera to this phone.

**Three names that are easily mixed up:**

| Name | What it is | Works without the others? |
|---|---|---|
| Flask | Web framework | Yes |
| SQLAlchemy | ORM for any Python program | Yes |
| Flask-SQLAlchemy | The connection between the two | No, it needs both |

**What the extension adds:** it reads the database address from `app.config`, gives you `db.Model` and `db.session`, and cleans up the session after every request.

**And SQLite?** That is the database itself. SQLAlchemy *talks to* it. So "SQLite or SQLAlchemy" isn't a choice; you use both together.

### 423
What is debug mode? Why is it dangerous on a real server?
> While you develop, you want two things: to see changes at once, and to see exactly what went wrong. Debug mode gives you both. But the error page shows your code, and it even lets you run commands. On your laptop that is practical. On the internet, it would give a stranger control over your server.

```python norun
if __name__ == "__main__":
    app.run(debug=True)          # only on your own computer
```

**In simple words:** a shop with glass walls. Good for the builder, bad for the customers' data.

**What visitors see without it:** a short "Internal Server Error". The details go into the log, where only you can read them.

**The console is protected by a PIN,** but you shouldn't rely on that.

F: What does the second start in the terminal mean? (Debug mode uses a second process that watches the files. So code outside of functions runs twice.)

### 424
What is WSGI?
> There are many web servers and many Python frameworks. Without an agreement, each pair would need its own connection. WSGI is this agreement: it defines how a server hands a request to a Python app and gets the answer back. So the same Flask app can run on any server that follows it.

**In simple words:** a standard plug. Every socket that follows the standard fits.

**Who does what?** The server accepts the connections. WSGI passes each request on. Flask finds the route and returns the response.

```text
browser → web server (Nginx) → WSGI server (Gunicorn) → Flask app
```

**What is Werkzeug?** The library below Flask that does the WSGI work. It also has `generate_password_hash`.

**Why not use `app.run()` for everybody?** It isn't built for many visitors at once, and it hasn't been tested for safety.

F: What is ASGI? (The newer relative for asynchronous apps, such as FastAPI.)

## MVC
### 165
What is MVC?
> Without order, one function would query the database, decide the rules and print HTML, all mixed. MVC separates three questions. What data do we have? (Model.) What does the user see? (View.) What should happen now? (Controller.) If you want a new colour, you touch only the view, and the data can't break.

**In simple words:** think of a restaurant. The *model* is the kitchen store, with all the food and rules about it. The *view* is the plate as it is served. The *controller* is the waiter, who takes the order, gets things from the kitchen and brings the plate.

**How the parts talk to each other:**

1. The user's action reaches the controller.
2. The controller asks the model for data, or tells it to change something.
3. The model answers.
4. The controller chooses a view and gives it the data.
5. The view becomes the page that the user sees.

The view and the model don't need to know about each other. That is the whole point.

**"Is the model the `models.py` file or the database file?"** It is the classes in `models.py`. They describe the data and its rules. The database file is where that data is stored.

| Part | Job | In Flask |
|---|---|---|
| Model | Data and its rules | `models.py`, SQLAlchemy classes |
| View | Display | Jinja templates |
| Controller | Decisions | Route functions |
W: Flask calls route functions "view functions". In MVC terms they are the **controller**. Examiners like this trap.

### 164 163 21 197
Show MVC in your own project.
> You find MVC by following one click. The request arrives in a route: that is the controller, which decides what to do. It asks a model class for data. Then it hands the data to a template, the view, which turns it into HTML. Take any feature of your app and name the file for each of the three.

**In simple words:** pick one button in your app and tell its story, naming the file at each step.

**A script you can fill in:**

"When the user opens the list, the request goes to the function `___` in `___.py`. That is my controller. It uses the class `___` from `models.py`, which is my model, and gets a list of objects. It passes the list to `___.html`, which is my view, and Jinja builds the page."

**Then do it for a change,** not only for a page that shows something: a booking, an approval, an edit. Examiners often ask for the second one because it includes a rule and a commit.

**Is Flask itself MVC?** Flask doesn't force any pattern. You follow MVC by separating your files and keeping queries out of the templates.

```python
@app.route("/items")                           # Controller
def list_items():
    open_items = Item.query.filter_by(status="Open").all()       # Model
    return render_template("items.html", items=open_items)       # View
```
Trace it aloud: the request reaches the controller → the controller asks the model for data → the model returns objects → the controller gives them to the view → the HTML goes back.

Prepare one such trace for **your own** feature, with real file names.
F: Where should a rule like "is it full?" go? (In the controller or model, never only in the template.) | What goes wrong if all the logic is in the route? (It gets long and repeated. Shared rules can move to the model or a helper function.)

## Organising the project
### 311
Walk me through your project folder. ~demo
> A project folder is a map: each kind of thing has one place. When something is wrong with the data, you look into the models. If a page looks wrong, into the templates. If the wrong thing happens, into the routes. If you know this map, you find any feature in seconds.

**In simple words:** show the project like a flat you are renting out: one sentence for each room, and what it is used for.

**A typical tour:**

```text
project/
├── app.py              starts everything
├── models.py           the tables
├── routes/             one file for each role
├── templates/          pages, with base.html as the frame
├── static/             CSS, images, JavaScript
├── instance/app.db     the database, created by the code
└── requirements.txt    the packages
```

**Follow-up questions to expect:** "What is the `instance` folder?" Flask-SQLAlchemy puts the SQLite file there. It is data and not code, so it shouldn't be on GitHub. "Why is everything in one file?" Give your real reason, such as the size of the project, and say how you would split it.

Say one sentence per item, then open one file from each group. `templates` and `static` are the names Flask looks for by default, so don't rename them without configuring it.

### 86 58
What is a Flask blueprint?
> With five routes, one file is fine. With fifty, you search forever. A blueprint is a group of routes in a file of its own, for example everything for the admin. The app then only says "add this group", and can put /admin in front of all its addresses at once.

**In simple words:** a school has one timetable for each class, and not one giant sheet for everyone. A blueprint is one class's timetable. The app collects them all.

**What you gain:**

- Each role or feature has its own file, so you find things quickly.
- One prefix is written once: every admin URL starts with `/admin`.
- A check can cover the whole group, by using `before_request` on the blueprint.

**Is a blueprint an app?** No. It can't run by itself. It is a plan for routes, and it becomes active when you write `app.register_blueprint(...)`. If you forget that line, every route in it gives a 404.

```python
from flask import Blueprint

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")

@admin_bp.route("/dashboard")
def dashboard():
    return "Admin dashboard"

app.register_blueprint(admin_bp)
# URL: /admin/dashboard      url_for("admin.dashboard")
```
The endpoint name now has a prefix, so it is `admin.dashboard`, not `dashboard`.
W: If you didn't use blueprints, just say so: "My app is small, so I kept the routes in one file."

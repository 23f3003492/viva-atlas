# SQLAlchemy: tables as Python classes | Define models, and query them without writing SQL. | Database
@lesson
**An ORM is a translator.** You speak Python, the database speaks SQL, and SQLAlchemy translates both ways.

- a **class** becomes a **table**
- an **attribute** becomes a **column**
- an **object** becomes a **row**

**These are the example models used in every answer on this site.** `Item` stands for the main thing in your project, such as a quiz, a parking lot or a job drive, and `Booking` for the record that links a user to it. Your own models will have their own names and fields.

```python models
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"
db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(10), default="user")      # admin / staff / user
    age = db.Column(db.Integer)
    is_approved = db.Column(db.Boolean, default=True)
    is_blacklisted = db.Column(db.Boolean, default=False)
    bookings = db.relationship("Booking", back_populates="user")

class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(100))
    category = db.Column(db.String(10))
    capacity = db.Column(db.Integer, default=0)             # total places
    status = db.Column(db.String(12), default="Pending")
    start_date = db.Column(db.Date)
    end_date = db.Column(db.Date)
    staff_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    staff = db.relationship("User")
    bookings = db.relationship("Booking", back_populates="item")

class Booking(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    item_id = db.Column(db.Integer, db.ForeignKey("item.id"), nullable=False)
    status = db.Column(db.String(12), default="Booked")
    booked_at = db.Column(db.DateTime, default=datetime.now)
    user = db.relationship("User", back_populates="bookings")
    item = db.relationship("Item", back_populates="bookings")
```

**The three steps for any change:**

```python
item = Item(name="Music Night", capacity=15)   # 1. make or change an object
db.session.add(item)                   # 2. put it in the basket
db.session.commit()                    # 3. pay: now it is really saved
```

**Queries read left to right:** `Item.query` (start with items) `.filter_by(status="Open")` (only open ones) `.order_by(Item.name)` (sorted) `.all()` (give me the list).

**The ending decides what you get:** `.all()` a list, `.first()` one object or None, `.count()` a number. Without an ending you have a query, not a result.
@end

## Models
### 137 53
What is an ORM, and why use it instead of raw SQL?
> Python thinks in objects, and a database thinks in rows and tables. Somebody has to translate. You could do it by hand, with SQL as text and rows as tuples. An ORM does it for you: a class stands for a table, an object for a row. It also keeps values apart from commands, which protects against SQL injection. The price is that you no longer see which SQL runs.

```drawing
orm
```

**In simple words:** you speak Hindi and the database speaks only Japanese. The ORM is an interpreter sitting between you. You say "give me the open items", and it says the right SQL sentence and translates the answer back.

**What the letters mean:** *Object* is a Python object, *Relational* is a database made of tables, and *Mapping* is the connection between the two.

**What happens in one line, `Item.query.filter_by(status="Open").all()`:**

1. SQLAlchemy builds a SELECT for the `item` table.
2. It sends the value "Open" separately, so it can't be run as SQL.
3. The database returns rows.
4. Each row becomes an `Item` object, so you can write `item.name`.

**The three questions that follow almost every time:** "Which ORM did you use?" (SQLAlchemy, through Flask-SQLAlchemy.) "Show me where." (Any query or model.) "Why not SQL directly?" (Less repetition, safe values, easy to change the database.)

```python
Item.query.filter_by(status="Open").all()
```
is the same as
```sql
SELECT * FROM item WHERE status = 'Open';
```
| ORM | Raw SQL |
|---|---|
| Python objects, easy to maintain | Full control |
| Works across databases | Tied to one database's dialect |
| Can hide slow queries | You see exactly what runs |

You can see the generated SQL with `print(Item.query.filter_by(status="Open"))`.
F: Name a disadvantage of an ORM. (It can run many hidden queries, the N+1 problem.)

### 136 129
Explain one of your model classes. Why does it inherit from db.Model?
> A model class describes a table: one line for each column, with its type and its rules. On its own it would be an ordinary Python class. `db.Model` is what gives it the connection to the database, so that saving an object writes a row, and a query gives you objects back.

**In simple words:** a model class is the design of a form, and the table is the pile of filled forms. The class says which boxes exist, what may be written in each, and which must not be left empty.

**Read any column with three questions:**

1. *What type?* `Integer`, `String(100)`, `Date`, `Boolean`.
2. *What rules?* `primary_key`, `unique`, `nullable=False`, `ForeignKey`.
3. *What if nothing is given?* `default=...`.

**What `db.Model` adds:** the class knows its table, gets a constructor that accepts the column names, and gets `Item.query`. Without it, you have an ordinary Python class that the database knows nothing about.

**The table's name** is made from the class name: `Item` becomes `item`, and `StaffProfile` becomes `staff_profile`. You can set your own with `__tablename__`.

Go through one model line by line:

- `id = db.Column(db.Integer, primary_key=True)`: the unique row number, filled in automatically
- `email = db.Column(db.String(120), unique=True, nullable=False)`: text, no duplicates, required
- `status = db.Column(db.String(12), default="Pending")`: value used if none is given
- `staff_id = db.Column(db.Integer, db.ForeignKey("user.id"))`: points to a user
W: `db.ForeignKey("user.id")` uses the **table** name in lowercase. `db.relationship("User")` uses the **class** name.

### 135
What is the difference between create_all() and a migration?
> `create_all()` looks which tables are missing and creates them. It doesn't look inside existing ones. So if you add a column to a model, nothing happens to a table that is already there. A migration is a small script that changes the existing table and keeps its data. You need it as soon as the data is worth something.

**In simple words:** `create_all()` is a builder who builds missing houses. If a house already exists, the builder walks past, even if your drawing now has an extra room. A migration is a builder who adds the room while the family is still living there.

**How a migration works:**

1. `flask db init` prepares the folder, once for each project.
2. `flask db migrate` compares your models with the database and writes a small script of differences.
3. `flask db upgrade` runs the script.

**Each script also knows how to go back,** with `flask db downgrade`. Because the scripts are files, your whole team can apply the same changes in the same order.

**Asked about it, but never used it?** Say: "I used create_all because my data is only sample data. In a live system I would use Flask-Migrate, because I can't delete real users' data."

This matters in live changes: you add `age` to the model, run the app, and get `no such column: user.age`.

Two ways out:

1. **In a viva:** delete the `.db` file and run the app again. Quick, but all data is lost, so your admin-creation code must run on startup.
2. **Keeping the data:** `ALTER TABLE user ADD COLUMN age INTEGER;` or `flask db migrate` and `flask db upgrade`.

### 254
What does SQLALCHEMY_TRACK_MODIFICATIONS do?
> SQLAlchemy already knows which objects changed, because it needs that for saving. This setting would additionally send a signal at each change, for code that wants to listen. Nearly nobody uses it, and it costs memory. So it is switched off.

**In simple words:** it is a camera that records every change to every object. Most projects never look at the recording, so it only uses memory.

**Do you need it for commit to work?** No. SQLAlchemy has its own way of knowing what changed. This setting is about an extra signal for code that wants to be told.

**If the examiner asks why the line is there,** a good answer is: "In older versions it printed a warning if you didn't set it. I set it to False to turn the feature off."

Since Flask-SQLAlchemy 3.0 it is already False by default, so the line is harmless but not needed.

### 379
What do nullable, unique, default and the 100 in String(100) mean?
> A column has more than a type. You can also say what must not happen: it mustn't be empty (nullable=False), and no value may appear twice (unique=True). default fills in a value if none is given. The 100 is the longest text that is meant to fit, though SQLite doesn't check it.

**In simple words:** think of one box on a paper form. *Nullable* asks "may I leave it empty?" *Unique* asks "may two people write the same?" *Default* is what is already printed in the box. *100* is how many letters fit.

**Read one line aloud:** `email = db.Column(db.String(120), unique=True, nullable=False)` is "email is text of up to 120 characters, it must be given, and nobody else may have it".

**What if you don't write `nullable` at all?** Then empty is allowed, because the default is `nullable=True`. A primary key is the exception: it can never be empty.

**The length surprises people.** In SQLite you can save 500 characters in a `String(100)`, and nothing complains. PostgreSQL would refuse. So check the length in your form as well.
F: What is the difference between default and server_default? (default is filled in by Python, and server_default by the database itself.)

### 380
Which line creates the database, and what happens if you delete the file? ~demo
> No line says "create a database file". SQLite makes the file by itself when it is first used, and `create_all()` fills it with empty tables. So if you delete the file, the next start gives you a new, empty database. Only what your startup code adds, such as the admin, comes back.

**In simple words:** the models are the building plan, and `create_all()` is the builder. If the house burns down, you can build the same house again, but the furniture is gone.

**Show it live:**

1. Stop the app.
2. Delete the `.db` file in the `instance` folder.
3. Start the app. The file is back.
4. Log in as the admin. This proves that the admin is created by code.
5. Log in as an old user. It fails, because that data is gone.

**Why does the file appear only when the app starts?** The line stands in the startup code. It is inside `with app.app_context():`, because no request is running yet.

**What if the file exists already?** `create_all()` looks at each table, finds it, and leaves it alone. So it is safe to run every time.
W: Practise this before the viva. If your admin was once added by hand, you will be locked out of your own app in front of the examiner.

### 431
How do you work with dates and times in your project?
> A date stored as text is just letters: "9-1-2026" would sort after "10-1-2026". Stored as a real date, the database can sort, compare and calculate with it. Forms send text, so you translate at the entrance (strptime), and once more at the exit when you show it (strftime).

```python
from datetime import datetime, timedelta
start = datetime.strptime("2027-01-05", "%Y-%m-%d").date()
print(start.strftime("%d %b %Y"), start + timedelta(days=7))        # 05 Jan 2027 2027-01-12
print((start - datetime(2027, 1, 1).date()).days)                   # 4
```

**In simple words:** strp = *string parse*, from text to date. strf = *string format*, from date to text.

**Why not store text?** "05-01-2027" comes before "31-12-2026" in the alphabet. Sorting and comparing would be wrong.

**A typical error:** "SQLite Date type only accepts Python date objects". You passed the text from the form without converting it.

F: What does `default=datetime.now` without brackets mean? (The function is called for each new row. With brackets, the time of the start of the app would be used for all.)

## Queries
### 131
What is the difference between filter() and filter_by()?
> Both add a condition, with different power. `filter_by(status="open")` can only ask "is it equal?", and is short. `filter(Item.capacity > 10)` takes any comparison, so you name the class too. Start with the short one, and change to the other as soon as you need more than equality.

**In simple words:** `filter_by` is a simple form with one box: "status is ____". `filter` is a blank line where you can write any condition.

**Why does one use `=` and the other `==`?** In `filter_by(status="Open")`, `status` is the name of a keyword argument, as in any Python function. In `filter(Item.status == "Open")`, you write a comparison, and SQLAlchemy turns it into SQL.

**When only `filter` works:**

- Greater or less than: `User.age > 18`
- Not equal: `Booking.status != "Cancelled"`
- Part of a text: `Item.name.ilike("%art%")`
- OR: `(A) | (B)`
- Columns of a second table after a join

**Can you use both together?** Yes: `Item.query.filter_by(status="Open").filter(Item.capacity > 5)`. Each one adds another condition, joined with AND.

```python
Item.query.filter_by(status="Open", location="Delhi").all()
Item.query.filter(Item.capacity >= 10, Item.name.ilike("%work%")).all()
Item.query.filter((Item.status == "Open") | (Item.status == "Approved")).all()
```
| | `filter_by` | `filter` |
|---|---|---|
| Write | `status="Open"` | `Item.status == "Open"` |
| Operators | Equality only | Any |
W: Use `&` and `|` with brackets, not Python's `and` / `or`.

### 232 130
Write a query for users older than a given age. ~code
> "Older than 18" isn't an equality but a comparison, so you need `filter()` with the column of the class. Then look at the border: does 18 itself count? "Older than" means no (>), and "18 or older" means yes (>=). Many mistakes happen at exactly this one value.

**In simple words:** read the question slowly and underline the word that decides the sign. "Older than" is `>`. "At least" is `>=`. "Under" is `<`. "Up to" is `<=`.

**Build the line from left to right:**

1. `User.query`: start from the users.
2. `.filter(User.age > 18)`: keep only these.
3. `.order_by(User.age)`: optional, but it looks careful.
4. `.all()`: run it and give me a list.

**What if your project has no `age` column?** Say so, and offer a similar query: "My users have no age, so I'll show the same with capacity greater than 18." If the examiner wants age, add the column first.

```python
older = User.query.filter(User.age > 18).all()       # 19 and above
adults = User.query.filter(User.age >= 18).all()     # 18 included
```
The same with `filter_by` works only for an exact match: `User.query.filter_by(age=18).all()`.

### 132
What is the difference between like and ilike?
> When people search, they type "yoga", but the title says "Yoga". For a computer, these are different letters. like may or may not care, depending on the database. ilike always ignores upper and lower case, so it does what the user expects.

**In simple words:** `like` is a strict teacher who sees "Delhi" and "delhi" as different words. `ilike` doesn't mind capital letters. The "i" stands for *insensitive*.

**The percent signs are your job.** `ilike("art")` finds only the exact word. `ilike("%art%")` finds it anywhere: Art Class, Martial Arts, Party.

**What if the user types a percent sign?** It would act as a wildcard. For a course project this is harmless. `Item.name.contains(word, autoescape=True)` handles it.

```python
word = "delhi"
Item.query.filter(Item.location.ilike(f"%{word}%")).all()
```
In SQLite both ignore case for English letters. In PostgreSQL they behave differently, so `ilike` states what you mean.

### 133
What is the difference between first(), get(), and get_or_404()?
> All three look for one row and differ in how you find it and what happens if it isn't there. `first()` takes the first match of any query. `get()` goes straight to the primary key. Both give None if there is nothing. `get_or_404()` stops the route in that case and shows "not found", so you don't have to handle None.

**In simple words:** `first()` is "show me the first person in this queue". `get()` is "call number 5". `get_or_404()` is "call number 5, and if nobody has that number, close the counter politely".

**What is the difference between `first()` and `all()`?** `first()` gives one object or None. `all()` gives a list, which can be empty. So after `first()` you write `user.name`, and after `all()` you write a loop.

**A short table to learn:**

| Found nothing | You get |
|---|---|
| `.all()` | `[]` |
| `.first()` | `None` |
| `db.session.get()` | `None` |
| `db.get_or_404()` | A 404 page |
| `.one()` | An error |

```python
User.query.filter_by(email="asha@mail.com").first()   # object or None
db.session.get(User, 1)                                # by primary key
db.get_or_404(User, 1)                                 # by primary key, else 404
```
You may know the older form `User.query.get(1)`. It still works but is marked as legacy.

SQLAlchemy's newer style, which some examiners use, does the same job:
```python
item = db.session.execute(db.select(Item).filter_by(status="Open")).scalars().first()
```
W: Always handle None. `AttributeError: 'NoneType' object has no attribute 'name'` means the query found nothing.

### 381
What is the newer select() style in SQLAlchemy? ~code
> There are two ways to write the same query, because SQLAlchemy has grown. The older way starts at the class: Item.query. The newer one builds the question first with `select(Item)` and then gives it to the session to run. You will meet both, so it is good to be able to read both.

**In simple words:** the old way is asking the item shelf directly. The new way is writing an order and handing it to the counter, which is `db.session`. The goods are the same.

```python
# older style
old = Item.query.filter_by(status="Open").all()

# newer style
new = db.session.scalars(db.select(Item).filter_by(status="Open")).all()

print(len(old) == len(new))      # True
```

**What does `scalars` do?** `execute` returns rows, and each row is like a small tuple with one item in it. `scalars` takes the item out, so you get objects directly.

**Which one should you use in the viva?** The one in your project. If your code uses `select`, be ready for "why this style?". A good reason: "It is the current recommendation, and the same `select` works for joins and for async code."

## Sessions and transactions
### 134
What do add, flush, commit and rollback do?
> Changes don't go into the database at once. They are first collected in the session, like in a shopping basket. `add` puts something in. `commit` pays: now it is permanent. `rollback` empties the basket. `flush` is in between: the SQL is sent, so you already know the new ID, but it can still be undone.

```drawing
session-basket
```

**In simple words:** the session is a shopping basket. `add` puts something in it. `commit` is paying at the counter: now it is yours. `rollback` is leaving the basket and walking out. `flush` is letting the cashier scan the items before you pay: the prices are known, but nothing is final.

**"What if I add but don't commit?"** Everything looks fine during that request, and there is no error. When the request ends, the change is thrown away. This is the most common "it doesn't save" bug.

**Two exact things to remember:**

- It is `db.session.add(user)`, not `db.add(user)`. This slip is easily made.
- You need `add` only for *new* objects. For a changed one, `commit` is enough.

**One commit for several changes** is better than one after each, because then either all are saved or none.

```python
try:
    item = Item(name="Art Class", capacity=12)
    db.session.add(item)
    db.session.flush()          # item.id is now known, but not saved for good
    db.session.commit()         # permanent
except Exception:
    db.session.rollback()       # undo, so the session is usable again
    raise
```
You rarely call flush yourself. It is useful when you need the new ID before committing.

### 160
What is the difference between the database session and the Flask session?
> Two different things have the same name. `db.session` is a workbench for database changes, exists for one request, and never leaves the server. Flask's session is a small memory about one visitor, survives many requests, and travels in a cookie. If you read "session", first ask which one is meant.

**In simple words:** the word is the same, but one is a workshop table and the other is a visitor's badge. `db.session` is the table where changes are prepared before they are saved. `session` is the badge that says who the visitor is.

**You will see both in one booking route:**

1. `session.get("user_id")` answers "who is this?"
2. `db.session.add(booking)` prepares the change.
3. `db.session.commit()` saves it.

**How is the database connection closed?** You don't close it yourself. At the end of each request, Flask-SQLAlchemy removes the database session, and the connection goes back to be used again.

| | `db.session` | `session` |
|---|---|---|
| From | SQLAlchemy | Flask |
| Holds | Pending inserts, updates, deletes | `user_id`, role |
| Lives | On the server, during a request | In the browser's cookie, across requests |

### 382
How is the database connection closed?
> An open connection costs memory, so somebody has to close it. Flask-SQLAlchemy does this at the end of each request, without you. The connection isn't really closed, but goes back into a small stock (a pool), so that the next request can start faster. With plain sqlite3, you have to close it yourself.

**In simple words:** in a library with good staff, you leave the book on the table and somebody puts it back. Without staff, you must do it yourself.

**With plain `sqlite3`, the careful way looks like this:**

```python
import sqlite3

conn = sqlite3.connect(":memory:")
try:
    print(conn.execute("SELECT 1 + 1").fetchone()[0])     # 2
finally:
    conn.close()
```

**What happens if connections are never closed?** Each one uses memory and a file handle. With SQLite, a forgotten one can also keep the file locked, and you see `database is locked`.

**What is a pool?** Opening a connection takes time, so a few are kept open and lent out. Returning one to the pool is quicker than closing and opening again.

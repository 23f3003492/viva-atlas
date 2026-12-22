# SQLAlchemy models and queries | Work with tables as Python classes. | Database
@lesson
**An ORM is a translator.** A **class** is a table, an **attribute** is a column, and an **object** is a row.

**These are the example models used in every answer on this site.** `Item` is the main thing in your project, and `Booking` links a user to it.

```python models
from datetime import datetime
from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"
db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(10), default="user")          # admin / staff / user
    is_active = db.Column(db.Boolean, default=True)           # False = blocked
    created_at = db.Column(db.DateTime, default=datetime.now)
    last_login = db.Column(db.DateTime)
    bookings = db.relationship("Booking", back_populates="user")

class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(100))
    level = db.Column(db.String(10), default="Easy")          # Easy / Hard
    capacity = db.Column(db.Integer, default=0)
    status = db.Column(db.String(12), default="Pending")
    start_date = db.Column(db.Date)
    staff_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    staff = db.relationship("User")
    bookings = db.relationship("Booking", back_populates="item")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "location": self.location,
                "level": self.level, "capacity": self.capacity, "status": self.status,
                "start_date": self.start_date.isoformat() if self.start_date else None}

class Booking(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    item_id = db.Column(db.Integer, db.ForeignKey("item.id"), nullable=False)
    status = db.Column(db.String(12), default="Booked")       # Booked / Cancelled / Completed
    booked_at = db.Column(db.DateTime, default=datetime.now)
    user = db.relationship("User", back_populates="bookings")
    item = db.relationship("Item", back_populates="bookings")
```

**Saving takes three steps:** make or change the object, `db.session.add()` it, then `db.session.commit()`.

**Queries read left to right:** `Item.query` (start with items) `.filter_by(status="Open")` (only open ones) `.order_by(Item.name)` (sorted) `.all()` (give me the list).

**The admin is created by code,** not through the registration page:

```python
from werkzeug.security import generate_password_hash

def create_admin():
    if User.query.filter_by(role="admin").first() is None:
        db.session.add(User(name="Admin", email="admin@example.com", role="admin",
                            password_hash=generate_password_hash("change-me")))
        db.session.commit()

create_admin()
```
@end

## Models
### 299 33 307
What is an ORM, and why use it instead of raw SQL?
> Python knows objects, and the database knows rows. Without help, you would write SQL as text and take the results apart by hand. An ORM translates: a class is a table, an object is a row. It also keeps commands and values apart, which prevents SQL injection. But it hides the SQL, so a slow query is harder to notice.

```drawing
orm
```

**In simple words:** an ORM is a translator. You speak Python, the database speaks SQL, and the translator sits between them.

**What it translates:**

| In Python | In the database |
|---|---|
| Class | Table |
| Object | Row |
| Attribute | Column |
| `booking.user` | A second query or a join |

**Advantages to name:** less code, safety from SQL injection, relationships that work like normal attributes, and the same code for SQLite and PostgreSQL.

**Disadvantages to name** (examiners do ask for both sides): it is a bit slower than hand-written SQL, it can send many queries without you noticing, and very complex reports are sometimes clearer in plain SQL.

**A common mix-up:** SQLite is the database. SQLAlchemy is the ORM. Flask-SQLAlchemy is a small extension that connects SQLAlchemy to Flask and gives you `db`.

```python
open_items = Item.query.filter_by(status="Open").order_by(Item.name).all()
print([i.name for i in open_items])
```
```sql
SELECT * FROM item WHERE status = 'Open' ORDER BY name;
```
To see the SQL that it writes, set `app.config["SQLALCHEMY_ECHO"] = True`.

### 300
Explain one of your models line by line.
> A model is a description, not a program that runs from top to bottom. Each line answers a question about the table: what is it called, which columns does it have, what is allowed in them, and to which other tables does it belong? Read each line as an answer to one of these questions.

**In simple words:** a model is a form template. It says which boxes exist, what may be written in each, and which are required. Each object is one filled-in form.

**Column or relationship?** This is the point that confuses most students. A column really exists in the table. A relationship doesn't. If you open the database file, you see `user_id`, but you never see `user`. SQLAlchemy fetches the user when you ask for it.

**`db.ForeignKey("user.id")` is written in small letters** because it names the table and not the class. `db.relationship("Booking")` uses the class name. Mixing them up is a common error.

**With Flask-Security,** your class also inherits from `UserMixin` and `RoleMixin`. They add ready-made methods that the library expects, such as the check whether a user has a role. "Mixin" means a class that only adds abilities to another class.

**Prepare one model completely,** including why each column has its type, and what would break without `nullable=False`.

| Line | Meaning |
|---|---|
| `id = db.Column(db.Integer, primary_key=True)` | Unique number, filled in by the database |
| `db.String(120), unique=True` | Text, no two rows the same |
| `nullable=False` | A value is required |
| `default="user"` | Used when you give no value |
| `db.ForeignKey("user.id")` | Must match a row in the `user` table |
| `db.relationship("Booking")` | Not a column. Loads the linked objects |
W: `ForeignKey` uses the **table** name in lower case (`user.id`). `relationship` uses the **class** name (`"User"`).

### 305
What do add, flush, commit and rollback do?
> The session is a list of planned changes. `add` puts an object on the list. `flush` sends the changes to the database, so that you learn the new ID, but they can still be undone. `commit` makes them final. `rollback` tears up the list. If something isn't saved, a missing `commit` is the first suspect.

```drawing
session-basket
```

**In simple words:** `add` puts items into the shopping cart. `flush` lets the cashier scan them. `commit` is paying, and after that they are yours. `rollback` is leaving the cart and walking out.

**What if you forget to commit?** This is asked often. Your code continues without any error, and it may even show the new object. But when the request ends, the change is thrown away. After a refresh the record is gone.

**Why wait with the commit?** Sometimes two changes belong together, such as creating a booking and reducing the places. If you commit once at the end, either both are saved or neither is. That group is called a **transaction**.

**You don't need `add` for a change.** If you loaded an object with a query, the session already watches it. Change it and commit.

```python
item = Item(name="Art Fair", capacity=10)
db.session.add(item)
print(item.id)            # None
db.session.flush()
print(item.id)            # now it has an ID
db.session.rollback()     # nothing was saved
```
After an error in a commit, call `rollback()` before you use the session again.

### 404
What is a database migration? What does Flask-Migrate do?
> You add a column to a model, but the table in the file doesn't know about it. `create_all()` doesn't help, because it only makes tables that are missing completely. A migration is a small script that changes the existing table and keeps the data. Flask-Migrate finds the difference and writes this script for you.

```text
flask db init                       once: creates the folder
flask db migrate -m "add phone"     writes the script
flask db upgrade                    applies it
flask db downgrade                  goes one step back
```

**In simple words:** you renovate the house while people live in it, instead of tearing it down.

**The live question behind it:** "Add a field to the model." You do it, start the app and get *no such column*. In a small project you may delete the database file and create it again, if you have a script for the sample data. Say that on a real server you would use a migration.

**Always read the generated script.** If you rename a column, it may see "one removed, one added", and the data would be lost.

## Relationships
### 303
How do you build one-to-one, one-to-many and many-to-many relationships?
> Ask from both sides: how many? A user has many bookings, but a booking has one user, so the number of the user stands in the booking. If there may be only one on each side, you also make that number unique. If there are many on both sides, neither table has room for it, and a third table is needed.

```drawing
relationship-kinds
```

**In simple words:**

- **One-to-many:** one mother, many children. Each child remembers its mother, so the key is on the child.
- **One-to-one:** one person, one passport.
- **Many-to-many:** students and courses. Neither side can hold the key alone, so you need a list in between.

**What is `uselist`?** It is asked surprisingly often. By default, SQLAlchemy gives a list when the other side is "many". `uselist=False` says "there is only one, so give me the object itself". Without it you would write `user.profile[0]`.

**How to find the type in your own project:** say two sentences aloud. "One user can have many bookings. One booking has one user." One "many" means one-to-many. If both sentences say "many", you need a middle table.

**The link table is usually your most important one.** It holds the status, the date and the marks. That is why it is a full model and not only two columns.

```python
class Profile(db.Model):                        # one-to-one with User
    id = db.Column(db.Integer, primary_key=True)
    phone = db.Column(db.String(15))
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), unique=True)
    user = db.relationship("User", backref=db.backref("profile", uselist=False))

item_label = db.Table("item_label",             # many-to-many, with no extra data
    db.Column("item_id", db.ForeignKey("item.id"), primary_key=True),
    db.Column("label_id", db.ForeignKey("label.id"), primary_key=True))

class Label(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30))
    items = db.relationship("Item", secondary=item_label, backref="labels")
```
`uselist=False` makes `user.profile` one object instead of a list.

`Booking` is also many-to-many between users and items, but as a model, because it has a status and a date.

### 301 92
What is the difference between backref and back_populates?
> A relationship is a road between two classes, and you want to drive in both directions. With `backref`, you build it in one class, and the way back appears by itself. With `back_populates`, you write down both directions, and each names the other. The second is longer but easier to see.

**In simple words:** a friendship has two sides. With `backref` you tell one person, and the other is informed automatically. With `back_populates` you tell both yourself.

**The result is the same.** `user.bookings` gives the list, and `booking.user` gives the person. If you add a booking to one side, the other side changes too, even before you commit.

**Which one is better?** `backref` is shorter. `back_populates` is clearer, because anyone who reads the `User` class sees that it has bookings. The SQLAlchemy documentation now recommends the explicit version.

**A common error with `back_populates`:** the text must match the attribute's name on the other class. If one side says `back_populates="user"`, the other class must really have an attribute named `user`. Otherwise the app stops with an error about a missing property.

```python norun
# backref: one line, the other side appears by itself
class Booking(db.Model):
    user = db.relationship("User", backref="bookings")

# back_populates: both sides are written, and the names must match
class User(db.Model):
    bookings = db.relationship("Booking", back_populates="user")
class Booking(db.Model):
    user = db.relationship("User", back_populates="bookings")
```
F: Do they change the table? (No. Only the foreign key is a column. Both of these exist only in Python.)

### 302 309
What does cascade do in a relationship?
> What happens to the bookings when the user is deleted? `cascade` is the answer to that question. With "all, delete-orphan" they go too. It has nothing to do with the kind of relationship. That one says how many there are, and cascade says what happens to them.

**In simple words:** cascade means "what happens to one, happens to the others". If you throw away a folder, the papers in it go too.

**`"all, delete-orphan"` has two parts:**

- **all:** adding, deleting and other actions on the parent are passed to the children.
- **delete-orphan:** a child that is removed from its parent's list is deleted too, even when the parent stays.

**The question usually comes with your own data:** "If a course is deleted, what happens to its registered exams?" Open the model, show the setting, and say the result. If there is no cascade, say that too.

**Be careful with it.** One click on "Delete user" could remove years of bookings. For real records, switching the parent off is usually the better design.

```python norun
bookings = db.relationship("Booking", back_populates="user",
                           cascade="all, delete-orphan")
```
| | ORM cascade | Database `ON DELETE CASCADE` |
|---|---|---|
| Written in | `relationship(...)` | `ForeignKey(..., ondelete="CASCADE")` |
| Done by | SQLAlchemy, row by row | The database |
| Works for raw SQL | No | Yes |
W: Without a cascade, SQLAlchemy sets the children's foreign key to null. If that column is `nullable=False`, the delete fails.
F: Should deleting a user delete their history? (Usually not. Blocking the user keeps the records.)

## Queries
### 308
What is the difference between filter and filter_by?
> `filter_by` asks only one kind of question: is this equal to that? It is short and enough for many cases. As soon as you need "greater than", "contains", "or", or a column of another table, you need `filter`, where you write the complete condition.

**In simple words:** `filter_by` is a simple form with boxes: name equals this, status equals that. `filter` lets you write any sentence you like.

**The syntax is different, and mixing it up is the most common live-coding error:**

| | Write |
|---|---|
| `filter_by` | `filter_by(status="Open")`: one `=`, no class name |
| `filter` | `filter(Item.status == "Open")`: two `==`, with the class name |

**Which one should you use in the viva?** If the request has only "is equal to", use `filter_by`. As soon as you hear "more than", "starts with", "or", or a condition on another table, use `filter`.

**Several conditions** separated by commas mean AND: `filter(Item.level == "Hard", Item.capacity > 10)`. For OR you need `or_`, or the `|` sign with brackets around each side.

```python
from sqlalchemy import or_

a = Item.query.filter_by(status="Open").all()
b = Item.query.filter(Item.capacity >= 5).all()
c = Item.query.filter(or_(Item.location == "Delhi", Item.level == "Hard")).all()
```
W: `filter_by(status="Open")` has one equals sign. `filter(Item.status == "Open")` has two, and the class name.

### 314 315 256
What do all, first, one and get return? How do you handle a missing record?
> The four differ in what they promise. `all` always gives a list, even if it is empty. `first` gives one row or None. `one` insists on exactly one row and complains otherwise. `get` looks up the primary key. With `first` and `get`, always think of None, because the next line will use it as if it were an object.

**In simple words:** `.all()` brings the whole box, even if it is empty. `.first()` brings the top item or empty hands. `.one()` insists that there must be exactly one and complains otherwise. `get` goes straight to a shelf number.

**Until you add an ending, nothing has happened.** `Item.query.filter_by(status="Open")` is only a prepared question. The database is asked when you call `.all()`, `.first()`, `.count()`, or when you loop over it.

**`get` or `first`?** Use `get` when you have the primary key. Use `filter_by(...).first()` for anything else, such as an email.

**`get_or_404` is a shortcut:** it returns the object or answers with 404 by itself. The answer is then an HTML page unless you add an error handler that returns JSON.

```python
@app.route("/api/users/<int:user_id>")
def get_user(user_id):
    user = db.session.get(User, user_id)
    if user is None:
        return jsonify(message="User not found"), 404
    return jsonify(id=user.id, name=user.name)
```
| Ending | No rows | Several rows |
|---|---|---|
| `.all()` | `[]` | All of them |
| `.first()` | `None` | The first |
| `.one()` | Error | Error |
| `.one_or_none()` | `None` | Error |

Without the check, `user.name` on `None` raises an AttributeError, and the user sees a 500.

### 306
What is the difference between LIKE and ILIKE?
> People don't care about capital letters when they search, but a computer does. LIKE finds patterns, and % stands for any text. Depending on the database, "yoga" doesn't find "Yoga". ILIKE ignores the difference. SQLite doesn't know it, so SQLAlchemy compares both sides in small letters.

**In simple words:** the `%` is a wildcard that stands for "anything or nothing". So `"A%"` means "starts with A".

**"Staff whose name starts with A"** is a typical task. It is one line:

```python
starts_with_a = User.query.filter(User.role == "staff", User.name.ilike("a%")).all()
print([u.name for u in starts_with_a])
```

**The underscore** `_` is a second wildcard and stands for exactly one character.

**Is this safe from SQL injection?** Yes. The f-string only builds the search text, and SQLAlchemy still sends that text separately from the command.

**The limit:** it doesn't understand spelling mistakes. A search for "musik" finds nothing.

```python
word = "music"
found = Item.query.filter(Item.name.ilike(f"%{word}%")).all()
print([i.name for i in found])       # ['Music Night']
```
`"music%"` matches the start, `"%music"` the end, and `"%music%"` anywhere.

### 304 216 312
What are lazy and eager loading? What is the N+1 problem?
> You load 50 items and show the name of the owner for each. The first query brings the items. Then each .owner quietly starts another query, 50 more. That is the N+1 problem. Loading is lazy here: only when needed. With joinedload, you say beforehand that you need the owners, and everything comes in one go.

```drawing
n-plus-one
```

**In simple words:** you are cooking with ten recipes. Lazy means that you go to the shop for each ingredient when you need it. Eager means that you make one list and go once.

**Where N+1 gets its name:** 1 query for the list, plus N queries for the N rows. A page with 100 bookings can send 101 queries.

**You can see it:** set `SQLALCHEMY_ECHO` to `True`, open the page, and count the SELECT lines in the terminal.

**"Why did you write lazy='dynamic'?"** Many projects have this because it was in an example. It means that `user.bookings` isn't a list but a query, so you can add filters to it, such as `user.bookings.filter_by(status="Booked")`. With the normal setting you get a finished list. If you use it, know this reason. It is an older style and is not recommended for new code.

```python
from sqlalchemy.orm import joinedload

for b in Booking.query.all():                 # 1 query
    print(b.user.name)                        # more queries, as each new user is needed

quick = Booking.query.options(joinedload(Booking.user)).all()    # 1 query with a join
print([b.user.name for b in quick])           # no more queries
```
| Setting | When it loads |
|---|---|
| `lazy="select"` (default) | On first use |
| `joinedload` or `lazy="joined"` | With the parent, using a join |
| `selectinload` | With one extra query for all of them |

Lazy is fine for one record. Use eager loading when you loop over a list.

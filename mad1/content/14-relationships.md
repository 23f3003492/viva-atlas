# Relationships between models | Move from an item to its bookings with one dot. | Database
@lesson
**You need two things, and they do different jobs:**

1. **`db.ForeignKey`** is a real column in the database. It stores the number that points to another row.
2. **`db.relationship`** is a Python shortcut. It stores nothing. It lets you write `item.bookings` instead of a query.

```python
item = db.session.get(Item, 1)
for booking in item.bookings:          # shortcut one way
    print(booking.user.name)           # and the other way
```

**Three shapes:**

| Shape | Example | Where the foreign key goes |
|---|---|---|
| One-to-one | User and StaffProfile | Either side, with `unique=True` |
| One-to-many | One item, many bookings | On the "many" side: Booking |
| Many-to-many | Users and items | In a separate table: Booking |

**Trick for finding the foreign key:** ask "which side can have only one of the other?" A booking has only one item, so the booking holds `item_id`.

**`backref` vs `back_populates`** is an important question in MAD1. Both give you the shortcut in both directions. `backref` is written once and creates the other side for you. `back_populates` is written on both sides, so each class shows its own attributes.
@end

## Types of relationships
### 146
Explain one-to-one, one-to-many and many-to-many with your project.
> Relationships answer "how many on each side?" A user has one profile (one-to-one). An item has many bookings, but each booking belongs to one item (one-to-many). A user can book many items, and an item can be booked by many users (many-to-many). The last kind can't be stored directly and needs a table in between.

```drawing
relationship-kinds
```

**In simple words:** one person has one passport (one-to-one). One mother can have many children, but each child has one birth mother (one-to-many). Students and subjects: each student takes many, and each subject has many students (many-to-many).

**Find the type by asking twice.** "Can one item have many bookings?" Yes. "Can one booking have many items?" No. One yes and one no means one-to-many. Two times yes means many-to-many.

**Why does many-to-many need a third table?** A cell holds one value. If the user row had a column for items, a user with three items would need three values in it. So each pair gets its own row in a table between them.

**Say it with your tables.** "In my project, users and items are many-to-many, and Booking sits in between."

The foreign key makes the link in the database, and `relationship()` lets me use it in Python.

```python
item = db.session.get(Item, 1)
item.bookings            # list: one-to-many
item.bookings[0].user    # single object: the other direction
```

| Project | One-to-many | Many-to-many, and the table between |
|---|---|---|
| Parking | Lot → spots | Users and spots, through Reservation |
| Hospital | Doctor → appointments | Doctors and patients, through Appointment |
| Placement | Company → drives | Students and drives, through Application |
| Quiz | Quiz → questions | Users and quizzes, through Score |

### 144
How do you create a many-to-many relationship?
> A student takes many courses, and a course has many students. Where would you write this down? A column holds only one value, so neither table has room for it. The solution is a third table with one row for each pair: this student, this course. If the pair has facts of its own, such as a date, it becomes a full model.

**In simple words:** think of a guest list for many parties. You don't write all the guests on the party's card, and you don't write all the parties on the guest's card. You keep a separate list with one line for each "this guest, that party".

**Choose between the two ways:**

- **`db.Table`** when the line says only "these two belong together", such as an item and its tags.
- **A model class** when the line has something more to say: a date, a status, a mark.

**What `secondary` does:** it tells SQLAlchemy which table is in the middle. Then `item.tags.append(tag)` adds the line by itself, and you never touch the middle table.

```python models
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite://"
db = SQLAlchemy(app)

item_tag = db.Table("item_tag",
    db.Column("item_id", db.ForeignKey("item.id"), primary_key=True),
    db.Column("tag_id", db.ForeignKey("tag.id"), primary_key=True))

class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    tags = db.relationship("Tag", secondary=item_tag, backref="items")

class Tag(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30))
```
T: Booking is a full model and not a plain `db.Table`, because it has its own status and date.

### 145
What does uselist=False do?
> SQLAlchemy can't know that a user has only one profile, so it always gives you a list. uselist=False says "there is at most one, give me the object itself". This changes only what Python shows you. The database would still accept a second profile, unless the foreign key is also unique.

**In simple words:** normally SQLAlchemy gives you a bag, because there might be many. With `uselist=False` you say "there is only ever one, so give me the thing itself and not a bag with one thing in it".

**The difference when you use it:**

- Without: `user.profile[0].phone`
- With: `user.profile.phone`

**If there is no profile yet,** you get None and not an empty list. So check before reading: `{% if user.profile %}`.

**Do you always need it?** Only on the side that would otherwise be a list. The side with the foreign key gives one object anyway.

```python models
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite://"
db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    profile = db.relationship("StaffProfile", back_populates="user", uselist=False)

class StaffProfile(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    phone = db.Column(db.String(15))
    user_id = db.Column(db.ForeignKey("user.id"), unique=True, nullable=False)
    user = db.relationship("User", back_populates="profile")
```
W: `uselist=False` only changes Python's behaviour. `unique=True` on the foreign key is what stops a second profile in the database.

### 384
Why do you sometimes write foreign_keys inside db.relationship? ~code
> A booking has two links to the user table: who booked it, and who approved it. If you now write a relationship to User, SQLAlchemy doesn't know which of the two columns you mean, and stops with an error. `foreign_keys` answers that question. With a single link there is nothing to choose, so you don't need it.

**In simple words:** a letter has two addresses on it, the sender and the receiver, and both are people. If someone says "bring it to the person on the letter", you have to ask which one.

```python
class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(200))
    sender_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    receiver_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    sender = db.relationship("User", foreign_keys=[sender_id])
    receiver = db.relationship("User", foreign_keys=[receiver_id])
```

**Without it,** the app fails when the models are first used, with `AmbiguousForeignKeysError`.

**Do you need both `ForeignKey` and `relationship`?** They do different jobs. `ForeignKey` is a real column that stores the number. `relationship` stores nothing, and lets you write `message.sender.name`. You could work with only the first, but you would write a query each time.

## backref and back_populates
### 141 157
What is the difference between backref and back_populates?
> You want to go in both directions: from an item to its bookings, and from a booking to its item. `backref` is written on one side, and the other direction appears by itself. `back_populates` is written on both sides, and each names the other. The result is the same, but in the second way you can see it in both classes.

**In simple words:** two neighbours want to be able to visit each other. With `backref`, one of them builds a path that works in both directions. With `back_populates`, each builds their own half, and they agree where the halves meet.

**What you see when you read the code:**

- With `backref`, the Booking class has no line for `item`. Someone reading it wonders where `booking.item` comes from. It was created from the other class.
- With `back_populates`, both classes show it. That is more typing, but nothing is hidden.

**Which is better?** SQLAlchemy's own documentation recommends `back_populates`, because it is explicit. Both are correct, so defend the one you used.

**If you use neither,** two separate relationships don't know about each other. You add a booking to `item.bookings`, and `booking.item` stays empty until the data is loaded again.

```python norun
# backref: one line, the other side appears by itself
class Item(db.Model):
    bookings = db.relationship("Booking", backref="item")

# back_populates: both sides are written out
class Item(db.Model):
    bookings = db.relationship("Booking", back_populates="item")
class Booking(db.Model):
    item = db.relationship("Item", back_populates="bookings")
```
After either one, `item.bookings` and `booking.item` both work, and changing one side updates the other in memory.

The database is **identical** in both cases. Only the Python code differs.
W: With `back_populates` each side names the attribute on the *other* class. A mismatch raises an error when the models are first used.

### 140
What does backref=db.backref('item', lazy=True) mean?
> This line sits in Item, but it creates something in Booking: the attribute .item. The function `db.backref` is there only because you want to give this new attribute its own settings. So the lazy inside the brackets is about booking.item, and a lazy outside is about item.bookings.

**In simple words:** the quotes version, `backref="item"`, says "make the way back, with normal settings". The function version, `db.backref("item", lazy=True)`, says "make the way back, and here are its settings".

**Take one line apart:** `bookings = db.relationship("Booking", backref=db.backref("item", lazy=True), lazy=True)`

- `"Booking"`: the class on the other side.
- `backref=...`: gives every booking an `.item`.
- the inner `lazy=True`: how `booking.item` loads.
- the outer `lazy=True`: how `item.bookings` loads.

**Since `lazy=True` is the default,** writing it changes nothing. If you copied the line, know that it could be left out.

```python norun
bookings = db.relationship("Booking",
                           backref=db.backref("item", lazy="joined"),
                           lazy="select")
```
Here `item.bookings` loads when you access it, while `booking.item` is loaded together with the booking.

## Loading
### 142 138
What is lazy loading? What are the lazy options?
> When you load an item, should its 300 bookings come along? Often you don't need them. So SQLAlchemy waits and fetches them only when you touch item.bookings. That is lazy loading. It becomes a problem in a loop: for 50 items it asks the database 50 more times. Then it is better to load everything together (eager).

```drawing
n-plus-one
```

**In simple words:** lazy loading is getting a book from the shelf only when you need it. Eager loading is taking the whole pile to your desk at the start. The first is good if you may not need them, and the second is good if you will need them all.

**When is the query really run?**

```text
item = db.session.get(Item, 1)     → one query, for the item only
print(item.name)                   → no query
print(item.bookings)               → second query, now
print(item.bookings)               → no query, already loaded
```

**Does `lazy=True` mean "loads slowly"?** No. It means "loads later". It is the same as `lazy="select"`, because a separate SELECT runs when you first use it.

**When should you worry about it?** When you loop over many rows and use a relationship inside the loop.

| Option | When it loads | Result |
|---|---|---|
| `lazy=True` or `"select"` (default) | On first access, a separate query | List |
| `"joined"` | With the parent, using a JOIN | List |
| `"subquery"` | With the parent, using a second query | List |
| `"selectin"` | With the parents, one extra query with IN | List |
| `"dynamic"` | Never by itself; gives a query to filter | Query |

**The N+1 problem:** listing 50 items and printing `item.staff.name` runs 1 query for the items and up to 50 more for the staff. Eager loading fixes it:

```python
from sqlalchemy.orm import joinedload
items = Item.query.options(joinedload(Item.staff)).all()
```
W: `lazy="dynamic"` works only on the "many" side and is now marked as legacy.
F: How would you see how many queries run? (Set `SQLALCHEMY_ECHO = True`.)

### 139
What is the difference between lazy and cascade?
> The two settings stand next to each other but answer different questions. `lazy`: when are the related rows loaded? That is about reading. `cascade`: what happens to them if the parent is deleted? That is about changing. You can choose each one freely.

**In simple words:** `lazy` is about *when you look*. `cascade` is about *what else happens when you act*.

**Compare them on the same item:**

- You open `item.bookings`. The `lazy` setting decides whether a query runs now or already ran. Nothing in the database changes.
- You delete the item. The `cascade` setting decides whether its bookings are deleted too, or stay behind.

**A mix-up to avoid:** `lazy` never deletes anything, and `cascade` never makes a page faster.

```python norun
bookings = db.relationship("Booking", back_populates="item",
                           lazy="select",                    # reading
                           cascade="all, delete-orphan")     # saving and deleting
```

## Deleting
### 143 158
What happens to child records when you delete the parent?
> You delete an item, but its bookings still point to it. What should happen to them? They could stay behind with an empty link, be deleted too, or prevent the deletion. SQLAlchemy does the first by default. With cascade you choose the second. If the bookings are history that you want to keep, don't delete the item at all, but mark it as inactive.

```drawing
delete-parent
```

**In simple words:** if a school closes one class, what happens to the class's students? They could be left without a class (NULL), be removed as well (cascade), or the school could refuse to close it while students are in it (restrict).

**Decide with one question: does the child make sense without the parent?**

- A question without its quiz makes no sense → cascade.
- A booking without its item is still part of a person's history → don't cascade, close the item instead.

**What you should be able to show:** the exact line in the models file, and then a demonstration. Prepare a test item with two bookings, delete it, and show what is left in the table.

| | ORM cascade | Database `ON DELETE CASCADE` |
|---|---|---|
| Written in | `relationship(cascade=...)` | `db.ForeignKey(..., ondelete="CASCADE")` |
| Done by | SQLAlchemy | The database |
| Works with raw SQL deletes | No | Yes |
| SQLite | Works | Needs `PRAGMA foreign_keys = ON` |

`delete-orphan` also deletes a booking that is removed from `item.bookings`.
T: Deleting an item that has bookings would also remove users' history. Marking it Closed keeps the records. Saying this shows that you thought about the data and not only the code.

### 383
What does cascade="all, delete-orphan" mean?
> It is two rules in one line. "all" means that what happens to the parent also happens to its children, so they are deleted together with it. "delete-orphan" goes further: a child that you take out of the parent's list has no parent any more, an orphan, and is deleted too.

**In simple words:** a folder and the papers in it. *All*: throw the folder away, and the papers go with it. *Delete-orphan*: take one paper out of the folder and put it nowhere, and it goes into the bin too, because a paper without a folder has no use.

**See both on one example,** a quiz with its questions:

| Action | Without cascade | `"all, delete"` | `"all, delete-orphan"` |
|---|---|---|---|
| Delete the quiz | Questions lose their quiz, or an error | Questions deleted | Questions deleted |
| `quiz.questions.remove(q)` | `q` stays, with no quiz | `q` stays, with no quiz | `q` deleted |

**Where is it written?** On the parent's side:

```python norun
questions = db.relationship("Question", back_populates="quiz", cascade="all, delete-orphan")
```

**What does "all" contain?** save-update, merge, refresh-expire, expunge and delete. It doesn't contain delete-orphan, so that has to be added.

**Is it always a good idea?** Only if the child makes no sense alone. For bookings, which are a person's history, it would quietly delete records that you may need.
W: This is one of the most important questions, and examiners ask it by pointing at the line. If it is in your models file, know both words.
F: Does it also work when you delete with raw SQL? (No. SQLAlchemy does it. The database needs its own ON DELETE CASCADE.)

# Database design | Decide what to store, and how the tables connect. | Database
@lesson
**A table is like a spreadsheet sheet.** Each column is a fact you store, each row is one item. A relational database is several tables that point at each other.

**How to go from a problem statement to tables:**

1. **Underline the nouns.** "A *user* books an *item*, managed by *staff*." Nouns become tables or roles.
2. **List the facts about each noun.** Item: name, location, category, capacity, dates.
3. **Find the links.** One staff member manages many items. One user books many items, and one item is booked by many users.
4. **A many-to-many link needs its own table.** That is why `Booking` exists. It holds a user's ID, an item's ID, and facts about that booking, such as its date and status.

**A typical set of tables** (your main table will have its own name, such as Quiz, ParkingLot or Drive):

```text
User                 Item                    Booking
----                 ----                    -------
id        (PK)       id          (PK)        id        (PK)
name                 name                    user_id   (FK -> User.id)
email     (unique)   location                item_id   (FK -> Item.id)
password_hash        category                status
role                 capacity                booked_at
is_approved          status
is_blacklisted       start_date, end_date
                     staff_id    (FK -> User.id)
```

- **Primary key (PK):** the row's own unique number.
- **Foreign key (FK):** another row's number, used to point at it.

**Learn to draw this in under two minutes for your own app.** Examiners often ask for it, and most relationship questions become easy once it is on the screen.
@end

## Choosing and drawing
### 126
Why SQLite? How does it differ from MySQL and MongoDB?
> These databases answer different needs. SQLite is a single file and needs no installation, so it suits learning and small apps. MySQL and PostgreSQL are separate programs that serve many users at the same time. MongoDB doesn't use tables at all, but flexible documents. If your data consists of things with clear links between them, tables fit best.

**In simple words:** SQLite is a notebook in your bag: always there, no setup, good for one person. MySQL and PostgreSQL are a library with staff: more work to run, but many people can use it at once. MongoDB is a box of index cards, where each card can look different.

**Three reasons that fit a course project:** Python includes SQLite, the whole database is one file that you can submit or delete, and it understands normal SQL, so what you learn is useful elsewhere.

**Its real limit** is writing. Many people can read at the same time, but only one can write at a time. For a few users you never notice it.

**What would change if you moved to PostgreSQL?** The database address, the driver package, and moving the data. Your models and most queries stay the same, because of the ORM.

| | SQLite | MySQL / PostgreSQL | MongoDB |
|---|---|---|---|
| Runs as | A file inside your app | A separate server | A separate server |
| Data | Tables | Tables | JSON-like documents |
| Many writers at once | One at a time | Yes | Yes |
| Good for | Local and small apps | Large multi-user apps | Data without a fixed shape |
F: When would you move away from SQLite? (When many users write at the same time, or when several servers need the same database.)

### 322
Draw the ER diagram of your application. ~demo
> An ER diagram is a map of your data. Each box is a kind of thing (user, item), and each line is a connection. The important part is the end of the line: does one thing connect to one or to many? If both sides are "many", you need a table in between, and in most projects this is the booking.

```drawing
er-booking
```

**In simple words:** an ER diagram is a map of your data. The boxes are the things, and the lines say how they are connected.

**Draw it live in four steps:**

1. Write the names of the tables as boxes.
2. Put the primary key in each box, and only the important columns.
3. For each pair of boxes, ask "can one of these have many of those?" Ask in both directions.
4. Draw the line, with the many side (the crow's foot) where the foreign key is.

**If your drawing gets a many-to-many line,** that is a sign that a table is missing in the middle. Draw it, and the line becomes two one-to-many lines.

```text
User         1 ----< Booking >---- 1 Item
User (staff) 1 ----------------------< Item
```
`<` marks the "many" side, and the foreign key always sits on that side.

**Say each line in both directions:** "One user can have many bookings. Each booking belongs to exactly one user."

Mention which links are optional. A new item may have nobody assigned yet, so `staff_id` can be empty, but a booking must have both a user and an item.
T: In a hospital app the middle table is Appointment, in a quiz app it is Score, in a placement app it is Application. The shape is the same.

### 323 339
Explain your database schema.
> A schema isn't invented, it is found in the problem statement. The nouns become tables (user, item). The facts about them become columns (name, capacity). An action that connects two things (a user books an item) becomes a table too. The last step is rules, so that nonsense can't be stored.

**In simple words:** don't read out the columns. Tell the story of why each table exists.

**A structure that takes two minutes:**

1. **Who:** "The users table holds everyone who can log in, with a role."
2. **What:** "The items table holds the main thing of the app."
3. **The link:** "The bookings table says which user took which item, when, and in what state."
4. **The rules:** "Email is unique. A booking can't exist without a user and an item."

**Expect the examiner to open the models file and point.** For each column, know the type, why it can or can't be empty, and what the default is.

For each table, say three things: what one row represents, its keys, and the rule it protects.

- `User.email` is unique → one account per email.
- `Booking.user_id` and `item_id` can't be empty → no booking without a user and an item.
- `Item.status` → only an Open item can be booked.
W: Say "a row in Booking is one user's place in one item", not "Booking is the booking table".
F: Why is this a separate table and not a column? (Because one user can have many of them, and each has its own status and date.)

### 117
Should admin, staff and users share one table?
> All of them log in with an email and a password, so it makes sense to keep them in one table, with a column that says which role they have. With three tables, you would have to search three times at every login. Only if a role has many extra facts do these get a table of their own, linked to the user.

**In simple words:** all people in a school have a name and an ID card, whether they are students, teachers or the principal. So one register of people makes sense, with a column that says what each one is.

**Test your own case:** write down the columns each role needs. If most are the same, use one table. If one role has five extra fields that are empty for everybody else, move those five into a profile table.

**A question that follows is "what if one person has two roles?"** One role column can hold only one. You would then make a separate roles table and link them many-to-many.

| One table + role | Separate tables |
|---|---|
| One login query | Must check several tables at login |
| Some columns empty for some roles | No empty columns |
| Basic to add a role | New table for each role |

The common middle path is `User` for login plus `StaffProfile` for staff-only details.

### 123
What is normalization? Explain 1NF, 2NF and 3NF.
> If a teacher's phone number stands in 40 rows, you must change it 40 times, and once you will forget one. Then the data contradicts itself. Normalization means arranging tables so that each fact is stored only once. The normal forms are three checks on the way there: one value per cell, no fact about only part of the key, no fact about something other than the key.

```drawing
normalization
```

**In simple words:** write each fact in one place only. If a phone number is written on ten pages, then a change means ten corrections, and one page will be forgotten.

**The same table, improved step by step.** Start with a bad one:

| booking | user | items | item_staff | staff_phone |
|---|---|---|---|---|
| 1 | Asha | Art, Music | Ravi | 98… |

- **1NF:** "Art, Music" is two values in one cell. Make two rows.
- **2NF:** the item's details don't depend on who booked it. Move them to an items table.
- **3NF:** the phone belongs to Ravi, not to the item. Move it to the staff table.

**A sentence to remember:** every column depends on the key, the whole key, and nothing but the key.

**"Which normal form are your tables in?"** Take one table and check: single values, a single `id` as the key (so 2NF is automatic), and no column that is really a fact about another table.

| Form | Problem | Fix |
|---|---|---|
| 1NF | `items = "Python Workshop, Music Night"` in a user row | One booking row per item |
| 2NF | Key is (user_id, item_id) and the table stores item_name | Move item_name to Item |
| 3NF | Item stores staff_id **and** staff_phone | Keep staff_phone with the staff member |

Why it matters: if the staff phone is copied into 10 items, changing it means 10 updates, and missing one gives wrong data.
F: Is more normalization always better? (No. It means more joins, so some data is repeated on purpose for speed or history, such as the price at the time of booking.)

## Keys and rules
### 121
Explain primary, foreign, unique and composite keys.
> A key answers the question "which row do you mean?" The primary key names each row of a table. A foreign key is a copy of such a name in another table, so that it can point there. Unique means that a value may appear only once. A composite key uses two columns together, because neither is enough alone.

**In simple words:** a primary key is your roll number. A foreign key is your roll number written in the library's register: it points back to you. A unique key is your email: also different for everyone, but not the official number. A composite key is "class plus roll number", where only both together identify one person.

**Primary key or unique: what is the difference?** A table has only one primary key and it is never empty. It can have several unique columns, and most databases allow them to be empty.

**Why use a number as the primary key, and not the email?** People change their email. If other tables pointed to it, every one of them would need an update. An `id` never needs to change.

| Key | Example | Can be empty |
|---|---|---|
| Primary | `Item.id` | No |
| Foreign | `Booking.item_id` | Yes, if you allow it |
| Unique | `User.email` | Yes, unless NOT NULL |
| Composite | `(user_id, item_id)` | No, when used as primary key |

### 55 116
How do primary and foreign keys connect two tables?
> Tables are separate, so how does a booking know its user? It writes down the user's number. That number is the primary key in the user table and is called a foreign key in the booking table. One user can stand in many bookings, but each booking names exactly one user.

```drawing
keys
```

**In simple words:** a library doesn't write your full address on every borrowed book. It writes your card number, and looks up the rest when needed.

**Follow the numbers:**

| user.id | name |
|---|---|
| 3 | Asha |

| booking.id | user_id | item_id |
|---|---|---|
| 11 | 3 | 7 |

Booking 11 says "user 3". Look up 3 in the user table, and you find Asha. A JOIN does this lookup for all rows at once.

**Which table gets the foreign key?** The one that can have only one of the other. A booking has one user, so the booking holds `user_id`. A user can have many bookings, so there is no single number to store on the user's side.

```sql
SELECT booking.id, item.name
FROM booking
JOIN item ON booking.item_id = item.id;
```
If the reference points to an item that doesn't exist, a database that enforces foreign keys rejects the insert.
W: SQLite does **not** enforce foreign keys unless you run `PRAGMA foreign_keys = ON` for each connection. This is a favourite Level 2 question.

### 122
What are UNIQUE, NOT NULL and CHECK constraints?
> Your Python code checks the input, but code has gaps, and somebody may also write to the database directly. Constraints are rules that the database itself refuses to break: no duplicates (UNIQUE), no empty value (NOT NULL), only sensible values (CHECK). They are the last line of defence.

**In simple words:** your Python checks are the guard at the gate. Constraints are the lock on the door. If the guard is asleep, the lock still works.

**Match the rule to the sentence:**

- "Every user must have a name" → NOT NULL
- "No two users share an email" → UNIQUE
- "Capacity can't be negative" → CHECK
- "A booking must belong to a real user" → FOREIGN KEY

**What happens when one is broken?** The commit fails with an `IntegrityError`. If you don't catch it, the user sees a 500. So check first in Python for a friendly message, and keep the constraint for safety.

```sql norun
CREATE TABLE item_demo (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  capacity INTEGER CHECK (capacity >= 0)
);
INSERT INTO item_demo (name, capacity) VALUES ('Music Night', -5);  -- fails: CHECK
INSERT INTO item_demo (capacity) VALUES (10);                  -- fails: NOT NULL
```
In SQLAlchemy: `nullable=False`, `unique=True` and `db.CheckConstraint("capacity >= 0")`.

A constraint is the last line of defence: it holds even when your Python check has a bug.

### 119
What are the ACID properties?
> A booking may need two changes: save the booking, and reduce the free places. What if the power fails between them? ACID is a promise about this. Either both happen or none (A). The rules are never broken (C). Others don't see half-finished work (I). What is saved stays saved (D).

**In simple words:** take a bank transfer: 100 leaves one account and arrives in another. ACID is the promise that this can't go half wrong.

- **Atomicity:** both steps happen, or neither. Money never disappears between them.
- **Consistency:** rules such as "no negative balance" are true before and after.
- **Isolation:** another transfer at the same time doesn't see your unfinished state.
- **Durability:** after "transfer complete", a power cut doesn't undo it.

**What is a transaction?** A group of changes that is treated as one. In SQLAlchemy it begins by itself with the first query or change, and ends with `commit()` or `rollback()`.

Take a booking that makes two changes, adding a row and reducing the places left:

- **Atomicity:** if the second fails, the first is undone.
- **Consistency:** the places left never go below 0.
- **Isolation:** two users booking together don't see each other's half-finished work.
- **Durability:** after "Booked!", a power cut does not lose it.

In code this is `db.session.commit()` on success and `db.session.rollback()` on failure.

### 375
What are super, candidate and alternate keys?
> Several columns could identify a person: the ID, the email, or the ID and the name together. Every combination that works is a super key. Without unnecessary columns, it is a candidate key. You choose one of the candidates as the primary key, and the others are the alternates.

**In simple words:** how can you identify one student in your college? By roll number. By email. By roll number and name together, although the name adds nothing.

| Set of columns in User | Super key? | Candidate key? |
|---|---|---|
| `id` | Yes | Yes, chosen as the primary key |
| `email` | Yes | Yes, so it is an alternate key |
| `id, name` | Yes | No, `name` isn't needed |
| `name` | No, two people can share it | No |

**A way to remember the order:** all candidate keys are super keys, and one candidate becomes the primary key.

**How do you create an alternate key in the code?** With `unique=True` and `nullable=False` on the column.

### 376
How do you make two columns unique together? ~code
> Asha may book many items, and an item may be booked by many people. But Asha shouldn't book the same item twice. So neither column alone must be unique, only the pair. A UniqueConstraint over both columns says exactly this. The database enforces it even if two requests arrive in the same moment.

**In simple words:** many people can be called Asha, and many people can live in flat 12. But there should be only one "Asha in flat 12".

```python
class Registration(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    item_id = db.Column(db.Integer, db.ForeignKey("item.id"), nullable=False)
    __table_args__ = (
        db.UniqueConstraint("user_id", "item_id", name="one_per_user"),
    )
```

**Compare with `unique=True` on each column:** that would mean a user can have only one registration in total, and an item only one user. That is far too strict.

**The comma after the bracket is needed.** `__table_args__` must be a tuple, and with one element, the comma is what makes it a tuple.
W: If cancelled rows stay in the table, this rule also stops the user from booking again. Then change the old row's status back, or check for an *active* booking in the route.

### 428
What is a primary key?
> Two users can have the same name, so a name can't tell them apart. A primary key is a column whose only job is to identify the row: never empty and never the same twice. Usually it is a number that the database counts up. Other tables use it when they want to point to this row.

```python
new_item = Item(name="Poetry", location="Pune", capacity=10, status="Open", category="Basic")
db.session.add(new_item)
db.session.flush()
print(new_item.id is not None)        # True: the database has given it a number
db.session.rollback()
```

**In simple words:** the roll number of a student. Two students can have the same name, but never the same number.

**Why not use the email address?** It is unique too, but people change it. Then every table that points to it would have to change.

**Can it consist of two columns?** Yes, that is a composite key, such as student and course together.

F: What is the difference from a unique column? (A table has only one primary key, and it can't be empty. There can be several unique columns, and they may be empty.) | Is a deleted id used again? (Usually not. Don't rely on numbers without gaps.)

### 429
What is a trigger? What is a database view?
> Both live inside the database. A trigger is an automatic reaction: "whenever a booking is deleted, write a line into the log". Nobody has to call it. A view is a saved question: you give a long query a name and then use it like a table. It stores no data, but looks it up each time.

```sql
CREATE VIEW open_items AS
SELECT id, name FROM item WHERE status = 'Open';

SELECT * FROM open_items;
```

**In simple words:** a trigger is a light with a motion sensor. A view is a window that always shows the same part of the garden.

**Did you need them?** Usually not in this project. The rules are in the Flask code, where they are easier to find and test.

**A use for a trigger:** writing every change of a price into a history table.

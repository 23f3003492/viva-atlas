# Database design and SQL | Tables, keys, rules and joins. | Database
@lesson
**A database is a set of connected tables.** Each table holds one kind of thing, each row is one of them, and each column is one fact about it.

**Start from sentences.** "A *user* makes a *booking* for an *item*" gives three tables. The nouns become tables, and the links become keys.

- **Primary key:** identifies one row. Usually `id`.
- **Foreign key:** stores another table's primary key. It is the link.

```text
user                 booking                    item
----                 -------                    ----
id  (PK)  <-------   user_id (FK)
name                 item_id (FK)   ------->    id  (PK)
email (unique)       status                     name
role                 id (PK)                    capacity
```

`booking` sits in the middle, because one user can book many items and one item can be booked by many users.

**Let the database guard the data too.** Checks in Python can be forgotten in one route. A rule in the table always holds:

- `NOT NULL`: a value is required
- `UNIQUE`: no duplicates
- `CHECK`: a condition, such as `capacity >= 0`
- `FOREIGN KEY`: the linked row must exist

**Reading data in SQL has one basic shape:**

```sql
SELECT name, capacity
FROM item
WHERE status = 'Open'
ORDER BY name;
```
@end

## Design
### 285
Draw your database schema and follow one action through it. ~demo
> A schema is easier to understand as a story than as a list. A user books an item. What changes in the database? No user and no item. Only one new row appears in the table between them, with two numbers: who and what. If you can tell this for one action, you understand your schema.

```drawing
er-booking
```

**In simple words:** a schema is the floor plan of your data. It shows the rooms (tables) and the doors between them (foreign keys).

**How to explain it when asked:** begin with the middle table, because it holds the story. "A booking belongs to one user and to one item. So a user has many bookings, and an item has many bookings."

**Then name one rule for each table:** "The email is unique. The status can only be one of these three. The same user can't book the same item twice."

**What examiners do next:** they open `models.py` and ask you to show the arrows from your drawing in the code. So know where each `ForeignKey` is.

**Prepare the "why" of each table.** If someone asks why a table exists, the answer should be a feature: "Without this table I couldn't show a user's history."

Practise drawing your own tables on paper with:

1. Every table and its primary key
2. An arrow from each foreign key to the table it points to
3. "1" and "many" at the two ends

Then follow one action: "Asha books Music Night" adds one row to `booking`: `user_id = 3, item_id = 2, status = 'Booked'`.
F: Why not store the user's name in the booking? (If the name changes, the copies are wrong. The ID always leads to the current name.)

### 289
What are primary, foreign and composite keys?
> Keys are how rows find each other. The primary key is a row's own name, unique and never empty. A foreign key is the name of another row that is written down here. A composite key is a name made of two parts, for the case that only both together are unique, such as this user and this item.

```drawing
keys
```

**In simple words:** the primary key is your roll number, because it belongs to only one student. A foreign key is that roll number written in the library's register. It isn't the library's own number. It points to you.

**What a foreign key prevents:** a booking for user 99 when there is no user 99. In SQLite this check is off unless you turn it on with `PRAGMA foreign_keys = ON` for each connection. Many students don't know this, so it is a good detail to mention.

**Primary key or unique?** Both forbid repeats. A table has one primary key, and it can't be empty. It can have several unique columns, and those may be empty.

**Could the email be the primary key?** It is possible, because it is unique. But people change their email, and then every row that points to it must change as well. A number that never changes is safer.

```sql
CREATE TABLE enrolment (
    user_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, item_id)
);
```
Here the same user can't be linked to the same item twice.
F: Can a table have two primary keys? (No. It has one, which may be made of several columns.) | Can a foreign key be null? (Yes, if the column allows it. For example, an item with no staff yet.)

### 284
Why did you choose SQLite? When would you change it?
> SQLite is a library that writes into a single file. There is no server to install, so your project runs on any laptop. The weak point is writing: only one can write at a time, and the others wait. For a class project, nobody notices. With hundreds of people at once, you need a database server such as PostgreSQL.

**In simple words:** SQLite is a notebook in your drawer: always there, no setup, but one person writes at a time. PostgreSQL is an office with clerks: more work to set up, but many people are served at once.

**Where is it?** It is one file, usually in the `instance` folder. Be ready to show it, and to open it with a viewer to prove that a new booking was really saved.

**What isn't true:** "SQLite is only for testing." It is used in phones and browsers everywhere. It just isn't made for many users writing to one server.

**What about MongoDB?** It stores documents instead of tables. Your data has clear relations, such as users, items and bookings, so a relational database fits better. The project document usually asks for SQLite anyway.

| | SQLite | PostgreSQL |
|---|---|---|
| Runs as | A file | A separate server |
| Writes at the same time | One | Many |
| Best for | Small apps, tests | Real traffic |

### 290
What is normalisation?
> If the same fact stands in two places, sooner or later the two will differ, and nobody knows which one is right. Normalising means giving each fact exactly one home and pointing to it from everywhere else. The price is that you have to put the parts together again when reading, with a join.

```drawing
normalization
```

**In simple words:** write each fact in one place only. If a phone number is written in five notebooks, one of them will be wrong some day.

**The three problems it solves:**

- **Update:** you change the location in one row and forget the others.
- **Insert:** you can't save a new item, because nobody has booked it yet.
- **Delete:** you delete the last booking, and the item's details disappear with it.

**How to check your own tables:** for each column, ask "does this describe the row's own thing?" In the booking table, the booking date does. The user's phone number doesn't. It describes the user.

**Don't overdo it.** More tables mean more joins. For most projects, third normal form is enough.

- **1NF:** one value per cell, no lists
- **2NF:** no column depends on only part of a composite key
- **3NF:** no column depends on another non-key column

T: If every booking stored the item's name and location, renaming the item would mean changing hundreds of rows. Storing only `item_id` means changing one.
F: When would you keep a copy on purpose? (When history must not change, such as the price paid at the time of booking.)

### 291
What is BCNF?
> The basic idea is simple: if knowing A always tells you B, then A should be the key of a table. BCNF demands this without exception. If a column that isn't a key decides another one, for example a teacher always decides the subject, then this fact is hidden in the wrong table and gets one of its own.

**In simple words:** in BCNF, only something that identifies a whole row may decide anything else. No other column may secretly be in charge.

**How it differs from 3NF:** 3NF allows one exception, when the decided column is itself part of a key. BCNF doesn't allow even that. In practice, most tables that are in 3NF are also in BCNF.

**What a short answer sounds like:** "My tables have a single-number primary key, and every other column depends only on it, so they are in BCNF." Check that this is true for your own tables before you say it.

T: In a table (student, course, teacher) where each teacher teaches one course, `teacher` decides `course`, but it isn't a key. Split it into (teacher, course) and (student, teacher).

### 292
When would you use an enum instead of plain text?
> A status can be Open, Closed or Cancelled, and nothing else. With normal text, "Opne" is accepted too, and that record then disappears from all lists. An enum is a list of allowed values, and everything else is refused. The price is that a new value needs a change to the structure.

**In simple words:** plain text is a blank line, where anyone can write anything. An enum is a list with boxes to tick.

**The bug it prevents:** one route saves `"open"` and another searches for `"Open"`. No error appears. The record is simply missing from the list, and you search for an hour.

**The middle way,** which many projects use: a text column, plus one list of allowed values in Python that every route checks. It is easier to extend, but the database itself doesn't protect you.

**When not to use it:** for values that an admin should be able to add, such as categories or departments. Those need their own table.

```python
from sqlalchemy import CheckConstraint

class Ticket(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    state = db.Column(db.Enum("Open", "Closed", name="ticket_state"), default="Open", nullable=False)
    seats = db.Column(db.Integer, CheckConstraint("seats >= 0"), default=0)
```
Also check the value in the API, so that the user gets a clear 400 instead of a database error.

### 389
What is the difference between a relational and a NoSQL database?
> A relational database is like a set of forms: every row has the same fields, and the forms refer to each other. NoSQL databases are looser: each document may look different. That helps if the data has no fixed shape. If your data consists of users, items and bookings with clear links, the forms fit better.

**In simple words:** a relational database is a cupboard with labelled drawers, where everything has its place. A document database is a box of folders, and each folder may contain something different.

| | Relational | NoSQL |
|---|---|---|
| Examples | SQLite, PostgreSQL, MySQL | MongoDB (documents), Redis (keys and values), Neo4j (graphs) |
| Structure | Fixed columns | Flexible |
| Links between data | Foreign keys and joins | Often stored together, or handled in code |
| Suits | Bookings, payments, accounts | Logs, caches, data of many shapes |

**You use both kinds in MAD2.** SQLite is relational, and Redis is a key–value store. Pointing this out is a nice detail.

F: Is NoSQL faster? (Not in general. Redis is fast because it works in memory. It depends on the question you ask and on the design.)

## Rules that protect data
### 286
Which constraints protect your data? How would you prove they work?
> Your code can forget a check, but the database never forgets a rule. NOT NULL, UNIQUE and foreign keys hold no matter which way the data comes in. You can see it by trying to break them: insert the same booking twice, and the database refuses with an error. Your route catches it and answers 409.

**In simple words:** a check in Flask is a guard at the door. A constraint in the database is the wall. Even if a guard is asleep, the wall is still there.

**"You already check it in the route. Why also unique=True?"** This is asked often. Two requests can arrive at the same moment. Both check, both find nothing, and both save. Only the database can refuse the second one. The check in the route is still useful, because it gives the user a friendly message.

**What happens when you break one:** SQLAlchemy raises an `IntegrityError` at commit. If you don't catch it, the user sees a 500. If you catch it but forget `rollback()`, the next query fails too.

**Prove it live:** register the same email twice, and show the 409 in the Network tab.

```python
from sqlalchemy.exc import IntegrityError

copy = User(name="Copy", email="asha@mail.com", password_hash="x")   # this email exists
db.session.add(copy)
try:
    db.session.commit()
except IntegrityError:
    db.session.rollback()
    print("Email already used")
```
W: SQLite is relaxed about types. It can store text in an INTEGER column, so check types in Python too.

### 295 294
What happens to linked rows when a parent row is deleted?
> A booking points to item 5, and item 5 is deleted. Now the booking points to nothing. The database needs an instruction for this case: forbid the deletion, delete the bookings too, or empty the link. If the past matters, there is a fourth way: don't delete the item, but mark it as inactive.

```drawing
delete-parent
```

**In simple words:** if a teacher leaves the school, what happens to the class? You can forbid the teacher to leave, close the class, or keep the class without a teacher. Those are the three options in the table.

**Examiners ask it with your own data:** "If a course is deleted, are its exams deleted too?" Look at your `cascade` setting or your delete route, try it once with test data, and remember the result.

**What SQLAlchemy does if you write nothing:** it tries to set the foreign key of the linked rows to null. If that column is `nullable=False`, the delete fails with an error.

**Your choice for real records:** don't delete, but switch off. A column such as `is_active = False` hides the record and keeps the history correct.

| `ON DELETE` | Effect on linked rows |
|---|---|
| `RESTRICT` | The delete is refused |
| `CASCADE` | They are deleted too |
| `SET NULL` | They stay, but lose the link |
W: SQLite does not enforce foreign keys unless you run `PRAGMA foreign_keys = ON` for each connection.

### 298
If you delete the row with the highest ID, what ID does the next row get?
> You might think that a number is never used twice. But SQLite simply takes the highest existing number and adds one. If the row with the highest number is gone, its number comes back. With AUTOINCREMENT, SQLite remembers the highest number ever used. So don't use an ID as proof that something existed.

**In simple words:** it depends on whether the ticket machine looks at the last ticket on the board, or remembers its own counter.

**Example:** the rows are 1, 2 and 3, and you delete row 3. Plain SQLite looks at the highest ID that is left, which is 2, and gives the next row 3 again. A database with a counter gives 4.

**Why it can matter:** if an old email contains a link to booking 3, it might open someone else's booking later. That is another reason to cancel records instead of deleting them, and to check the owner every time.

That is one reason not to give meaning to IDs, such as "ID 1 is always the admin".

### 403
What is a database transaction?
> Some changes make sense only together: write down the booking, and take one place away. If the program stops between the two, the data is wrong. A transaction ties them together. `commit` accepts all of them at once, and `rollback` undoes all of them. There is no state in between.

```drawing
transaction
```

```python
places_before = Booking.query.count()
try:
    db.session.add(Booking(user_id=3, item_id=1, status="Booked"))
    raise RuntimeError("the second step failed")
    db.session.commit()
except RuntimeError:
    db.session.rollback()
print(Booking.query.count() == places_before)        # True: nothing half-finished is left
```

**In simple words:** money leaves one account and arrives in the other, or nothing happens at all. Never only the first half.

**The four properties are called ACID:** atomic (all or nothing), consistent (the rules hold), isolated (others don't see half of it), and durable (what is saved stays saved).

**In SQLAlchemy,** a transaction begins by itself with the first query and ends with `commit` or `rollback`.

## SQL
### 293
Map create, read, update and delete to SQL and to your API.
> The same four actions have three names, depending on where you stand. In the browser it is a method (POST), in SQLAlchemy an object that you add, and in the database an INSERT. If you can translate between these three, you can follow a feature through the whole app.

**In simple words:** the same four actions have three names, one in each layer. The user "adds", the API gets a `POST`, and the database runs an `INSERT`.

**Which SQLAlchemy line causes which SQL?**

| Python | SQL |
|---|---|
| `db.session.add(item)` and commit | `INSERT` |
| `Item.query.all()` | `SELECT` |
| `item.name = "New"` and commit | `UPDATE` |
| `db.session.delete(item)` and commit | `DELETE` |

Notice the third line. There is no "update" function. SQLAlchemy sees that a loaded object has changed, and writes the `UPDATE` at commit.

**The classic mistake in raw SQL:** an `UPDATE` or `DELETE` without `WHERE`. It changes every row.

```sql
INSERT INTO item (name, capacity, status) VALUES ('Music Night', 40, 'Open');
SELECT * FROM item WHERE id = 1;
UPDATE item SET capacity = 50 WHERE id = 1;
DELETE FROM item WHERE id = 1;
```
W: `UPDATE` or `DELETE` without `WHERE` changes every row.

### 287 296
What is a join? When do you need an outer join?
> One table knows the names, and the other knows the bookings. A join lays them side by side at the matching number. An inner join shows only pairs. If you also want to see the items that nobody has booked, you need an outer join, which keeps rows without a partner and fills the gap with NULL.

```drawing
joins
```

**In simple words:** the booking table only says "user 3 booked item 2". To read it as "Asha booked Music Night", you need the other two tables. A join puts them side by side by matching the numbers.

**Inner or outer?** An inner join is a party for couples only. A left join invites everyone from the first table, with an empty chair if there is no partner.

**When the choice matters:** "show each item with its number of bookings". With an inner join, a new item with no bookings disappears from the admin's page. With a left join it appears with 0.

**You may not see any join in your code.** When you write `booking.user.name`, SQLAlchemy runs a second query for you. That is convenient, but in a loop it means many queries. An explicit join does it in one.

```sql
SELECT user.name, item.name, booking.status
FROM booking
JOIN user ON user.id = booking.user_id
JOIN item ON item.id = booking.item_id;

SELECT item.name, COUNT(booking.id) AS bookings
FROM item
LEFT JOIN booking ON booking.item_id = item.id
GROUP BY item.id;
```
With a plain `JOIN`, the second query would hide items with 0 bookings.

The same first query in SQLAlchemy:
```python
rows = (db.session.query(User.name, Item.name, Booking.status)
        .join(Booking, Booking.user_id == User.id)
        .join(Item, Item.id == Booking.item_id)
        .all())
for user_name, item_name, status in rows:
    print(user_name, item_name, status)
```

### 288
How do you check that a user exists without loading every row?
> To find out if somebody is in the building, you don't ask everyone to come out. You ask for this one person. The database can do the same: stop at the first match and say yes or no. Loading all users into Python and searching there works too, but it gets slower with every new user.

**In simple words:** to find out if a book is in the library, you check the catalogue. You don't carry every book to your desk.

**Three ways, from worst to best:**

1. `User.query.all()` and a Python loop: loads every user.
2. `User.query.filter_by(email=...).first()`: stops at one row, and gives you the user as well.
3. An `exists` query: returns only yes or no.

**The second is what most people use,** and it is fine, especially with a unique email column, because that column already has an index. In the viva, write the second. It is short and easy to explain.

```python
taken = db.session.query(
    User.query.filter_by(email="asha@mail.com").exists()
).scalar()
print(taken)        # True
```

### 297
What is the difference between DELETE, TRUNCATE and DROP?
> All three remove something, but on different levels. DELETE removes rows, and you can choose which. TRUNCATE empties the whole table and leaves the empty table. DROP removes the table itself. If you want to keep the structure, DROP is the wrong one.

**In simple words:** DELETE removes some pages from a folder. TRUNCATE empties the folder. DROP throws the folder away.

**Can it be undone?** A DELETE inside a transaction can be rolled back before the commit. For TRUNCATE and DROP it depends on the database, so treat them as final.

**Where you meet them in the project:** you use DELETE all the time, through `db.session.delete()`. `db.drop_all()` runs DROP for every table. Never leave that line active in the file you start, or your demo data disappears.

### 283
What is an index, and which column needs one?
> To find a word in a book, you don't read every page. You look into the index at the end. A database index is the same: a sorted list of values with a note where to find them. It speeds up searching, but it has to be updated at every write. So use it for the columns that you often search by.

```drawing
db-index
```

**In simple words:** to find "Redis" in a book without an index, you read every page. With the index at the back, you look under R and go straight to page 214.

**Why not index everything?** Each new row must also be added to every index. So reading gets faster, and writing gets a little slower. For a column that nobody searches by, it is wasted work.

**How to choose:** look at your queries. Whatever stands in `filter`, `join` or `order_by` on a big table is a candidate.

**In SQLAlchemy** it is one word: `db.Column(db.String(12), index=True)`.

**Be honest about the size:** with a hundred rows you won't notice any difference. The point is to know when it starts to matter.

```sql
CREATE INDEX idx_booking_user ON booking (user_id);
```
A primary key and a unique column already have one. A foreign key doesn't get one by itself in SQLite.
F: Will an index help `LIKE '%music%'`? (No. A search that starts with a wildcard still reads every row.)

# SQL basics | Ask the database questions in its own language. | Database
@lesson
**SQL is how you talk to a database.** Even if you use SQLAlchemy, it writes SQL for you, and examiners often ask for the SQL version.

**Four actions, called CRUD:**

```sql
INSERT INTO item (name, location, capacity) VALUES ('Music Night', 'Pune', 15);  -- Create
SELECT name, capacity FROM item WHERE location = 'Delhi';                          -- Read
UPDATE item SET capacity = 25 WHERE id = 1;                                         -- Update
DELETE FROM item WHERE id = 99;                                                  -- Delete
```

**Never forget `WHERE` on UPDATE and DELETE.** Without it, every row changes.

**Read a SELECT like a sentence:** *give me these columns, FROM this table, WHERE this is true, ORDERed BY this.*

**The database works in a different order from how you write it:** FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. That is why WHERE cannot use `COUNT()`: the groups don't exist yet.
@end

## CRUD
### 120 54
What is CRUD, and where is it in your project?
> Whatever an app is about, it does only four things with its data: create, read, update and delete. A registration creates, a list reads, an edit form updates. When you look at a feature and know which of the four it is, you already know which HTTP method and which SQL command belong to it.

**In simple words:** whatever you do with a contact in your phone is one of four things: add it, look at it, edit it or remove it. Every data screen in every app is a mix of these four.

**Prepare a table with your own routes.** This is one of the most important requests: "show where you did CRUD".

| | Example feature | What to show |
|---|---|---|
| Create | Register, add an item, book | `add` and `commit` |
| Read | Lists, dashboards, search | The query |
| Update | Edit profile, approve, cancel | Changing an attribute, then `commit` |
| Delete | Remove an item | `delete`, or a status change |

**If you never really delete,** say so. "I mark records as inactive to keep the history. It is called a soft delete. In SQL it is an UPDATE."

| Action | SQL | SQLAlchemy | HTTP |
|---|---|---|---|
| Create | INSERT | `db.session.add(item)` | POST |
| Read | SELECT | `Item.query.all()` | GET |
| Update | UPDATE | `item.capacity = 25` | PUT / PATCH |
| Delete | DELETE | `db.session.delete(item)` | DELETE |

All except Read need `db.session.commit()`.

### 128
Explain how a record in your project is stored, read and updated.
> Follow one record through its life. It begins as a Python object in a route and becomes a row when you commit. When a page needs it, a query reads the row and makes an object of it again. If you change the object and commit, the row changes. So you work with objects, and SQL happens underneath.

**In simple words:** follow one record like a parcel: it is packed, stored, taken out, changed and put back.

**The same journey in Python:**

1. **Store:** `Booking(user_id=3, item_id=7)` exists only in memory. `add` puts it on the waiting list, and `commit` writes it. Now it has an ID.
2. **Read:** `Booking.query.filter_by(user_id=3).all()` brings rows back as objects.
3. **Update:** `booking.status = "Cancelled"`. You don't call `add` again, because the session is already watching this object. `commit` writes only what changed.

**Proof in the viva:** do the action in the browser, then show the row in a database viewer.

```sql
INSERT INTO booking (user_id, item_id, status) VALUES (3, 1, 'Booked');
SELECT * FROM booking WHERE user_id = 3;
UPDATE booking SET status = 'Cancelled' WHERE id = 1 AND user_id = 3;
```
T: Cancelling usually changes the status and doesn't delete the row, so the history stays complete.

### 127
What is the difference between DELETE, TRUNCATE and DROP?
> Think of a cupboard. DELETE takes out certain things, and the cupboard stays. TRUNCATE empties it completely, and it stays too. DROP throws away the whole cupboard. So only DELETE can choose rows, and only DROP removes the table itself.

**In simple words:** take a notebook. DELETE is rubbing out some lines. TRUNCATE is tearing out all the pages at once and keeping the cover. DROP is throwing the notebook away.

**Can they be undone?** DELETE can be rolled back before the commit. TRUNCATE and DROP depend on the database: in PostgreSQL they can be rolled back too, but in MySQL they can't.

**Which one does your project use?** `db.session.delete(item)` becomes a DELETE with a WHERE on the ID. `db.drop_all()` becomes a DROP for every table, so never leave it in code that runs at startup.

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Removes | Rows matching WHERE | All rows | Table and data |
| Table remains | Yes | Yes | No |
| In SQLite | Yes | Not available | Yes |

In SQLite, `DELETE FROM item;` without WHERE does the job of TRUNCATE.

### 377
What is SQL? How is it different from SQLite and SQLAlchemy?
> Three things with similar names, on three levels. SQL is a language, the way you ask a database something. SQLite is a program that stores data and understands this language. SQLAlchemy is a Python library that writes the SQL for you. You write Python, it becomes SQL, and SQLite carries it out.

**In simple words:** SQL is English. SQLite is a person who understands English. SQLAlchemy is an interpreter who listens to your Python and speaks English for you.

**The groups of commands,** if you are asked for more:

| Group | Commands | For |
|---|---|---|
| DDL, definition | CREATE, ALTER, DROP | The structure of tables |
| DML, manipulation | INSERT, UPDATE, DELETE | The data in them |
| DQL, query | SELECT | Reading |
| TCL, transactions | COMMIT, ROLLBACK | Saving or undoing |

**Where is the SQL in your project?** You don't see it, but it is there. Set `app.config["SQLALCHEMY_ECHO"] = True`, open a page, and the terminal shows every command.

## Asking better questions
### 118
How does LIKE work?
> With an equals sign you find only exact matches. But people search for parts of words. LIKE compares with a pattern in which some places are open. The percent sign means "any text here, or none", so %art% finds "Art Class" and "Smart Home". An underscore stands for exactly one character.

**In simple words:** LIKE is filling in a crossword: you know some letters and leave the rest open.

| Pattern | Finds |
|---|---|
| `'a%'` | Starts with a |
| `'%a'` | Ends with a |
| `'%a%'` | Has an a somewhere |
| `'_a%'` | Second letter is a |

**A typical question:** "Fetch the names that start with a."

```sql
SELECT name FROM user WHERE name LIKE 'a%';
```

**Is it slow?** With `%` at the front, the database has to look at every row. For a course project that is fine. Large sites use a special search index.

```sql
SELECT name FROM item WHERE name LIKE 'Py%';    -- starts with Py
SELECT name FROM item WHERE name LIKE '%work%'; -- contains work
SELECT name FROM item WHERE name LIKE 'Music Nigh_'; -- one character after Nigh
```
W: In SQLite, LIKE ignores case for ordinary English letters. In PostgreSQL it does not.

### 124
What is the difference between an inner join and an outer join?
> A join puts the rows of two tables side by side where they belong together. But what about rows without a partner, such as a user who has booked nothing? The inner join leaves them out. The outer join keeps them and writes NULL into the empty side. So the real question is whether you want to see the ones without a partner.

```drawing
joins
```

**In simple words:** you have a list of students and a list of library books they borrowed. An inner join gives only the students who borrowed something. A left join gives all students, with an empty space beside those who borrowed nothing.

**See the difference on two small tables.** Items: Art, Music, Dance. Bookings: two for Art, one for Music.

- **Inner join:** 3 rows: Art, Art, Music.
- **Left join from items:** 4 rows: Art, Art, Music, and Dance with NULL.

**Which way is left?** The table written first, after FROM. A right join is the same from the other side, and a full join keeps both sides.

**In SQLAlchemy,** `.join(Booking)` is inner and `.outerjoin(Booking)` is a left outer join.

```sql
SELECT item.name, booking.id
FROM item JOIN booking ON booking.item_id = item.id;        -- only booked items

SELECT item.name, booking.id
FROM item LEFT JOIN booking ON booking.item_id = item.id;   -- all items
```
Use LEFT JOIN when "zero" matters, for example a report that must also list items nobody booked.

### 125
Explain WHERE, GROUP BY, HAVING and ORDER BY.
> These four work like stations on a production line. WHERE throws out rows that you don't want. GROUP BY puts the rest into piles, for example one per user. HAVING throws out whole piles, for example those with fewer than three bookings. ORDER BY sorts what is left. So WHERE looks at rows, and HAVING at groups.

```drawing
group-by
```

**In simple words:** imagine a pile of exam papers. WHERE removes the papers you don't want. GROUP BY makes one pile for each class. HAVING throws away whole piles, such as classes with fewer than five papers. ORDER BY arranges what is left.

**The database works in this order,** which is not the order you write it in:

1. FROM and JOIN: collect the rows
2. WHERE: drop rows
3. GROUP BY: make groups
4. HAVING: drop groups
5. SELECT: choose columns and calculate
6. ORDER BY, then LIMIT

That order explains the main rule: when WHERE runs, the groups don't exist yet, so it can't know a count.

```sql
SELECT item_id, COUNT(*) AS total
FROM booking
WHERE status = 'Booked'
GROUP BY item_id
HAVING COUNT(*) >= 1
ORDER BY total DESC;
```
In words: take only active bookings, make one group per item, keep groups with at least 1, biggest first.
W: `WHERE COUNT(*) > 1` is an error. A condition on a count goes in HAVING.

### 378
Write the SQL for this SQLAlchemy query. ~code
> SQLAlchemy and SQL say the same thing in two languages, so you can translate word by word. The model becomes the table after FROM, a filter becomes WHERE, `order_by` becomes ORDER BY, and `count()` becomes COUNT. Once you have done it a few times, you can see the SQL behind each query.

**In simple words:** both say the same thing in two languages, so you can translate word by word.

| SQLAlchemy | SQL |
|---|---|
| `Item.query.all()` | `SELECT * FROM item;` |
| `.filter_by(status="Open")` | `WHERE status = 'Open'` |
| `.filter(Item.capacity > 5)` | `WHERE capacity > 5` |
| `.filter(A \| B)` | `WHERE A OR B` |
| `.order_by(Item.name.desc())` | `ORDER BY name DESC` |
| `.limit(3)` | `LIMIT 3` |
| `.count()` | `SELECT COUNT(*)` |

**Four to practise, in SQL:**

```sql
SELECT * FROM user WHERE id = 1;
SELECT name FROM user WHERE name LIKE 'a%';
SELECT * FROM booking WHERE status <> 'Cancelled';
SELECT name, email FROM user WHERE role = 'staff' ORDER BY name;
```

**Check your translation live:** `print(Item.query.filter_by(status="Open"))` prints the SQL without running it.
W: In SQL, equality is one `=`. In a Python `filter` it is `==`.

### 430
What is a left join?
> Suppose you want a list of all users with their bookings. With a normal join, users without a booking would vanish. A left join says: keep every row of the left table in any case. Where nothing on the right belongs to it, the columns are simply empty (NULL).

```drawing
joins
```

```sql
SELECT user.name, COUNT(booking.id) AS bookings
FROM user
LEFT JOIN booking ON booking.user_id = user.id
GROUP BY user.id;
```

The same with SQLAlchemy:

```python
rows = (db.session.query(User.name, db.func.count(Booking.id))
        .outerjoin(Booking, Booking.user_id == User.id)
        .group_by(User.id).all())
print(any(count == 0 for name, count in rows))        # True: users without a booking are there too
```

**In simple words:** the class list with the marks. Whoever missed the test is still on the list, with an empty box.

**Why count `booking.id` and not `*`?** `COUNT(*)` counts the row itself, so a user without a booking would get 1.

**Only those without a partner:** add `WHERE booking.id IS NULL`.

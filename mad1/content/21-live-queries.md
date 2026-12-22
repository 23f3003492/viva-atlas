# Live coding: database queries | "Show me all the X where Y" in every form. | Demo and live coding
@lesson
**Almost every query task is the same sentence with different words:** *show me these records, where this is true, sorted like this.*

| Asked in the viva | Really means |
|---|---|
| Show blacklisted users | User, where is_blacklisted is true |
| Show available spots in this lot | Spot, where lot_id = X and status = free |
| Show this doctor's appointments today | Appointment, where doctor_id = X and date = today |
| Show pending drives | Drive, where status = Pending |

**Build it in four steps:**

1. **Which table?** `Item.query`
2. **Which condition?** `.filter_by(status="Open")`
3. **Which order?** `.order_by(Item.start_date)`
4. **One, many or a number?** `.first()`, `.all()`, `.count()`

**Then the same three-part route each time:**

```python
@app.route("/open")
def open_list():
    items = Item.query.filter_by(status="Open").order_by(Item.name).all()
    return render_template("items.html", items=items)
```

**When a query returns nothing, check these in order:** is there matching data in the table? Is the text spelled and capitalised exactly ("Open" vs "open")? Is a number being compared with text?
@end

## One record
### 245
Create a model, add a row and read it back. ~code
> These are the four steps by which data comes into being: describe the table (a class), create it (`create_all`), put something in (add and commit), and look at it again (query). The commit is the one people forget. Without it, everything looks right until the program ends.

**In simple words:** design a form, print a stack of them, fill one in, file it, and take it out again to check.

**Match each part of the code with that picture:**

- The class is the design.
- `create_all()` prints the stack: the table now exists.
- `Review(...)` is one filled form, still in your hand.
- `add` and `commit` put it in the file.
- `query.first()` takes it out again.

**"Write a user table" in Notepad** needs only the class: the name, `db.Model`, an `id` with `primary_key=True`, and two or three columns with types. Then you are usually asked to write a query on the same table, so choose simple column names.

```python models
from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite://"     # in memory
db = SQLAlchemy(app)

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    stars = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.String(200))

with app.app_context():
    db.create_all()
    db.session.add(Review(stars=5, comment="Very useful"))
    db.session.commit()
    print(Review.query.first().comment)      # Very useful
```

### 186
Insert a record using a route. ~code
> A form brings values, and the route makes a new row of them. In between lies the check. At the end comes a redirect and not a page, so that a refresh doesn't create the same record once more.

**In simple words:** read, check, create, add, commit, redirect. Say these six words while you write, and you won't miss a step.

**Which SQL runs?** `INSERT INTO item (name, location, capacity, ...) VALUES (?, ?, ?, ...)`. The question marks are the safe places for your values.

**When does the new record get its ID?** At the commit (or a flush). Before that, `item.id` is None.

**"Add a new user to the database", in Notepad.** The two lines that matter are `db.session.add(user)` and `db.session.commit()`. The word `session` is easily forgotten under pressure.

```python
@app.route("/items/add", methods=["POST"])
def add_one():
    item = Item(name=request.form["name"], location=request.form.get("location"), capacity=10)
    db.session.add(item)
    db.session.commit()
    return redirect(url_for("items"))
```
Verify it in the list page, or with `Item.query.count()` before and after.

### 212
Fetch the user with ID 1, then any ID from the URL. ~code
> The primary key is the fastest way to one row, because the database keeps an index for it. If the ID comes from the address, somebody can also type one that doesn't exist. Then you get None, and the next line would crash. get_or_404 turns this case into a proper "not found".

**In simple words:** asking for a record by its ID is asking for a locker by its number. Either that locker exists, or it doesn't. There can't be two.

**Three ways that you will see in projects:**

- `db.session.get(User, 1)`: the current way
- `User.query.get(1)`: the older way, which does the same
- `User.query.filter_by(id=1).first()`: also works, but is longer

**The same in SQL:** `SELECT * FROM user WHERE id = 1;`

**What to say about None:** "If there is no such user, `get` returns None. Without this check, `user.name` would raise an AttributeError and the visitor would see a 500."

```python
@app.route("/users/<int:user_id>")
def show_user(user_id):
    user = db.session.get(User, user_id)
    if user is None:
        return "User not found", 404
    return user.name
```
The first version is just `db.session.get(User, 1)`.

### 243
Update a record by its ID. ~code
> You don't write to the database directly. You load the object, change its value in Python, and commit. The session watches the objects that it has loaded, notices the difference, and writes the UPDATE by itself. That is why no add is needed.

**In simple words:** take the card out of the box, change one line on it, and put it back. You don't write a new card.

**What the session does for you:** when you load an object, SQLAlchemy keeps a note of its original values. At commit it compares, and writes only the columns that changed: `UPDATE item SET capacity=? WHERE id=?`.

**What you may be asked next:** "Where is the form for this?" It needs `method="POST"`, an action with the item's ID, and an input named `capacity`, filled with the current value.

```python
@app.route("/items/<int:item_id>/capacity", methods=["POST"])
def update_capacity(item_id):
    item = db.get_or_404(Item, item_id)
    capacity = request.form.get("capacity", type=int)
    if capacity is None or capacity < 0:
        return "Enter a valid number", 400
    item.capacity = capacity
    db.session.commit()
    return redirect(url_for("items"))
```

### 242
Delete a record by its ID. ~code
> Deleting can't be undone, so the questions come first: does the record exist, may this person delete it, and does anything else depend on it? It has to be a POST, because links can be opened by accident or by programs. Often it is wiser to mark the record as inactive.

**In simple words:** before you demolish a house, check that you own it and that nobody lives in it.

**The three questions, in code:**

1. *Does it exist?* `get_or_404`.
2. *May this user do it?* A role or owner check.
3. *Does something depend on it?* Look at the relationship.

**The delete button is a small form:**

```html
<form method="POST" action="{{ url_for('delete_item', item_id=item.id) }}"
      onsubmit="return confirm('Delete this item?')">
  <button class="btn btn-sm btn-danger">Delete</button>
</form>
```

The `confirm` question protects against a wrong click. It doesn't protect against a wrong person, because that is the route's job.

```python
@app.route("/items/<int:item_id>/delete", methods=["POST"])
def delete_item(item_id):
    item = db.get_or_404(Item, item_id)
    if item.bookings:
        flash("This item has bookings, so close it instead", "warning")
    else:
        db.session.delete(item)
        db.session.commit()
    return redirect(url_for("items"))
```
W: Use POST and not a link. A GET should never delete anything.

### 401
Ask for an email and show that user's details. ~code
> The user knows their email, but not their ID. So you search by the email column. An email is unique, so there is one result or none, and `first()` gives exactly that. What comes back is the whole user, and the page can show any part of it.

**In simple words:** a receptionist asks for your email, looks it up in the register, and either reads out your details or says "I can't find you".

```python
@app.route("/find-user", methods=["GET", "POST"])
def find_user():
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        user = User.query.filter_by(email=email).first()
        if user is None:
            flash("No user with this email", "warning")
        else:
            return render_template("user.html", user=user)
    return render_template("find.html")
```
```html
<!-- find.html -->
<form method="POST">
  <input type="email" name="email" required>
  <button>Find</button>
</form>
```
```html
<!-- user.html -->
<p>{{ user.name }}, {{ user.role }}</p>
```

**The same task comes in different clothes:** return the role for an email, the username for an email, the phone number of a student, or "redirect to a page with all details".

**If they ask for a redirect,** end with `return redirect(url_for("show_user", user_id=user.id))`, and let the other route show the page.

**Why `first()` and not `all()`?** There can be only one user with this email, and you want the object, not a list.
F: Who should be allowed to open this page? (Only the admin. Otherwise anybody could look up other people's details.)

## Filtered lists
### 248 241
Write a route that shows records matching a condition. ~code
> Almost every list page is the same sentence: give me all X for which Y is true, sorted by Z. X is the model, Y is the filter, and Z is `order_by`. `all()` at the end carries it out. If you recognise the sentence, you can write any such route.

**In simple words:** this is the most useful pattern in the whole path. Learn it once and you can answer dozens of different requests, because only the condition changes.

**The four blanks to fill:**

1. **Which table?** `Item.query`
2. **Which rows?** `.filter_by(status="Open")`
3. **Which order?** `.order_by(Item.start_date)`
4. **How many?** `.all()`

**Requests that are all this pattern:** all open slots, only completed bookings, all exams of one course, courses with credits above 3, students who are blocked.

**If the request says "in a new page",** you need three things: the route, the template with a loop, and a link to it. Mention the link even if you don't write it.

```python
@app.route("/basic-items")
def basic_items():
    items = (Item.query.filter_by(category="Basic", status="Open")
             .order_by(Item.start_date).all())
    return render_template("items.html", items=items)
```
`filter_by(a=..., b=...)` means both must be true. This general task was reported over 100 times, so practise it with different conditions on your own tables.

### 333
Show only the completed records. ~code
> The code is easy, but what does "completed" mean? In one project it is a status that somebody sets. In another it is any item whose end date has passed. Both can disagree, for example if nobody updated the status. So decide on the meaning first, and then write the filter.

**In simple words:** a library book can be "returned" because someone stamped it, or because the due date is over. These are two different meanings, so ask which one is wanted.

**A typical request:** "Show only completed and booked ones, not cancelled." There are two ways to write it:

```python
keep = Booking.query.filter(Booking.status.in_(["Booked", "Completed"])).all()
same = Booking.query.filter(Booking.status != "Cancelled").all()
```

**Which is better?** They give the same result today. If somebody adds a new status later, the second one would show it too. The first shows only what you listed.

```python
from datetime import date

by_status = Item.query.filter_by(status="Completed").all()
by_date = Item.query.filter(Item.end_date < date.today()).all()
```
Say which definition your project uses, because the two can disagree.

### 205 227
Show users above a certain age. ~code
> The number 18 can stand in the code or come from the address. If it comes from outside, it is text and has to become a number first. Then it is a comparison in `filter()`. Decide whether 18 itself belongs to the result.

**In simple words:** a sign at a ride says "18 and above". The person at the gate needs one number to compare with, and must know whether 18 itself is allowed.

**Read the route:** `request.args.get("age", 18, type=int)` means "take `age` from the URL, turn it into a number, and use 18 if it is missing or not a number". So `/adults` and `/adults?age=21` both work.

**A complete task:** "Create a new file, filter the users whose age is greater than 18, and show them in `user.html` with Jinja." So prepare all three parts together: the model with an `age` column, the route, and the template with a loop.

```python
@app.route("/adults")
def adults():
    limit = request.args.get("age", 18, type=int)
    users = User.query.filter(User.age >= limit).order_by(User.age).all()
    return render_template("users.html", users=users)
```
Rows where age is empty are left out, since a comparison with NULL is never true.

### 207
Show the blocked users and stop them from booking. ~code
> These are two different things. Showing the blocked users is a query with one filter. Stopping them is a check in another place: in the booking route, before saving. The list alone stops nobody.

**In simple words:** a list of banned people on the wall doesn't stop anybody. Someone at the door has to read it.

**So the task has two halves,** and examiners check whether you notice:

1. *Showing:* a query and a page. Only for the admin.
2. *Stopping:* one check in the booking route, before anything is saved.

**Where else should the flag be checked?** At login, and in your access decorator, so that someone who is already logged in is stopped as well.

```python
@app.route("/admin/blacklisted")
def blacklisted():
    users = User.query.filter_by(is_blacklisted=True).all()
    return render_template("users.html", users=users)

def can_book(user):
    return user is not None and not user.is_blacklisted
```

### 247 290
Write a search with more than one filter. ~code
> You don't know beforehand which boxes the user will fill in. So you build the query step by step: begin with everything, and add a condition for each box that isn't empty. Nothing is sent to the database while you build. Only `all()` at the end runs it, once.

**In simple words:** you are ordering a pizza online. You start with "all pizzas". You tick "vegetarian", and the list gets shorter. You type "cheese", and it gets shorter again. If you tick nothing, you see everything.

**Why this doesn't run three queries:** `query.filter(...)` only writes another condition on the order. The kitchen starts when you call `.all()`.

**AND or OR?** Each new `.filter()` is AND: both must be true. The `|` sign is OR: one is enough. "Search the word in the name or in the location" is OR. "Search the word, and only in this category" is AND.

**"What does `|` mean in your query?"** is a typical question. In a SQLAlchemy filter it means OR.

```python
@app.route("/search")
def search():
    text = request.args.get("q", "").strip()
    category = request.args.get("category", "")
    query = Item.query.filter_by(status="Open")
    if text:
        query = query.filter(Item.name.ilike(f"%{text}%") | Item.location.ilike(f"%{text}%"))
    if category:
        query = query.filter_by(category=category)
    return render_template("items.html", items=query.order_by(Item.name).all())
```
```html
<form method="GET" action="/search">
  <input name="q" value="{{ request.args.get('q', '') }}">
  <button>Search</button>
</form>
```
A query can be extended step by step, and it runs only at `.all()`. For descending order use `Item.capacity.desc()`.

## Records linked to something else
### 240 228
Show the logged-in user's active bookings. ~code
> "My bookings" are the ones that carry my user ID. The ID must come from the session, because only the server can write there. If it came from the address, everyone could look at other people's bookings by changing a number.

**In simple words:** your bank app shows your own account. It doesn't ask you which account you want to see; it knows who logged in.

**What to notice in the code:**

- `session.get("user_id")` says whose bookings.
- `status="Booked"` leaves out the cancelled and completed ones.
- `.desc()` puts the newest first.

**A follow-up that comes often:** "Now show the past ones too, in a second table." Run a second query with the other statuses, pass both lists, and write a second loop.

```python
@app.route("/my-bookings")
def my_bookings():
    bookings = (Booking.query
                .filter_by(user_id=session.get("user_id"), status="Booked")
                .order_by(Booking.booked_at.desc()).all())
    return render_template("bookings.html", bookings=bookings)
```
In the template, `{{ booking.item.name }}` uses the relationship to show the item's name.
W: Take the user ID from the session and never from the URL, or people can see each other's bookings.

### 244
Join two tables and show selected fields. ~code
> The information you want is spread over two tables: names here, dates there. A join lays the rows side by side where they belong together. Then you choose only the columns that you need. Rows without a partner disappear in a normal join.

**In simple words:** the booking has only two numbers: user 3, item 7. A join replaces the numbers with the things people want to read: Asha, Art Class.

**Do you always need a join?** No. If you have the booking objects, `booking.user.name` works through the relationship. A join is better when you want few columns from many rows, or when you must filter or sort by a column of the other table.

**The same in SQL:**

```sql
SELECT user.name, item.name, booking.status
FROM booking
JOIN user ON user.id = booking.user_id
JOIN item ON item.id = booking.item_id;
```

```python
rows = (db.session.query(User.name, Item.name, Booking.status)
        .select_from(Booking)
        .join(Booking.user)
        .join(Booking.item)
        .all())
for user_name, item_name, status in rows:
    print(user_name, item_name, status)
```
The result is a list of tuples, not model objects.

### 185
Show records made before or after a date. ~code
> Dates can be compared like numbers: later is larger. The only condition is that both sides are of the same kind, so text from a form must be turned into a date first. Also ask which date is meant, because a record often has several: created, booked, started.

**In simple words:** draw a line on a calendar. Everything on the line or to the right is "from this date". Everything to the left is "before".

**Between two dates** is the same with two conditions:

```python
from datetime import datetime
start, end = datetime(2026, 6, 1), datetime(2026, 7, 1)
june = Booking.query.filter(Booking.booked_at >= start, Booking.booked_at < end).all()
```

**Why `<` the first of July, and not `<=` the thirtieth of June?** The column has a time as well. 30 June at 5 in the afternoon is later than 30 June at midnight, so `<=` would lose nearly the whole last day.

```python
from datetime import datetime

cutoff = datetime(2026, 6, 1)
recent = Booking.query.filter(Booking.booked_at >= cutoff).all()
older = Booking.query.filter(Booking.booked_at < cutoff).all()
```
Ask which date is meant: when the booking was *made*, or when the item *starts*.

### 210
Show the free places in something, such as the spots in a parking lot. ~code
> There are two ways to know what is free. Either each place is a row with a status, and you look for the free ones. Or only the total is stored, and you calculate: total minus active bookings. Look at your model first, because it decides which one is possible.

**In simple words:** in a car park with numbered spots, you look for spots with a green light. In a concert hall without seat numbers, you subtract the tickets sold from the total.

**A typical request:** "On the page with all slots, show me only the available ones, not the full ones." First find out how your project stores it, and then choose:

- A status column → a simple `filter_by`.
- A number of booked places → `filter(Slot.booked < Slot.capacity)`.
- Only booking rows → count them, as in the last example.

**The last example uses a Python loop,** which is easy to explain. For a long list, let the database count. That version is in the card about records that still have space.

**Each place is a row**, as in parking spots or rooms:
```python norun
free = Spot.query.filter_by(lot_id=lot_id, status="free").all()
```
**Only a total is stored**, as in seats for an event:
```python
def items_with_space():
    return [i for i in Item.query.filter_by(status="Open").all()
            if len([b for b in i.bookings if b.status == "Booked"]) < i.capacity]
```
Use rows when the user needs to know *which* place they have. Use a total when all the places are the same.

### 209
Show one person's schedule for a date, such as a doctor's appointments. ~code
> A schedule is a list with two conditions: this person and this day. Both must be true at the same time. Sorting by time turns the list into a schedule. The person is taken from the login, so that nobody can read somebody else's.

**In simple words:** open the diary of one person at one page. You need both: whose diary, and which page.

**Sorting matters here.** A schedule that isn't in order of time is hard to read, so end with `order_by`.

**Choose the date with a form:** `<input type="date" name="day">` with method GET. The route reads it, turns the text into a date, and uses today if it is empty.

**When the column has date and time,** ask for a range:

```python
from datetime import date, datetime, time, timedelta
day = date(2026, 12, 25)
start = datetime.combine(day, time.min)
rows = Booking.query.filter(Booking.booked_at >= start, Booking.booked_at < start + timedelta(days=1)).all()
```

```python norun
Appointment.query.filter_by(doctor_id=doctor_id, date=chosen_date).order_by(Appointment.time).all()
```
The same shape with this site's models, "items assigned to this staff member that start today or later":
```python
from datetime import date
mine = (Item.query.filter(Item.staff_id == 2, Item.start_date >= date.today())
        .order_by(Item.start_date).all())
```
W: If the column stores date **and** time, `== chosen_date` matches nothing. Compare with the start of that day and the start of the next.

### 201 208
Show records waiting for approval, or the entries under one record by status. ~code
> A status is only a word in a column, so "waiting for approval" is a simple filter. Be careful with the opposite: "not approved" isn't the same as "waiting", because the rejected ones aren't approved either. Always ask for exactly the word you mean.

**In simple words:** the admin's inbox shows only the letters nobody has answered yet. "Not answered" isn't the same as "answered with no".

**Why True and False aren't enough:** `is_approved=False` is true for a new person *and* for a rejected one. If your project rejects people, use a status with three words: Pending, Approved, Rejected.

**For the second part, follow the link both ways.** You have the item and want its people: start from Booking, filter by the item, and read `b.user.name`. Or use the relationship, `item.bookings`, and check the status in the template.

```python
waiting = User.query.filter_by(role="staff", is_approved=False).all()
people = Booking.query.filter_by(item_id=1, status="Booked").all()
names = [b.user.name for b in people]
```
The same two queries in a placement app:
```python norun
Drive.query.filter_by(status="Pending").all()
Application.query.filter_by(drive_id=drive_id, status="Shortlisted").all()
```

### 223 229
Show the active records under a parent, or only those that still have space. ~code
> "Under a parent" means that the row carries the parent's ID. That is the first filter. "Still has space" is harder, because the number isn't stored: you have to count the bookings of each item and compare. An item without any bookings must not get lost, so an outer join is needed.

**In simple words:** the first question looks at one column of the record itself. The second asks something that is written nowhere, so it has to be counted.

**Read the long query like a sentence:**

1. Take the items.
2. Attach each item's active bookings. Keep the items without any.
3. Keep only open items.
4. Make one pile for each item.
5. Keep the piles that are smaller than the item's capacity.

**In a viva, the simple version is fine.** Load the open items, and count in a Python loop. Then say: "For a large table I would do this in the database with an outer join and `having`." That shows both skills.

The active exams of a course, or the open lots in a city, have this shape:
```python norun
Exam.query.filter_by(course_id=course_id, is_active=True).all()
```
"Still has space", done inside the database:
```python
from sqlalchemy import func, and_

available = (Item.query
    .outerjoin(Booking, and_(Booking.item_id == Item.id, Booking.status == "Booked"))
    .filter(Item.status == "Open")
    .group_by(Item.id)
    .having(func.count(Booking.id) < Item.capacity)
    .all())
```
W: The "Booked" condition belongs inside the join. In `filter()` it would remove the items that have no bookings.

### 192 233
Show people with a result above a limit, such as marks over 80. ~code
> The name stands in one table and the mark in another. So you connect them first and then filter by the mark. Look at the border again: "above 80" doesn't include 80. At the end, take only the columns that the page shows.

**In simple words:** the marks are on one sheet and the names are on another. You put the sheets side by side, using the student's number, and then mark the good results.

**A typical task:** "Add a table to the admin dashboard with the students above 80." The complete change has three steps:

1. The query, in the dashboard's route.
2. One more name in `render_template(..., toppers=rows)`.
3. A table with a loop in the dashboard's template.

**80 marks or 80 percent?** If exams have different maximum marks, 80 percent means `Result.marks * 100 > Exam.max_marks * 80`. Ask which one is meant.

```python norun
rows = (db.session.query(Student.name, Exam.title, Result.marks)
        .select_from(Result).join(Student).join(Exam)
        .filter(Result.marks > 80)
        .order_by(Result.marks.desc()).all())
```
The same shape with this site's models, "users who completed something, and what it was":
```python
rows = (db.session.query(User.name, Item.name)
        .select_from(Booking).join(Booking.user).join(Booking.item)
        .filter(Booking.status == "Completed").all())
```

### 402
Take a parent's ID from the URL and list its records. ~code
> The address names the parent, for example /items/5/bookings. The first question is whether item 5 exists at all. Without this check, a wrong ID would look like "no bookings". Then you fetch the children that carry this ID.

**In simple words:** you open one drawer of a cabinet and list what is inside. First check that the drawer exists, and then read the list.

```python
@app.route("/items/<int:item_id>/bookings")
def item_bookings(item_id):
    item = db.get_or_404(Item, item_id)
    bookings = Booking.query.filter_by(item_id=item.id).all()
    return render_template("item_bookings.html", item=item, bookings=bookings)
```
```html
<h2>{{ item.name }}</h2>
<table class="table">
  <tr><th>ID</th><th>User</th><th>Status</th></tr>
  {% for booking in bookings %}
    <tr><td>{{ booking.id }}</td><td>{{ booking.user.name }}</td><td>{{ booking.status }}</td></tr>
  {% else %}
    <tr><td colspan="3">No bookings yet</td></tr>
  {% endfor %}
</table>
```

**The same task in other projects:** the exams of a course, the spots of a parking lot, the applicants of a drive, the questions of a quiz.

**Why load the parent at all?** Without it, a wrong ID shows an empty table, as if the item existed and had no bookings. A 404 is more honest. You also need its name for the heading.

**The short way** uses the relationship: `item.bookings`. The query is better if you want to filter or sort.

## Counting and totals
### 224 225
Count records with a condition. ~code
> If you want to know how many people are in a room, you don't have to invite them all to your house. `count()` lets the database count and send only the number. `len(all())` loads every row just to count it. With ten rows it makes no difference, with a million it does.

**In simple words:** if you want to know how many people are in the hall, you ask the person at the door who counted. You don't ask everyone to come to your office so that you can count them.

**The page this is used for** is nearly always a dashboard. Each number in a box is one such line.

**The same in SQL:** `SELECT COUNT(*) FROM user WHERE role = 'staff';`

**Before the demo, check one of your numbers by hand.** If the box says 7 and the list shows 6, find out why. A usual reason is that the list leaves out cancelled records and the count doesn't.

```python
@app.route("/counts")
def counts():
    staff = User.query.filter_by(role="staff").count()
    waiting = User.query.filter_by(role="staff", is_approved=False).count()
    completed = Item.query.filter_by(status="Completed").count()
    return f"{staff} staff, {waiting} waiting, {completed} completed items"
```
`.count()` lets the database count. `len(query.all())` loads every row first, which is wasteful.

### 206 234
Count the bookings for each item. ~code
> You want one number per item, not one in total. GROUP BY makes a pile of bookings for each item, and COUNT counts each pile. Items without a booking have no pile and would vanish, so an outer join keeps them. Count the booking's ID, so that their number is really 0.

**In simple words:** sort all the booking slips into piles, one for each item. Then count each pile, and write the name and the number.

**What the three parts do:**

- `outerjoin` also makes a pile for items without any slip.
- `group_by` makes the piles.
- `func.count(Booking.id)` counts the slips in each.

**How to count only the active bookings:** put the condition in the join, as in `outerjoin(Booking, and_(Booking.item_id == Item.id, Booking.status == "Booked"))`. In a `filter`, items without bookings would disappear.

**This query is also what a bar chart needs:** the names are the labels, and the numbers are the heights.

```python
from sqlalchemy import func

rows = (db.session.query(Item.name, func.count(Booking.id))
        .outerjoin(Booking)
        .group_by(Item.id)
        .order_by(func.count(Booking.id).desc())
        .all())
for name, total in rows:
    print(name, total)
```
Other totals use the same shape: `func.sum()`, `func.avg()`, `func.max()`. On an empty table, sum and average return None, so show 0 instead.

### 403
Show the total number of users and staff on a page. ~code
> Each number is a separate small question to the database. The route asks them and gives the template several values, each with a name. Because they are counted each time the page opens, they are always right.

**In simple words:** two questions to the register, "how many students?" and "how many teachers?", and two numbers on the board.

```python
@app.route("/totals")
def totals():
    users = User.query.filter_by(role="user").count()
    staff = User.query.filter_by(role="staff").count()
    return render_template("totals.html", users=users, staff=staff)
```
```html
<div class="row">
  <div class="col-md-6"><div class="card p-3">Users: <strong>{{ users }}</strong></div></div>
  <div class="col-md-6"><div class="card p-3">Staff: <strong>{{ staff }}</strong></div></div>
</div>
```

**A bigger version:** "Make a new dashboard with only four numbers." It is the same, with four lines and four boxes. Use `col-md-3`, because 12 ÷ 4 = 3.

**If you should add the number to an existing page,** don't make a new route. Add the count to the route that already renders the page, and pass one more value.

## Changing a status
### 230
Write the route that approves an account. ~code
> Approving changes one value in one row. The important part is who may do it. So the route first checks that it is an admin, then loads the account, changes the value and commits. The button must be a small form, because a link would send a GET, and a GET shouldn't change anything.

**In simple words:** the admin stamps "approved" on a waiting form. Only the admin has the stamp, so the first thing the route does is check who is asking.

**Four parts, always in this order:** who is asking, which record, change it, go back.

**Why is the user's ID in the URL and the admin's ID in the session?** The ID in the URL says *who gets approved*, and the admin may choose that. The ID in the session says *who is acting*, and nobody may choose that.

**Rejecting is the same route with another value.** So two buttons can use one route each, or one route that receives the new status from the form. In the second case, accept only the words you expect.

```python
@app.route("/admin/staff/<int:user_id>/approve", methods=["POST"])
def approve_staff(user_id):
    admin = db.session.get(User, session.get("user_id") or 0)
    if admin is None or admin.role != "admin":
        abort(403)
    staff = db.get_or_404(User, user_id)
    staff.is_approved = True
    db.session.commit()
    flash(f"{staff.name} approved", "success")
    return redirect(url_for("admin_dashboard"))
```
```html
<form method="POST" action="{{ url_for('approve_staff', user_id=staff.id) }}">
  <button class="btn btn-sm btn-success">Approve</button>
</form>
```

### 226 336
Change a record from active to inactive, for example block a user. ~code
> If you switch something off instead of deleting it, you can switch it on again, and the history stays complete. In the database, it is one status column. The work is in the other places that have to respect it: login, lists, booking. And an admin shouldn't be able to lock themselves out.

**In simple words:** you don't tear up a membership card. You put a "suspended" stamp on it, and you can remove the stamp later.

**What `not` does in this line:** `user.is_blacklisted = not user.is_blacklisted` turns True into False and False into True. So one button can block and unblock.

**Show the right word on the button:**

```html
<button class="btn btn-sm btn-warning">
  {{ "Unblock" if user.is_blacklisted else "Block" }}
</button>
```

**Is a two-way switch always good?** If two admins click at the same moment, the second click undoes the first. Separate "block" and "unblock" routes avoid that.

```python
@app.route("/admin/users/<int:user_id>/toggle", methods=["POST"])
def toggle_user(user_id):
    user = db.get_or_404(User, user_id)
    if user.role == "admin":
        abort(400)                       # never lock out the admin
    user.is_blacklisted = not user.is_blacklisted
    db.session.commit()
    return redirect(url_for("admin_dashboard"))
```
For a staff member, also say what happens to their assigned items: they need to be given to someone else.

In this example the admin check is left out to keep it short. Add the same check as in the approve route.

# Live changes: fields and rules | Add a field, add a limit, change a rule. | Demo and live coding
@lesson
**The classic Level 2 task is "add a new field".** It touches every layer, so it shows whether you understand the whole app. Learn this path by heart:

1. **Model:** add the column in `models.py`
2. **Database:** recreate it or alter the table
3. **Form:** add an input with a `name`
4. **Route:** read it with `request.form.get(...)` and save it
5. **Display:** show it in the template

If something doesn't work, it is almost always one of these five steps that was skipped.

**The second classic is "add a limit or rule".** For example, a user can have at most 3 active bookings. The recipe:

1. **Where** does the action happen? That is the route to edit.
2. **Count or compare** just before saving.
3. If it breaks the rule: flash a message and redirect.
4. **Test at the limit:** one below, exactly at, one above.

```python
def too_many_bookings(user_id, limit=3):
    active = Booking.query.filter_by(user_id=user_id, status="Booked").count()
    return active >= limit
```

`>=` because this runs *before* adding the new one. With 3 already booked, the next would be the fourth.

**Save a copy before you start.** Commit to Git before the viva, so any failed change can be undone with `git restore .`
@end

## Adding a field
### 287 256 261
Add a new field, such as age or phone number, to registration. ~change
> A new field passes through the whole app. The database needs a column, the user needs a box to type in, the route has to read and save the value, and a page has to show it. If one link in this chain is missing, the value gets lost there. So walk the chain in order.

```drawing
five-places
```

**In simple words:** a new box on a paper form is useless if the clerk doesn't read it, the filing card has no line for it, and nobody ever shows it. All the places have to know about it.

**This is one of the most useful live tasks:** phone number, age, credits of a course, name of an instructor. Learn the five places as a chain: **model → database → form → route → page**.

**If you get stuck, find the broken link:**

| What you see | Broken link |
|---|---|
| `no such column` | Database not updated |
| `'phone' is an invalid keyword argument` | Column missing in the model |
| The value is None in the table | The input has no `name`, or the route doesn't read it |
| Saved, but not visible | The page doesn't print it |

**Say this before you start:** "I'll need to delete the database file, because create_all doesn't change existing tables. My admin is created again at startup." It shows that you know what is coming.

```python norun
# 1. models.py
phone = db.Column(db.String(15))
```
```sql norun
-- 2. database: either delete the .db file and run again, or
ALTER TABLE user ADD COLUMN phone VARCHAR(15);
```
```html
<!-- 3. register.html -->
<input name="phone" pattern="[0-9]{10}" placeholder="10-digit phone">
```
```python norun
# 4. route
user = User(name=name, email=email, phone=request.form.get("phone"), password_hash=hashed)
```
```html
<!-- 5. profile.html -->
<p>Phone: {{ user.phone or "Not given" }}</p>
```
**Why is phone a string?** A number loses leading zeroes and you never do maths with it. Age is an Integer, because you compare it.
W: `no such column: user.phone` means step 2 was missed. Existing users have NULL here, so don't make the column `nullable=False` without a default.

### 264
Add a price or fee to a record. ~change
> A price is a new field like any other, with two special questions. Is it a sensible number, so not negative and not text? And what happens to old bookings if the price changes tomorrow? They should keep the price that was valid then, so it is copied into the booking.

**In simple words:** a price tag is one more piece of information on the thing, like its colour. The careful part is what people can write on the tag.

**What can go wrong with a price:**

- Empty text → `float("")` raises a ValueError
- Letters → also a ValueError
- A negative number → it is a number, but makes no sense
- A very long number of decimals → show it with two: `"%.2f"`

**The same five places as for every new field** apply here: model, database, form, route and page.

```python
def read_price(text):
    try:
        price = float(text)
    except (TypeError, ValueError):
        return None
    return price if price >= 0 else None

print(read_price("1500"), read_price("-5"), read_price("abc"))   # 1500.0 None None
```
```html
<input type="number" name="price" min="0" step="0.01" required>
<p>Price: ₹{{ "%.2f"|format(item.price) }}</p>
```
T: A doctor's consultation fee, a parking lot's hourly rate and an event's ticket price are all this same change.
F: If the price changes later, what should old bookings show? (The price at the time of booking, so store it in the booking too.) | Is float right for money? (It can have tiny rounding errors. Real payment systems use `Numeric` or store the smallest unit, such as paise.)

### 276
Replace a dropdown with radio buttons. ~change
> A dropdown and radio buttons are two looks of the same question: choose one of several. For the server, there is no difference: one name, one value. That is why the route stays as it is. All the buttons must have the same name, because this is what makes them a group.

**In simple words:** a dropdown is a closed menu, and radio buttons are the same menu open on the table. The choices are the same; you only see them all at once.

**Why one `name` for all?** The browser treats radio buttons with the same name as one group. Choosing one releases the others.

**Choose one in advance** by adding `checked`. Without it, the user can submit without choosing, unless you add `required`.

**On the edit page,** the saved value should be chosen: `{% if item.category == "Basic" %}checked{% endif %}`.

```html
<label><input type="radio" name="category" value="Basic" checked> Basic</label>
<label><input type="radio" name="category" value="Standard"> Standard</label>
<label><input type="radio" name="category" value="Premium"> Premium</label>
```
W: If the names differ, the user can select all of them.

### 279
Add an "I agree to the terms" checkbox. ~change
> An unticked box sends nothing, not even "no". So on the server you can't ask for its value. You ask whether it arrived at all. The required in the HTML is a help for the user, and the check in the route makes it a rule.

**In simple words:** a checkbox is a yes, or silence. It never says no.

**So don't write** `if request.form["terms"] == "off"`. There is no "off". If the box is empty, the key is missing, and the brackets would even give an error 400.

**The same idea for a yes or no column:** `is_active = "active" in request.form` gives True if ticked and False if not.

```html
<label><input type="checkbox" name="terms" required> I agree to the terms</label>
```
```python
@app.route("/agree", methods=["POST"])
def agree():
    if not request.form.get("terms"):
        return "Please accept the terms", 400
    return "Thank you"
```
An unticked checkbox sends nothing at all, so `.get("terms")` is None. A ticked one sends `on`.

### 274
Show or save a name in capital letters. ~change
> There are two ways: change only how it looks, or change what is stored. With the filter in the template, the database still says "Asha", and the page shows "ASHA". With `upper()` in the route, "ASHA" itself is saved. Ask which one is wanted, because the second can't be undone.

**In simple words:** you can wear glasses that make every name look big, or you can rewrite the names in the book. The first changes only what you see.

**Ask one question first:** "Only on the page, or also in the database?"

**Other changes of the same kind:** `|title` gives Asha Rao, `|lower` gives asha rao, `|capitalize` gives only the first letter of the text as a capital, and `{{ name|truncate(20) }}` shortens a long text.

```html
{{ item.name|upper }}
```
```python
name = "python workshop".strip().title()    # "Python Workshop"
print(name)
```
Changing only the display is safer, because the original data is kept. For emails, saving in lowercase is a good idea so that logins match.

### 407
Make the search also look in another column. ~change
> The search has one condition: the word appears in the title. Now it should also be true if it appears in the description. That is an OR, written as | in SQLAlchemy, with each part in brackets. If the second column is in another table, that table has to be joined first.

**In simple words:** until now the librarian looked only at the titles. Now you ask: "look at the titles or the authors".

**A column in the same table:**

```python
word = "delhi"
items = Item.query.filter(Item.name.ilike(f"%{word}%") | Item.location.ilike(f"%{word}%")).all()
print(len(items))
```

**A column in a linked table,** here the name of the staff member:

```python
word = "staff"
items = (Item.query.outerjoin(Item.staff)
         .filter(Item.name.ilike(f"%{word}%") | User.name.ilike(f"%{word}%"))
         .all())
print(len(items))
```

**Why `outerjoin` and not `join`?** With a normal join, items without a staff member disappear from the search, even if their own name matches.

**The real request:** "The search finds an exam only by its own name. Make it find it by the course's name as well." That is the second example.
W: `ilike("%a%" or "%b%")` doesn't work. Python takes the first text and ignores the second. Write two full conditions with `|` between them.

### 410
Show data from the database on the login page. ~change
> A page can show only what its route hands over. So far, the login route hands over nothing. It must run a query and pass the result on, also when the login failed and the form is shown again. And because everyone can see this page, only public things belong there.

**In simple words:** a notice board outside the locked door. You choose what hangs there, because people without a key can read it.

```python
@app.route("/welcome", methods=["GET", "POST"])
def welcome():
    if request.method == "POST":
        flash("Check the login here", "info")
    open_items = Item.query.filter_by(status="Open").all()
    return render_template("login.html", open_items=open_items)
```
```html
<h3>Open now</h3>
<ul>
  {% for item in open_items %}
    <li>{{ item.name }}</li>
  {% else %}
    <li>Nothing is open today</li>
  {% endfor %}
</ul>
```

**A typical request:** "Show the names of the current exams on the login page." Don't write the names into the HTML by hand. They must come from the database, so that they change by themselves.

**The general lesson:** any page can show any data. Find the route that renders the page, add a query, pass one more value, and write a loop. These four steps are always the same.

## Adding a limit
### 250 265
Limit how many of something can exist, for example five staff members. ~change
> "At most five" is a question about the moment before saving: how many are there already? If there are five, the next one would be the sixth, so you refuse. That is why it says >= 5 and not > 5. Try it with the fourth, the fifth and the sixth.

**In simple words:** a lift says "maximum 5 people". Before the next person enters, somebody counts those inside.

**The three parts of every limit:**

1. *Count what?* Decide which rows belong to it.
2. *Compare how?* `>= 5` refuses the sixth.
3. *Where?* Just before saving, in every route that can add one.

**The third point is often missed.** If staff can be added by registration and also by the admin, both routes need the check. A small function used by both keeps the rule in one place.

```python
@app.route("/admin/approve-limited/<int:user_id>", methods=["POST"])
def approve_limited(user_id):
    approved = User.query.filter_by(role="staff", is_approved=True).count()
    if approved >= 5:
        flash("Only 5 staff members are allowed", "danger")
        return redirect(url_for("admin_dashboard"))
    db.get_or_404(User, user_id).is_approved = True
    db.session.commit()
    return redirect(url_for("admin_dashboard"))
```
Test: with 4 it works, with 5 it is refused. If there are already 6, nobody is removed; only new ones are stopped.
W: Decide which ones count. Usually it is only the approved or active ones, not the waiting or blocked.

### 251
Don't allow a new record if too many are already open or pending. ~change
> This limit doesn't count everything, only what is still open. So the query asks for several statuses at once, with in_. When something is closed, the number goes down by itself, and a new one is allowed again.

**In simple words:** a teacher says "you may have at most three unfinished tasks". Finish one, and you can take a new one.

**What makes it different from the previous limit:** the count goes down again when something is closed. So the status is part of the question.

**For each user or for everybody?** Add `user_id=user.id` to the filter for a personal limit. Without it, the limit is shared by all users. Ask which one is wanted.

```python
def can_create_item(limit=5):
    active = Item.query.filter(Item.status.in_(["Open", "Pending"])).count()
    return active < limit
```
`in_` checks for any value in a list. Note the underscore: `in` is a Python keyword.

### 291
Add this business rule to your app. ~change
> A business rule is a sentence such as "a user may have at most three active bookings". To make code of it, ask three things: at which action does it apply, what must be known to decide, and what happens if it is broken? The check then stands directly before saving.

**In simple words:** a rule is a sentence with "only if" or "not more than". Your job is to turn the sentence into one `if`.

**Turn the sentence around.** The rule says what is allowed, but the code usually checks what is *not* allowed:

- "Only open items can be booked" → `if item.status != "Open": refuse`
- "At most 3 active bookings" → `if active >= 3: refuse`
- "Marks can't be above the maximum" → `if marks > maximum: refuse`

**Some rules sound strange,** such as "accept only course names with an even number of letters". Don't look for the sense in it. It is there to see whether you can write a condition that you didn't prepare.

Example: "only users aged 18 or above can book a Premium item":
```python
def allowed(user, item):
    if item.category == "Premium" and (user.age is None or user.age < 18):
        return False
    return True
```
Rules to practise on your own app: no booking on the start day, at most 3 active bookings, only one booking per date, no cancelling within 2 days of the start.

### 284
Hide the button if the user has already done the action. ~change
> The page needs to know what this user has already done. So the route collects the IDs of the booked items, and the template asks for each item: is it in this collection? If so, it shows a label instead of the button. The route behind the button still has to refuse a second booking.

**In simple words:** after you have voted, the polling page shows "You have voted" and no longer the button.

**Why send a set of IDs?** The template must answer "did this user book this item?" for every item in the list. With a set, that is one quick look each time. Without it, you would run a query for each item.

**The test:** book one item, reload the list, and check that only that item changed. Then log in as another user, and check that they still see the button.

```python
@app.route("/browse")
def browse():
    mine = Booking.query.filter_by(user_id=session.get("user_id"), status="Booked").all()
    return render_template("browse.html", items=Item.query.all(),
                           booked_ids={b.item_id for b in mine})
```
```html
{% if item.id in booked_ids %}
  <span class="badge text-bg-info">Already booked</span>
{% else %}
  <button class="btn btn-success">Book</button>
{% endif %}
```

### 266
Add negative marking or another scoring rule. ~change
> A score is a sum over all questions, and each question has three possible results: right, wrong or not answered. Without negative marking, only the first counts. Now the second subtracts something. The third must stay separate, or people would lose marks for leaving something out.

**In simple words:** in a game, you win points for hitting the target, lose some for hitting the wrong one, and nothing happens if you don't throw.

**Three results and not two:** right, wrong and skipped. Most mistakes happen because a skipped answer is None, and None isn't equal to the correct answer, so it counts as wrong.

**Write a small example and calculate it first.** 4 marks for right, minus 1 for wrong: 3 right, 1 wrong and 1 skipped gives 12 - 1 = 11. Then run the code.

**Can the total be below zero?** Ask. If not, end with `max(score, 0)`.

```python
def score(answers, correct, plus=4, minus=1):
    total = 0
    for question, right in correct.items():
        given = answers.get(question)
        if given is None:
            continue                 # not answered: 0
        total += plus if given == right else -minus
    return total

print(score({1: "A", 2: "C"}, {1: "A", 2: "B", 3: "D"}))   # 4 - 1 + 0 = 3
```
W: Don't treat an unanswered question as wrong.

### 408
Refuse a value above a maximum, for example marks over 100. ~change
> A value can be a number and still be nonsense, such as 150 out of 100. So after turning it into a number, you ask if it lies between the lowest and the highest allowed. The form can show the same limits, but only the check on the server is binding.

**In simple words:** a scale that goes up to 100 kilos can't show 130. Your form shouldn't accept what can't be true.

```python
def read_marks(text, maximum=100):
    try:
        marks = float(text)
    except (TypeError, ValueError):
        return None, "Enter a number"
    if not 0 <= marks <= maximum:
        return None, f"Marks must be between 0 and {maximum}"
    return marks, None

print(read_marks("85"))      # (85.0, None)
print(read_marks("130"))     # (None, 'Marks must be between 0 and 100')
print(read_marks("abc"))     # (None, 'Enter a number')
```

In the form: `<input type="number" name="marks" min="0" max="100">`.

**Where does the maximum come from?** If each exam has its own, take it from the record: `read_marks(text, exam.max_marks)`. A fixed 100 would then be wrong for an exam with 50 marks.

**Test the borders:** -1, 0, 100 and 101. Then an empty field.

**Do the same check when editing.** Many projects check the value when a record is created and forget it on the edit page.

## Account changes
### 283 286
Add a change-password option to the profile. ~change
> Why ask for the old password if the user is already logged in? Because somebody else may be sitting at the open computer. So the route first checks the old one against the stored hash, and only then saves the hash of the new one.

**In simple words:** to change the lock of a flat, you first show that you have the old key.

**What the route checks, in this order:**

1. Is the user logged in?
2. Is the current password right? `check_password_hash`.
3. Is the new one long enough, and typed the same way twice?
4. Save the hash of the new one, and commit.

**You can't show the old password in the form,** because nobody knows it. The database has only its hash.

```python
from werkzeug.security import generate_password_hash, check_password_hash

@app.route("/change-password", methods=["POST"])
def change_password():
    user = db.get_or_404(User, session.get("user_id") or 0)
    if not check_password_hash(user.password_hash, request.form.get("current", "")):
        flash("Current password is wrong", "danger")
    elif len(request.form.get("new", "")) < 8:
        flash("Use at least 8 characters", "danger")
    else:
        user.password_hash = generate_password_hash(request.form["new"])
        db.session.commit()
        flash("Password changed", "success")
    return redirect(url_for("edit_profile"))
```
Asking for the current password protects someone who left their laptop open.

### 258
Add a new user, edit the profile and show what changed. ~demo
> How can you tell if something was changed or created again? By the ID. If the row has the same ID before and after, and only the values differ, it was an UPDATE. If there is a new ID, a second record was added. A look into the table shows more than the page.

**In simple words:** take a photo before and a photo after, and compare them.

**What you should see:** the same `id`, the changed column with its new value, and everything else as before. If there is a second row with the new name, your code did an INSERT where it should have done an UPDATE.

**A tool for looking into the file:** the SQLite Viewer extension in VS Code, or DB Browser for SQLite. Install it before the viva, and know how to refresh it, because it may still show the old values.

To show the table, open the file with a SQLite viewer, or run `sqlite3 instance/app.db "SELECT id, name, email FROM user;"`. Using a viewer to *look* is fine; the rule is that the database must be *created* by your code.

### 259
Show blocked or inactive records differently in a list. ~change
> Inside the loop, each record passes by once, and you can look at its status and choose a different class. The structure of the table stays the same. Don't use only a colour, because some people can't see the difference. A short word such as "blocked" helps everyone.

**In simple words:** in a class list, the names of absent students are written in grey. They are still on the list, but you see the difference at once.

**A short way inside the tag:**

```html
<tr class="{{ 'table-danger' if user.is_blacklisted else '' }}">
```

**Why text as well as colour?** Some people can't tell red from green, and a printed page may be black and white. A small label with "Blocked" works for everyone.

```html
{% for user in users %}
<tr class="{{ 'table-danger' if user.is_blacklisted else '' }}">
  <td>{{ user.name }}</td>
  <td>{{ "Blacklisted" if user.is_blacklisted else "Active" }}</td>
</tr>
{% endfor %}
```
Check an active user too, to show their row didn't change.

## Making changes safely
### 262
Make a change that needs both the form and the route. ~change
> The form and the route are two files that must agree on a word: the name of the field. Nothing warns you if they don't. The route simply finds nothing, and in the worst case saves something empty. So always change both, and send the form once.

**In simple words:** two people agreed on a password for the door. If only one of them changes it, nobody gets in.

**Make a list of the places before you type.** For a renamed field these are the input in the form, the line in the route, perhaps the edit form as well, and perhaps JavaScript. Search the project for the old name, and go through the results.

**Test the full circle:** fill in the form, submit, and look at the saved value on a page or in the table. "The page opens" isn't a test of saving.

Example: rename the field `name` to `full_name`:
```html
<input name="full_name">
```
```python norun
name = request.form.get("full_name")
```
If you change only one side, `.get()` quietly returns None and an empty value is saved. That is why testing by submitting matters.

### 271
How do you change one route without breaking others?
> A change can have effects in places that you don't think of, because functions and templates are shared. So first look who else uses what you want to change. Then change as little as possible and test one page that you didn't mean to change. A commit beforehand lets you go back.

**In simple words:** before you pull a cable out, look where it goes.

**A safe routine for any change:**

1. Commit what works now.
2. Search for the name you are going to change.
3. Change one thing.
4. Test the page itself.
5. Test one other page that uses the same thing.

**Things that many pages share:** `base.html`, the models, helper functions and decorators. Be extra careful with those. A mistake in one route breaks one page, but a mistake in `base.html` breaks all of them.

`Ctrl+Shift+F` for the function name shows where else it is used, for example in `url_for`. If you rename a function, every `url_for` with the old name breaks.

### 299 191
There is an error. Find and fix it. ~change
> An error message looks frightening but is a good description. The last line says what happened. The lines above show the way there, and the last one that names your own file is the place. Look which value was used there. Usually it isn't what you think, very often None.

**In simple words:** an error message isn't a scolding. It is a note from the program that says what happened and where.

**Read it from the bottom up:**

1. **The last line:** the kind of error, and a short reason.
2. **Go up** until you see a file that *you* wrote. Lines with `site-packages` belong to Flask or SQLAlchemy.
3. **Open that line number.** The mistake is there, or in the value that arrives there.

**In a viva, think aloud:** "It says NoneType has no attribute name. So `user` is None. The query found nobody. I'll print the ID to see what I am searching for." Finding the cause calmly makes a better impression than never having an error.

| Error | Usual cause |
|---|---|
| `SyntaxError` / `IndentationError` | Missing colon, bracket or wrong spacing, often on the line *before* |
| `TemplateNotFound` | Wrong name, or not in `templates/` |
| `BuildError` | `url_for` with a wrong function name or missing argument |
| `NoneType has no attribute` | The query found nothing |
| `no such column` | Model changed, database not updated |
| `IntegrityError` | Duplicate, or a required value missing |
| `405 Method Not Allowed` | `methods` missing on the route |
| `The view function did not return a valid response` | A path without `return` |

### 409
Add a delete button with its route, or remove a button. ~change
> A delete button is a small form around a button, because deleting must be a POST. It carries the ID of the record in its address. Removing a button is the opposite task with a trap: the button disappears, but the address still works. So the route has to go or be closed as well.

**In simple words:** a button and its route are a switch and its lamp. A switch without a lamp does nothing. If you take the switch away, the wire is still live.

**Adding, in the template,** in the row of each record:

```html
<form method="POST" action="{{ url_for('remove_item', item_id=item.id) }}">
  <button class="btn btn-sm btn-outline-danger">Delete</button>
</form>
```

**And the route:**

```python
@app.route("/admin/items/<int:item_id>/remove", methods=["POST"])
def remove_item(item_id):
    admin = db.session.get(User, session.get("user_id") or 0)
    if admin is None or admin.role != "admin":
        abort(403)
    item = db.get_or_404(Item, item_id)
    if item.bookings:
        flash("This item has bookings, so close it instead", "warning")
    else:
        db.session.delete(item)
        db.session.commit()
        flash("Item deleted", "success")
    return redirect(url_for("items"))
```

**Removing a button** sounds trivial, but it is easy to get stuck. The skill being tested is finding the right template:

1. Look at the page's URL, and find its route.
2. Look at which template the route renders.
3. Search that file for the text on the button.
4. Delete the whole element, including its form, and reload the page.

If the text isn't in that file, look in `base.html` and in files that are added with `include`.

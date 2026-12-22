# Validation and security | Never trust what arrives from the browser. | Login, security and APIs
@lesson
**Validation asks: does this input make sense?** An email needs an @. Capacity can't be negative. An end date can't come before the start date.

**Do it twice, for two different reasons:**

- **In the browser** (HTML5 `required`, `type="email"`, `min="1"`), so the user gets quick feedback.
- **On the server** (Python `if` checks), because browser checks can be removed in five seconds. Press F12, delete the word `required`, submit.

So the browser check is for *comfort*, and the server check is for *safety*.

**Three attacks to be able to explain in one line each:**

| Attack | What happens | Your protection |
|---|---|---|
| SQL injection | Input is run as SQL | SQLAlchemy sends values as parameters |
| XSS | Input is run as JavaScript | Jinja escapes values automatically |
| CSRF | Another site submits a form as you | A secret token in each form |

**The usual shape of a validated route:** read → check → if bad, flash and show the form again → if good, save and redirect.
@end

## Validation
### 114
How do you validate a form and show errors? ~code
> Users make mistakes, and some try to do harm. So every value is checked on the server before it is used. The friendly way is to collect all problems and show them together, next to the fields, and to keep what was typed. Only when the list of problems is empty is anything saved.

**In simple words:** be a helpful clerk. Don't throw the form back with "wrong!". Mark every box that needs attention, keep what was correct, and hand it back.

**The plan in four lines:**

1. Read and clean: `.strip()` removes spaces at the ends.
2. Check each field, and put any message in a dictionary: `errors["email"] = "..."`.
3. If there are errors, render the form again with the errors and the old values.
4. If there are none, save and redirect.

**Why collect all errors first?** If you stop at the first one, the user corrects it, submits, and finds the next one. Three rounds for three mistakes is annoying.

```python
@app.route("/new-item", methods=["GET", "POST"])
def new_item():
    errors = {}
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        capacity = request.form.get("capacity", type=int)
        if not name:
            errors["name"] = "Name is required"
        if capacity is None or capacity < 1:
            errors["capacity"] = "Capacity must be at least 1"
        if not errors:
            db.session.add(Item(name=name, capacity=capacity))
            db.session.commit()
            return redirect(url_for("items"))
    return render_template("new_item.html", errors=errors, form=request.form)
```
```html
<input name="name" value="{{ form.name }}">
{% if errors.name %}<small class="text-danger">{{ errors.name }}</small>{% endif %}
```
`value="{{ form.name }}"` is what keeps the user's typing. Don't refill passwords.

### 110 152
What is the difference between frontend and backend validation?
> The same check can stand in two places with different purposes. In the browser it is quick and helps honest users. But the browser belongs to the user, who can switch the check off. On the server nobody can avoid it. So the first is for comfort, and the second for safety.

```drawing
three-walls
```

**In simple words:** frontend validation is a sign that says "no entry without a ticket". Backend validation is the person who checks the ticket.

| | Frontend | Backend |
|---|---|---|
| Runs in | The browser | Flask |
| Speed | At once, no request | After a request |
| Can be bypassed | Yes, easily | No |
| Can check the database | No | Yes |

**How can someone skip the frontend?** They can remove the attribute in the developer tools, turn JavaScript off, or send the request with a tool such as Postman without opening your page at all.

**"If the backend checks everything, why have the frontend check?"** Because it is kinder to the user and saves a request.

Show it live:

1. F12, find the input, delete `required`, and submit it empty.
2. The browser lets it through.
3. Your server should still reject it with a message.
T: Rules that depend on the database, such as "still available" or "not already booked", can only be checked reliably on the server.

### 111
How do you validate an email and a password? ~code
> There are three layers, and each catches what the one before missed. The browser checks the form of the email and the length of the password at once. The server checks again, and asks the database if the email is already used. And the unique rule in the database catches the rare case that two people register at the same moment.

**In simple words:** for the email you check three things: is it there, does it look like an email, and is it free? For the password: is it long enough, and does it follow the rules?

**How to check for a capital letter or a digit:**

```python
password = "Welcome123"
has_capital = any(c.isupper() for c in password)
has_digit = any(c.isdigit() for c in password)
long_enough = len(password) >= 8
print(has_capital, has_digit, long_enough)    # True True True
```

Read `any(...)` as "is there at least one character that…?" Practise exactly this change: one capital letter.

**Can code prove that an email is real?** Only the shape can be checked. To prove that it exists and belongs to the user, you must send a message with a link.

```python
import re

def check_account(email, password):
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email or ""):
        return "Enter a valid email"
    if User.query.filter_by(email=email).first():
        return "This email is already registered"
    if len(password or "") < 8:
        return "Password must have at least 8 characters"
    return None          # no problem

print(check_account("wrong", "12345678"))
```
The `unique=True` on the email column is the backup, in case two people register at the same moment.

### 112 296 278
How do you reject past dates or a wrong date range? ~code
> Text can't be compared in time, so you make real dates of both values first. Then "in the past" is simply smaller than today, and "end before start" is one smaller than the other. The min in the HTML form is comfortable, but only the check in the route counts.

**In simple words:** a calendar rule is a comparison of two dates. The hard part isn't the comparison. It is making sure that both sides are dates and not text.

**Think in cases before you type:**

- Start is yesterday → refuse
- Start is today → decide, and ask the examiner
- End is before start → refuse
- End is the same day as start → usually fine
- The text isn't a date at all → refuse, without a crash

**The order of checks matters too.** First convert, inside `try`. Then compare with today. Then compare the two dates with each other.

```python
from datetime import date, datetime

def check_dates(start_text, end_text):
    try:
        start = datetime.strptime(start_text, "%Y-%m-%d").date()
        end = datetime.strptime(end_text, "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return "Enter valid dates"
    if start < date.today():
        return "Start date is in the past"
    if end < start:
        return "End date is before the start date"
    return None
```
In the form, `<input type="date" min="{{ today }}">` helps the user, but the server check decides.

If asked to **change the cutoff**, test three days: the day before, the day itself and the day after. `<` allows today and `<=` does not.

### 389
In which places can you enforce a rule?
> Imagine a rule such as "no more than 20 places". The page can hide the button, but the page can be manipulated. The route can refuse, and nobody gets around that. The database can refuse too, even if the route has a mistake. The further inside a rule stands, the safer it is.

```drawing
three-walls
```

**In simple words:** a swimming pool for adults only. A sign on the fence (the page), a guard at the entrance (the route), and a locked gate (the database). The sign alone stops only polite people.

**The same rule, "capacity must be at least 1", in all three:**

| Place | How | Can it be bypassed? |
|---|---|---|
| Template | `<input type="number" min="1">` | Yes, in the developer tools |
| Route | `if capacity < 1:` flash and return | No |
| Database | `db.CheckConstraint("capacity >= 1")` in `__table_args__` | No, not even by your own code |

**Which place for which rule?**

- Depends only on the value, such as "not negative" → all three are possible.
- Depends on other rows, such as "not full" → the route.
- Must be true whatever happens, such as "unique email" → the database, plus a check in the route for a friendly message.

## Common attacks
### 171
How do you prevent SQL injection?
> Suppose you build a query by gluing text together, and the user types a piece of SQL instead of a name. The database can't know that this part came from outside and runs it. The solution is to send the command and the values separately. Then a value always stays a value, whatever it contains. SQLAlchemy does this by itself.

```drawing
sql-injection
```

**In simple words:** a clerk is told "find the customer named ____". Someone writes in the gap: "Asha, and then burn all files". A careless clerk does both. A careful clerk looks for a customer with that strange, long name and finds nobody.

**See it with a real string.** The code joins text: `"SELECT * FROM user WHERE name = '" + name + "'"`. The user types `' OR '1'='1`. The command becomes:

```sql
SELECT * FROM user WHERE name = '' OR '1'='1';
```

`'1'='1'` is always true, so every user is returned.

**With parameters,** the database receives the command first, with an empty place in it, and the value separately. The value can never become part of the command.

```python
from sqlalchemy import text
name = "x' OR '1'='1"

# Dangerous: text(f"SELECT * FROM user WHERE name = '{name}'")  returns everyone

rows = db.session.execute(
    text("SELECT * FROM user WHERE name = :name"), {"name": name}).all()
print(rows)      # []: treated as plain text
```
`User.query.filter_by(name=name)` is safe in the same way.

### 172
How do you prevent XSS (script injection)?
> A user writes a script tag into their profile name. If your page prints it unchanged, it runs in the browser of everyone who looks, with their login. Escaping turns the special characters into harmless text, so the browser shows the tag instead of running it. Jinja does this by default, unless you switch it off with safe.

**In simple words:** you leave a guest book open. One guest writes a normal line. Another writes "whoever reads this must hand over their keys", and your visitors' browsers obey anything that looks like code. Escaping turns such a line into plain text that is only read.

**What escaping does:** `<` becomes `&lt;` and `>` becomes `&gt;`. The browser shows the character, but doesn't start a tag.

**What an attacker wants:** to run a script in *another* person's browser, for example to send requests as that person or to read what is on their screen.

**When is your page at risk?** With `|safe`, with `Markup(...)` around user text, or when JavaScript puts user text on the page with `innerHTML`.

```html
<p>{{ review.comment }}</p>          <!-- escaped: safe -->
<p>{{ review.comment|safe }}</p>     <!-- runs any script inside: dangerous -->
```
Test it: register with the name `<script>alert(1)</script>`. You should see that text on the page and no popup.

### 170 294
What is CSRF, and how do you prevent it?
> Your browser adds your cookies to every request to a site, even if another site caused the request. So a bad page can contain a hidden form that sends something to your bank, and it arrives with your login. The defence is a secret value in each real form. The bad page can't know it, so its request is refused.

```drawing
csrf
```

**In simple words:** you are logged in to your bank in one tab. In another tab you open a funny website. That site has a hidden form which sends "transfer 1000" to your bank. Your browser attaches your bank's cookie by itself, so the bank thinks it was you.

**Why the token stops it:** your real page has a secret random value in the form. The other site can send a form, but it can't read your page, so it doesn't know the value.

**Don't mix up the two similar names:**

- **CSRF** is an attack that uses *your login*.
- **XSS** is an attack that puts *a script in the page*.

**Another protection** is the cookie setting `SameSite=Lax`, which stops the browser from sending the cookie with forms from other sites.

With Flask-WTF:

```python norun
from flask_wtf.csrf import CSRFProtect
csrf = CSRFProtect(app)
```
```html
<input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
```
On each POST the server compares the submitted token with the one tied to the session and rejects a mismatch.
W: If you didn't use Flask-WTF, your app probably has no CSRF protection. Say so and explain how you would add it.

### 175
Name a security risk in your project and how you handled it.
> One of the most common mistakes is trusting the number in the address. Somebody opens /booking/12, changes it to 13 and sees a stranger's booking. The login doesn't help, because they are logged in. The route has to ask one more question: does this record belong to this user?

**In simple words:** walk around your own house like a burglar. Which window did you leave open? Then say how you closed it.

**A strong answer has a small story:** "Booking pages have the ID in the URL. I logged in as a second user, changed the number, and could see someone else's booking. I added an owner check. Now it returns 403." That shows you tested, found and fixed something yourself.

**The formal name** for this risk is *broken access control*, and it is at the top of the well-known OWASP list of web risks. You can mention that if you want to go further.

Prepare **two** from your own code, each with: the risk, the protection, and how you tested it. Good choices:

- Opening an admin URL as a normal user → role check inside every admin route
- Changing the ID in a URL → owner check, such as `booking.user_id == user.id`
- Stolen database → passwords stored only as hashes
- Script typed into a text field → Jinja escaping
- Secret key written in the source → an honest weakness; the fix is an environment variable

### 330
How would you handle file uploads, such as a document or photo?
> A file from a stranger is more dangerous than a text. It could be a program, be huge, or have a name that overwrites another file. So you check type and size, give it a name of your own, and store it in a folder. The database keeps only the path, not the file itself.

**In simple words:** a post room doesn't put every parcel straight on your desk. It checks the sender, the size and the type, gives it a number, and stores it on a shelf. Your desk only gets a note with the number.

**Why not store the file in the database?** You can, but it makes the database large and slow. A path is short, and files on disk are easy to serve.

**Why change the file name?** Two users may both upload `photo.jpg`, and the second would overwrite the first. A name like `../../app.py` could even point outside your folder. `secure_filename` removes such parts, and a random prefix makes the name unique.

**Why set a limit?** Without one, a single huge file could fill the disk. With `MAX_CONTENT_LENGTH`, Flask refuses anything larger with a 413 error.

```python
import os, uuid
from werkzeug.utils import secure_filename

app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024     # 2 MB

@app.route("/upload", methods=["POST"])
def upload():
    file = request.files.get("document")
    if not file or not file.filename.lower().endswith(".pdf"):
        flash("Upload a PDF file", "danger")
        return redirect(url_for("home"))
    name = f"{uuid.uuid4().hex}_{secure_filename(file.filename)}"
    os.makedirs("uploads", exist_ok=True)
    file.save(os.path.join("uploads", name))
    return "Saved"
```
The form needs `enctype="multipart/form-data"`, otherwise `request.files` is empty.
T: The same code works for a résumé, an ID proof, a medical report or a profile photo. Change the allowed file types.
W: The extension alone doesn't prove what a file is. If uploads are private, check the login before sending a file back.

### 390
What is CORS?
> A page from site A must not secretly read your data from site B. So the browser blocks scripts from reading answers of another origin. But sometimes this is wanted, for example if your own frontend runs on another port. With CORS headers, the server B says: "Site A may read this."

```drawing
cors
```

**In simple words:** a school gives reports only to a child's own family. If an uncle comes, the school checks a list on which the parents wrote who else is allowed. The CORS headers are that list.

**What is an origin?** Three things together: the scheme, the host and the port. So `http://localhost:5173` and `http://localhost:5000` are *different* origins, because the ports differ. That is why MAD2 students meet this error: Vue and Flask run on two ports.

**Who does the blocking?** The browser, not the server. The same request from Postman works, which confuses many people.

**CORS or CSRF?** The names look alike, but:

- CORS *allows* something: other sites may read my replies.
- CSRF is an *attack*: another site sends a request with my login.

In Flask, the `flask-cors` extension adds the headers. Allow only the origins you need, not every one.

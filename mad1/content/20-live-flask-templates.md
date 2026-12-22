# Live coding: Flask and templates | Small programs you should be able to write from a blank file. | Demo and live coding
@lesson
**Live coding tasks are small.** Usually 5 to 15 lines. The examiner is checking that you can really write code, not that you can write a lot.

**A method that works every time:**

1. **Repeat the task** in your own words. "So I need a route that shows the names of all open items."
2. **Say the parts:** a route, a query, a template.
3. **Write the smallest version that runs,** even with fake data.
4. **Run it.** Then add the rest.
5. **Test one odd case:** empty list, missing value, exact boundary.

**Three templates in your head cover most tasks:**

- **Show something:** route → query → `render_template`
- **Accept something:** form → route with POST → read → save → redirect
- **Change something:** button in a small POST form → route with an ID → get → modify → commit → redirect

**You may have to write in an empty Notepad.** Then nothing runs, there are no colours, and the examiner reads your text. Write the plan as comments first, keep the indentation clean, and say your assumptions, such as "I assume that the models are imported".

**You can't write everything, so ask what is wanted.** "Shall I write only the route, or the template too?" saves time and shows that you know both parts.

**When you get an error, don't panic and don't delete everything.** Read the *last* line of the error first. It says what went wrong. Then find the last line that mentions *your* file. Fixing your own error calmly makes a good impression.
@end

## Python warm-ups
### 249
Write a small Python function, for example the largest number in a list. ~code
> How would you find the largest number in a long list on paper? You remember the first, go through the others, and replace what you remember whenever you see a larger one. The code does exactly that. Think about the start: beginning with 0 is wrong if all numbers are negative.

**In simple words:** walk along a row of people and look for the tallest. You start by pointing at the first person. Whenever you meet someone taller, you point at them instead. At the end, you are pointing at the answer.

**Line by line:**

1. `if not numbers` is true for an empty list. There is nobody to point at, so return None.
2. `best = numbers[0]` points at the first.
3. The loop compares each number with the best so far.
4. `return best` stands *after* the loop, at the same indentation as `for`. If you put it inside, the function stops after the first number.

**Why not use `max()`?** In real code you would. Say that, and then write the loop, because the examiner wants to see your logic.

```python
def largest(numbers):
    if not numbers:
        return None
    best = numbers[0]
    for n in numbers:
        if n > best:
            best = n
    return best

print(largest([4, 9, 2]))     # 9
print(largest([-5, -2]))      # -2
print(largest([]))            # None
```
W: Starting with `best = 0` is a classic bug: it fails for all-negative lists.

### 214
Take two numbers and return the sum. ~code
> Whatever comes from a form or a URL is text, even if it looks like a number. And plus means something different for text: "2" + "3" is "23". So first turn both into numbers, and only then add. Turning them can fail, because users also type letters.

**In simple words:** whatever comes through a URL is text, even if it looks like a number. "2" and "3" placed side by side make "23", just like letters.

**Two ways to receive the numbers.** The example reads them from the query string. If the examiner says "from the URL", they may mean the path:

```python
@app.route("/add/<int:a>/<int:b>")
def add_from_path(a, b):
    return f"Sum = {a + b}"
```

Open `/add/2/3` and you get 5. Here Flask converts the values, so you don't need `int()`.

**One detail:** `<int:a>` doesn't accept negative numbers. The query string version with `type=float` does.

```python
@app.route("/sum")
def add_numbers():
    a = request.args.get("a", type=float)
    b = request.args.get("b", type=float)
    if a is None or b is None:
        return "Enter two numbers", 400
    return f"Sum = {a + b}"
```
Try `/sum?a=2&b=3`. Without the conversion, "2" + "3" gives "23".

### 215 222
Show only the even numbers from a list. ~code
> A number is even if nothing is left when you share it between two. The sign for "what is left" is %. So `n % 2 == 0` asks the question directly. Everything else is the usual pattern: go through the list and keep what passes the test.

**In simple words:** give sweets out in pairs. If none is left over, the number was even. The percent sign `%` gives what is left over.

**Read the short form aloud:** `[n for n in numbers if n % 2 == 0]` says "n, for each n in numbers, if n divided by 2 leaves 0".

**The long form,** if you prefer it in a viva:

```python
even = []
for n in [1, 2, 3, 4, 5, 6]:
    if n % 2 == 0:
        even.append(n)
print(even)    # [2, 4, 6]
```

**Easy changes to expect:** odd numbers (`!= 0`), multiples of 3 (`n % 3 == 0`), or the sum of the even ones (`sum(...)`).

```python
numbers = [1, 2, 3, 4, 5, 6]
print([n for n in numbers if n % 2 == 0])    # [2, 4, 6]

for n in numbers:
    print(n, "even" if n % 2 == 0 else "odd")
```
The same in Jinja:
```html
{% for n in numbers %}
  {{ n }} is {% if n % 2 == 0 %}even{% else %}odd{% endif %}<br>
{% endfor %}
```

## Flask from scratch
### 216 196 263
Write a Hello World Flask app from scratch. ~code
> The smallest Flask app has only four parts: get Flask, make an app, connect an address to a function, and start the server. Every larger project is built around these four. If you understand what each line does, you never have to learn it by heart.

**In simple words:** these few lines are the smallest shop that can open: a building, one door, something to give the visitor, and opening hours.

**Say this while you type:**

1. "I import the Flask class."
2. "I create the app. `__name__` tells Flask where this file is, so it can find the templates."
3. "This decorator connects the home URL to the function below."
4. "The function returns what the browser will show."
5. "If this file is run directly, start the server, with debug on so that errors are shown."

**Practise until it takes one minute without looking.** It is a common start for the coding part.

```python
from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "Hello World"

if __name__ == "__main__":
    app.run(debug=True)
```
Run `python app.py` and open `http://127.0.0.1:5000`.
W: Don't name the file `flask.py`. Then `from flask import Flask` imports your own file and fails.

### 238
Make a route that greets a person by name. ~code
> Part of the address can be a gap, and Flask hands its content to your function. So one route greets everybody. But whatever a stranger can type into the address can also be a piece of script. A template makes it harmless. Gluing it into HTML by hand doesn't.

**In simple words:** the URL has a gap, and whatever the visitor writes there comes into your function as a variable.

**Three names that must be the same:** `<name>` in the route, `name` in the function's brackets, and the name you use inside. The fourth one, on the left side in `render_template(..., name=name)`, is what the template will call it.

**What is dangerous about the quick version** `return f"<h1>Hello {name}</h1>"`? A visitor could write HTML in the URL and it would run. For a single task in Notepad it is accepted, but mention the risk and you gain a point.

```python
@app.route("/hello/<name>")
def greet(name):
    return render_template("hello.html", name=name)
```
`hello.html` contains `<h1>Hello {{ name }}!</h1>`. Using a template also escapes the name safely.

### 358
Read name and course from the URL and return JSON. ~code
> Everything after the question mark arrives in `request.args` as pairs of name and value. The user may forget one, so check first, and answer with 400 if something is missing. jsonify turns a dictionary into JSON and also tells the receiver that it is JSON.

**In simple words:** the URL carries two labelled values, and you give them back in a labelled package.

**Trace one request, `/student?name=Asha&course=MAD1`:**

1. Flask matches only `/student`. The part after `?` plays no role in the matching.
2. `request.args` is like a dictionary: `{"name": "Asha", "course": "MAD1"}`.
3. Both are present, so the check passes.
4. `jsonify` makes the text and sets the content type to `application/json`.

**What if there is a space in the name?** It is written as `%20` or `+` in the URL. Flask changes it back for you.

```python
@app.route("/student")
def student():
    name = request.args.get("name")
    course = request.args.get("course")
    if not name or not course:
        return jsonify(error="name and course are required"), 400
    return jsonify(name=name, course=course)
```
Test: `/student?name=Asha&course=MAD1`

### 397
Write a route in an empty Notepad, without your project open. ~code
> Without your project and without autocomplete, only the thinking is left. Nearly every route has the same skeleton: which address, what comes in, what do I look up, what if there is nothing, what goes back. Write these five as comments, and then fill in the code between them.

**In simple words:** it is an exam on paper. There are no colours, no autocomplete and no old code to copy from. What remains is the pattern in your head, so keep one pattern that fits almost everything.

**The pattern:**

```python
@app.route("/items/open")                                  # 1. the address
def open_items():                                          # 2. the function
    items = Item.query.filter_by(status="Open").all()      # 3. the query
    return render_template("open.html", items=items)       # 4. the page
```

**And the page that belongs to it:**

```html
<h2>Open items</h2>
{% for item in items %}
  <p>{{ item.name }}</p>
{% else %}
  <p>Nothing found</p>
{% endfor %}
```

**Questions you may have here:**

- *Must I write the imports?* Ask. Usually one line is enough: "I assume that app, db and the models are imported."
- *May I look at my models?* Many examiners allow it, and some don't. So learn the names of your main tables and columns.
- *Must I add the login check?* Say it: "In my project I would add the login decorator here." Write it if there is time.
- *Does it have to run?* Mostly not. The examiner reads it. Check brackets, quotes, colons and indentation once before you say "done".

**Practise these six in Notepad:** Hello World, a login route, a registration route, a filtered list, one record by its ID, and a form that posts to a route.

### 398
Take marks from the URL and return pass or fail. ~code
> The marks stand in the address, and int makes a number of them, so that you can compare. The comparison is one if. The more interesting part is the border: does exactly 40 pass? And what about 150 marks out of 100?

**In simple words:** a gate with a height mark. Anyone who reaches the line may pass.

```python
@app.route("/result/<int:marks>")
def result(marks):
    if marks > 100:
        return "Marks must be between 0 and 100", 400
    return "Pass" if marks >= 40 else "Fail"
```

**Test three values around the limit:** `/result/39`, `/result/40` and `/result/41`. The middle one shows whether you wrote `>` or `>=`.

**Why is there no check for negative numbers?** `<int:marks>` accepts only digits, so `/result/-5` doesn't match the route and gives a 404.

**Variations to expect:** grades with `if / elif / else`, even or odd, the larger of two numbers, or showing the result in a template.

## Forms
### 217 239
Make a form, read it in Flask and show the values on another page. ~code
> A value travels from one page to another through your route. The first page has a form, the route receives it, and hands the value to the second page. The connection between form and route is only the name of the field. If it differs by one letter, nothing arrives.

**In simple words:** one page asks, one function listens, one page answers. Three pieces, joined by names.

**Check the three connections:**

1. The form's `action="/details"` and the route `"/details"`.
2. The input's `name="city"` and `request.form.get("city")`.
3. The template's `{{ city }}` and `city=city` in `render_template`.

If nothing appears on the second page, one of these three is spelled differently.

**Why does one route do both jobs?** GET shows the empty form and POST handles the answers. The `if request.method == "POST"` line separates them. Two separate routes would also be fine.

```html
<!-- form.html -->
<form method="POST" action="/details">
  <input name="name" placeholder="Name" required>
  <input name="city" placeholder="City" required>
  <button>Send</button>
</form>
```
```python
@app.route("/details", methods=["GET", "POST"])
def details():
    if request.method == "POST":
        name = request.form.get("name")
        city = request.form.get("city")
        return render_template("result.html", name=name, city=city)
    return render_template("form.html")
```
```html
<!-- result.html -->
<p>{{ name }} lives in {{ city }}</p>
```
This is one of the most important live tasks. Practise until you can do it in three minutes.

### 237 211
Write a login form and route. ~code
> A login is a comparison. The form brings an email and a password. The email finds the account, and the password is checked against the stored hash. If both fit, the session remembers the ID. Whatever is wrong, the message stays the same, so that nobody can find out which emails exist.

**In simple words:** four questions in a row. Did they submit? Do I know this email? Is the password right? Where should they go?

**If you must write it in an empty Notepad,** write the skeleton first and fill it in:

```text
route with GET and POST
  if POST:
     find the user by email
     if user and password is right:
         save the id in the session
         redirect
     show an error
  show the form
```

**What examiners look for:** `methods` with both values, the check on the hash and not on plain text, a `return` in front of `redirect`, and the last line outside the `if`.

**With Flask-Login,** `login_user(user)` takes the place of the session line. The rest is the same.

```html
<form method="POST">
  <input type="email" name="email" required>
  <input type="password" name="password" required>
  <button>Login</button>
</form>
```
```python
from werkzeug.security import check_password_hash

@app.route("/enter", methods=["GET", "POST"])
def enter():
    if request.method == "POST":
        user = User.query.filter_by(email=request.form.get("email")).first()
        if user and check_password_hash(user.password_hash, request.form.get("password", "")):
            session["user_id"] = user.id
            return redirect(url_for("home"))
        flash("Wrong email or password", "danger")
    return render_template("login.html")
```
A form without `action` posts to the current URL.

### 236
Write a registration route. ~code
> A registration creates an account from data that you can't trust. So before saving you ask: is everything filled in, is this email still free, is the password long enough? The password becomes a hash. The role isn't asked for, or somebody could register as an admin.

**In simple words:** opening an account at a bank: they check your form, make sure that you don't already have an account, lock your PIN away, and then create the account.

**The order of the checks has a reason:**

1. Empty fields first, because that needs no database.
2. Then the duplicate email, which needs one query.
3. Hash the password only when everything else is fine, because hashing is slow on purpose.

**The form that belongs to it** is often asked together with the route:

```html
<form method="POST">
  <input name="name" placeholder="Name" required>
  <input type="email" name="email" placeholder="Email" required>
  <input type="password" name="password" minlength="8" required>
  <button>Register</button>
</form>
```

```python
from werkzeug.security import generate_password_hash

@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        if not name or not email or len(password) < 8:
            flash("Fill all fields; password needs 8 characters", "danger")
        elif User.query.filter_by(email=email).first():
            flash("Email already registered", "warning")
        else:
            db.session.add(User(name=name, email=email,
                                password_hash=generate_password_hash(password)))
            db.session.commit()
            return redirect(url_for("login"))
    return render_template("register.html")
```
W: Never take `role` straight from the form without checking it. Someone could send `role=admin`.

### 189 273 183
Add a password or email rule during registration. ~change
> A new rule is a new if, and the question is where it goes. It belongs into the POST part, after reading the values and before saving. In the browser alone it would be useless, because the user can remove it there. Test it at the border: one below, exactly at, and one above.

**In simple words:** you are adding one more question for the guard at the gate. If the answer is no, the person gets a reason and stays outside.

**Where exactly does the line go?** After the values are read, and before the user is created. In an `if / elif / else` chain, add an `elif`.

**This rule can also be asked for the login page.** Two examples: "only usernames with an even length can log in, even if the password is right", and "show an error if the password's length is odd". The check is the same; only the place is different:

```python
def may_log_in(username, password_ok):
    if len(username) % 2 != 0:
        return "Username length must be even"
    return None if password_ok else "Wrong email or password"

print(may_log_in("asha", True))     # None, so login continues
print(may_log_in("meera", True))    # Username length must be even
```

**After the change, test three users:** one that breaks the rule, one that meets it, and an existing account that worked before.

```python
def password_problem(password):
    if len(password) < 8:
        return "Use at least 8 characters"
    if not any(c.isdigit() for c in password):
        return "Add at least one number"
    if not any(c.isupper() for c in password):
        return "Add at least one capital letter"
    return None

print(password_problem("pass1234"))    # Add at least one capital letter
print(password_problem("Pass1234"))    # None
```
Some rules are deliberately odd, to be sure you didn't prepare them. One real example: "accept only emails with an even length":
```python
email = "asha@mail.com"
if len(email) % 2 != 0:
    print("Email length must be even")     # 13 characters, so this prints
```
Test exactly at the limit: 7, 8 and 9 characters.

## Jinja loops
### 213 334 219
Pass a list to a template and show it with a loop. ~code
> The route and the template are separate worlds. A value crosses only if you hand it over by name in `render_template`. On the other side, the loop repeats a piece of HTML once for each element. If the list is empty, the else part of the loop is shown.

**In simple words:** the route hands a pile of cards to the template, and the template reads out one card after another.

**The two names in a loop:** in `{% for name in names %}`, `names` is the whole pile, which must match what the route sends. `name` is the card in your hand, and you can call it anything.

**If the items are records and not plain words,** use a dot: `{{ user.name }}`, `{{ user.email }}`. "Loop over the students and show the email and name" is one of the most common tasks, and it is just this loop with two values.

```python
@app.route("/names")
def names():
    return render_template("names.html", names=["Asha", "Ravi", "Meera"])
```
```html
<ul>
  {% for name in names %}
    <li>{{ name }}</li>
  {% else %}
    <li>No names yet</li>
  {% endfor %}
</ul>
```
For the numbers 1 to 5, pass `numbers=[1, 2, 3, 4, 5]`, or use `{% for n in range(1, 6) %}` in the template. The end of `range` is not included.

### 220 335
Show records in a table with a loop. ~code
> A table with 100 records has 100 rows that all look alike. So you write one and put it into a loop. The headings stay outside, because they appear only once. A typical mistake is a loop around the whole table, which then prints 100 tables.

**In simple words:** the heading is printed once at the top of a sheet. Only the lines below it repeat.

**Decide what is inside the loop:** put your finger on each part and ask "is there one of these per record?" The `table`, no. The heading row, no. The data row, yes. The cells are inside that row, so they repeat with it.

**An empty table looks broken,** so add a row for that case before `endfor`:

```html
{% for item in items %}
  <tr><td>{{ item.name }}</td><td>{{ item.location }}</td></tr>
{% else %}
  <tr><td colspan="2">No items yet</td></tr>
{% endfor %}
```

```html
<table class="table">
  <tr><th>#</th><th>Name</th><th>Location</th></tr>
  {% for item in items %}
  <tr>
    <td>{{ loop.index }}</td>
    <td>{{ item.name }}</td>
    <td>{{ item.location }}</td>
  </tr>
  {% endfor %}
</table>
```
W: If the headings repeat for every row, the heading `tr` is inside the loop.

### 235 221
Combine a loop and a condition. ~code
> The loop brings the records one after the other, and the condition decides what happens with each. So the if stands inside the for. If you only want to see some of them at all, it is better to ask the database for just those, because it then sends less.

**In simple words:** you go through a pile of letters, and open only the ones with your name on them.

**Two forms, with a small difference:**

- `{% for item in items if item.status == "Open" %}` chooses before the loop starts. `loop.index` counts only the chosen ones.
- An `{% if %}` inside the loop looks at every item, and shows only some. `loop.index` counts all of them, so the numbers have gaps.

**When would you use the inner one?** When you want to show every record, but in different ways, such as a green label for open ones and a grey one for closed.

```html
{% for item in items if item.status == "Open" %}
  <p>{{ item.name }}</p>
{% else %}
  <p>No open items</p>
{% endfor %}
```
Writing the `if` on the `for` line has a benefit: `else` then also runs when nothing matches. With an inner `if`, you would see a blank page.
F: Where is filtering better, in the query or in the template? (The query, since less data is loaded.)

### 218
Show a "Popular" badge when something has many bookings. ~code
> The badge isn't stored anywhere. It is a decision that is made anew each time the page is shown: are there enough bookings? Pay attention to the border, because "at least 10" (>=) and "more than 10" (>) differ exactly at 10.

**In simple words:** a bookshop puts a "Bestseller" sticker on books that sold more than a certain number. Nobody edits the book. The sticker depends on the count.

**Should cancelled bookings count?** Ask, or decide and say so. `item.bookings|length` counts all of them. To count only the active ones:

```html
{% if item.bookings|selectattr("status", "equalto", "Booked")|list|length >= 10 %}
  <span class="badge text-bg-warning">Popular</span>
{% endif %}
```

That line is long, which is a sign that the count should come from the route instead.

```html
{{ item.name }}
{% if item.bookings|length >= 10 %}
  <span class="badge text-bg-warning">Popular</span>
{% endif %}
```
Ask whether exactly 10 counts. "At least 10" is `>=`, "more than 10" is `>`.

For a long list, count in the query and pass the number in. `item.bookings|length` loads every booking of every item.

### 202
Show a button only when a condition is met. ~code
> If you put a button into an if, the page contains it only when the condition is true. But a button is only a shortcut to an address, and the address still exists. So the route behind it has to ask the same question again.

**In simple words:** a shop shows the "Buy" button only while the product is in stock. If it isn't, there is a short note, so people understand why the button is missing.

**A typical change:** "Show the Evaluate button before the exam ends, not only after." You don't write a new button. You find the existing `if` and change its condition. So first find the button in the template, then look at the `if` above it, and then look for the same condition in the route.

**Don't forget the route.** If the template now shows the button earlier but the route still refuses, the user gets an error after clicking. Change both.

```html
{% if item.status == "Open" %}
  <button class="btn btn-primary">Book</button>
{% else %}
  <span class="text-muted">Not available</span>
{% endif %}
```
Any comparison works the same way: `{% if item.capacity > 0 %}`, or `{% if user.role == "admin" %}`.
T: In a placement app this could be "show Apply only if the salary is above 5 lakh", and in a quiz app "show Start only if the quiz is active".
W: Hiding the button doesn't stop someone from sending the request directly.

### 194
Show the current date and time on a page. ~code
> The server knows the time, so the route asks for it and gives it to the template. What the user sees is the moment when the page was made. It stands still like a photo, until the page is loaded again. A running clock would need JavaScript in the browser.

**In simple words:** it is a photo of a clock, not a clock. It shows the time when the photo was taken.

**The letters in `strftime`:**

| Code | Gives |
|---|---|
| `%d` | 25 |
| `%m` / `%b` | 12 / Dec |
| `%Y` | 2026 |
| `%H:%M` | 18:30 |
| `%I:%M %p` | 06:30 PM |

**If the time is some hours wrong,** the server's clock is set to another time zone, usually UTC. On your own laptop it matches.

```python
from datetime import datetime

@app.route("/now")
def now():
    return render_template("now.html", now=datetime.now())
```
```html
<p>{{ now.strftime("%d %b %Y, %I:%M %p") }}</p>
```
This is the time when the page was generated on the server. It doesn't tick, because that needs JavaScript.

### 399
Show one record in a table. ~code
> If there is only one record, there is nothing to repeat, so you need no loop. The template gets one object and reads its fields with a dot. But one record may also be none. That case needs an answer of its own, or the page crashes.

**In simple words:** a loop is for reading a list of names aloud. For one name, you just read it.

```python
@app.route("/profile/<int:user_id>")
def profile_page(user_id):
    user = db.get_or_404(User, user_id)
    return render_template("profile.html", user=user)
```
```html
<table class="table">
  <tr><th>ID</th><th>Name</th><th>Email</th></tr>
  <tr>
    <td>{{ user.id }}</td>
    <td>{{ user.name }}</td>
    <td>{{ user.email }}</td>
  </tr>
</table>
```

**A trap:** if the query ends with `.all()`, you have a list, even if it contains one row. Then `user.name` prints nothing, because a list has no name. Use `.first()` or `get`, or write a loop.

**Jinja shows nothing for an unknown name** and gives no error. So if a cell is empty, check the spelling in the template and in `render_template`.

### 400
Show a different button for each role. ~code
> The template can look at the role and choose which button to print. That makes the page tidy, because everybody sees only what concerns them. It isn't a protection, though. Each address behind the buttons still has to check the role itself.

**In simple words:** a waiter brings the children's menu, the normal menu or the staff menu, after one look at who is sitting there.

```html
{% if user.role == "admin" %}
  <a class="btn btn-danger" href="/admin">Manage users</a>
{% elif user.role == "staff" %}
  <a class="btn btn-warning" href="/staff">My items</a>
{% else %}
  <a class="btn btn-primary" href="/my-bookings">My bookings</a>
{% endif %}
```

**Only one part is used:** Jinja goes from the top and stops at the first condition that is true.

**Where does `user` come from?** With Flask-Login, `current_user` is available in every template. With your own session, pass the user from the route, or test `session.get("role")` if you saved it at login.

**If all users see the last button,** the comparison is probably failing. Print `{{ user.role }}` on the page: it may be "Admin" with a capital letter.

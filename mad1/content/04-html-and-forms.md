# HTML and forms | Page structure, and how user input leaves the browser. | Web basics
@lesson
**HTML describes what things are**, not how they look. A heading is a heading, a table is a table. CSS handles the looks later.

HTML is made of **elements**, usually an opening tag, content and a closing tag, with **attributes** for extra information:

```html
<a href="/items">View items</a>
```

Here `a` is the tag, `href` is an attribute, and "View items" is the content.

**Every page has the same frame:**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Items</title>
</head>
<body>
  <h1>Available items</h1>
</body>
</html>
```

`head` is information *about* the page. `body` is what you see.

**Forms are the most important part for the viva**, because they are how users send data to Flask. Three things must line up:

1. `action` is **where** the data goes. It must match a Flask route.
2. `method` is **how** it goes. The route must allow that method.
3. `name` is **what each value is called**. It must match what you read in `request.form`.

If a form "does nothing", one of these three is almost always wrong.
@end

## Structure
### 64
Explain the structure of an HTML page.
> A page has two parts with different readers. The head is for the browser: the title, the character set and the links to CSS. The body is for the person: everything you see. The doctype in the first line tells the browser to follow the modern rules.

**In simple words:** an HTML page is like a letter in an envelope. The `head` is what is written on the envelope: information *about* the letter. The `body` is the letter that people read.

**A complete small page:**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Items</title>
  <link rel="stylesheet" href="/static/style.css">
</head>
<body>
  <h1>All items</h1>
  <p>Choose one to see its details.</p>
</body>
</html>
```

**Why each part is there:** `lang` helps screen readers and translation, `charset` makes letters such as é or हि display correctly, and `title` is the text on the browser tab.

Elements you should be able to point to in your own page: `nav`, `h1` to `h6`, `p`, `a`, `img`, `table`, `form`, `div`, `button`.

`<!doctype html>` tells the browser to use modern standards mode. `<meta name="viewport" ...>` is what makes Bootstrap's responsive layout work on phones.

### 59
What is the difference between div and span?
> Sometimes you want to group things only so that you can style them. For that, HTML has two empty boxes without a meaning. A div makes a block: it starts on a new line and takes the full width. A span stays inside a line of text and is only as wide as its words.

**In simple words:** a `div` is a box that takes a whole shelf for itself. A `span` is a highlighter that marks a few words in a line.

**Use them like this:** put a `div` around a group of things you want to move, colour or space together, such as a card. Use a `span` when you want to style part of a sentence, such as a status word in green.

**What "block" and "inline" change:** a block element accepts a width, a height and space above and below. An inline element ignores width and height, because it follows the text. That is why setting a width on a `span` seems to do nothing.

```html
<div class="card">
  Status: <span class="badge bg-success">Open</span>
</div>
```
F: Can CSS change this? (Yes, with `display: inline`, `block` or `flex`.) | Why not use div for everything? (Tags like `nav`, `main` and `button` carry meaning, which helps screen readers.)

### 63
How do links work in HTML?
> A link is text with an address behind it, in the href. When you click it, the browser sends a GET request to that address. This has a consequence: a link should only show something. Programs such as search engines follow links on their own, so a link that deletes would be dangerous.

**In simple words:** a link is a signpost. Clicking it doesn't send anything; it only takes you to an address.

**The kinds of addresses you can write:**

- `/items` is a path on your own site. In Flask, write it with `url_for`.
- `https://example.com` is another site.
- `#reviews` jumps to the element with `id="reviews"` on the same page.
- `mailto:help@example.com` opens the mail app.

`target="_blank"` opens a new tab.

```html
<a href="{{ url_for('items') }}">All items</a>
<a href="#rules">Jump to the rules</a>
<h2 id="rules">Rules</h2>
```

### 326
What is the difference between the a tag and the link tag?
> The names are confusing, because the link tag isn't a link that you click. The a tag is the clickable one, in the body. The link tag stands in the head and tells the browser which file belongs to this page, usually the stylesheet.

**In simple words:** the `a` tag is a door for the visitor. The `link` tag is a delivery for the page itself, telling the browser to fetch a stylesheet or an icon.

| | `a` | `link` |
|---|---|---|
| Lives in | `body` | `head` |
| Visible | Yes | No |
| Happens | When clicked | While the page loads |
| Closing tag | `</a>` | None |

The names cause the confusion: the tag called `link` is not the one that makes a link.

```html
<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
```

### 61 231
Create an HTML table and explain its tags. ~code
> A `table` is built row by row, not column by column. `table` is the frame, `tr` is one row, and inside it come the cells: `th` for headings and `td` for data. Because all data rows look the same, you write one and let a loop repeat it.

**In simple words:** HTML builds a table row by row, not column by column. You open a row, put its cells in from left to right, close it, and start the next one.

**Build it in this order:**

1. `table` as the outside.
2. `thead` with one `tr`, and one `th` for each heading.
3. `tbody` with one `tr` for each record, and one `td` for each value.
4. Count: each row must have as many cells as there are headings.

**Typical request:** "Write a table with user ID, name, email and role." That is four `th` and four `td`. To join cells, use `colspan="4"`, for example for a row that says "No records found".

```html
<table class="table">
  <thead>
    <tr><th>Item</th><th>Location</th><th>Capacity</th></tr>
  </thead>
  <tbody>
    <tr><td>Python Workshop</td><td>Delhi</td><td>20</td></tr>
  </tbody>
</table>
```
For more columns, add one `th` in the heading and one `td` in **every** row.
F: How would you fill the rows from the database? (A Jinja loop around the `tr`.)

### 369
What is a markup language?
> A plain text doesn't say what its parts are. A markup language adds labels: this is a heading, this is a list. HTML does this for web pages. It describes, but it can't decide or calculate anything, and that is why it isn't a programming language.

**In simple words:** a teacher marks a text with a pen: this line is the title, underline this word, start a new paragraph here. The marks aren't part of the story. They tell the printer what to do.

**HyperText** means text with links, so that you can jump from one document to another.

**Where do loops in HTML come from, then?** From Jinja. The loop runs on the server and *writes* HTML. The HTML that arrives in the browser has no loop in it.

| | Example | Can it decide or repeat? |
|---|---|---|
| Markup language | HTML, XML, Markdown | No |
| Style language | CSS | Only simple conditions, such as the screen's width |
| Programming language | Python, JavaScript | Yes |

### 370
What is the difference between the strong and b tags?
> On the screen they look the same: bold. But a screen reader or a search engine can't see bold. strong tells them that this text is important. b only says "print it thicker". So choose by meaning, and leave the look to CSS.

**In simple words:** `strong` is raising your voice because it matters. `b` is writing with a thicker pen because it looks nice.

```html
<p><strong>Warning:</strong> this can't be undone.</p>
<p>The key word is <b>routing</b>.</p>
```

**Why does meaning matter if they look the same?** Search engines and screen readers can't see bold letters. They read the tags. This idea is called *semantic HTML*, and it is also why `nav` and `button` are better than a plain `div`.

If you want bold text only for the design, use CSS: `font-weight: bold`.

### 413
What is semantic HTML?
> You could build a whole page from div boxes, and it would look fine. But a program that reads the page, such as a screen reader, would see only boxes. Tags such as nav, main and footer say what each part is for. So the page has a structure that others can understand, and your code is easier to read too.

```html
<header>Logo and title</header>
<nav><a href="/items">Items</a></nav>
<main>
  <article><h2>Music Night</h2><p>Saturday, 7 pm</p></article>
</main>
<footer>Contact</footer>
```

**In simple words:** boxes with labels against boxes without. In both you can store the same things, but you find them faster with labels.

**Does it look different?** Hardly. The browser shows most of them like a `div`. The difference is the meaning.

**An example that matters:** use `<button>` for actions and not a `<div>` with a click. A button works with the keyboard and is announced by a screen reader.

F: What is the difference between `section` and `article`? (An article makes sense alone, such as a news item. A section is a part of something larger.)

## Forms
### 62
Explain the main form elements.
> A form collects what the user types and sends it to one address. The form tag decides where and how. The elements inside decide what: input for short values, select for a choice, textarea for long text. Each one needs a name, because the value is sent as a pair: name and value.

**In simple words:** a form is an envelope with labelled boxes. `action` is the address on the envelope, `method` is how it is sent, and each `name` is the label of a box.

**Match the element to the question you are asking:**

| You need | Use |
|---|---|
| A short text, number or date | `input` with the right `type` |
| One choice from a few, all visible | Radio buttons with the same `name` |
| One choice from many | `select` |
| Yes or no | A checkbox |
| A long text | `textarea` |

**Why bother with `label`?** Clicking the label puts the cursor in the field, and screen readers read it aloud. It works when the label's `for` is the same as the field's `id`.

```html
<form method="POST" action="/register">
  <label for="email">Email</label>
  <input type="email" id="email" name="email" required>

  <label for="role">Role</label>
  <select id="role" name="role">
    <option value="user">User</option>
    <option value="staff">Staff</option>
  </select>

  <button type="submit">Register</button>
</form>
```
The `type` matters: `email`, `number`, `date` and `password` give you different keyboards and free basic validation.

### 60
What is the difference between id and name in a form field?
> They are names for two different readers. The `id` is for the page itself: CSS, JavaScript and labels use it to find the element. The `name` is for the server: it becomes the key under which the value arrives. A field without a `name` is simply not sent.

**In simple words:** `id` is a person's face, used to find them in the room. `name` is what is written on their parcel, used when it is delivered.

**Follow one field all the way:**

1. `<input id="emailBox" name="email">`
2. The user types and submits. The browser sends `email=asha@mail.com`.
3. Flask reads it with `request.form.get("email")`.

The word `emailBox` never left the browser.

**"What is the use of name in the input tag?"** is a typical question. The full answer: it is the key under which the value reaches the server, so it must match the key used in the route.

```html
<label for="emailBox">Email</label>
<input id="emailBox" name="email">
```
Flask reads `request.form["email"]`, not `emailBox`. An input without a `name` is **not sent at all**.
W: This is the most common reason a new field "doesn't save" in a live change.

### 327
What is the difference between an id and a class?
> An id is like a roll number: one person only. A class is like a team: many can belong to it, and one person can be in several. If you want to style a kind of thing, such as all cards, use a class. If you mean exactly one element, use an id.

**In simple words:** an `id` is like a roll number: one person, one number. A `class` is like a school uniform: many people wear it, and it tells you how they look.

**Where each one is used:**

- `id`: linking a `label`, jumping with `#`, or finding one element in JavaScript.
- `class`: styling groups of elements. Bootstrap works entirely with classes.

**If both set a colour,** the `id` rule wins, because it is more specific. That strength is a reason to avoid styling with ids: they are hard to override later.

```css
#bookBtn { width: 100%; }     /* one element */
.item-card { padding: 16px; } /* every item card */
```

### 328
Create a dropdown. Which value reaches the server?
> A dropdown has a text for people and a value for the program. The user reads "Computer Science", and the server receives cs. This is useful, because you can change the text later without changing the code that reads the value.

**In simple words:** the user sees a friendly label, and the server receives a short code. In a shop, you ask for "the large blue one", and the cashier types item 4821.

**Why keep them different?** You can change the visible text, or translate it, without touching the data already saved in the database.

**Filling a dropdown from the database** is the version most projects use:

```html
<select name="item_id">
  {% for item in items %}
    <option value="{{ item.id }}">{{ item.name }}</option>
  {% endfor %}
</select>
```

The user picks a name, and your route receives the ID.

```html
<select name="category">
  <option value="beginner">Beginner level</option>
  <option value="expert">Expert level</option>
</select>
```
Choosing "Expert level" sends `category=expert`. If an option has no `value`, its text is sent instead.

**Check it on the server too.** A user can edit the page and send a value that wasn't in the list, so accept only the options you expect.

### 113
How does form data reach Flask?
> Think of a letter: `action` is the address, `method` is the way of sending it, and each `name` is a label on the thing inside. In the route, you ask for a thing by its label. If the label in the form and the one in the route differ by a single letter, you get nothing.

```drawing
form-to-route
```

**In simple words:** the form is the sender, the HTTP request is the postman, and `request.form` is your letter box.

**The four things that must match:**

1. The form's `action` and the route's URL.
2. The form's `method` and the route's `methods`.
3. The input's `name` and the key you read.
4. The place you read from: `request.form` for POST, `request.args` for GET.

**When a value doesn't arrive,** print the whole box: `print(request.form)`. You will see at once whether the key is missing, spelled differently, or empty.

```html
<form action="/login" method="POST">
  <input name="email">
</form>
```
```python
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email")
        print("Received", email)          # shows in the terminal
        return "Received"
    return "Login form"
```
W: If you forget `methods=["POST"]` on the route you get 405 Method Not Allowed.

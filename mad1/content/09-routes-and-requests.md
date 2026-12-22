# Routes and requests | Turn a URL into a Python function, and answer it. | Python and Flask
@lesson
**A route connects a URL to a function.** When a request arrives, Flask looks through its list of routes, finds the match, and calls that function. Whatever the function returns becomes the response.

```python
@app.route("/items/<int:item_id>")
def item_detail(item_id):
    return f"You asked for item {item_id}"
```

`<int:item_id>` is a blank to fill in. Opening `/items/7` calls `item_detail(7)`.

**Input reaches a route in four ways:**

| Where | Example | Read it with |
|---|---|---|
| In the path | `/items/7` | function argument |
| Query string | `/items?category=basic` | `request.args.get("category")` |
| Form body | POST form | `request.form.get("email")` |
| JSON body | API call | `request.get_json()` |

**A route can answer in three common ways:**

- `render_template("items.html", items=items)`: here is a page
- `redirect(url_for("items"))`: go to another page
- `jsonify(id=7)`: here is some data

**The pattern used by almost every form:** GET shows the form, POST processes it, then redirect. It is called *Post/Redirect/Get*, and it stops a page refresh from submitting the form twice.
@end

## Routing
### 103 95
How does routing work in Flask?
> Flask keeps a list of pairs: this address belongs to this function. The line with `@app.route` adds one pair. When a request arrives, Flask looks through the list, calls the function that fits, and sends back what it returns. If the address isn't in the list, the answer is 404. If only the method is wrong, it is 405.

**In simple words:** the routes are a list of doors with numbers. The visitor says a number, and Flask opens that door. If the number isn't on the list, the answer is 404.

**When is the list made?** When Python reads your file and reaches `@app.route`. That happens once, at the start. The function's body runs later, once for each visit.

**Three things decide the match:** the path, the variable parts in it, and the method. Two functions may have the same path if they handle different methods.

**The word *endpoint*** is the name Flask gives to a route, which is the function's name by default. That is what `url_for` uses. Two functions with the same name cause the error "View function mapping is overwriting an existing endpoint function".

```python
@app.route("/items")
def items():
    return "All items"
```
In order: request arrives → Flask matches URL **and** method → runs any `before_request` functions → calls your function → builds the response.

No matching URL gives 404. A matching URL with the wrong method gives 405. Run `flask --app app routes` to list every route.

### 101
What is a dynamic route?
> You have a page for each item, but you can't write a function for each one. So you leave a gap in the address: `/items/<int:item_id>`. Whatever stands there is given to your function as a value. One function then serves item 1 and item 5,000. The int also checks that it is a number.

**In simple words:** you don't print a separate visiting card for every person in the world. You print one card with an empty line for the name. A dynamic route is that card.

**Follow the value:**

1. The user opens `/items/7`.
2. Flask matches it with `/items/<int:item_id>`.
3. It turns the text "7" into the number 7.
4. It calls `show_item(item_id=7)`.

**The names must be the same.** If the route says `item_id` and the function says `id`, Python raises a TypeError about an unexpected argument.

**With or without `int`?** Without it, you receive text. `/items/abc` would then reach your code, and you would have to handle it.

```python
@app.route("/items/<int:item_id>")
def show_item(item_id):
    item = db.get_or_404(Item, item_id)
    return render_template("item.html", item=item)
```
Other converters are `string` (the default), `float` and `path` (which allows slashes).
F: Is the int converter enough to be safe? (No. The number can still be for a record that doesn't exist or isn't yours, so check both.)

### 97 115
What does url_for() do?
> If you write /items/5 into twenty templates and later rename the address, you have twenty broken links. `url_for` turns it around: you name the function, and Flask looks up its current address. So the address is written in only one place, at the route itself.

**In simple words:** save your friend's phone number under a name. If the number changes, you update it once, and every time you press the name it still works. `url_for` is that contact list for your routes.

**What it saves you from:** imagine `/items` written by hand in 15 templates. If the route becomes `/catalogue`, you have 15 places to fix, and you will miss one.

**Three examples, and what they give:**

- `url_for("items")` gives `/items`
- `url_for("show_item", item_id=5)` gives `/items/5`
- `url_for("items", category="basic")` gives `/items?category=basic`

**With blueprints,** add the blueprint's name: `url_for("admin.dashboard")`.

```python norun
url_for("show_item", item_id=5)            # /items/5
url_for("items", category="basic")             # /items?category=basic
url_for("static", filename="style.css")    # /static/style.css
```
Arguments that match a blank in the route go into the path. Extra ones become the query string.
W: It takes the **function name**, not the URL. `url_for("/items")` fails with a BuildError.

## Reading the request
### 100
In what ways can data reach a Flask route?
> A request can carry information in several pockets: in the address, after the question mark, in a form, as JSON or as a file. Flask gives you one object, request, with a drawer for each. The only thing you have to know is into which one the sender put it.

**In simple words:** a message can reach an office in several ways: written on the door number, on a sticky note attached to it, in a sealed envelope, or as a parcel. Flask has a separate tray for each.

| Comes from | Read it with | Good for |
|---|---|---|
| The path: `/items/5` | A function argument | Which record |
| After `?`: `?q=art` | `request.args` | Search and filters |
| A POST form | `request.form` | Submitting data |
| JSON | `request.get_json()` | APIs and JavaScript |
| A file field | `request.files` | Uploads |

**The session** is a sixth source, but it is different: you put that value there yourself, during an earlier request.

```python
@app.route("/demo/<int:item_id>", methods=["GET", "POST"])
def demo(item_id):                              # path
    category = request.args.get("category")           # ?category=basic
    email = request.form.get("email")           # POST form
    data = request.get_json(silent=True)        # JSON body
    return jsonify(item_id=item_id, category=category, email=email, data=data)
```
Uploaded files are separate again: `request.files`.

### 92
What is the difference between request.args and request.form?
> Both look like dictionaries, but they are filled from different places. `request.args` holds what stands in the URL after the question mark. `request.form` holds what was sent inside a POST. The data always arrives. If you find nothing, you are probably looking in the wrong one.

**In simple words:** `request.args` is what is written on the outside of the envelope. `request.form` is the letter inside it.

**Decide by looking at the address bar.** If you can see `?name=Asha` in the URL, it is in `args`. If you submitted a POST form and the URL shows nothing, it is in `form`.

**Can one request have both?** Yes. A form can post to `/items/save?from=dashboard`. Then `from` is in `args`, and the fields are in `form`.

```python
@app.route("/both", methods=["GET", "POST"])
def both():
    return jsonify(from_url=request.args.get("q"), from_form=request.form.get("q"))
```
`request.values` looks in both, but naming the one you expect is clearer.
W: Values are always **text**. Use `request.args.get("age", type=int)` or `int()` before comparing with numbers.

### 93
What is the difference between request.form['name'] and request.form.get('name')?
> What should happen if a field is missing? With square brackets, Flask stops at once and answers 400. With .`get()` you receive None and can decide yourself, for example to show a friendly message. For anything a user fills in, the second way is usually better.

**In simple words:** square brackets say "give me this, and stop everything if it isn't there". `.get()` says "give me this if you have it".

**What the user sees in each case:** with brackets and a missing field, a bare "400 Bad Request" page. With `.get()`, your own message, such as "Please enter your name".

**A field can also be present but empty.** If the user submits an empty box, both ways give `""`, not None. So check for both at once: `if not name:` is true for None and for empty text. Add `.strip()` to catch a name made only of spaces.

```python
@app.route("/hello", methods=["POST"])
def hello():
    name = request.form.get("name", "guest")
    return render_template("hello.html", name=name)
```
Use `.get()` for optional fields, then check for empty values yourself.

### 425
What is the request object in Flask?
> When a request arrives, Flask unpacks it for you and puts everything into one object: the address, the method, the form, the files, the cookies. So you ask request instead of reading raw text. It belongs to this one request, and the next visitor gets a new one.

| What you need | How to read it |
|---|---|
| GET or POST | `request.method` |
| Form field | `request.form.get("name")` |
| After the `?` | `request.args.get("page")` |
| JSON | `request.get_json()` |
| Uploaded file | `request.files["photo"]` |
| Cookie | `request.cookies.get("theme")` |

```python
@app.route("/what", methods=["GET", "POST"])
def what():
    return f"{request.method} {request.path} {request.args.get('page', 1, type=int)}"

print(app.test_client().get("/what?page=3").text)        # GET /what 3
```

**In simple words:** the envelope that the browser hands over, with everything in it.

**How can one name work for many visitors at once?** For each request, Flask connects `request` with the right data. So visitors never see each other's forms.

**"Working outside of request context"** is the error when you use it where no request exists, such as at the top of a file.

## Sending a response
### 99
What does render_template() do?
> A template is a page with gaps. `render_template` takes the file, fills the gaps with the values that you give it, runs its loops and conditions, and returns finished HTML as text. The browser only ever sees the result and has no idea that there was a template.

**In simple words:** it is mail merge. The template is the letter with gaps, your data is the address list, and the function returns one finished letter.

**What happens inside:**

1. Flask looks for the file in the `templates` folder.
2. Jinja reads it and runs the tags in it: loops, conditions, values.
3. The result is a long piece of text, which is the HTML.
4. Your route returns that text, and Flask sends it with status 200.

**"Is it rendered on the client or on the server?"** On the server. The browser receives plain HTML and doesn't know that Jinja exists.

```python
@app.route("/open-items")
def open_items():
    items = Item.query.filter_by(status="Open").all()
    return render_template("items.html", items=items, title="Open items")
```
The name on the **left** of `=` is what the template uses. `items=items` means "in the template, call this `items`".
W: `TemplateNotFound` usually means the file is not directly inside a folder named `templates`.

### 98 195
When do you use redirect? ~code
> After saving something, you could show the next page directly. But the browser's last action would still be the POST, and a refresh would send the form again. A redirect avoids this: the server answers "now open this other page", and the browser does so with a GET. Refreshing it is harmless.

```drawing
post-redirect-get
```

**In simple words:** after paying at a counter, you are sent to another desk to collect the item. You don't stand at the payment counter, where you could pay again by mistake.

**See the problem it solves:** submit a form whose route returns `render_template` directly, then press F5. The browser asks whether to send the form again. If the user accepts, a second record is saved.

**The rule to remember:** after a POST that *succeeded*, redirect. After a POST that *failed* validation, render the form again, so the user sees the errors and doesn't lose what they typed.

```python
@app.route("/add-item", methods=["GET", "POST"])
def add_item():
    if request.method == "POST":
        db.session.add(Item(name=request.form["name"], capacity=10))
        db.session.commit()
        return redirect(url_for("items"))     # not redirect("/items")
    return render_template("add_item.html")
```
Using `url_for` instead of a hard-coded path is a common live change.

### 96 147
What is the difference between redirect() and render_template()?
> The difference is how many requests there are. With `render_template`, the answer to the current request is a page, and the address stays the same. With redirect, the answer is only "go there", and the browser makes a second request. So render to show something, and redirect after something was changed.

**In simple words:** `render_template` is the waiter bringing your food. `redirect` is the waiter saying "that dish is served in the next room, please go there". You then walk there yourself.

**Watch it in the terminal.** After a login you see two lines: `POST /login 302`, then `GET /dashboard 200`. The first is the redirect, and the second is the browser following it.

**A typical mistake:** `return render_template("dashboard.html")` after a login. The page appears, but the address bar still says `/login`, and the dashboard's own query never ran, so its lists are empty.

| | `render_template` | `redirect` |
|---|---|---|
| Requests | 1 | 2 |
| URL in the browser | Same | Changes |
| Status | 200 | 302 |
| Can pass variables | Yes | No, use the URL, session or flash |
| Use | Show a page | After a change |

### 94
How do url_for(), redirect() and render_template() work together?
> They are three steps of one movement. After a form was saved, `url_for` finds the address of the next page, redirect sends the browser there, and the route behind that address uses `render_template` to build the page. So one click on "Save" causes two requests.

```drawing
post-redirect-get
```

**In simple words:** `url_for` writes the address, `redirect` tells the browser to go there, and `render_template` prepares the room it arrives in.

**In one line of code:** `return redirect(url_for("dashboard"))`. Read it from the inside: first the address is made, then it is wrapped in a redirect, then the redirect is returned.

**Which of them returns a response to the browser?** `redirect` and `render_template` do, so they come after `return`. `url_for` only returns text. If you return it alone, the page shows `/dashboard` as words.

Login as an example: POST `/login` succeeds → `url_for("dashboard")` gives `/dashboard` → `redirect()` returns a 302 → the browser requests `/dashboard` → that route returns `render_template("dashboard.html")`.

### 87 203
How do flash messages work? ~code
> You save something and redirect, and the next page should say "Saved". But the redirect starts a new request, and all your variables are gone. `flash()` solves this by putting the message into the session, where it survives until the next page. There it is shown once and then removed.

**In simple words:** a flash message is a sticky note that you put on the next page. The next page shows it, and then it is thrown away.

**Why a normal variable can't do it:** a redirect ends the current request. All its variables are gone. The new request starts with nothing, so the message must be stored somewhere that survives, and that is the session.

**The usual bug:** the message appears one page too late. This happens when the page that should show it has no `get_flashed_messages()`, so the note waits for the next page that has it. Putting the code in `base.html` solves it for all pages.

```python
@app.route("/book-demo", methods=["POST"])
def book_demo():
    flash("Item booked!", "success")
    return redirect(url_for("items"))
```
```html
{% with messages = get_flashed_messages(with_categories=true) %}
  {% for category, text in messages %}
    <div class="alert alert-{{ category }}">{{ text }}</div>
  {% endfor %}
{% endwith %}
```
The category can match a Bootstrap alert name: `success`, `danger`, `warning`. Put this once in `base.html`.
W: Flash needs a `SECRET_KEY`, because it uses the session.

### 374
I click this button. What happens, step by step? ~demo
> A click looks like one event, but it is a chain. The browser turns it into a request with an address and a method. Flask finds the function for it. The function checks who you are, works with the data and prepares an answer. The browser then shows that answer. If something goes wrong, walk along this chain and find the first link that broke.

**In simple words:** pressing the button is like posting a letter. You can follow it all the way: post box, sorting office, the right desk, the filing cabinet, and the answer back to you.

**Prepare this for three buttons of your project:** login, your main action, and one admin page. Fill in this table with your real names:

| Step | Where to point |
|---|---|
| 1. The button | The `form` or `a` tag in the template |
| 2. The request | The new line in the terminal: method, URL, status |
| 3. The route | `@app.route(...)` with the same URL |
| 4. The checks | Login, role, validation |
| 5. The database | The query, or `add` and `commit` |
| 6. The answer | `render_template` or `redirect` |

**Say something about both sides.** Several examiners asked for "what happens in the frontend and in the backend". Steps 1 and 6 are what the user sees. Steps 3 to 5 are hidden.
F: What if the click does nothing at all? (Look at the terminal. If no new line appears, the request was never sent, so the problem is in the HTML or JavaScript.)

### 426
How do you show your own 404 page? What is an error handler?
> If a page doesn't exist, Flask shows a plain grey text. You can replace it: you tell Flask "if error 404 happens, call this function", and the function returns your own page. Don't forget to return the number 404 too, or programs will think that everything was fine.

```python
@app.errorhandler(404)
def not_found(error):
    return "<h1>Nothing here</h1><a href='/'>Back to the start</a>", 404

reply = app.test_client().get("/no-such-page")
print(reply.status_code, "Nothing here" in reply.text)       # 404 True
```

**In simple words:** a receptionist who helps you when you knock on the wrong door.

**Don't forget the number at the end.** Without `, 404`, the browser gets 200, so "everything is fine".

**You can trigger it yourself** with `abort(404)`, and `get_or_404` does it for you. For 500, also call `db.session.rollback()` in the handler, because a half-finished change may be waiting.

### 427
What does before_request do?
> Some checks belong to every page, for example whether this user was blocked in the meantime. Instead of writing it into each route, you register one function that runs before all of them. If it returns nothing, the route continues as usual. If it returns something, that is the answer, and the route never runs.

```python
@app.before_request
def closed_area():
    if request.path.startswith("/staff-area") and session.get("role") != "admin":
        return "Not allowed", 403

print(app.test_client().get("/staff-area/reports").status_code)        # 403
```

**In simple words:** the security check at the entrance, before you reach any shop.

**A decorator or this one?** A decorator protects single routes, and you see it there. `before_request` protects everything, and is easy to forget when you search for a mistake.

**Its partner** is `after_request`. It gets the finished response and must return it.

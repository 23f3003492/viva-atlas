# APIs, JavaScript and charts | Send data instead of pages, and draw it. | Login, security and APIs
@lesson
**A page is for people. An API is for programs.** Your `/items` route returns HTML with colours and buttons. An API route returns only the data, usually as JSON:

```json
[{"id": 1, "name": "Python Workshop", "capacity": 20}]
```

A mobile app, another website or your own JavaScript can use that.

**JSON looks like a Python dictionary, but it is text.** `jsonify()` converts one into the other and sets the right headers.

**REST is a style of naming API URLs.** The URL is a noun, and the method is the verb:

| Good | Avoid |
|---|---|
| `GET /api/items` | `/api/getAllItems` |
| `POST /api/items` | `/api/createItem` |
| `DELETE /api/items/5` | `/api/deleteItem?id=5` |

**In MAD1 this is optional.** JavaScript is not allowed for core requirements, but you may use it for extras such as charts. APIs are not graded in the core milestones, yet examiners still ask what they are, so learn the ideas even if you didn't build one.
@end

## APIs
### 168 151
What is an API? How is it different from a normal route?
> A web page is made for eyes, with colours and buttons. A program can't do much with that. It wants the pure data in a fixed form. An API is a door for programs: they ask in an agreed way and get an agreed answer, usually JSON. In Flask it is a route like any other, only with a different kind of answer.

**In simple words:** a menu lists what you can order and how. You don't need to know how the kitchen works. An API is the menu that one program offers to another.

**The word is wider than the web.** Python's `datetime` module has an API too: the functions it lets you call. In a web project, people usually mean a *web API*, which is used over HTTP.

**Compare two routes in one app:**

- `/items` returns `render_template(...)`: HTML with a navbar, for a person.
- `/api/items` returns `jsonify(...)`: only the data, for a program.

**"Your project has no API. Is that a problem?"** Usually not in MAD1, if APIs were optional in your problem statement. Say that your pages are rendered on the server, and explain what an API would add, such as a mobile app using the same data.

```python
@app.route("/api/items")
def api_items():
    items = Item.query.all()
    return jsonify([{"id": t.id, "name": t.name, "capacity": t.capacity} for t in items])
```
W: You can't `jsonify` a model object directly. Convert it to a dictionary first, or you get "Object of type Item is not JSON serializable".

### 166
What is a REST API?
> Everyone could invent their own addresses, such as /getItem or /delete_item_now. REST is a common style, so that you can guess them. The address names a thing (/items/5), the method says what to do with it, and the status code says how it went. If you know one REST API, you find your way around in others.

**In simple words:** REST is a set of habits for naming and using web addresses, so that anyone can guess how your API works after seeing one example.

**The habits, which are also called its features or principles:**

1. **Client and server are separate.** Each can change without the other.
2. **Stateless.** Every request carries everything it needs.
3. **Resources have addresses.** The URL is a noun, `/api/items/5`, not a verb such as `/getItem`.
4. **The method is the verb.** GET, POST, PUT, PATCH, DELETE.
5. **Cacheable.** Replies can say whether they may be stored and reused.
6. **Uniform.** The same style everywhere, with proper status codes.

**What the letters mean:** REpresentational State Transfer. The server sends a *representation* of the data, such as JSON, and not the database row itself.

| Request | Meaning | Success code |
|---|---|---|
| `GET /api/items` | List | 200 |
| `GET /api/items/5` | One item | 200 |
| `POST /api/items` | Create | 201 |
| `PUT /api/items/5` | Replace | 200 |
| `DELETE /api/items/5` | Remove | 204 |

### 30
What is the difference between JSON and XML?
> Two programs in different languages can't exchange Python objects, but both can read text. JSON and XML are two ways to write structured data as text. JSON is short and looks like a Python dictionary. XML puts a name tag before and after every value, which makes it longer.

**In simple words:** both are ways of writing down a filled form, so that another program can read it. JSON writes only the labels and the values. XML writes every label twice, once to open and once to close.

**What JSON can hold:** text, numbers, true or false, null, lists, and objects with keys. It has no type for dates, so you send a date as text, usually `"2026-12-25"`.

**JSON isn't the same as a Python dictionary,** although they look alike. JSON is text. Keys must have double quotes, and it writes `true` and `null` where Python has `True` and `None`. `jsonify` does the translation.

```text
{"name": "Music Night", "capacity": 15}
<item><name>Music Night</name><capacity>15</capacity></item>
```

### 167 246
Write an API endpoint that accepts JSON and handles errors. ~code
> An API can't show a form with red error messages. It has to tell the other program with a status code and a short text what was wrong. So the route goes through the possible mistakes in order: is there JSON at all, is a field missing, does the thing exist? Only then does it save and answer 201.

**In simple words:** the route is a careful receptionist for programs: check the form, say clearly what is wrong, and give a receipt when all is well.

**Plan the replies before you write code:**

| Situation | Status | Body |
|---|---|---|
| Not JSON, or a field is missing | 400 | What is missing |
| The item doesn't exist | 404 | "Item not found" |
| Already booked, or full | 409 | The reason |
| Saved | 201 | The new record |

**Why `request.get_json(silent=True)`?** If the body isn't valid JSON, it gives None instead of an automatic error page. Then you can send your own message.

```python
@app.route("/api/bookings", methods=["POST"])
def api_book():
    data = request.get_json(silent=True) or {}
    user_id, item_id = data.get("user_id"), data.get("item_id")
    if not user_id or not item_id:
        return jsonify(error="user_id and item_id are required"), 400
    item = db.session.get(Item, item_id)
    if item is None:
        return jsonify(error="Item not found"), 404
    booking = Booking(user_id=user_id, item_id=item_id)
    db.session.add(booking)
    db.session.commit()
    return jsonify(id=booking.id, item=item.name, status=booking.status), 201
```
In a real app, take the user from the login session and not from the JSON, or anyone could book as someone else.

### 199
How do you call and test an API? ~code
> A browser's address bar can only send GET. For everything else you need a tool that can choose the method and send JSON, such as Postman, curl or a few lines of Python. Test the case that should work, and especially the ones that shouldn't: a missing field, a wrong ID, no login.

**In simple words:** your browser's address bar can only ask politely (GET). To test the other methods, you need a tool that can send any kind of request.

**The same call with curl, in a terminal:**

```text
curl -X POST http://127.0.0.1:5000/api/bookings -H "Content-Type: application/json" -d "{\"user_id\": 3, \"item_id\": 1}"
```

**What to test, and not only the happy case:**

1. Correct data → 201.
2. A missing field → 400.
3. An ID that doesn't exist → 404.
4. The same request twice → your duplicate rule.

**When you test from the browser's console,** remember that it sends your login cookie. Postman doesn't, unless you add it.

```python norun
import requests

reply = requests.get("http://127.0.0.1:5000/api/items")
print(reply.status_code)      # 200
print(reply.json())           # list of dictionaries
```

### 268
How do you return True or False in JSON? ~code
> JSON knows real truth values: true and false, without quotes. If you give jsonify a Python True, it is translated correctly. If you send the word "False" as text, JavaScript sees a text that isn't empty, and that counts as true. So the meaning turns around.

**In simple words:** `true` is a light that is on. `"true"` is a piece of paper with the word *on* written on it. They look similar, but only one is a light.

**Compare what JavaScript receives:**

- `{"available": false}` → `if (data.available)` doesn't run. Correct.
- `{"available": "False"}` → `if (data.available)` runs, because the text isn't empty. Wrong.

**How the translation goes:** Python's `True`, `False` and `None` become `true`, `false` and `null`.

```python
@app.route("/api/items/<int:item_id>/open")
def is_open(item_id):
    item = db.get_or_404(Item, item_id)
    return jsonify(is_open=item.status == "Open")     # {"is_open": true}
```
W: Returning `"True"` in quotes sends text, and any non-empty text counts as true in JavaScript, even `"False"`.

### 391
What is the difference between an API and a REST API?
> API is the general word for any agreed door between programs. A Python library has an API too. REST is one particular style for doors that are reached through the web. It is like "vehicle" and "bicycle": each bicycle is a vehicle, but not the other way round.

**In simple words:** "vehicle" and "bicycle". Every bicycle is a vehicle, but there are cars and trains too.

**Other kinds of APIs:** the functions of a Python library, GraphQL, where the client says exactly which fields it wants, and SOAP, an older style that uses XML.

**Is `/api/getItems` REST?** Not in the strict sense, because the URL contains an action. In REST the URL names the thing, and the method says what to do: `GET /api/items`.

**"Did you use a REST API in your project?"** If your routes return pages, say no. They are normal routes. Then name one that you could add, for example `GET /api/items` for a mobile app.

## JavaScript in the page
### 318
What is the DOM? ~code
> The browser reads your HTML once and builds a tree of objects from it: the page contains a list, and the list contains items. This living tree is the DOM. JavaScript changes the tree, and the screen follows at once. The HTML file on the server stays as it was.

```drawing
dom-tree
```

**In simple words:** the HTML file is an architect's drawing. The DOM is the actual building that the browser made from it. JavaScript can move the walls while people are inside; the drawing doesn't change.

**It is a tree.** `html` has two children, `head` and `body`. `body` may have a `form`, and the form has its inputs. Every element knows its parent and its children.

**Three things you do with it:**

1. Find: `document.querySelector("#message")`
2. Change: `element.textContent = "Saved"`
3. Listen: `button.addEventListener("click", ...)`

**Proof that they differ:** change a heading in the Elements tab. The page changes. *View page source* still shows the old text.

```html
<button id="showBtn">Show message</button>
<p id="message"></p>
<script>
  document.getElementById("showBtn").addEventListener("click", function () {
    document.getElementById("message").textContent = "Item is open!";
  });
</script>
```
The HTML file is the starting plan, and the DOM is the live version you see in the Elements tab.

### 317
What is AJAX / fetch?
> Normally, new data means a new page. fetch lets JavaScript ask the server in the background, while the user keeps working. When the answer arrives, only a small part of the page is changed. AJAX is the name of this idea, and fetch is today's tool for it.

```drawing
fetch
```

**In simple words:** without AJAX, asking for salt means leaving the restaurant and coming in again. With AJAX, you ask the waiter, continue talking, and the salt arrives.

**Read the code as a story:**

1. `fetch("/api/items")` sends the request and returns at once with a *promise*.
2. `await` waits for the reply, while the page stays usable.
3. `response.json()` turns the text into JavaScript objects.
4. The code puts the values on the page.

**What fetch doesn't do:** it doesn't treat a 404 or 500 as a failure. You must check `response.ok` yourself.

**The X in AJAX stands for XML,** the format that was common then. Today it is nearly always JSON.

```javascript
async function showItems() {
  const reply = await fetch("/api/items");
  if (!reply.ok) return alert("Could not load items");
  const items = await reply.json();
  document.getElementById("count").textContent = items.length;
}
```

### 432
What is an event listener?
> A page spends most of its time waiting. An event listener is an instruction for later: "when this button is clicked, run that function". The browser keeps watch and calls your function at the right moment. It also hands over an object that says what exactly happened.

```html
<button id="hello">Say hello</button>
<p id="out"></p>
<script>
  document.getElementById("hello").addEventListener("click", function (event) {
    document.getElementById("out").textContent = "Hello!";
  });
</script>
```

**In simple words:** a doorbell. Nothing happens until somebody presses it.

**What is `event.preventDefault()`?** It stops the normal behaviour, for example that a form reloads the page. You need it if you want to send the form with `fetch`.

**Compared with `onclick="..."` in the HTML:** both work. The listener keeps HTML and JavaScript apart, and one element can have several.

### 433
What are localStorage and sessionStorage?
> Sometimes the browser itself should remember something, such as dark mode. Both stores keep small texts for a website. localStorage keeps them until somebody deletes them, sessionStorage only until the tab is closed. A cookie would be sent to the server with each request, and these aren't.

```html
<script>
  localStorage.setItem("theme", "dark");
  document.body.className = localStorage.getItem("theme");
</script>
```

| | Cookie | localStorage | sessionStorage |
|---|---|---|---|
| Sent to the server | Yes, each time | No | No |
| Lives | As set | Until deleted | Until the tab closes |
| Size | About 4 KB | About 5 MB | About 5 MB |

**In simple words:** a cookie is a ticket that you show at every door. localStorage is a drawer at home.

**In a Flask app with templates,** the login is kept in the session cookie, so you may not need either of them. A good use is the dark mode.

## Charts and statistics
### 338 3
How do you calculate the numbers on your dashboard? ~code
> A dashboard shows numbers such as "42 bookings". You could store this number and change it at each booking, but sooner or later you forget one place, and it is wrong. So you count fresh each time. The database is very good at counting and sends back only the number, not all the rows.

**In simple words:** a shop's display says "37 people inside". It isn't written by hand; someone counts. Your dashboard should count too, each time it is opened.

**Each number is one small question to the database:**

- How many users? `User.query.count()`
- How many open items? Add a filter, then `count()`
- How much in total? Use `func.sum`

**"What if the number is wrong?"** Prepare the check: run the same filter as a list, count the rows by eye, and compare.

**What is a KPI?** The word appears in vivas for these boxes. It means *key performance indicator*, a number that shows at a glance how things are going.

```python
@app.route("/admin/stats")
def admin_stats():
    return render_template("stats.html",
        items=Item.query.count(),
        users=User.query.filter_by(role="user").count(),
        staff=User.query.filter_by(role="staff").count(),
        bookings=Booking.query.filter_by(status="Booked").count())
```
To show it live: note the booking count, book an item as a user, and refresh the admin dashboard.

### 356
Explain how your chart gets its data.
> A chart library knows nothing about your database. It wants two lists of the same length: the names under the bars, and their heights. So the route asks the database for groups and counts, splits the result into these two lists, and the template hands them to the chart.

**In simple words:** the chart library is an artist who draws only what you describe. You must hand over two lists: the names under the bars, and the height of each bar.

**The journey of the data:**

1. The database groups the records and counts them.
2. The route splits the result into `labels` and `values`, in the same order.
3. The template writes both lists into the page with `|tojson`.
4. Chart.js finds the `canvas` and draws.

**What the examiner may try:** "Add a booking and show me that the chart changes." Reload the page after booking, because the chart was drawn with the old numbers.

```python
from sqlalchemy import func

@app.route("/admin/chart")
def chart():
    rows = (db.session.query(Item.name, func.count(Booking.id))
            .outerjoin(Booking).group_by(Item.id).all())
    return render_template("chart.html",
                           labels=[r[0] for r in rows], values=[r[1] for r in rows])
```
```html
<canvas id="popular"></canvas>
<script>
  new Chart(document.getElementById("popular"), {
    type: "bar",
    data: { labels: {{ labels|tojson }},
            datasets: [{ label: "Bookings", data: {{ values|tojson }} }] }
  });
</script>
```
`|tojson` safely converts a Python list to JavaScript. Also say what decision the chart supports: "It shows the admin which items are most popular."

### 355 267
Change the chart type. ~change
> The type of a chart decides which question it answers. Bars compare things, a line shows a development, and a pie shows shares of a whole. In the code, it is only one word. The real work is to ask whether the new type still fits the data.

```drawing
chart-types
```

**In simple words:** the same numbers can be told as a different picture. The data stays; only the picture changes.

**What to check after the change:**

- **Colours:** a pie needs one colour for each slice. One colour for all makes it unreadable.
- **Axes:** a pie has none, so an axis title no longer makes sense.
- **Zero values:** a slice of size 0 is invisible, but a bar of height 0 still has its label.

**The reason matters more than the change.** End with one sentence: "I'd use a bar here, because the admin wants to compare items."

```javascript
type: "pie"      // was "bar"
```
Say whether it suits the data:

- **Bar:** compare items. Best general choice.
- **Pie:** parts of one whole, with few slices, such as bookings by status.
- **Line:** change over time, such as bookings per month.

With Matplotlib, replace `plt.bar(labels, values)` with `plt.pie(values, labels=labels)`.

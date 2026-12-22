# HTTP: the language of the web | Methods, status codes and why the server forgets you. | Web basics
@lesson
**HTTP is the format of the conversation** between browser and server. Every request has a *method* (what you want), a *path* (on what), and sometimes a *body* (the data). Every response has a *status code* (how it went) and usually a body.

```text
POST /login HTTP/1.1            <- method and path
Host: 127.0.0.1:5000
Content-Type: application/x-www-form-urlencoded

email=asha@mail.com&password=...  <- body

HTTP/1.1 302 FOUND              <- status code
Location: /dashboard
```

**Methods are verbs.** Match them to what you do with data:

| Method | Verb | Example |
|---|---|---|
| GET | Read | See the item list |
| POST | Create / submit | Book an item |
| PUT | Replace fully | Replace all details of item 5 |
| PATCH | Change partly | Change only item 5's status |
| DELETE | Remove | Delete item 5 |

**Status codes are grouped by the first digit:** 2xx worked, 3xx go elsewhere, 4xx *you* (the client) made a mistake, 5xx *I* (the server) broke.

**HTTP has no memory.** Each request is a stranger. That is why login needs sessions and cookies, which come in chapter 15.

**See it yourself:** press F12, open the Network tab, and submit your login form. You will see the POST, its form data, the 302, and then the GET that follows.
@end

## Protocol basics
### 42
What is HTTP?
> Two programs can only talk if they agree on the form of their messages. HTTP is that agreement for the web. The browser sends a request that says what it wants, and the server sends one response back. After that the exchange is over, and the server keeps no memory of it.

**In simple words:** HTTP is the agreed form for asking and answering. It is like a counter with a printed slip: the slip has fixed boxes (what you want, about which thing), and the reply has fixed boxes too (did it work, and here is your result). Because everyone uses the same slip, any browser can talk to any server.

**What a real request looks like:**

```text
GET /items?category=basic HTTP/1.1
Host: 127.0.0.1:5000
Cookie: session=eyJ1c2Vy...
```

**And the reply:**

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>...
```

You can see both in the browser: press F12, open the Network tab, reload, and click the first line.

It is a request-response protocol: the server never speaks first. It is also stateless, meaning each request is handled on its own.

| Request has | Response has |
|---|---|
| Method and path: `GET /items` | Status code: `200 OK` |
| Headers: cookies, content type | Headers: content type, new cookies |
| Body: form data or JSON (optional) | Body: HTML, JSON or a file |

### 45
What is the difference between HTTP and HTTPS?
> With plain HTTP, a message travels like a postcard: everyone on the way can read it or change it. HTTPS puts it into a sealed envelope by encrypting it. A certificate also proves that you are really connected to the site you wanted, and not to somebody who pretends to be it.

**In simple words:** HTTP is a postcard, so anyone who handles it can read it. HTTPS is a sealed envelope that also proves who sent it.

**How the encryption starts:**

1. The browser connects, and the server shows its certificate.
2. The browser checks that a trusted authority issued the certificate and that it belongs to this website.
3. Both sides agree on a secret key that is used only for this connection.
4. From then on, everything is encrypted: the path, the headers, the cookies and the body.

**What stays visible** is which site you are talking to, not what you are saying.

**A question that comes up is "is HTTPS stateless too?"** Yes. It is the same HTTP inside an encrypted connection, so the server still remembers nothing between requests.

With plain HTTP, anyone on the same Wi-Fi could read a submitted password. HTTP uses port 80 by default and HTTPS uses 443.
T: While developing, the app runs on plain HTTP, which is fine because the data never leaves the laptop. A deployed version with a login must use HTTPS.
F: Does HTTPS mean the password is safe in the database? (No. That is hashing, a different protection.)

### 46
What does "HTTP is stateless" mean? How do you stay logged in then?
> The server treats every request as if it had never seen you before. That is what stateless means. It keeps servers simple, but then a login would be forgotten at once. The solution is that the browser brings a small proof with every request: a cookie. The server reads it and knows again who you are.

```drawing
cookie-login
```

**In simple words:** the server is like a shopkeeper with no memory at all. Every time you come to the counter, you are a new customer. So on your first visit you get a card with your number on it, and you show that card every time.

**Follow one login:**

1. You submit the email and password. The server checks them.
2. It writes your user ID into the session, and the reply carries a cookie to your browser.
3. You open your dashboard. The browser attaches the cookie by itself.
4. The server checks the cookie's signature, reads the ID, and loads your data.

**Is Flask stateful or stateless?** The protocol is stateless. Flask adds a *feeling* of memory with the session. Even then, the default session lives in your browser's cookie, not in the server's memory.

Without this, you would have to log in on every page.
F: Where is the Flask session stored? (In the browser, inside a signed cookie.) | What is the benefit of being stateless? (Any server can handle any request, so it is easier to scale.)

### 412
What are query parameters and path parameters?
> A URL can carry information in two places. In /items/5, the 5 is part of the path and says which thing you mean. In /items?city=Delhi&page=2, the part after the question mark says how you want to see it. Without the path you don't know what to show. Without the query you simply show everything.

```drawing
url-parts
```

```python
@app.route("/things/<int:item_id>")
def one_thing(item_id):                              # path parameter
    return db.get_or_404(Item, item_id).name

@app.route("/things")
def many_things():
    city = request.args.get("city", "")              # query parameter, may be missing
    return ", ".join(i.name for i in Item.query.filter(Item.location.contains(city)))
```

**In simple words:** the path is the house number. The query is what you say to the person who opens the door: "only the red ones, please."

**How to choose:** without the value, the page makes no sense → path. It only narrows down a list → query.

**Never put a password into a query parameter.** The address is stored in the browser history and in server logs.

## Methods
### 52
Explain the common HTTP methods.
> A URL names a thing, such as item 5. The method says what should happen to it: read it (GET), create one (POST), replace it (PUT), change a part (PATCH) or remove it (DELETE). So one address can have several meanings, and the server decides by method and URL together.

**In simple words:** think of a notice board. GET is reading a notice. POST is pinning up a new one. PUT is taking one down and putting a completely new version in its place. PATCH is correcting one word with a pen. DELETE is removing it.

**Two properties worth knowing:**

- **Safe** means nothing on the server changes. Only GET (and its smaller relatives HEAD and OPTIONS) is meant to be safe.
- **Idempotent** means that doing it five times leaves the same result as doing it once.

**The method is a promise, not magic.** Flask won't stop you from deleting a record inside a GET route. But browsers, search engines and other developers rely on the promise, so breaking it causes strange bugs.

| Method | Example | Has a body | Idempotent |
|---|---|---|---|
| GET | List items | Not normally | Yes |
| POST | Create a booking | Yes | No |
| PUT | Replace an item's details | Yes | Yes |
| PATCH | Change only the status | Yes | Not guaranteed |
| DELETE | Remove an item | Usually no | Yes |
W: A Jinja project mostly uses only GET and POST, because HTML forms support only those two. Say so honestly if asked where you used PUT.

### 50 148
What is the difference between GET and POST?
> Both send a request, but with a different intention. GET means "show me something" and puts its values in the URL, where everyone can see them, and where you can bookmark or repeat them. POST means "here is something to process" and carries the data inside the request. Repeating a GET is harmless. Repeating a POST may save something twice.

**In simple words:** GET is asking a question across the counter, where everyone can hear it. POST is handing over a filled form in an envelope.

**How to choose, with one question:** "If the user presses refresh, is it fine for this to happen again?" Searching again is fine, so use GET. Booking again is not, so use POST.

**Why "why is this route POST?" is asked so often:** examiners point at the booking or registration route. A complete answer has three parts:

1. It changes data on the server.
2. The details go in the body, not in the address bar, the history or the logs.
3. The browser warns before sending it a second time.

| | GET | POST |
|---|---|---|
| Purpose | Read | Submit / change |
| Data goes in | URL: `?q=delhi` | Request body |
| Bookmark, share | Yes | No |
| Refreshing | Safe | Browser warns about resubmitting |
| Read in Flask | `request.args` | `request.form` |
T: A search should be GET, so the results page can be bookmarked or shared. Login should be POST, so the password doesn't end up in the browser history and server logs.
W: POST is not encrypted. It only hides data from the URL. Encryption comes from HTTPS.
F: Is POST more secure than GET? (Only slightly: it keeps data out of the URL. Without HTTPS both can be read on the network.)

### 43 149
What is the difference between PUT and PATCH?
> Imagine a record with five fields, and only the phone number is wrong. With PUT you send the whole record again, and it replaces the old one. A field that you forget is lost. With PATCH you send only the phone number, and the rest stays as it is.

**In simple words:** your address is written on a form. PUT means handing in a completely new form, so every box must be filled. PATCH means a small note that says "only change the phone number".

**What if the record doesn't exist?** PATCH should return 404, because there is nothing to change. PUT can either return 404 or create the record at that URL, depending on how the API was designed.

**In a Flask and Jinja project,** neither is normally used, because an HTML form can send only GET and POST. If you are asked "where did you use PATCH?", the honest answer is: "My profile edit works like a PATCH, because it changes some fields, but it is sent as a POST."

Item 5 is `{"name": "Python Workshop", "capacity": 20, "status": "Open"}`.

- `PATCH /api/items/5` with `{"status": "Closed"}` changes only the status.
- `PUT /api/items/5` with `{"status": "Closed"}` means "this is the entire new item", so the name and capacity are missing. A strict API rejects it.

### 44
What is the difference between POST and PUT?
> The question is who chooses the address of the new thing. With POST you send data to a collection, such as /items, and the server gives it an ID. With PUT you already name the exact address, such as /items/5, and say what should be there. That is why repeating a PUT changes nothing more, while repeating a POST creates another one.

**In simple words:** POST is like giving a new patient's details to a reception desk, which decides the patient's number. PUT is like saying "for patient number 5, here is the full record".

**The key difference is who knows the address.** With POST you send to the collection, `/api/items`, and the server chooses the new ID. With PUT you send to one exact record, `/api/items/5`.

**Why repetition matters in real life:** suppose the internet is slow and the user presses the button twice. Two POSTs can make two bookings. Two identical PUTs leave one record with the same values. That is why booking routes also check for duplicates.

- `POST /api/items` twice → two items.
- `PUT /api/items/5` twice → item 5 has the same final values.

### 36
What is the difference between GET and PUT?
> GET takes information out, and PUT puts information in. A GET may be repeated, cached or followed by a search engine, so it must never change data. A PUT replaces what is stored at that address with what you send.

**In simple words:** GET is looking at a page in a file. PUT is replacing that page.

**Compare them on the same URL:**

- `GET /api/items/5` returns item 5 and leaves it exactly as it was.
- `PUT /api/items/5` sends a full new version of item 5 in the body, and the old values are gone.

So the URL can be identical. The method decides what happens.

Both are idempotent, but only GET is *safe*, meaning it has no side effects.
W: Never delete or approve something through a plain link. A link is a GET, and browsers and crawlers may follow it without the user meaning to.

### 47
What does idempotent mean?
> Networks fail, and then a program often sends the same request again. Is that dangerous? It isn't, if the result is the same after one try or after five. Such a request is called idempotent. "Set the status to closed" is idempotent. "Add one more booking" isn't.

**In simple words:** idempotent means "doing it again changes nothing more". A light switch marked ON is idempotent: press it ten times and the light is on. A doorbell isn't: ten presses are ten rings.

**Check each method with that test:**

| Method | Send it twice | Idempotent? |
|---|---|---|
| GET | You read the same thing twice | Yes |
| PUT | The record has the same final values | Yes |
| DELETE | The record is gone after the first, and still gone | Yes |
| POST | Two records are created | No |

**Where this saves you:** networks fail at bad moments. If the request reached the server but the reply was lost, the browser can safely send an idempotent request again.

Think of a lift button: pressing it five times calls the lift once. That is idempotent. Ordering a pizza five times is not.
W: Idempotent does not mean the *response* is the same. Deleting item 5 the second time may return 404, but the state is still "item 5 is gone".

### 49
Which methods can an HTML form use?
> HTML forms are older than modern APIs and only know two methods: GET and POST. If you write anything else, the browser uses GET. So a form that deletes something sends a POST, and the URL says what is meant, such as /items/5/delete. JavaScript can send the other methods.

**In simple words:** HTML forms are old and were made with two buttons only: "fetch" and "submit". The other methods came into everyday use with APIs and JavaScript.

**What happens if you write `method="delete"` in a form?** The browser doesn't know it, so it falls back to GET. Your values land in the URL and nothing is deleted. There is no error message, which makes this mistake confusing.

**So the common pattern in a Jinja project is** one small form per action, with the action's name in the URL: `/items/5/delete`, `/items/5/close`, `/users/3/block`.

```html
<form method="POST" action="/items/5/delete">
  <button class="btn btn-danger">Delete</button>
</form>
```

### 51
How should a DELETE endpoint behave, and what if you call it twice?
> Deleting has a clear goal: the record shouldn't exist afterwards. The first call removes it and reports success. The second finds nothing, so it answers 404. The answers differ, but the state is the same both times, and that is why DELETE counts as idempotent.

**In simple words:** tearing up a paper works once. If you are asked to tear up the same paper again, you say "it is already gone". Nothing worse has happened.

**Why return 204 and not 200?** 204 means "it worked, and I have nothing to show you", which fits a deletion. 200 is also fine if you send a message such as "Deleted".

**In a page-based project** you don't return either. The route deletes the record, flashes a message and redirects to the list. The user sees that the row is gone.

```python
@app.route("/api/items/<int:item_id>", methods=["DELETE"])
def delete_item_api(item_id):
    item = db.session.get(Item, item_id)
    if item is None:
        return jsonify(error="Item not found"), 404
    if item.bookings:
        return jsonify(error="This item has bookings"), 409     # conflict
    db.session.delete(item)
    db.session.commit()
    return "", 204
```

Check three things before deleting: is the user allowed, does the record exist, and does anything depend on it?

### 367
What happens if PUT or PATCH is sent for a record that doesn't exist?
> There is nothing to change, so what should the server do? For PATCH the answer is clear: it changes a part of something, and there is no something, so 404. PUT sends the complete record, so the server could also create it at that address. Both ways are allowed. Decide once and do the same everywhere.

**In simple words:** PATCH is "correct the spelling on page 5". If there is no page 5, nothing can be corrected. PUT is "page 5 should look like this". If there is no page 5, you could reasonably add it.

**Why most projects return 404 for both:** the database chooses the IDs. If anyone could create record 500 with a PUT, the numbering would have holes and surprises.

```python
@app.route("/api/items/<int:item_id>", methods=["PATCH"])
def patch_item(item_id):
    item = db.session.get(Item, item_id)
    if item is None:
        return jsonify(error="Item not found"), 404
    data = request.get_json(silent=True) or {}
    if "status" in data:
        item.status = data["status"]
        db.session.commit()
    return jsonify(id=item.id, status=item.status)
```
F: Which status code does a successful PATCH return? (200 with the updated record, or 204 without a body.)

### 368
Why does your form use POST and not PUT to update data?
> The reason is the browser, not the database. An HTML form can send only GET or POST. GET must not change data, so POST is left. The word "update" exists in the database, where the route runs an UPDATE. The method that carried the request there is a separate matter.

**In simple words:** a letter box has two slots, "questions" and "submissions". An update is a submission, so it goes in there. The clerk inside knows from the address, `/profile/edit`, that it is an update.

**The full answer covers three questions at once:**

- *Why not GET?* It would change data through a link, and the values would be visible in the URL.
- *Why not PUT?* The browser's form can't send it.
- *Is it wrong then?* No. For pages rendered on the server, POST followed by a redirect is the normal way.

**If you want to show that you know more:** with `fetch("/api/items/5", {method: "PUT", ...})`, JavaScript can send a real PUT.

## Status codes
### 48 150
Which HTTP status codes do you know?
> Before the browser reads the page, it reads a three-digit number that says how the request went. The first digit already tells you most: 2 worked, 3 look somewhere else, 4 the request was wrong, 5 the server broke. So the code tells you on which side to search for the problem.

```drawing
status-codes
```

**In simple words:** the status code is the first word of the server's reply. Before you read the page, it tells you whether things went well and, if not, whose mistake it was.

**Remember them by the person responsible:**

- **2xx:** nobody made a mistake.
- **3xx:** go somewhere else.
- **4xx:** the *client* did something wrong: a bad address, no login, missing data.
- **5xx:** the *server* failed: your code has a bug.

**Use this while debugging.** A 404 sends you to your route list. A 405 sends you to the `methods` of the route. A 500 sends you to the terminal, where the real error is printed.

| Code | Name | When it appears |
|---|---|---|
| 200 | OK | Page loaded |
| 201 | Created | API created a booking |
| 204 | No Content | API deleted something |
| 302 | Found | After login, redirect to the dashboard |
| 400 | Bad Request | Missing or invalid input |
| 401 | Unauthorized | Not logged in |
| 403 | Forbidden | Logged in, but not allowed |
| 404 | Not Found | No such URL or record |
| 405 | Method Not Allowed | POST to a GET-only route |
| 500 | Internal Server Error | Unhandled exception in your code |
T: Point at your terminal. Flask prints the code for each request, for example `"POST /login HTTP/1.1" 302`.

### 40
What is the difference between 200 and 201?
> Both mean success, but 201 says more: something new exists now. A program that called your API can see from the number alone that a record was created, without reading the text.

**In simple words:** 200 is "done". 201 is "done, and here is the new thing I made for you".

**Which one does a normal Flask page use?** If your registration form saves a user and then redirects, the reply is neither: it is a 302. You will use 201 in an API route, by returning it as a second value: `return jsonify(data), 201`.

**If you forget it,** Flask sends 200. The app still works, but the caller can't tell from the code alone that something was created.

```python
@app.route("/api/items", methods=["POST"])
def create_item_api():
    data = request.get_json()
    item = Item(name=data["name"], capacity=data["capacity"])
    db.session.add(item)
    db.session.commit()
    return jsonify(id=item.id, name=item.name), 201
```

### 39
What is the difference between 401 and 403?
> There are two different reasons to refuse someone. With 401, the server doesn't know who you are, so logging in may help. With 403, it knows exactly who you are, and you still aren't allowed. Logging in again changes nothing.

```drawing
who-refuses
```

**In simple words:** at an office gate, 401 is "show me your ID card first". 403 is "I can see your ID card, and you are not on the list for this floor".

**What should the user do next?**

- After a 401, logging in can solve it.
- After a 403, logging in again doesn't help. They need a different role or permission.

**A confusing name:** 401 is officially called "Unauthorized", although it is about *authentication*. If the examiner notices this, you can say that the name is historical, and that the meaning is "not authenticated".

- Visitor opens `/admin` without logging in → 401 (many apps redirect to login instead).
- A normal user opens `/admin` after logging in → 403.

Memory hook: 401 is authentication, 403 is authorization.

### 41
What causes a 404? How do you know if the route or the record is missing?
> "Not found" can mean two things, and they have different repairs. Either no route matches the address, so your function never runs. Or the route runs, but the database has no record with that ID. Put a print at the start of the function: if it appears, the route is fine and the record is missing.

**In simple words:** a 404 can mean "there is no such street" or "the street exists, but there is no house with that number". The first is a missing route, the second a missing record.

**Find out which one in ten seconds:**

1. Put `print("reached")` as the first line of the function and reload the page.
2. If nothing is printed, the route never matched. Look for a spelling mistake, a missing slash, or a blueprint that wasn't registered.
3. If it is printed, the route is fine and the query found nothing. Look at the ID in the URL.

A trailing slash is a common trap: a route written as `/items` doesn't answer to `/items/`.

- **Missing route:** the function never runs. Check spelling and `flask routes`.
- **Missing record:** the function runs, and `get_or_404` finds no row.

```python
@app.route("/items/<int:item_id>")
def item_detail(item_id):
    item = db.get_or_404(Item, item_id)
    return item.name
```

### 38
What does a 303 redirect do?
> After a form is submitted, the last request was a POST. If the user now refreshes, the browser would send it again. A 303 tells the browser: "Go and get this other page with GET." From then on, a refresh repeats only the harmless GET.

**In simple words:** you hand in a form at one counter, and the clerk says "thank you, now go to counter 3 to see the result". You don't hand in the form again there. You only look.

**The three redirects you may be asked about:**

| Code | Meaning |
|---|---|
| 301 | Moved for good. Browsers remember it |
| 302 | Go there for now. Flask's default |
| 303 | Go there, and use GET |

Be careful with 301 while developing. The browser remembers it, so the old redirect can continue even after you change the code.

Flask's `redirect()` sends 302 by default, and browsers also switch to GET after a POST in practice. 303 simply states it clearly: `redirect(url_for("bookings"), code=303)`.

### 204
What should happen when your server crashes?
> A crash has two audiences. The user needs to know that something went wrong and what to do now, but not the technical details, which could help an attacker. The developer needs exactly those details, so they go into a log. And a half-finished change in the database must be undone.

**In simple words:** if a restaurant's kitchen has a problem, the waiter says "sorry, please give us a moment". The waiter doesn't describe the broken pipe. The staff write it down and fix it.

**Three audiences, three needs:**

1. **The user** needs a calm page and a way back, such as a link to the home page.
2. **You** need the full error, which is in the terminal or a log file.
3. **The database** needs a clean end: without a rollback, a failed change can disturb the next query in that session.

Make a friendly 404 page in the same way. It is a small addition that makes a demo look finished.

```python
@app.errorhandler(500)
def server_error(error):
    db.session.rollback()
    return render_template("error.html", message="Something went wrong"), 500
```
W: In debug mode Flask shows its own debugger instead of this page. Never deploy with debug on, since the debugger exposes your code.
F: Why hide the details from the user? (Error messages can reveal file paths, code and table names to an attacker.)

### 37
What is HTTP 402?
> 402 means "Payment Required". It was reserved long ago for paid content, but nobody agreed on how it should work. So it exists in the list, and you will rarely see it. It is an example of how codes get their meaning only when everyone uses them the same way.

**In simple words:** the people who designed HTTP kept a number free for paying on the web, but no common way of using it was ever agreed.

**Why an examiner asks about a code nobody uses:** to see whether you invent something. A short, honest answer is the best one. Then you can move to a code you do use, for example: "In my project, missing or wrong input gives a 400."

A failed payment in a real app is usually reported as a normal page or a 400-type error with a message.

### 366
What is the difference between 201 and 202?
> The difference is whether the work is finished. With 201, the new record already exists when the answer arrives. With 202, the server only says "I have your request and will do it". That fits work that takes long, such as a large export, where nobody should wait with an open page.

**In simple words:** 201 is "here is your cake". 202 is "your order is in the kitchen, come back later".

**After a 202, how does the client learn the result?** The reply usually contains an ID or a URL for checking the progress, or the user gets an email when it is ready.

**In a normal Flask project** everything is finished before the reply is sent, so you will hardly use 202. It becomes useful together with background jobs, which come in MAD2.

| Code | Meaning | Is the work finished? |
|---|---|---|
| 200 | OK | Yes |
| 201 | Created | Yes, and something new exists |
| 202 | Accepted | Not yet |
| 204 | No Content | Yes, and there is nothing to show |

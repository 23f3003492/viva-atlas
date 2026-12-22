# HTTP and REST | The rules for how the frontend talks to the backend. | Flask APIs
@lesson
**Every message between Vue and Flask is an HTTP request and a response.**

A request has four parts:

- **Method:** what you want to do (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
- **URL:** what you want to do it to (`/api/items/5`)
- **Headers:** extra information (the token, the data type)
- **Body:** the data, usually JSON

A response has a **status code**, headers and a body.

```text
POST /api/bookings HTTP/1.1
Authorization: Bearer eyJhbGci...
Content-Type: application/json

{"item_id": 5}
```

```text
HTTP/1.1 201 CREATED
Content-Type: application/json

{"id": 12, "status": "Booked"}
```

**REST is a tidy way to name things.** The URL is a **noun**, and the method is the **verb**:

| Do this | Method and URL |
|---|---|
| List items | `GET /api/items` |
| Read one | `GET /api/items/5` |
| Create | `POST /api/items` |
| Replace | `PUT /api/items/5` |
| Change a part | `PATCH /api/items/5` |
| Delete | `DELETE /api/items/5` |

**Status codes in one line each:** 2xx worked, 3xx look elsewhere, 4xx the client made a mistake, 5xx the server broke.
@end

## Methods
### 114
How do HTTP methods map to CRUD?
> Everything you do with data is one of four things: create, read, update, delete. HTTP has a word for each: POST, GET, PUT or PATCH, DELETE. An important question is what happens if a request arrives twice. Reading or deleting twice does no harm. Creating twice gives two records.

**In simple words:** the URL is the noun and the method is the verb. `/api/items/5` names the thing. `GET`, `PATCH` or `DELETE` says what to do with it.

**What idempotent means:** pressing a lift button five times calls the lift once. That is idempotent. Pressing "send message" five times sends five messages. That isn't.

**Why anyone cares:** networks fail. If a request times out, the client doesn't know if it worked. With an idempotent method it can safely try again. With POST it can't, unless the server checks for duplicates.

**Safe** is a stricter idea: the request changes nothing at all. Only read operations are safe. That is why a delete must never be a GET link. A browser or a search engine may open links by itself.

| Method | CRUD | Safe | Idempotent |
|---|---|---|---|
| GET | Read | Yes | Yes |
| POST | Create | No | No |
| PUT | Replace | No | Yes |
| PATCH | Change a part | No | Not guaranteed |
| DELETE | Delete | No | Yes |
F: Deleting twice gives 200 and then 404. Is it still idempotent? (Yes. It is about the state on the server, not the response.)

### 117 310
What is the difference between GET and POST?
> They have different intentions. GET asks to see something. Its values stand in the address, so everyone can see them, and you can bookmark it. POST hands something over to be processed, inside the request. So a search is a GET, and a login is a POST, because a password must never stand in an address.

**In simple words:** GET is a postcard, where the message is written on the outside. POST is an envelope, with the message inside.

**POST isn't secret, though.** The body isn't in the address, so it doesn't appear in the history or in server logs. But without HTTPS, anyone on the network can still read it. What protects the data is HTTPS, not the method.

**What happens in practice:** if you put a password in a GET request, it is saved in the browser's history, in the server's log, and maybe in a shared link. That is the real reason for using POST in login.

**In your project:** opening the list of items sends a GET. Submitting the login form or a booking sends a POST. If you call a POST route with GET, for example by typing its address in the browser, Flask answers 405 Method Not Allowed.

| | GET | POST |
|---|---|---|
| Data goes in | URL | Body |
| Should change data | No | Yes |
| Can be cached | Yes | Normally not |
| Example | `/api/items?q=music` | `/api/bookings` |
W: POST is not encrypted. It only keeps data out of the URL. HTTPS is what protects both.

### 118
What is the difference between POST and PUT?
> The question is who decides on the address. With POST, you give the server something new, and it chooses the ID. With PUT, you already name the exact place, such as /items/5, and say what should be there. If you send it twice, PUT changes nothing more, but POST creates a second one.

**In simple words:** POST is "add a new page to the notebook", and you don't know the page number yet. PUT is "page 5 should look like this".

**Look at the address:** `POST /api/items` goes to the collection, without an ID. `PUT /api/items/5` goes to one record.

**Why repeating matters:** suppose the user double-clicks Save. With POST you may get two rows. With PUT the second request writes the same values again, and nothing changes.

**Many projects use POST for everything.** If yours does, say so honestly: "It works, because my route decides what to do. PUT or PATCH would describe an update better, and it would follow REST."

T: `POST /api/items` twice makes items 5 and 6. `PUT /api/items/5` twice still leaves one item 5.
F: The network fails after a POST. Is it safe to retry? (Not by itself. The server needs a duplicate check, such as a unique constraint.)

### 111 313
What is the difference between PUT and PATCH?
> Imagine a form with ten fields, and one of them is wrong. PUT means "here is the whole form again", and what you leave out is gone. PATCH means "change only this line". For something small, such as blocking a user, PATCH is the natural choice.

**In simple words:** PUT is filling in the whole form again. PATCH is correcting one line on it.

**An example where the difference bites:** a record has a name, a location and a capacity. You send only `{"capacity": 50}`.

- With **PATCH**, the capacity changes and the name and location stay.
- With a strict **PUT**, the server treats the missing name and location as empty.

**Flask doesn't enforce this.** The method is only a label. Your own code decides whether missing fields are kept or cleared. So it is quite possible to write a "PUT" that behaves like a PATCH, and many projects do. What matters is that you can say what yours does.

**Is PATCH idempotent?** "Set the status to Closed" is, because repeating it changes nothing. "Add 1 to the count" isn't.

```python
@app.route("/api/items/<int:item_id>", methods=["PUT"])
def replace_item(item_id):
    item = db.get_or_404(Item, item_id)
    data = request.get_json()
    item.name = data["name"]                # every field is expected
    item.location = data.get("location")
    item.capacity = data.get("capacity", 0)
    db.session.commit()
    return jsonify(item.to_dict())

@app.route("/api/items/<int:item_id>", methods=["PATCH"])
def change_item(item_id):
    item = db.get_or_404(Item, item_id)
    data = request.get_json()
    for field in ("name", "location", "capacity", "status"):
        if field in data:                    # only what was sent
            setattr(item, field, data[field])
    db.session.commit()
    return jsonify(item.to_dict())
```
W: The loop uses a fixed list of fields. Never copy every key from the request, or a user could send `"role": "admin"`.

### 120
Which methods have a request body?
> A body is for data that doesn't fit into the address. If you create or change something, you have to say what it looks like, so POST, PUT and PATCH carry a body. For GET and DELETE, the address already says everything: this thing, please show it or remove it.

**In simple words:** the body is the content of the parcel. You need one when you are giving the server something new. When you only point to something, the address is enough.

**Why GET has no body:** GET requests are saved and shared by their address. If part of the question were hidden in a body, two different questions would look the same. In the browser, `fetch` even throws an error if you add a body to a GET.

**What about DELETE?** A body is allowed but rarely used, and some servers ignore it. The ID in the URL is enough.

**The header that goes with it:** when you send JSON, add `Content-Type: application/json`. Without it, Flask doesn't treat the body as JSON.

## Status codes
### 113 85 230
Which status codes do you use, and when?
> A program can't read a friendly sentence, but it can read a number. The first digit says who has to act: 2 means all is well, 4 means that the sender made a mistake, and 5 means that the server did. The other digits say which mistake: not logged in (401), not allowed (403), not there (404), already exists (409).

```drawing
status-codes-api
```

**In simple words:** the status code is the expression on the server's face. You know how it went before you read a single word.

**The first digit is the message:** 2 means it worked, 3 means look elsewhere, 4 means the client made a mistake, and 5 means the server did.

**Why it matters in Vue:** the code decides what the page does. On 401 you send the user to login. On 409 you show "already booked". On 500 you show "try again later". If the server always returned 200 with an error text inside, `response.ok` would be true and Vue would think that everything went well.

**Pairs that examiners like to compare:**

- **401 and 403:** no valid login, and logged in but not allowed
- **404 and 405:** the address doesn't exist, and the address exists but not for this method
- **400 and 500:** the input was wrong, and your code broke

**A common mistake** is to let wrong input cause a 500. If the user leaves the name empty and the code crashes, the fault is in the code, because it should have checked and returned 400.

| Code | Meaning | Example |
|---|---|---|
| 200 | OK | List returned |
| 201 | Created | New booking |
| 204 | Done, no body | Deleted |
| 400 | Bad request | Name missing |
| 401 | Not logged in | Token missing or expired |
| 403 | Not allowed | User opens an admin route |
| 404 | Not found | Item 999 |
| 409 | Conflict | Already booked |
| 500 | Server error | Unhandled exception |

```python
@app.errorhandler(500)
def server_error(error):
    db.session.rollback()
    return jsonify(message="Something went wrong"), 500
```
W: Returning 200 with `"error"` inside is a common mistake. Vue then can't tell success from failure by the status.
F: What is the difference between 401 and 403? (401: I don't know who you are. 403: I know, and you may not.)

### 109
What is a redirect? How is it different from a normal response?
> Most answers contain what you asked for. A redirect says "not here, look there", and the browser makes a second request to that address. In a Vue app this is rare, because the server sends only data. Which page is shown is decided by the router in the browser.

**In simple words:** you go to an office, and a note on the door says "we have moved to room 12". The office didn't answer your question. It told you where to ask.

**Two requests happen.** The browser asks for the first address, gets the 3xx with a `Location` header, and then asks for the second address by itself. In the Network tab you see two rows.

**Why an API rarely does this:** `fetch` follows redirects silently. If an expired login redirected to an HTML login page, Vue would receive HTML when it expected JSON, and you would see an error like "Unexpected token <". It is cleaner to return 401 and let Vue Router decide where to go.

| Code | Meaning |
|---|---|
| 301 | Moved permanently |
| 302 | Go there for now |
| 304 | Not changed, use your cached copy |

## REST
### 119
What makes an API RESTful?
> If everybody invented their own addresses, you would have to learn each API from zero. REST is a common habit: the address names a thing, the method says what to do with it, and the status says how it went. If you know GET /api/items/5, you can guess how to delete item 5.

**In simple words:** REST is a set of habits that make an API predictable. If you know how items work, you can guess how bookings work, without reading the documentation.

**The habits, one by one:**

1. **Nouns in the URL.** `/api/items`, not `/api/getItems`.
2. **The method is the action.** The same URL can be read, changed or deleted.
3. **Stateless.** Every request brings its own token.
4. **Honest status codes.**
5. **The same data shape everywhere,** normally JSON.

**REST isn't a library** or something you install. It is a style. You can follow it with plain Flask routes or with Flask-RESTful, and you can break it with either.

**If your URLs aren't RESTful,** say it before the examiner does: "I have a route called `/api/block_user/5`. In REST style it would be `PATCH /api/users/5`." Knowing the better version is what counts.

| Not RESTful | RESTful |
|---|---|
| `GET /getAllItems` | `GET /api/items` |
| `GET /deleteItem?id=5` | `DELETE /api/items/5` |
| `POST /updateItemName/5` | `PATCH /api/items/5` |

The main ideas are client and server kept apart, stateless requests, responses that may be cached, and a uniform interface.
F: Is every JSON API RESTful? (No. It also has to follow these rules about URLs, methods and state.)

### 121
What does it mean that HTTP is stateless?
> The server treats each request as if it came from a stranger. It doesn't remember that you logged in a minute ago. That keeps it simple, and you can even run several servers side by side. The price is that every request must bring its own proof, and that is the token.

**In simple words:** the server is a shopkeeper with no memory. Each time you come in, you must show your membership card again.

**What the server does remember:** the database, of course. Stateless doesn't mean that nothing is stored. It means that the server doesn't remember the conversation, such as "this connection belongs to Asha, who logged in earlier".

**With sessions it is a little different:** the browser sends a cookie with each request, and the server uses it to find the login. HTTP itself is still stateless. The cookie is the card that is shown again each time.

**The benefit for your project:** if you restart Flask, users with a valid token are still logged in, because the login isn't kept in Flask's memory.

A benefit: any server can answer any request, so it is easier to add more servers.
F: Then how does the site keep me logged in? (The browser stores the token or cookie and sends it each time.)

### 112
What does HTTPS add to HTTP?
> A normal HTTP message can be read by everyone on the way, for example in a café's Wi-Fi. HTTPS wraps it in encryption, so others see only noise and can't change it unnoticed. The certificate adds a third thing: you know that you are talking to the real server.

**In simple words:** HTTP is a message shouted across a room. HTTPS is the same message in a sealed envelope that only the receiver can open, with an ID card that proves who the receiver is.

**It gives three things:** others can't read it (encryption), others can't change it unnoticed (integrity), and you know that you are talking to the right server (the certificate).

**What it doesn't do:** it doesn't make the site itself trustworthy. A fake shop can also have HTTPS. And it doesn't protect data once it has arrived. You still need password hashing and access checks.

**For a token-based login this is essential.** Whoever copies the token can act as the user until it expires, so it must never travel over plain HTTP on a real network.

On `localhost` plain HTTP is fine, because the data never leaves the computer. A deployed app needs HTTPS.
W: HTTPS protects data while it travels. It doesn't fix a missing role check or a weak password.

### 402
What is rate limiting?
> A person logs in once or twice. A program that guesses passwords tries thousands of times. Rate limiting counts how often somebody asks within a certain time, and refuses when it is too much, with the status 429. The counter must be fast and must forget by itself, and that is what Redis is good at.

```python
hits = {}                                     # in a real app: Redis, with an expiry time

@app.route("/api/try", methods=["POST"])
def limited():
    who = request.remote_addr
    hits[who] = hits.get(who, 0) + 1
    if hits[who] > 5:
        return {"message": "Too many attempts, wait a minute"}, 429
    return {"attempt": hits[who]}
```

**In simple words:** "Only five sweets per child."

**With Redis:** `INCR` counts, and `EXPIRE` deletes the counter after 60 seconds. So all processes see the same number, and it resets by itself.

**A ready extension** is Flask-Limiter: `@limiter.limit("5 per minute")`.

## Testing an API
### 122
How do you test an endpoint without the frontend? ~demo
> An API is a program for programs, so you don't need your page to try it. A tool such as Postman plays the frontend: you choose the method, the address, the token and the body yourself. That also shows you who is guilty: if it works there but not on your page, the mistake is in Vue.

**Why test without the frontend?** If a feature doesn't work, you want to know which half is broken. When the API answers correctly in Postman, the problem is in Vue. This one step saves a lot of time.

**Four requests to try on every protected route:**

| Request | Expected |
|---|---|
| Correct data, right role | 200 or 201 |
| A required field missing | 400 |
| No token | 401 |
| Token of the wrong role | 403 |

**A common mistake:** pasting the token without the word `Bearer`, or sending the body as "Text" instead of "JSON". In both cases the code is right, but the request isn't.

**In the viva** this is also the quickest way to prove that your security is on the server and not only in the menus.

Order for a protected route:

1. `POST /api/login` with the email and password, and copy the token.
2. New request → Headers → `Authorization: Bearer <token>`.
3. Body → raw → JSON.
4. Send, then check the status code as well as the body.
W: If the body arrives empty in Flask, the `Content-Type: application/json` header is usually missing.

### 365
How can a client use your API without a browser?
> To Flask, it makes no difference who sends the request: a browser, a phone or three lines of Python. It gets text and returns text. That is practical, and it is also a warning. If somebody can skip your page, they skip all of its checks too.

**In simple words:** the API is a counter that serves anybody who speaks its language. A browser is only one kind of customer.

**Why this question is asked:** the examiner wants to hear that you can't rely on your own frontend. Vue may hide the delete button and check every field, but someone with a terminal never sees Vue. They talk directly to Flask.

**For a protected route** you add the token as a header. With curl that is `-H "Authorization: Bearer <token>"`.

```bash
curl http://127.0.0.1:5000/api/items
```
```python norun
import requests

reply = requests.get("http://127.0.0.1:5000/api/items", timeout=5)
print(reply.status_code, reply.json())
```
F: Does CORS stop curl? (No. CORS is a rule that browsers follow.)

### 401
What is OpenAPI (Swagger)? What is a YAML file for?
> How does somebody else learn how to use your API? They could read your code, or you could describe it. OpenAPI is a fixed way to write this description: every address, what goes in, what comes out. Because the form is fixed, tools can read it and make a page of it on which you can try everything.

```yaml
paths:
  /api/items/{id}:
    get:
      summary: Return one item
      parameters:
        - {name: id, in: path, required: true, schema: {type: integer}}
      responses:
        "200": {description: The item}
        "404": {description: No item with this id}
```

**In simple words:** the menu of a restaurant. You see what there is, without looking into the kitchen.

**OpenAPI or Swagger?** OpenAPI is the name of the standard. Swagger was its old name, and is now the name of the tools.

**YAML** is a text format like JSON, but it uses indentation instead of brackets, and allows comments.

**Is it required?** In a recent term it was recommended and not required. Check your own document.

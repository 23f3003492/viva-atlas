# JSON and endpoints | Read input, check it, and return clean JSON. | Flask APIs
@lesson
**JSON is text that looks like a Python dictionary.** It is how Vue and Flask exchange data.

| Python | JSON | JavaScript |
|---|---|---|
| `dict` | object | object |
| `list` | array | array |
| `True`, `None` | `true`, `null` | `true`, `null` |
| `date` | no such type, send text | `new Date("2027-01-05")` |

**Every good endpoint follows the same five steps:**

1. **Who?** Check the login and the role.
2. **What?** Read the input.
3. **Is it valid?** If not, return 400 with a reason.
4. **Do it.** Query or change the database.
5. **Reply.** Return JSON and a status code.

```python
@app.route("/api/items", methods=["POST"])
@role_required("admin")                                  # 1. who
def create_item():
    data = request.get_json(silent=True) or {}           # 2. what
    name = (data.get("name") or "").strip()
    if not name:                                         # 3. valid?
        return jsonify(message="Name is required"), 400
    item = Item(name=name, capacity=data.get("capacity", 0))
    db.session.add(item)                                 # 4. do it
    db.session.commit()
    return jsonify(item.to_dict()), 201                  # 5. reply
```

`role_required` is a small decorator explained in the chapter on roles, and `to_dict()` is a method on the model that picks which fields to send.

Learn this shape. Almost every live coding question about APIs is this, with a different query in step 4.
@end

## Endpoints
### 110
Explain one of your API endpoints from the URL to the response.
> Every endpoint answers the same five questions in the same order. Who is asking? What did they send? Is it allowed and correct? What does the database say? What do I send back? If you read any of your routes with these five questions, you can explain it without having learned it.

**Pick your endpoint before the viva.** Choose one that isn't too simple. Your booking or create route is good, because it has a login check, validation, a rule, a database change and several possible status codes.

**A structure for any route, in five sentences:**

1. "This address and method call this function."
2. "These decorators run first. They check the login and the role."
3. "It gets its input from here, and checks it like this."
4. "It reads or changes these rows."
5. "It returns this JSON with this status, and this if something is wrong."

**Expect "what does this line do?"** Examiners often point to one line, for example the one with `.first()` or `methods=["POST"]`. Go through your chosen route and make sure you can explain every word, including the imports.

```python
@app.route("/api/items/<int:item_id>")
@jwt_required()
def get_item(item_id):
    item = db.session.get(Item, item_id)
    if item is None:
        return jsonify(message="Item not found"), 404
    return jsonify(item.to_dict())
```
Say it line by line: the `<int:item_id>` part accepts only whole numbers and passes the value in, `get` looks up by primary key, and `to_dict` picks the fields to send.
F: What happens for `/api/items/abc`? (404, because the URL doesn't match `int`.) | Who calls this in your frontend? (Name the component and method.)

### 127
How do you read query parameters, form data and JSON in Flask?
> Data can travel in three places: in the address, in a form, or as JSON in the body. Flask keeps them apart, so you must look in the right place. Vue normally sends JSON, so it is `request.get_json()`. If you find nothing although it was sent, you are usually looking in the wrong place.

**In simple words:** the data can arrive written on the envelope (the URL), as a paper form inside it (form data), or as a typed document (JSON). You must open it in the right way, or you find nothing.

**The most common bug in this topic:** Vue sends JSON, but the route reads `request.form`. The form is empty, so every field is `None`. It looks as if the frontend sent nothing. Check the request's Payload in the Network tab. If the data is there, the reading side is wrong.

**What `silent=True` does:** if the body isn't valid JSON, `get_json()` normally stops with an error response. With `silent=True` it returns `None`, and you can send your own clear message.

**Everything in the URL is text.** `?page=2` arrives as `"2"`. The `type=int` option converts it, and gives `None` or your default if it isn't a number.

```python
@app.route("/api/echo", methods=["GET", "POST"])
def echo():
    if request.method == "GET":
        page = request.args.get("page", 1, type=int)     # /api/echo?page=2
        return jsonify(page=page)
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(message="Send a JSON object"), 400
    return jsonify(received=data)
```
| Where the data is | Read it with |
|---|---|
| `/items/5` | function argument |
| `/items?page=2` | `request.args` |
| HTML form | `request.form` |
| JSON body | `request.get_json()` |
| Uploaded file | `request.files` |

### 129
What is the difference between URL parameters and a request body?
> An address is public: it is saved in the history, in bookmarks and in the server's logs. So it is good for things that everyone may see, such as a search word or a page number. The body isn't shown anywhere. Larger or private data belongs there.

**In simple words:** the parameters are the question you ask at the counter. The body is the document you hand over.

**A simple rule:** if two people should be able to open the same link and see the same list, put it in the URL. Filters, search words and page numbers belong there. If the data creates or changes something, put it in the body.

**Path or query?** `/api/items/5` says which thing you want, and it is required. `/api/items?level=Hard` describes how you want the list, and it is optional.

**Why the helper in JavaScript is needed:** a search for `rock & roll` contains `&`, which also separates parameters. Without encoding, the server would receive `q=rock ` and a second, broken parameter.

In JavaScript, build query strings safely:
```javascript
const params = new URLSearchParams({ q: "rock & roll", page: 2 });
fetch(`/api/items?${params}`);     // q=rock+%26+roll&page=2
```

### 368
Why paginate a large list, and how? ~code
> Nobody reads 5,000 rows, but everybody would have to wait for them. With pagination, the client asks for a small part, for example rows 21 to 30, and is also told how many there are in total. The rows need a fixed order. Otherwise, one could appear on two pages and another on none.

**In simple words:** a search engine doesn't show ten million results on one page. It shows ten, and a "next" button.

**What the database does:** page 3 with 10 rows per page means "skip 20 rows, and give me 10". In SQL that is `LIMIT 10 OFFSET 20`.

**Why a fixed order is needed:** without `order_by`, the database may return the rows in any order. A row could then appear on two pages, or on none.

**In Vue** you keep the page number in `data`, send it with the request, and disable the "next" button when `page` equals `pages`.

**If you have only twenty rows,** you don't need it. Say that, and explain when it would become necessary.

```python
@app.route("/api/items/page")
def items_page():
    page = request.args.get("page", 1, type=int)
    result = Item.query.order_by(Item.id).paginate(page=page, per_page=10, error_out=False)
    return jsonify(items=[i.to_dict() for i in result.items],
                   page=result.page, pages=result.pages, total=result.total)
```
F: What if the page is too high? (With `error_out=False`, the list is empty instead of a 404.) | Why limit `per_page`? (So nobody can ask for a million rows.)

## JSON
### 123
Describe the JSON your API sends and receives.
> The frontend must be able to rely on the form of the answer. If a list sometimes comes as an array and sometimes as null, each component needs extra checks. So agree on a form once: a list is always an array, one record is an object, and an error always has a message. Then the code in Vue stays simple.

**In simple words:** JSON is text that both Python and JavaScript understand. It is a shared language between two programs that were written in different ones.

**The rules that surprise people:**

- Names must be in double quotes. Single quotes aren't allowed.
- It has `true`, `false` and `null`, not Python's `True`, `False` and `None`.
- There is no date type and no comments.

**Why a consistent shape helps:** in Vue, you always show `data.message` when something fails. If one route sent `error` and another sent `msg`, the page would sometimes show nothing.

**Show it live:** open the Network tab, click a request and choose Response. Then point to the line in Vue that reads one of these fields.

```json
{
  "id": 5,
  "name": "Music Night",
  "capacity": 40,
  "start_date": "2027-01-05",
  "staff": null,
  "tags": ["music", "evening"]
}
```
```json
{ "message": "Name is required" }
```
An empty list should be `[]` with status 200, not a 404. "No results" is a normal answer.

### 124
What are serialisation and deserialisation? What does jsonify do?
> An object lives in the memory of one program. You can't send it over a network, because only text or bytes can travel. Serialising means writing the object down as text, and deserialising means building an object from the text again. jsonify does the first and also tells the receiver that the text is JSON.

**In simple words:** serialising is taking a table apart and packing it flat so that it can be posted. Deserialising is putting it together again at the other end.

**Why it is needed:** a Python object lives in the memory of one program. The network carries only text. So the object has to become text, travel, and become an object again.

**The full journey of one record:** a database row → a Python object (SQLAlchemy) → a dictionary (`to_dict`) → JSON text (`jsonify`) → a JavaScript object (`response.json()`) → the page.

**What about dates?** `jsonify` turns a date into a long text like `Tue, 05 Jan 2027 00:00:00 GMT`. If you want `2027-01-05`, call `.isoformat()` yourself.

```python
import json

text = json.dumps({"id": 1, "ok": True})    # Python to text
print(text)                                 # {"id": 1, "ok": true}
print(json.loads(text)["ok"])               # True, back to Python
```
In JavaScript the same pair is `JSON.stringify()` and `JSON.parse()`. `await response.json()` parses for you.
F: Can jsonify handle a model object? (No. Convert it to a dictionary first, or you get "not JSON serializable".)

### 126
How do you convert a model object to JSON without exposing everything? ~code
> A model object contains more than the outside may see, such as the password hash. It also contains things that JSON doesn't know, such as dates. So you write a small translation: a method that picks out exactly the fields to be shown. What isn't in the list never leaves the server.

**In simple words:** it is like introducing somebody at a party. You mention the name and the job, and you leave out the bank details.

**Why not send everything automatically?** Some people loop over all columns and return them. It is short, but the day you add a column such as `password_hash` or `reset_code`, it is sent to every browser without anybody noticing. Listing the fields by hand is safer.

**Where to look in the viva:** examiners ask "what is to_dict doing here?" The answer is: "SQLAlchemy objects can't be turned into JSON directly. This method picks the fields and converts dates, so that jsonify can work."

**With linked records,** include what the page needs, for example `"item": self.item.name`. Be careful not to include a full user inside a booking and full bookings inside the user. That would never end.

```python
def user_to_dict(user):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "joined": user.created_at.isoformat() if user.created_at else None,
    }

print(user_to_dict(User.query.first())["role"])
```
W: Don't use `user.__dict__`. It includes the password hash and SQLAlchemy's internal data.
F: Should every role see the same fields? (No. An admin list may show emails that a public list must hide.)

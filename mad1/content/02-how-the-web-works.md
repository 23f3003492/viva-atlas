# How the web works | Browser, server, and the journey of one click. | Web basics
@lesson
**Start with a restaurant.** You (the *browser*) give an order to a waiter (the *network*). The kitchen (the *server*) prepares it, perhaps taking ingredients from the store room (the *database*), and the waiter brings back a plate (the *response*).

A web app is exactly that conversation, repeated:

1. You click "View items".
2. The browser sends a **request**: "GET /items please".
3. Your Flask code runs, asks SQLite for the items, and fills them into an HTML template.
4. Flask sends back a **response** containing that HTML.
5. The browser draws it.

**Two sides.**

- **Client side** is anything that runs in the browser: HTML, CSS, JavaScript.
- **Server side** is anything that runs where Flask runs: Python, Jinja, the database.

Jinja confuses people here. Jinja runs on the **server**. By the time the browser sees the page, every `{{ }}` has been replaced by plain text. Use "View page source" and you will find no Jinja at all.

**Your laptop plays both parts.** During the viva, Flask runs on your machine at `127.0.0.1:5000` and your browser talks to it. The two are still separate programs having the same conversation.
@end

## The request journey
### 28 32
What happens after you type a URL and press Enter?
> A web address is written for people, but computers find each other by number. So the browser first looks up the number (the IP address) that belongs to the name. Then it connects to that computer and asks for the page. The server runs some code and sends back HTML. While reading it, the browser finds more files it needs, such as CSS and images, and asks for those too.

```drawing
url-journey
```

**In simple words:** it works like ordering food by phone. You know the restaurant's name but not its number, so you look it up (DNS). You call (the connection), say what you want (the request), the kitchen prepares it (the server runs code), and the food is delivered (the response).

**The same journey, one step at a time:**

1. The browser splits the URL into parts: which machine, which program on it, and which page.
2. It asks DNS for the machine's IP address, unless it already remembers it.
3. It opens a connection to that address and port. For HTTPS, both sides also agree on encryption.
4. It sends the request: the method, the path, and headers such as cookies.
5. The server finds the matching code, runs it, and usually reads the database.
6. It sends back a status code and the HTML.
7. The browser reads the HTML from top to bottom and requests each CSS file, script and image it finds.

That last step is why your terminal prints several lines for a single page.

Parts of `https://example.com:443/items?category=basic#list`:

| Part | Value | Meaning |
|---|---|---|
| Scheme | `https` | Which protocol to use |
| Host | `example.com` | Which machine |
| Port | `443` | Which program on that machine |
| Path | `/items` | Which resource; Flask matches this to a route |
| Query | `category=basic` | Extra input, read with `request.args` |
| Fragment | `list` | Position in the page; never sent to the server |
T: Typing `127.0.0.1:5000/items` skips DNS, because it is already an IP address. Flask matches `/items`, runs the function, queries the database and returns the finished page.
F: Which part of the URL never reaches Flask? (The fragment, after the #.) | What does DNS do? (It turns a name into an IP address.)

### 29 35
Which parts of your app run on the client and which on the server?
> A web app runs in two places at once. The browser on the user's computer (the client) shows the page and reacts to clicks. The server keeps the data and makes the decisions. The user owns the browser and can change anything in it, so a check that matters must happen on the server.

```drawing
client-server
```

**In simple words:** think of a restaurant. The dining room is the client: it is what the customer sees and touches. The kitchen is the server: the real work happens there, and customers can't walk in. A customer can write anything on the order slip, so the kitchen still checks it.

**An easy test for any piece of code:** can you see it by right-clicking the page and choosing *View page source*? If yes, it reached the client. You will find HTML, CSS links and JavaScript there. You will never find your Python, your queries or your Jinja tags.

**Client-side scripting** means code that runs in the browser, which is JavaScript. It suits quick things such as opening a menu. **Server-side scripting** means code that runs on the server, such as Flask. It is needed for anything that touches data or must be trusted.

Follow one search:

1. **Client:** the user types a word and submits the form.
2. **Server:** Flask reads it, queries the database, and Jinja builds the HTML.
3. **Client:** the browser displays the result.

| Runs in the browser | Runs on the server |
|---|---|
| Layout, colours, animations | Routes and business rules |
| Quick form checks | The form checks that count |
| Chart drawing | Calculating the chart's numbers |
W: Jinja is not client-side. It looks like part of the HTML, but it has already run in Python before the response is sent.

### 361
What are localhost and the port number?
> One computer runs many programs that use the network, so an address alone isn't enough. The address says which computer, and the port says which program on it. localhost is the name for "this computer itself". That is why only you can open your Flask app at localhost:5000.

**In simple words:** an IP address is like the street address of a building, and a port is the flat number inside it. One computer can run many programs that use the network, and the port says which one the message is for. Localhost is the building you are standing in.

**Some ports have usual jobs:** 80 for HTTP, 443 for HTTPS, 5000 for Flask while developing. That is why you type `:5000` for your own app, but never type `:443` for a normal website: the browser adds the usual port itself.

**Can you change it to 5100?** Yes, any free number from 1024 to 65535 works. This is a common small question. After changing it, the old address stops working, because no program is listening there any more.

If port 5000 is busy, start Flask on another one:

```python norun
if __name__ == "__main__":
    app.run(debug=True, port=5001)
```

Or from the terminal: `flask --app app run --port 5001`. Then open `http://127.0.0.1:5001`.
F: What do you see if the port is already in use? ("Address already in use". Stop the other program or choose another port.) | How would another device on the same Wi-Fi open your app? (Run with `host="0.0.0.0"` and open your laptop's IP address.)

## Kinds of pages and apps
### 27
What is the difference between static and dynamic content?
> Some files are the same for everybody, such as a logo or a stylesheet. The server only has to send them: that is static content. Other pages depend on who asks and when, such as "my bookings". The server has to build them fresh for each request, usually from the database: that is dynamic content.

```drawing
static-dynamic
```

**In simple words:** a printed poster is static, because everyone who walks past sees the same thing. A cash machine's screen is dynamic: it shows your own balance, worked out at that moment.

**How to tell which one you are looking at:** ask "who would have to do something for this to change?" If a developer must edit a file, it is static. If it changes because the data changed or a different user logged in, it is dynamic.

**Why the difference matters:** static files can be saved by the browser and reused, so they load quickly. Dynamic pages must be built each time, which costs the server some work. A normal page mixes both: the HTML is built for you, and the CSS and logo are the same files for everyone.

In Flask, static files live in the `static/` folder and are linked with `url_for('static', filename='style.css')`. Dynamic pages come from `templates/` through `render_template()`.
T: `style.css` is static. A "My bookings" page is dynamic, because each user sees different rows.

### 34
What is the difference between server-side and client-side rendering?
> Somebody has to combine the data with the HTML. The question is where. In server-side rendering, the server does it and the browser receives a finished page. In client-side rendering, the browser receives raw data and JavaScript builds the page there. Flask with Jinja does the first.

```drawing
ssr-csr
```

**In simple words:** in server-side rendering you get a cooked meal. In client-side rendering you get the ingredients and a recipe, and the browser cooks.

**What happens when a user opens a list page:**

- **Server-side:** Flask runs the query, Jinja puts the rows into the HTML, and one finished page arrives.
- **Client-side:** an almost empty page arrives first with a JavaScript file. The script asks for the data as JSON, and then builds the rows in the browser.

**A quick proof in the viva:** open *View page source*. If your records are already in the source, they were rendered on the server. In a client-side app you would see an empty `div` and a script tag.

| | Server-side | Client-side |
|---|---|---|
| Who builds the HTML | Flask + Jinja | JavaScript, e.g. Vue |
| Server returns | HTML | JSON |
| Page change | Full reload | Updates in place |
| In this diploma | MAD1 | MAD2 |

**Trade-off:** server-side is simpler and shows content on the first load. Client-side feels smoother after loading, but needs more JavaScript and an API.

### 25
What is the difference between a single-page and a multi-page application?
> In a classic (multi-page) website, each click loads a complete new page. In a single-page app, the browser loads one page at the start. After that, JavaScript fetches only the data and replaces part of the screen. It feels smoother, but more of the work moves into the browser.

**In simple words:** a multi-page app is like a book: to see another page, you turn to a different sheet. A single-page app is like a whiteboard: it is always the same board, and someone wipes a part and writes something new.

**Why your Flask project is multi-page:** every link leads to a route, and each route returns a full HTML page, including the navbar again. The browser throws away the old page and draws the new one.

**A question that often follows is "which is better?"** Neither is always better. A dashboard that people keep open all day feels nicer as a single page. A normal website with forms and lists is simpler, and quicker to build correctly, with many pages.

You can prove it live: click a link and the browser tab shows a reload, and the terminal prints a new `GET` line for the page.

Single-page apps feel faster after the first load, but they need a separate API and more JavaScript. Multi-page apps are simpler to build and work without JavaScript.

### 33
What is the difference between two-tier and three-tier architecture?
> Tiers are the layers between the user and the data. With two, the user's program talks directly to the database, so every user needs access to it. With three, a program in the middle takes the requests, applies the rules and is the only one that touches the database. In a Flask project, that middle layer is Flask.

```drawing
three-tier
```

**In simple words:** imagine a shop. In a two-tier shop, customers walk into the storeroom and take things themselves. In a three-tier shop there is a shopkeeper at the counter. You ask the shopkeeper, who checks that you are allowed and that it is in stock, and brings it to you.

**What goes wrong without the shopkeeper:** every client would need the database password, every client would need its own copy of the rules, and changing one rule would mean updating every client.

**An example of two-tier:** a desktop program on an office computer that connects straight to the company database. It is quick to build for a few trusted people, but risky for the public internet.

| Tier | In this project |
|---|---|
| Presentation | Browser showing HTML, CSS, Bootstrap |
| Application | Flask routes and rules |
| Data | SQLite database |

**Why the middle layer matters:** the browser never gets database access, the rules live in one place, and I can change the database without changing the pages.
W: SQLite is a file, not a separate server, so all three run on your laptop. They are still three separate *responsibilities*.

### 26 331
What is the difference between a framework and a library?
> Both are code that somebody else wrote. The difference is who is in charge. With a library, your code runs and calls a function when it needs one. With a framework, the framework runs and calls your code at the right moment. You never call your own route function. Flask does, so it is a framework.

**In simple words:** a library is a toolbox. You pick up a tool when you want it. A framework is a house whose walls are already standing. You decide what goes in the rooms, but the house decides where the doors are.

**See it in your own code:** look for a line where you call one of your route functions. There isn't one. You wrote `def items():`, and Flask calls it when a request comes. With the `datetime` library it is the reverse: nothing happens until you write `datetime.now()`.

**Is Flask-SQLAlchemy a framework?** It is an extension: a library that is made to fit into Flask. **Is Bootstrap a framework?** It is called a CSS framework, because it gives you a layout system and class names that your page has to follow.

- **Framework:** Flask (runs your routes), Bootstrap (gives you a layout system to follow).
- **Library:** `datetime`, Chart.js, Werkzeug's password functions. You call them when you want.

The name for this is *inversion of control*. You never call `view_items()` yourself; Flask does, when a matching URL arrives.

If asked **why Flask**: it was mandatory for the project, and it suits a small app because it is minimal and you add only what you need.

## Networking basics
### 359
What is a CDN?
> A file from the other side of the world takes longer to arrive. A CDN stores copies of the same file on servers in many countries, and each visitor gets the nearest copy. When you load Bootstrap from a CDN link, your own server doesn't send that file at all. The price is that the page needs the internet to look right.

**In simple words:** a CDN is like a shop with branches in every city. You buy from the nearest branch and don't wait for a delivery from the head office.

**A second advantage:** many files on a CDN are kept by the browser after the first visit, so the next page loads them from your own disk.

**The cost:** your page now depends on somebody else's server and on the internet. If either is down, your page still opens, but without its styling. For a viva on a laptop, a local copy in the `static` folder is the safer choice.

| | CDN | Local copy in `static/` |
|---|---|---|
| Setup | One `<link>` tag | Download the file |
| Works offline | No | Yes |
| Speed | Near the user, may be cached | From your own server |
W: If the internet drops during the viva, a CDN-linked page loses all its styling. Keep a local copy.

### 360
What is the difference between TCP and UDP?
> Data travels through the internet in small packets, and packets can get lost or arrive in the wrong order. TCP numbers them, waits for confirmation and sends missing ones again, so everything arrives complete. UDP just sends and doesn't look back, which is faster. A web page must be complete. In a video call, an old packet is useless anyway.

**In simple words:** TCP is a registered letter. You get a receipt, and if it is lost it is sent again. UDP is shouting across a field: it is quick, but you don't know whether everything was heard.

**How TCP keeps its promise:** the two sides first greet each other (the three-way handshake: SYN, SYN-ACK, ACK). Every piece of data has a number. The receiver confirms what arrived, and the sender repeats what was not confirmed.

**Why anyone would want UDP:** in a live call, a word that arrives two seconds late is useless. It is better to skip it and continue. In a web page, a missing piece would break the page, so waiting is better.

Your Flask app speaks HTTP over TCP, because half a web page is useless.
F: What does HTTP/3 use? (QUIC, which runs on UDP.)

### 31
What is pagination and how would you do it?
> A list with 10,000 rows is slow to load and nobody reads it. Pagination cuts it into pages, and the server fetches only the rows of the current page. For page 3 with 10 rows each, it skips the first 20 and takes the next 10. This only works if the rows always have the same order.

```drawing
pagination
```

**In simple words:** a search engine doesn't put a million results on one page. It shows ten, with numbers at the bottom. Pagination does the same for your lists.

**The two numbers behind it:** `LIMIT` says how many rows to return, and `OFFSET` says how many to skip first. For page 3 with 10 rows on each page, you skip the first 20: `(3 - 1) * 10`.

**Why not load everything and hide the rest?** With 50 records nobody notices. With 50,000, the database, the server and the browser all do a lot of work for rows the user never looks at.

**If your project has no pagination,** say so, and explain this. It is a good honest answer to "what would you improve?" too.

```python
@app.route("/items")
def items():
    page = request.args.get("page", 1, type=int)
    result = Item.query.order_by(Item.id).paginate(page=page, per_page=10, error_out=False)
    return render_template("items.html", items=result.items, page=result)
```
Behind the scenes this is SQL `LIMIT 10 OFFSET 20`. `result.has_next` tells the template whether to show a Next link.

```html
{% if page.has_prev %}<a href="{{ url_for('items', page=page.prev_num) }}">Previous</a>{% endif %}
{% if page.has_next %}<a href="{{ url_for('items', page=page.next_num) }}">Next</a>{% endif %}
```

### 411
What is DNS?
> People remember names, but computers connect to numbers. DNS is the directory in between: you give it example.com, and it answers with the IP address of the server. This happens before every first visit to a site, and the result is remembered for a while.

**In simple words:** the contacts list of the internet. You remember the name, and your phone knows the number.

**Step by step:** you type the name → the computer checks if it already knows the address → otherwise it asks a DNS server → it gets a number such as 93.184.216.34 → only then does it send the HTTP request.

**And in your project?** `localhost` needs no DNS server. Your computer knows that it means 127.0.0.1, so itself.

F: The website works with the IP address but not with the name. What is broken? (Probably DNS.)

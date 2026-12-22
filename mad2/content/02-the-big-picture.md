# How the parts fit together | Vue, Flask, the database, Redis and Celery in one picture. | Start here
@lesson
**Think of a restaurant.**

- **Vue** is the dining area: what the customer sees and touches.
- **Flask** is the kitchen: it takes orders, applies the rules, and sends food back.
- **The API** is the waiter: a fixed way to pass orders and plates between them.
- **The database** is the store room: everything permanent is kept there.
- **Redis** is the counter with ready plates: popular dishes are served from it without cooking again.
- **Celery** is the staff working in the back: slow jobs that no customer should wait for.

```text
Browser (Vue)  --HTTP + JSON-->  Flask API  -->  Database (SQLite)
                                   |   |
                      cached lists |   | "please do this later"
                                   v   v
                                   Redis  -->  Celery worker --> email, CSV, report
                                     ^
                                     |
                               Celery beat (the clock)
```

**One click, start to finish.** A user clicks **Book**:

1. The Vue method sends `POST /api/bookings` with the item's ID and the login token.
2. Flask checks the token, then the rules: is it open, is there a place, is it a duplicate?
3. SQLAlchemy inserts a row and commits.
4. Flask clears the cached list and returns JSON with status 201.
5. Vue changes its data, and the page updates without reloading.

If you can tell this story with your own file names, you can answer half of the viva.

**The big change from MAD1:** Flask no longer sends finished pages. It sends **data**, and Vue builds the page.
@end

## Architecture
### 29 27 32
Explain the architecture of your app.
> Your app consists of several programs that send messages to each other. Vue runs in the browser and shows things. Flask runs on the server and decides things. SQLite keeps the data. Redis is a fast memory for copies and for jobs that are waiting, and Celery does the slow work in the background. Each can be started, stopped and tested on its own.

```drawing
architecture
```

**In simple words:** think of a restaurant. Vue is the dining room, where the customer sees the menu and gives an order. Flask is the kitchen, which decides whether the order is allowed and prepares it. The database is the store room. Redis is the counter where ready dishes are kept for a few minutes. Celery is the helper in the back who does the long jobs, so that the cook doesn't stop.

**The important idea is that these are separate programs.** Vue runs in the user's browser. Flask, Redis and Celery run on the server, each in its own terminal. They only exchange messages. That is why you start several programs, and why one can stop while the others continue.

**How to say it in the viva:** start at the user and move inwards. "The user clicks, Vue sends a request, Flask checks and queries, the database answers, and the result travels back as JSON." Then add the two side parts: "Busy lists are served from Redis, and slow work goes to Celery."

**A common mistake** is to list the tools without saying how they connect. The connections are what the examiner wants to hear.

| Part | Its job | What crosses to the next part |
|---|---|---|
| Vue | Screens, input, display | HTTP requests with JSON |
| Flask | Login, rules, responses | SQL, through SQLAlchemy |
| Database | Permanent records | Rows |
| Redis | Cached values, job messages | Keys and messages |
| Celery | Emails, reports, exports | Files and emails |

Vue, Flask and the database make a **three-tier** design: presentation, logic and data.

Draw this on paper once. Many examiners ask you to sketch it.
F: Why separate the client and the server? (Each can change alone, and the same API could serve a mobile app.) | Which part must never trust the others? (Flask. Anything from the browser can be changed.)

### 38
Which technologies did you use, and why each one?
> Each tool takes away a problem that you would otherwise have to solve yourself. Vue updates the page when data changes. Flask connects addresses with functions. SQLAlchemy writes SQL. Redis answers from memory. Celery works while nobody waits. To understand why a tool is there, imagine the app without it.

**How to answer "why":** name the problem first, and then the tool. "Users shouldn't wait while 500 emails are sent, so I used Celery" is much stronger than "Celery is a task queue".

**Be honest about the course.** Some tools were given to you by the project document. You can say that and still explain the reason: "The project asked for Redis. It fits here because the same list is read many times and changes rarely."

**Expect a follow-up on alternatives.** Prepare one sentence for each tool:

- Flask or Django: Django brings much more built in. Flask is smaller, and you only needed an API.
- SQLite or PostgreSQL: PostgreSQL handles many writers. SQLite needs no setup.
- Redis or a Python dictionary: a dictionary disappears on restart, and the Celery worker can't see it.

| Tool | Problem it solves | Without it |
|---|---|---|
| Vue | Keeping the page in step with the data | Manual DOM updates |
| Flask | Handling requests | No API |
| SQLAlchemy | Mapping rows to objects | SQL strings everywhere |
| JWT or Flask-Security | Knowing who is asking | Anyone can call any route |
| Redis | Repeated slow reads | Every request hits the database |
| Celery | Slow or scheduled work | Users wait, or nothing runs at night |
W: "Because the project asked for it" is honest but incomplete. Add what the tool does for your app.

### 36
What changed between your MAD1 and MAD2 apps?
> In MAD1, the server cooked the complete meal: every click brought a finished page. In MAD2, the server delivers only the ingredients (JSON), and the browser cooks. That single change causes the rest: you need an API, a token instead of a session, and a framework in the browser that builds the pages.

```drawing
mad1-mad2
```

**In simple words:** in MAD1 the server cooked the whole plate and served it. In MAD2 the server sends the ingredients (JSON), and the browser prepares the plate.

**What stayed the same:** the models, the relationships, the rules and most of the Python code inside a route. Only the last line of a route really changed, from `render_template(...)` to `jsonify(...)`.

**What this gives you:** the page doesn't blink on every click, the same API could serve a mobile app, and two people could work on the two parts separately.

**What it costs:** you now have two programs to start, CORS to configure, and loading and error messages to handle yourself. In MAD1, the browser did the waiting for you.

**If you reused code from MAD1,** say so. It is normal, and you can point to what had to change.

| | MAD1 | MAD2 |
|---|---|---|
| Page made by | Flask and Jinja | Vue in the browser |
| Server returns | HTML | JSON |
| Moving between pages | Full reload | Vue Router, no reload |
| Login | Session cookie | Usually a token in a header |
| Slow work | The user waits | Celery, in the background |
| Repeated reads | Database each time | Redis cache |

### 31
What is a single-page application? How is it different from a multi-page one?
> A normal website throws the page away at each click and loads a new one. A single-page application keeps one page and only exchanges its content. JavaScript asks the server for data and redraws the part that changes. It feels like an app, but the browser has to load the whole program first.

```drawing
spa-mpa
```

**In simple words:** a multi-page site is a book, where each click opens a new page. A single-page application is a whiteboard. The board stays, and only the writing on it changes.

**How it works, step by step:**

1. The browser loads `index.html`, which is nearly empty, and the JavaScript.
2. Vue starts and draws the first screen.
3. You click a link. Vue Router changes the address, but no new page is requested.
4. The new component asks the API for its data and shows it.

**Why the refresh button is special:** a refresh throws away everything in memory and starts again from step 1. So anything that must survive has to be in localStorage or in the database.

**Is it always better?** No. For a blog or a news site, a multi-page site loads faster at first and is easier for search engines. An SPA suits dashboards, where the user stays for a while and clicks a lot.

| | Single-page | Multi-page |
|---|---|---|
| Routing | In the browser (Vue Router) | On the server |
| Each click fetches | JSON | A full HTML page |
| First load | Heavier | Lighter |
| Search engines | Need extra work | Easy to read |

Prove it: open the Network tab and click a link. You see a JSON request, not a new document.

### 28 84
Where are the model, view and controller in your project?
> The three jobs of MVC are the same as before, but they are now spread over two programs. The data and its rules live in the SQLAlchemy classes (model). What the user sees is built by the Vue components (view). The Flask routes receive a request and decide what happens (controller).

**In simple words:** MVC is a way to divide the work so that each part has one job. The model knows the data. The view knows how things look. The controller decides what should happen.

**Follow one action through it:** a user clicks Book. The view (a Vue component) sends a request. The controller (a Flask route) checks whether a place is left. The model (`Booking`) saves the row. The controller returns JSON, and the view shows "Booked".

**Why it is useful:** if you want a different design, you change only the view. If the booking rule changes, you change only the controller. Without this separation, a small change can break something far away.

**How to be sure about a file:** ask what would make you edit it. A new column? Model. A new colour? View. A new rule? Controller.

| Part | In MAD2 | Example file |
|---|---|---|
| Model | SQLAlchemy classes | `models.py` |
| View | Vue components | `ItemList.vue` |
| Controller | Flask routes | `routes.py` |

The difference from MAD1 is the view: it was a Jinja template on the server, and now it runs in the browser.
F: Is Vue itself MVC? (It is often called MVVM: the component's data and methods sit between the template and the model.)

### 400
What is middleware?
> Some things have to happen for every request, such as checking a token or writing a log line. If each route did it, you would repeat yourself endlessly. Middleware is a station on the way: every request passes it before it reaches the route, and every answer passes it on the way back.

```drawing
middleware
```

```python
@app.after_request
def add_version(response):
    response.headers["X-App-Version"] = "1.0"
    return response                          # always give the response back
```

**In simple words:** the security check and the coat check in a theatre. Everybody passes them, whatever play they want to see.

**Why not write it into each route?** You would forget it in one of them, and that one would be open.

**In Vue** there are two similar places: a navigation guard before a page is opened, and an interceptor before a request is sent.

## Following a request
### 30
Trace one user action from the click to the database and back.
> Follow the click like a parcel. A Vue method packs it: address, data, token. Flask opens it, checks the sender and the content, and changes the database. Then it sends a small parcel back: a status and some JSON. Vue puts the data into its variables, and the page changes by itself. If something fails, one of these stations is the place.

```drawing
click-to-database
```

**In simple words:** it is like sending a parcel with a reply card. Vue packs the data, HTTP carries it, Flask opens it and does the work, and the reply comes back the same way.

**What is inside the request:** the method (`POST`), the address (`/api/bookings`), the headers (the token and "this is JSON") and the body (the data). You can see all four in the Network tab.

**Why the page updates by itself:** you never write "change this button". You change a value in `data`, and Vue redraws whatever uses that value.

**This is one of the most important questions,** often as "explain the full workflow" or "how does the frontend talk to the backend". Practise it with one feature until you can do it in one minute with the files open, moving from the component to the route to the model.

Practise with one real button and name every file:

1. `ItemList.vue`: `@click="book(item.id)"`
2. `book()` sends `POST /api/bookings`
3. `routes.py`: `create_booking()` checks the login and rules
4. `models.py`: a `Booking` row is added and committed
5. The response is `201` with JSON
6. `this.items` changes, so the button becomes "Booked"
F: Where could this fail, and what does the user see? (No network, 401, 400 or 500. Each needs a message.)

### 366
What happens when you type a URL and press Enter?
> You type a name, but computers find each other by number. So the browser first asks DNS for the IP address. Then it opens a connection, encrypts it if the address begins with https, and sends a request. The answer is HTML, and while reading it, the browser finds and loads the other files that it needs.

```drawing
url-journey
```

**In simple words:** it is like calling a friend. You look up the name in your contacts to find the number (DNS), you dial and wait until they pick up (the TCP connection), you agree on a private language (TLS), and only then do you talk (HTTP).

**What happens after the HTML arrives:** the browser reads it from top to bottom. For each CSS file, script and image, it sends another request. In a Vue app, the HTML holds almost nothing, so the page appears only after the JavaScript has loaded and called the API.

**You can show it:** open the Network tab and reload. The first row is the document, then come the scripts and styles, and at the end your API calls.

With `localhost` there is no DNS lookup on the internet. It always means your own computer, `127.0.0.1`.

### 367
What are a host and a port? Which ports does your app use?
> A computer can run many programs that listen for messages. The host says which computer, and the port says which program on it. In MAD2, Vue and Flask run on the same computer but at different ports. To the browser, these are two different websites, and that is why you meet CORS.

```drawing
ports
```

**In simple words:** the host is a building's address, and the port is the flat number. The letter needs both to reach the right person.

**Why it matters in this project:** you run several programs on one laptop, so they can't share a port. Vue at `localhost:5173` and Flask at `localhost:5000` are in the same building but in different flats. The browser therefore treats them as two different sites, and that is why CORS appears.

**If a port is busy:** either close the old program or choose another port. In Flask that is `app.run(port=5001)`. Then update the address in Vue too, because Vue doesn't know that you moved.

**Where is it written?** Be ready to show the line where your frontend's API address is set. It is usually one constant in `api.js`, or a proxy setting in `vite.config.js`.

| Program | Usual port |
|---|---|
| Flask | 5000 |
| Vite (Vue) | 5173 |
| Vue CLI | 8080 |
| Redis | 6379 |
| MailHog, test inbox | 8025 to view, 1025 to send |

"Port already in use" means another program, often an old copy of your app, still holds it.

## Files
### 348 349
Walk me through your project folders.
> The project has two halves that could live on two different computers: the backend and the frontend. In the backend you find the data, the rules and the jobs. In the frontend you find what the user sees. When something is wrong, first ask which half it is, and then look for the file in that half.

**Examiners often ask "why this structure?"** A good answer is about change. "If I want to change a table, I open models.py. If I want to change a page, I open the views folder. I never search through one huge file."

**Know the first file that runs on each side.** For the backend it is the file you start, such as `app.py`. For the frontend it is `index.html`, which loads `main.js`, which mounts `App.vue`.

**A tour that takes one minute:**

1. Open the backend folder and point to the app, models, routes and tasks.
2. Open the frontend's `src` folder and point to the router, the views and the components.
3. Finish with one feature: "This view calls this route, which uses this model."

**A common trap:** files that you don't use, such as the example component from the starting template. Someone will open exactly that one. Delete them before you submit.

```text
project/
  backend/
    app.py            creates the app and connects everything
    config.py         settings
    models.py         tables
    routes.py         API endpoints
    tasks.py          Celery jobs
    requirements.txt
  frontend/
    index.html        the only HTML page
    package.json      dependencies and commands
    src/
      main.js         starts Vue
      App.vue         outer layout
      router/index.js URL to page
      views/          one file per page
      components/     reusable parts
```
F: What happens if you delete `main.js`? (Vue never starts, so the page stays empty.) | Why is `node_modules` not in the zip? (It is large, and `npm install` recreates it.)

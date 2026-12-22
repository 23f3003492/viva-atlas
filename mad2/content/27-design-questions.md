# Testing and design questions | Judge your own work, find faults, and think bigger. | Demo and live coding
@lesson
**Level 2 examiners like questions with no single right answer.** "Rate your project." "What would you change?" "What if you had a million users?" They want to hear how you think.

**Use the same three steps every time:**

1. **Fact:** what your app does now.
2. **Reason:** why you chose that.
3. **Limit:** what you would change, and when.

T: "I use SQLite. It needs no server, so it was right for a project that runs on one laptop. With many users writing at once, I would move to PostgreSQL."

**Prepare these four before the viva:**

- One thing you are proud of
- One honest weakness, and how you would fix it
- One bug that was hard to find
- One thing you learned

Use real examples from your project. Examiners notice prepared lines with no detail.
@end

## Judging your project
### 251
How would you rate your project?
> A number alone says little. The reasons behind it show whether you can see your own work from the outside. What works reliably? What is missing? What would you do next? If somebody names a real weakness and knows the way to repair it, that is worth more than a perfect ten.

**In simple words:** judge your own project as a fair friend would.

**The number itself doesn't matter.** The examiner listens to your reasons. "Seven, because the access checks are solid, but I have no automated tests" shows that you know what a better project would look like.

**A good weakness is real, but not fatal,** and you know how to fix it. "The list isn't paginated. With thousands of rows it would be slow, and I would add page and limit." Don't name a missing core feature. It only draws attention to it.

Give a number, two real strengths and one real weakness. A 10 invites the examiner to find faults, and a 4 raises doubts about your work.

### 252
Which decision would you change now?
> You always know better afterwards. A good answer has three parts: what you did, how you noticed that it was unfortunate, and what would have been simpler. Typical cases are repeated code that later had to be changed in many places, or a table that lacked a column.

**Use three sentences:** what you did, why it was a problem, and what you would do now.

**More examples that many projects share:**

- "I stored the status as free text. Now I would allow only fixed values."
- "I wrote the token code in every component. Now I would use one shared function."
- "I started with the pages and changed the tables five times. Now I would draw the tables first."

**Don't say "nothing".** It sounds as if you never looked back at your own work.

Choose a real one from your project. Other good examples: adding the unique constraint earlier, splitting a large routes file, or saving the price in each booking.

### 257
What did you learn from this project?
> Learning shows itself in the fact that you do something differently now. So don't look for subjects ("I learned Vue"), but for moments: something didn't work, you found out why, and since then you have paid attention to it. Such moments are also the ones you can talk about without preparing.

**In simple words:** tell one honest story with a beginning, a problem and a solution.

**Pick a real error that took you hours.** You remember the details, and that makes it convincing. The examiner may ask "how did you find it?", and you will have an answer.

**"Which is more important, frontend or backend?"** is a typical question. A balanced answer: "The backend protects the data and the rules, so a mistake there is worse. But users only see the frontend, and if it is confusing, nobody uses the app."

### 255
Why did you do it this way? What if the situation changed?
> There is rarely one right solution, only one that fits a situation. So a decision consists of three things: what was needed, what was possible, and what tipped the scales. If the situation changes, another solution can be better. If you know when that would be, you have really understood your choice.

**A pattern for every "why":** you needed…, you could have used… or…, you chose… because…, and you would change it if….

**Practise with the choices you really made:**

- localStorage or sessionStorage
- deleting or blocking
- counting the free places or storing the number
- filtering in Vue or in the database
- one page for login and registration, or two

**"Because the tutorial did it that way"** is honest, but it is only half an answer. Add what you found out since then.

## Finding and testing faults
### 253
Something isn't working. How do you find the problem? ~demo
> Don't guess. A request passes several stations, and one of them is broken. Look from the front to the back: does the console show an error? Was the request sent? What was the status? What does Flask's terminal say? Each answer cuts the search in half. Change only one thing at a time, or you won't know what helped.

**In simple words:** the light doesn't work. You don't rebuild the house. You check the bulb, the switch, the fuse, one after another.

**Split the way in the middle.** The Network tab is the middle. If the request is right and the answer is wrong, look into Flask. If the answer is right and the page is wrong, look into Vue. With one look, you have halved the problem.

**How to read a Python error:** begin at the bottom. The last line says what went wrong. Then go up to the first line that names one of *your* files. That is usually the place.

**If something fails in the viva,** this method is worth marks. "I see a 500 in the Network tab, so I look at the Flask terminal" sounds like a developer, even if the feature isn't working at the moment.

| You see | Look at |
|---|---|
| No request in the Network tab | Vue: the event or method |
| CORS error | Flask's CORS settings, or Flask isn't running |
| 401 | The token is missing or expired |
| 404 | The URL or the method's route |
| 500 | The last lines in Flask's terminal |
| 200, but the page is wrong | How Vue uses the data |
| Job never runs | The worker, the broker or the task's name |

### 360
How did you test your app?
> If something works, that shows only one case. Testing means looking for the others: wrong input, no login, somebody else's record. For each address, there are at least these three. What you do by hand often can be done by a program, which then checks everything after each change.

**In simple words:** try the key in the lock, then try a wrong key, and then try without a key.

**Why test the wrong cases?** The right case is the one you tried a hundred times while building. Faults hide in empty fields, in negative numbers and in the wrong role.

**Three kinds of tests, in one line each:** a *unit test* checks one function, an *integration test* checks several parts together, such as a route with the database, and an *end-to-end test* clicks through the whole app like a user.

```python
@app.route("/api/admin/secret")
@role_required("admin")
def secret():
    return jsonify(ok=True)

client = app.test_client()
assert client.get("/api/no-such-page").status_code == 404
assert client.get("/api/admin/secret").status_code == 401      # no token
```
If you have no automated tests, say so, and show your Postman requests.

### 359
What does Lighthouse measure?
> Lighthouse is an examiner for web pages. It loads your page as if on a weak phone and gives marks for speed, usability for everyone, good habits and search engines. The number is less interesting than the list below it, which says what costs the most. The results vary a little, so measure several times.

**In simple words:** a health check for a web page, with a grade for each area and a list of what to improve.

**How to run it:** F12 → Lighthouse → Analyze page load. Use a private window, because browser extensions change the result.

**Why is the score low with the development server?** Vite sends many small, unshrunk files, to make developing fast. Run `npm run build` and test the built version. The score is usually much better.

**What helps most:** smaller images, alt texts, labels on inputs and enough contrast. The last three improve the accessibility grade within minutes.

W: Test the built version. The development server sends larger files and always gets a poor score.

## If the app grows
### 350 354
Your traffic suddenly grows. Where would the app slow down, and what would you do?
> If there is a traffic jam, it helps to widen the narrowest place and not just any. So measure first: what takes the longest? In your app, it will probably be SQLite, because only one can write at a time. Each repair moves the narrow place to another spot, so you measure again.

**In simple words:** a small restaurant is suddenly full. Before you build a second kitchen, you look at where people really wait: at the door, at the cash desk or at the stove.

**What already helps in your project:** caching takes away repeated reads, and Celery takes away slow work. Mention both, because it connects the question to your own app.

**Why isn't `app.run()` enough?** It is a development server, made for one programmer. Gunicorn starts several workers, so several requests are handled at the same time.

A sensible order:

1. Find the slow endpoint (Network tab, server logs).
2. Fix its queries: N+1, missing indexes, too many rows.
3. Cache what is read often.
4. Use a real server (Gunicorn) with several processes.
5. Move to PostgreSQL, and then add more servers.
F: How do you know if the traffic is real or an attack? (Look at the IP addresses, the URLs and the pattern. Then limit the request rate.)

### 351
What is the difference between horizontal and vertical scaling?
> A shop has too many customers. You can hire a faster cashier (vertical) or open more counters (horizontal). The first is simple but has a limit. The second goes further but needs somebody who distributes the people, and all the counters must know the same stock. With tokens, Flask can do that well, but SQLite can't, because it is one file on one computer.

```drawing
scaling
```

**In simple words:** vertical is buying a stronger horse. Horizontal is using several horses.

**What does a load balancer do?** It stands in front and gives each request to one of the servers, like somebody who sends customers to the shortest queue.

**What must be shared when there are several servers?** The database, the cache and the uploaded files. Each server on its own must not remember anything important. That is why tokens fit well: every server can check them with the same secret key.

### 352
What is the difference between a centralised and a distributed system?
> One computer knows everything and decides everything. That is simple, but if it falls, everything stands still. If several share the work, one may fail. But now they have to talk to each other, and messages can be late or get lost. So distributed systems don't solve the problem for free. They exchange it for another.

**In simple words:** one cook for everything, or a kitchen with a team. The team is faster and survives if somebody is ill, but they have to talk to each other.

**Distributed isn't always better.** For a few hundred users, one server is cheaper, simpler and easier to repair. You split when you have a reason.

**Is Git distributed?** Yes, and it is a nice example. Every copy of a repository contains the full history, so work goes on even when GitHub is down.

Your project is a small step in that direction: Vue, Flask, Redis and Celery are separate programs that could run on different machines.

### 419
What is Gunicorn? Why not use the Flask server in production?
> Flask's own server is like a stage rehearsal: practical for you, but not made for an audience. Gunicorn starts several copies of your app, so that many people can be served at the same time, and it replaces a copy if it crashes. Your code stays the same.

```text
gunicorn -w 4 -b 0.0.0.0:8000 app:app
```

**In simple words:** the Flask server is one cook in a home kitchen. Gunicorn is a restaurant kitchen with four.

**Read the command:** 4 workers, port 8000, and `app:app` means "in the file app.py, the variable app".

**In front of it** there is often Nginx. It delivers the finished Vue files, handles HTTPS, and passes `/api` on to Gunicorn.

**On Windows** Gunicorn doesn't run. Waitress is the usual alternative there.

**An important consequence of several workers:** a Python variable isn't shared between them. Counters and caches must be in Redis.

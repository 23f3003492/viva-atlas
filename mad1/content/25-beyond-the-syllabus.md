# Beyond the syllabus | Asked sometimes, mostly in Level 2. Read this last. | Demo and live coding
@lesson
**Examiners sometimes leave your project** to see how wide your knowledge is. These questions are often not in MAD1's syllabus. Some come from MAD2 (Vue, Celery, Redis), and some from data structures or software testing.

**One clear sentence and one example is enough.** Nobody expects depth here. If you don't know, say so and move on; it rarely decides the result.

Learn these only after you are comfortable with chapters 2 to 23.
@end

## Growing an app
### 321
What is the difference between horizontal and vertical scaling?
> An app has more and more users, and one server isn't enough. You can buy a stronger one (vertical), which is simple but ends somewhere, and if it fails, everything stops. Or you put several next to each other (horizontal). Then you need somebody who distributes the requests, and all of them must see the same data.

```drawing
scaling
```

**In simple words:** a shop has a long queue. You can hire one very fast cashier (vertical), or open more counters (horizontal).

**A question in story form:** "Your website is suddenly popular and becomes slow. What do you do?" Go in this order:

1. **Measure:** find out what is slow. It is often one query.
2. **Do less work:** pagination, an index, eager loading, a cache.
3. **Move slow work away:** send emails in the background.
4. **Vertical:** a stronger server. No code change.
5. **Horizontal:** several servers behind a load balancer, with a shared database.

**Would Flask's session still work with several servers?** Yes, if all have the same secret key, because the data is in the cookie.

| | Vertical | Horizontal |
|---|---|---|
| Like | A bigger bus | More buses |
| Change to code | None | Must work across several servers |
| Limit | The largest machine | Much higher |
| If one fails | Everything stops | Others continue |
T: An app on SQLite can really only scale vertically, because the database is a single local file. For more servers it would need a database server such as PostgreSQL.

### 320
What is the difference between a centralised and a distributed system?
> If one machine does everything, it always knows the whole truth, and it is easy to build. But if it fails, everything is gone. If many machines share the work, one may fail without anybody noticing. The price is that they have to keep their data in agreement, which is surprisingly hard.

**In simple words:** a centralised system is one head teacher who decides everything. A distributed system is a team in several cities that must phone each other to stay in agreement.

**What is hard about a team:** messages can be late or lost, two members can decide different things at the same time, and someone may be away without the others knowing.

**Everyday examples:** a program on your laptop is centralised. Email is distributed: many servers of different companies work together, and no single one is in charge.

My project is centralised: one Flask process and one database file.

### 319
What are a cache and a task queue for?
> Both make an app faster in different ways. A cache remembers an answer, so that the same work isn't done twice. The danger is that the answer is old. A task queue doesn't make the work shorter, but moves it out of the way: the user gets an answer at once, and a worker sends the emails later.

```drawing
cache-queue
```

**In simple words:** a cache is the note on your fridge with the phone number that you need every day, so you don't search for it each time. A task queue is giving your letters to an assistant: you go on working, and they are posted a little later.

**When do you use which?**

- The same question is asked again and again → cache.
- The user is waiting for something that they don't need to see → task queue.

**The hard part of a cache** is knowing when the note is out of date. So you give it a time limit, or you delete it whenever the real data changes.

In MAD2 you use Redis for caching and Celery for background jobs.

### 255
Change the time of a scheduled Celery job. ~change
> A scheduled job needs somebody who looks at the clock. In Celery, this is beat. It reads its timetable once, at the start. So changing the time in the code isn't enough: beat must be started again. And check the time zone, or the job will run some hours too early or too late.

**In simple words:** it is an alarm clock for your program. The task is *what* to do, and the schedule is *when*.

**Read `crontab` like a clock:** `hour=18, minute=30` is every day at 18:30. With `day_of_week="mon"` it is only on Mondays, and with `day_of_month=1` it is on the first of each month.

**Two programs work together:** *beat* watches the clock and puts the task in the queue, and the *worker* does it. If only one of them is running, nothing happens.

```python norun
from celery.schedules import crontab

celery.conf.beat_schedule = {
    "daily-reminder": {
        "task": "tasks.send_reminder",
        "schedule": crontab(hour=18, minute=30),     # was hour=9, minute=0
    }
}
```
This belongs to MAD2. It appeared in a few reports filed under MAD1.

### 316
What is a Vue component?
> A large page consists of parts that appear again and again: a card, a button, a menu. In Vue, each part is a component with its own HTML, its own data and its own behaviour. If the data changes, the component redraws itself. In MAD1, Jinja does something similar on the server, but without the redrawing.

**In simple words:** a component is a Lego brick. You design it once, and use it in many places, each time with other values.

**Its three parts in a `.vue` file:** `template` is what it looks like, `script` is what it knows and does, and `style` is how it is dressed.

**Compare it with what you know:** `{% include "_card.html" %}` also reuses a piece. But Jinja does it once, on the server. A Vue component is alive in the browser and changes when its data changes.

Lifecycle hooks are functions that run at set moments. `mounted()`, for example, runs once the component is on the page and is a common place to fetch data.

## Testing
### 344
What is the difference between unit, integration and end-to-end tests?
> Tests differ in how much they check at once. A unit test looks at one small function: fast and precise. An integration test checks whether several parts fit together, such as a route and the database. An end-to-end test clicks through the app like a user: close to reality, but slow. So you write many of the first and few of the last.

```drawing
test-pyramid
```

**In simple words:** testing a car. A unit test checks one brake on a table. An integration test checks that the brake works when the pedal is pressed. An end-to-end test drives the car round the block.

**Why not only the last kind?** It is slow, and when it fails you don't know which part is broken. A unit test points at the exact function.

**"Did you write tests?"** If not, say how you tested by hand, and name one that you would write first: the capacity rule, because a mistake there breaks the main promise of the app.

| Test | Example |
|---|---|
| Unit | `places_left()` returns 0 when full |
| Integration | POST to the booking route creates a Booking row |
| End-to-end | Log in, search, book, and see it in My bookings |

Flask has a built-in test client:
```python
@app.route("/ping")
def ping():
    return "pong"

client = app.test_client()
reply = client.get("/ping")
print(reply.status_code, reply.text)     # 200 pong
```

### 343
What are pytest markers?
> A project may have hundreds of tests, and some of them are slow. A marker is a label on a test, such as "slow". Then you can say "run all except the slow ones". Some labels have a fixed meaning, such as skip, which leaves a test out.

**In simple words:** markers are coloured stickers on your tests. You can then say "run only those with a red sticker".

**The two that are most useful:**

- `@pytest.mark.skip(reason="...")` leaves a test out, with a reason.
- `@pytest.mark.parametrize("n, expected", [(4, True), (5, False)])` runs the same test with several values.

**Register your own markers** in `pytest.ini`, or pytest shows a warning about an unknown marker.

```python norun
import pytest

@pytest.mark.slow
def test_report():
    assert 1 + 1 == 2
```
`pytest -m slow` runs tests with that label. `pytest -k report` runs tests with "report" in the name.

## Data structures
### 324 364
What is time complexity and Big O?
> How much longer does a program take if there is ten times as much data? That is the question of Big O. `O(1)` means no longer at all. `O(n)` means ten times as long. `O(n²)` means a hundred times as long. It says nothing about seconds, only about how the work grows.

```drawing
big-o
```

**In simple words:** you look for a name in a phone book. Reading from the first page takes longer with every page: that is O(n). Opening it in the middle, and always throwing away the wrong half, is O(log n). Knowing the page by heart is O(1).

**Feel the difference with a million entries:** O(n) is up to a million steps, and O(log n) is about 20.

**Where it appears in your project:** a query on a column without an index looks at every row. The primary key has an index, so finding a record by its ID stays quick, even in a big table.

| Big O | Example |
|---|---|
| O(1) | `d["key"]` |
| O(log n) | Binary search; finding a row through an index |
| O(n) | One loop |
| O(n log n) | `sorted()` |
| O(n²) | A loop inside a loop |

It is different from *scaling*, which is about giving an app more server capacity.

### 362
What is the difference between a stack and a queue?
> Both store things in a row and differ in who leaves first. With a stack, it is the last one that came, as with a pile of plates. With a queue, it is the first one, as at a ticket counter. "Undo" needs a stack, and a waiting list needs a queue.

```drawing
stack-queue
```

**In simple words:** a stack is a pile of plates: you take the one you put down last. A queue is the line at a ticket counter: who came first is served first.

**Where you meet them without noticing:**

- **Stack:** the browser's Back button, undo in an editor, and the list of function calls in an error message.
- **Queue:** print jobs, emails waiting to be sent, and a waiting list.

**Why use `deque` for the queue?** Taking the first element from a normal list moves all the others by one place. `deque` can do it at both ends without that.

```python
from collections import deque

stack = [1, 2, 3]
print(stack.pop())         # 3

queue = deque([1, 2, 3])
print(queue.popleft())     # 1
```
A waiting list for a full item would be a queue.

### 363
What is the difference between a singly and a doubly linked list?
> A linked list is a chain: each element knows where the next one is. In a singly linked list, you can only walk forward. In a doubly linked one, each element also knows the one before, so you can walk back and take an element out easily. The price is a second pointer for each element.

```drawing
linked-lists
```

**In simple words:** a singly linked list is a treasure hunt: each note tells you only where the next one is. In a doubly linked list, each note also says where you came from.

**Compare with a Python list:** there, the elements lie side by side, so `numbers[500]` is immediate. In a linked list you must walk through 500 nodes. But inserting in the middle is easy: you change the notes next to it, and nothing has to move.

**An everyday example of a doubly linked list** is a music player's playlist, with both a Next and a Previous button.

Removing a node you already hold is O(1) in a doubly linked list. In a singly linked one you must first find the node before it.

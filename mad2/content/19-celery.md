# Background jobs with Celery | Do slow and scheduled work without making anyone wait. | Redis and Celery
@lesson
**Some work is too slow for a web request.** If the page waits while Flask sends 200 emails, the user sees a frozen screen.

**Think of a restaurant again.** The waiter writes your order on a slip, pins it in the kitchen, and returns to you at once. A cook takes the slip and prepares the food.

| Restaurant | Celery | In your app |
|---|---|---|
| Waiter | Producer | Flask |
| Order slip | Message | The task's name and arguments |
| Slip board | **Broker** | Redis |
| Cook | **Worker** | A separate Celery process |
| "Order ready" list | Result backend | Redis |
| Alarm clock | **Beat** | Adds slips at fixed times |

**The setup:**

```python setup
from celery import Celery

celery = Celery("app", broker="redis://localhost:6379/0",
                backend="redis://localhost:6379/1")
celery.conf.timezone = "Asia/Kolkata"
```

**A task is a normal function with a decorator:**

```python
@celery.task
def count_bookings(user_id):
    with app.app_context():                  # needed to use the database
        return Booking.query.filter_by(user_id=user_id).count()

result = count_bookings.delay(3)             # returns at once
```

**Three programs must run besides Flask and Vue.** Each one needs its own terminal:

```bash
redis-server
celery -A tasks.celery worker --loglevel=info
celery -A tasks.celery beat --loglevel=info
```

On Windows, add `--pool=solo` to the worker command.

`tasks.celery` means "the object `celery` in `tasks.py`". Use your own file name.
@end

## How it works
### 157
What is Celery, and why do you need it?
> A user clicks "export", and it takes 30 seconds. Should they look at a frozen page the whole time? It is better to say "I'm on it" and do the work elsewhere. Celery is this elsewhere: programs that run next to Flask and work through a list of jobs. That also suits things nobody clicks on, such as a report every month.

```drawing
celery-flow
```

**In simple words:** in a restaurant, the waiter doesn't cook. They take the order, hang it on a rail, and go to the next table. A cook takes it from there. Flask is the waiter, Redis is the rail, and Celery is the cook.

**What would happen without it?** The user clicks Export, and the page hangs for as long as the file takes. Meanwhile, that Flask process can't do anything else. And at 6 in the evening nobody would click a button to send the reminders.

**"Celery and Redis: how do they work together?"** Celery is the program that does the work, and Redis is only where the messages lie. Celery can't run without a broker. Redis doesn't know what a task is.

**Show where it is configured.** Know which file creates the Celery object, which file holds the tasks, and where the schedule is written.

| In your app | Started by |
|---|---|
| Daily reminder | The clock |
| Monthly report | The clock |
| CSV export | The user's click |
F: Why not just use a thread? (A thread dies with Flask. Celery's jobs wait in the queue, can be retried, and can run on another machine.)

### 160 17
Follow a Celery task from start to finish.
> Think of a restaurant. The waiter (Flask) writes an order and pins it to the board (Redis). A cook (worker) takes it and prepares the meal, and the waiter has long been at the next table. When it is done, it is placed on the counter (result backend). With the order number, you can ask whether it is ready.

```drawing
celery-flow
```

**Follow one CSV export with names:**

1. The user clicks Export. Vue sends `POST /api/exports`.
2. The route calls `export_bookings.delay(user_id)`. A small message goes to Redis: the task's name and the ID.
3. Flask answers 202 at once. The page shows "Preparing your file".
4. The worker, in its own terminal, prints "received" and starts.
5. It writes the file and prints "succeeded". The status in Redis becomes SUCCESS.
6. Vue asks again, sees SUCCESS, and offers the download.

**Why pass the ID and not the user object?** The message must be simple text, and an object from the database isn't. Also, the user might change between sending and running. With the ID, the worker reads the current version.

**A test question:** "Which part would you stop to show that the queue works?" Stop the worker and click Export. The job waits. Start the worker, and it runs.

| Part | Holds |
|---|---|
| Producer (Flask) | Nothing, it only sends |
| Broker | Waiting messages |
| Worker | The job it is running |
| Result backend | Status and return value |

A result backend is needed only if somebody asks for the result. The CSV export needs it. A reminder email doesn't.
W: Pass IDs, not model objects. Arguments are sent as JSON, and the row may change before the job runs.

### 159
What does delay return? How do you know when a task is finished?
> `delay` is quick, because it doesn't do the work. It only passes the order on. So it can't return the result, only a number for asking later. Vue uses this number to ask again every few seconds, until the answer is SUCCESS or FAILURE.

**In simple words:** you hand in your coat at the dry cleaner's and get a receipt. The receipt isn't the coat. With its number you can ask if it is ready.

**`delay` or `apply_async`?** `delay(3)` is the short form. `apply_async(args=[3], countdown=60)` does the same, but allows extra options, such as starting a minute later or using another queue.

**A mistake that destroys the whole idea:** calling `.get()` in the route right after `delay`. That waits for the result, and the user waits too.

**And calling the task without `delay`:** `export_bookings(3)` runs at once, inside Flask, like a normal function. No worker is involved. If your job works although the worker is off, check this.

```python
@celery.task
def add_numbers(a, b):
    return a + b

@app.route("/api/jobs", methods=["POST"])
def start_job():
    job = add_numbers.delay(2, 3)
    return jsonify(job_id=job.id), 202           # 202: accepted, not finished

@app.route("/api/jobs/<job_id>")
def job_status(job_id):
    job = celery.AsyncResult(job_id)
    return jsonify(state=job.state, result=job.result if job.successful() else None)
```
States: `PENDING` → `STARTED` → `SUCCESS` or `FAILURE`. `PENDING` is also shown for an unknown ID.
W: Don't call `.get()` inside a route. It waits for the job, which removes the whole benefit.

### 166
Which work belongs in the background, and how do you show progress?
> Two questions decide: does it take long, and does the user need the result right now? An email takes long, and nobody waits for it, so it goes into the background. A login is quick and needed at once, so it stays. If something runs in the background, the user should see that it is working, or they will click again.

**In simple words:** if the customer is standing at the counter and waiting, do it now. If it takes longer, or nobody is waiting, put it in the back office.

**Why not everything in the background?** A booking must answer immediately with yes or no. If it were only queued, the user wouldn't know whether they have a place.

**How to explain polling:** "Vue asks every second whether the job is ready. After 30 tries it gives up and shows a message." That limit is important, because otherwise it would ask forever when the worker isn't running.

**For a real progress bar,** the task can report numbers with `self.update_state(state="PROGRESS", meta={"done": 40})`. For this project, "preparing" and "ready" are enough.

```javascript
async function waitForJob(jobId) {
  for (let i = 0; i < 30; i += 1) {
    const response = await fetch(`/api/jobs/${jobId}`);
    const job = await response.json();
    if (job.state === "SUCCESS") return job.result;
    if (job.state === "FAILURE") throw new Error("The export failed");
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error("This is taking too long");
}
```

### 105
Why does a Celery task need Flask's application context?
> During a request, Flask knows which app is meant. But the worker is another program in which no request exists. If a task then uses the database, it doesn't know which one, and an error appears: "Working outside of application context". With `app.app_context()` you tell it explicitly.

**In simple words:** you call a colleague at home and say "please get the file". They ask "which office?" In the building it was obvious. At home, somebody has to tell them.

**Why don't routes have this problem?** For every request, Flask sets up the context itself. In a Celery task, or in a script of your own, there is no request, so you do it.

**Two ways to do it:** write `with app.app_context():` in each task, or create a special Task class once that does it for every task. Many projects have the second in a file such as `celery_worker.py` or `make_celery.py`. If yours does, be able to say what that class is for: "It wraps every task in the app context, so that I don't have to repeat it."

```python
@celery.task
def close_full_items():
    with app.app_context():
        for item in Item.query.filter_by(status="Open"):
            if sum(b.status == "Booked" for b in item.bookings) >= item.capacity:
                item.status = "Closed"
        db.session.commit()
```

## Running it
### 158
How do you start the worker and beat, and how do you know a task arrived? ~demo
> Worker and beat are programs that you start yourself, each in its own terminal. When the worker starts, it shows the list of tasks that it knows. If yours is missing there, it can't run it. When a job arrives, you see "received" and then "succeeded". This terminal is the best place to understand what is going on.

**Every word of the command can be asked,** so know them:

| Part | Meaning |
|---|---|
| `celery` | The program |
| `-A tasks.celery` | In the file `tasks.py`, use the object `celery` |
| `worker` or `beat` | Which part to start |
| `--loglevel=info` | How much to print |
| `--pool=solo` | Run one task at a time in the main process |

**"Why do you use `--pool=solo`?"** On Windows, Celery's normal way of starting several processes doesn't work properly. With `solo`, everything runs in one process. It is slower with many jobs, but it is reliable.

**After every change in a task, restart the worker.** It doesn't notice changes by itself, unlike Flask in debug mode. Forgetting this is the most common reason why "the change doesn't work" in a live task.

```bash
celery -A tasks.celery worker --loglevel=info
celery -A tasks.celery beat --loglevel=info
```
| You see | Meaning |
|---|---|
| `Task ... received` | The message reached the worker |
| `succeeded in 0.4s` | Finished |
| `Received unregistered task` | The worker didn't import that file |
| Nothing at all | Wrong broker URL, or no worker |
W: The worker doesn't reload when you edit code. Restart it after every change.

### 161
What is the difference between a Celery worker and Celery beat?
> Beat is an alarm clock, and the worker is a person who works. The alarm clock rings at the right time, but it does nothing itself: it only puts a job into the queue. The worker takes jobs and does them, but it has no clock. For planned jobs you need both.

```drawing
worker-beat
```

**In simple words:** beat is the alarm clock, and the worker is the person who gets up. The clock doesn't cook breakfast, and the person sleeps on without the clock.

**Show it in the viva:** put the two terminals next to each other. Beat prints "Sending due task daily-reminder". A moment later the worker prints "received" and "succeeded".

**When nothing happens at the planned time,** ask in this order: Is beat running? Did it say "Sending due task"? Is the worker running? Does the task's name in the schedule match the name in the code?

**Can you start both with one command?** `celery -A tasks.celery worker -B` does that. It isn't recommended for production, and it doesn't work on Windows. Two terminals are clearer.

F: Can you run two beats? (No. Each scheduled task would be sent twice, so users get two reminders.)

### 416
What are Docker, an image and a container?
> "It works on my computer" is a well-known problem, because each computer has different versions. Docker packs a program together with everything around it. The package is the image, and a running copy of it is a container. In MAD2 it is mostly used to start Redis on Windows, where it isn't available directly.

```drawing
docker
```

```text
docker run -d -p 6379:6379 --name redis redis      start Redis in the background
docker ps                                          what is running?
docker exec -it redis redis-cli ping               the answer should be PONG
docker stop redis                                  stop it
```

**In simple words:** the image is the recipe with all ingredients in a box. The container is the meal that has been cooked from it.

**What does `-p 6379:6379` mean?** The first number is the port on your computer, and the second is the one in the container.

**The difference from a virtual machine:** a VM brings a complete operating system. A container shares the one that is there, so it starts in a second.

**Before the viva,** start Docker Desktop and the container early. After a restart of the computer, `docker start redis` is enough.

## Schedules
### 10 165
How do you schedule a task? How is that different from a user's job? ~code
> A task is just a function that a worker can run. The only difference is who calls it. After a click, it is a route with delay. According to a plan, it is beat, which reads the time from `beat_schedule`. The worker notices no difference.

**In simple words:** a scheduled task is a standing order at the bank, which runs every month without you. A user's job is a payment that you make yourself.

**"Explain step by step how you would run a task every night."**

1. Write a function and mark it as a Celery task.
2. Add an entry to `beat_schedule` with its name and `crontab(hour=0, minute=0)`.
3. Set the time zone.
4. Start Redis, the worker and beat.
5. At midnight, beat puts the task into the queue, and the worker runs it.

**Where is the schedule in your code?** Some projects write it in the config. Others add it in a function marked with `on_after_configure`. Know which one you have.

```python
from celery.schedules import crontab

@celery.task(name="tasks.daily_reminder")
def daily_reminder():
    return "sent"

@celery.task(name="tasks.monthly_report")
def monthly_report():
    return "sent"

celery.conf.beat_schedule = {
    "daily-reminder": {
        "task": "tasks.daily_reminder",
        "schedule": crontab(hour=18, minute=0),
    },
    "monthly-report": {
        "task": "tasks.monthly_report",
        "schedule": crontab(day_of_month=1, hour=6, minute=0),
    },
}
```
W: The text in `"task"` must match the task's registered name exactly. The worker prints those names when it starts.

### 167
Explain crontab. How do you write daily, monthly and every two minutes?
> crontab is a way of describing times with five fields: minute, hour, day, month and weekday. A field that you fill in must match, and an empty one means "every". So hour=18, minute=0 is every day at six. If you forget the minute, it means every minute of that hour, 60 times. And mind the time zone.

```drawing
crontab
```

**In simple words:** crontab is an alarm clock with five wheels. A wheel that you don't set accepts every position.

**The classic mistake:** `crontab(hour=18)` without the minute. The minute wheel then accepts everything, so the task runs 60 times between 18:00 and 18:59. Always write `minute=0`.

**The time zone trap:** if you set 6 pm and nothing happens until half past eleven at night, Celery is using UTC. India is five and a half hours ahead. Set `timezone = "Asia/Kolkata"` in the Celery configuration.

**For a quick demo,** `crontab(minute="*/1")` or a plain number of seconds such as `30.0` lets you see the task almost immediately. Change it back afterwards, and restart beat both times.

| When | Schedule |
|---|---|
| Every day at 6 pm | `crontab(hour=18, minute=0)` |
| 1st of the month at 6 am | `crontab(day_of_month=1, hour=6, minute=0)` |
| Every Monday at 9 am | `crontab(day_of_week=1, hour=9, minute=0)` |
| Every 2 minutes | `crontab(minute="*/2")` |
| Every 10 seconds | `10.0` (a number of seconds) |
W: `crontab(hour=18)` without a minute runs **every minute** from 18:00 to 18:59.

## When a task fails
### 164
What if a task fails? How do you avoid doing the work twice when it retries?
> A server for emails can be busy for a moment, so it is sensible to try again. But what if the email was already sent, and only the confirmation was lost? Then the user gets it twice. So a task should first look whether its work has already been done. Then it may run as often as it likes.

**In simple words:** you call somebody, and the line is busy. You try again after one minute, then after two, then after four. After the third time you give up and make a note.

**What "safe to repeat" means:** suppose that the email was sent, and then the worker crashed before it could report success. Celery runs the task again. Without a check, the user gets two emails.

**What the options in the example mean:**

- `autoretry_for`: only for these errors. A wrong password for the mail server won't improve by trying again.
- `retry_backoff=True`: wait longer each time.
- `max_retries=3`: then stop, and the task is marked as FAILURE.

**If your project has no retry,** say so, and explain what happens today: the worker prints the error, and that email isn't sent.

```python
@celery.task(bind=True, autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=3)
def notify(self, booking_id):
    with app.app_context():
        booking = db.session.get(Booking, booking_id)
        if booking is None or booking.status != "Booked":
            return "skipped"                     # nothing to do any more
        return f"sent to {booking.user.email}"
```
To record it, add a column such as `reminded_on` to the booking, and skip rows that already have today's date.

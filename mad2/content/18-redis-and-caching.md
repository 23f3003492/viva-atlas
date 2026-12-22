# Redis and caching | Keep ready answers close, and throw them away when they are old. | Redis and Celery
@lesson
**Caching means keeping an answer so you don't have to work it out again.** Someone asks you 47 × 83. You calculate it once. When the next person asks, you just repeat the answer.

**Redis is where the answers are kept.** It is a separate program that stores keys and values in memory, so reading takes well under a millisecond.

```text
First request:   Flask -> Redis: "have it?"  no  -> database -> save in Redis -> reply   (miss)
Next requests:   Flask -> Redis: "have it?"  yes -> reply                                 (hit)
```

**The setup, with Flask-Caching:**

```python setup
from flask_caching import Cache

app.config["CACHE_TYPE"] = "RedisCache"
app.config["CACHE_REDIS_URL"] = "redis://localhost:6379/2"
app.config["CACHE_DEFAULT_TIMEOUT"] = 60
cache = Cache(app)
```

```python
@app.route("/api/public/items")
@cache.cached(timeout=60, key_prefix="open_items")
def public_items():
    items = Item.query.filter_by(status="Open").all()
    return jsonify([i.to_dict() for i in items])
```

**The hard part is old data.** If an item changes, the saved answer is wrong. Two protections, used together:

1. **Expiry:** each value disappears after some seconds.
2. **Invalidation:** delete the value whenever the data changes: `cache.delete("open_items")`.

**Redis has a second job in this project:** it carries messages to Celery. That is the next chapter.
@end

## Redis
### 143 16
What is Redis, and where do you use it in your project?
> A disk is a warehouse, and memory is the desk in front of you. Redis keeps things on the desk: small values that can be found by name at once. It isn't made for keeping things forever. In MAD2 it has two jobs: it remembers finished answers (cache), and it holds jobs that are waiting for a worker.

```drawing
redis-roles
```

**In simple words:** the database is the library, and Redis is the pile of books on your desk. The desk is small, but you reach everything at once.

**"Why is it so fast?"** Three reasons: the data is in memory and not on disk, finding a value by its key needs only one step, and each command is small and simple.

**"Where does it store the data?"** In the computer's RAM. It can also write copies to disk from time to time, so that it has something to load after a restart.

**"Is Redis itself the cache?"** Redis is a general tool. In this project it plays several parts: a cache for answers, and a post box for Celery.

**The name** stands for Remote Dictionary Server, which describes it well: a dictionary that several programs can reach.

Point to it in your code: the cache settings, one `@cache.cached` route, and the Celery broker URL.
F: What if Redis stops? (Background jobs can't be queued, and cached routes may fail or go to the database, depending on the setup. No permanent data is lost.)

### 144
What is the difference between Redis and SQLite? Why use both?
> They don't compete, because they do different things. SQLite is the archive: complete, permanent, with connections between the data. Redis is a sticky note: quick to read and quickly gone. The truth is always in the archive. If all the notes are lost, nothing really is.

**In simple words:** SQLite is the filing cabinet, where everything is recorded properly. Redis is the whiteboard, where you write what you need right now.

**"Could you use Redis as your only database?"** Technically yes, because it can save to disk. But it has no tables, no joins and no foreign keys, all data must fit into memory, and in a crash the last changes can be lost. For users and bookings you want the safety of a real database.

**What happens if both disagree?** The database is right. The cache is only a copy, and you may delete it at any time without losing anything. That is a good test: if you would lose data by emptying Redis, you are using it for the wrong thing.

| | SQLite | Redis |
|---|---|---|
| Stored | On disk | In memory, optionally saved to disk |
| Data | Tables and relations | Keys and values |
| Find by | Any column, with SQL | The key |
| Expiry | No | Yes, for each key |
| In your app | Users, items, bookings | Cache, job queue |

### 145
Start Redis and show a key used by your app. ~demo
> Redis is a program of its own, so it has to be running before anything can use it. You can talk to it directly: ping it, and it answers PONG. If you then open a cached page, a key appears, and you can watch how its remaining seconds count down. That makes the invisible cache visible.

**On Windows,** Redis usually runs inside WSL (Ubuntu) or in Docker. Start it before you do anything else, and leave that window open. `redis-cli ping` is the quickest test.

**"What does the /1 mean in redis://localhost:6379/1?"** It is asked surprisingly often. One Redis server has 16 numbered databases, from 0 to 15, like drawers in one cupboard. The number at the end chooses the drawer. The part before is the host and the port.

**How to find your key:** call the cached page once, and then list the keys. If nothing is there, the page isn't cached, or you are looking into the wrong drawer.

**Check that you are really using it.** If the setting says `CACHE_TYPE = "SimpleCache"`, your cache is in Flask's memory and not in Redis. Examiners have noticed this before.

```bash
redis-server
redis-cli ping
redis-cli -n 2 --scan
redis-cli -n 2 ttl flask_cache_open_items
```
`-n 2` chooses database 2. Use the number from your own cache URL. `flask_cache_` is the prefix that Flask-Caching adds.
W: `KEYS *` also lists keys, but it blocks a busy server. `--scan` is the safe habit.

### 146
Which Redis data types would you use, and for what?
> Redis isn't only "name and value". The value can have a form that already solves your problem. A list is a queue. A set knows no duplicates. A sorted set is a ranking that is always up to date. A hash is a small object. If you choose the right form, Redis does the work and not your code.

**In simple words:** a string is one note, a list is a queue, a set is a guest list without repeats, a hash is a form with fields, and a sorted set is a ranking.

**Which ones does your project use?** Usually strings, for cached answers. Celery uses lists for the waiting jobs, without you noticing. Say that you know the others, but don't claim to have used them.

**A small example for each** is enough: "A set could hold the IDs of all users who are online. A sorted set could show the five most booked items."

| Need | Type | Commands |
|---|---|---|
| One value, a counter | String | `SET`, `GET`, `INCR` |
| Unique IDs | Set | `SADD`, `SISMEMBER` |
| Queue | List | `LPUSH`, `RPOP` |
| Object | Hash | `HSET`, `HGETALL` |
| Ranking | Sorted set | `ZADD`, `ZRANGE` |

### 147
Redis can be a broker, a result backend and a cache. What is the difference?
> It is the same program in three different roles. As a broker, it is a letter box in which Flask puts jobs and from which workers take them. As a result backend, it is the shelf on which finished results lie. As a cache, it is the memory for answers. You keep the roles apart by numbers, so that emptying the cache doesn't delete any jobs.

```drawing
redis-roles
```

**In simple words:** the broker is the post box where orders wait. The result backend is the shelf with the finished parcels. The cache is the desk with copies for quick reading. One building, three rooms.

**"What is the broker in your config, and what is the backend?"** Open the file and point to the two lines. The broker is where Flask leaves the job. The backend is where the worker writes the status and the result.

**What if there is no result backend?** The jobs still run. But you can't ask "is it finished?", so the CSV download couldn't tell the user when the file is ready.

**Could the broker be something else?** Yes, RabbitMQ is another common choice. Redis is practical here, because the project needs it for caching anyway.

```python norun
broker_url = "redis://localhost:6379/0"          # jobs waiting
result_backend = "redis://localhost:6379/1"      # jobs finished
CACHE_REDIS_URL = "redis://localhost:6379/2"     # saved responses
```
Then clearing the cache can't delete waiting jobs.

## Caching
### 148 50
What are a cache hit and a cache miss?
> Somebody asks you for a phone number. If you know it by heart, that is a hit. If you have to look it up, that is a miss, and afterwards you remember it for a while. The cache does exactly this with answers. If the number changes, you have to forget the old one at once, or you will pass on something wrong.

```drawing
cache-hit-miss
```

**In simple words:** somebody asks you for a phone number. If you remember it, that is a hit. If you have to look it up, that is a miss, and then you remember it for next time.

**What "expiry" means:** after some time you no longer trust your memory, and look it up again.

**The drawbacks,** which examiners ask for: the data can be old, you have to think about when to delete it, it needs memory, and errors are harder to find, because the database is right while the page is wrong.

**"What did you cache, and for how long?"** Know the number in your code, and the reason: "Sixty seconds, because it doesn't hurt if a new item appears a minute later."

**When a change doesn't show up during your demo,** this is usually the reason. Say it calmly: "This list is cached for a minute." Better still, delete the key when the data changes.

The same idea without a library:
```python
import json, time

store = {}                                   # Redis would be here

def get_open_items():
    saved = store.get("open_items")
    if saved and saved["until"] > time.time():
        return json.loads(saved["value"])    # hit
    data = [i.to_dict() for i in Item.query.filter_by(status="Open")]
    store["open_items"] = {"value": json.dumps(data), "until": time.time() + 60}
    return data                              # miss

print(len(get_open_items()), len(get_open_items()))
```
F: When is caching a bad idea? (When data changes on almost every read, must be exact, such as places left at booking time, or is different for every user.)

### 150
Which endpoint did you cache, and why? How do you avoid showing one user's data to another?
> A cache is worthwhile when many people ask the same question and the answer rarely changes. The list of open items is like that. "My bookings" isn't, because each user has a different answer. If you store it under one name, the second user sees the bookings of the first. So the user's ID must be part of the name.

```drawing
cache-key
```

**In simple words:** put a poster for everybody on the wall, but never somebody's private letter.

**The dangerous mistake:** caching `/api/my/bookings` with one common key. The first user opens the page, and the answer is saved. The second user gets the first user's bookings. No error appears, and a test with only one account doesn't show it.

**How to choose an endpoint:** it is read often, it changes rarely, and it is the same for everyone, or for everyone with the same role.

**Not suitable:** the places left at the moment of booking. The list may show an old number, but the booking route must always ask the database.

```python
@app.route("/api/my/summary")
@jwt_required()
def my_summary():
    key = f"summary_{current_user.id}"        # one key per user
    result = cache.get(key)
    if result is None:
        result = {"bookings": Booking.query.filter_by(user_id=current_user.id).count()}
        cache.set(key, result, timeout=60)
    return jsonify(result)
```
W: `@cache.cached()` uses the URL path as the key. On a personal route, the first user's answer would then be sent to everyone.

### 152
What is the difference between cache.cached and cache.memoize?
> A cache needs a name for each answer. `cached` takes the address as the name, which fits a page. `memoize` takes the function with its arguments, so that `report(3)` and `report(4)` are stored separately. If you choose the wrong one, different questions get the same answer.

**In simple words:** `cached` remembers the answer to "what is on the menu today?" `memoize` remembers the answer to "how much is dish number 3?", and separately for dish number 4.

**Which one did you use?** Look for the `@cache.` line in your routes. Most projects use `cached` for list pages.

**A trap with `cached`:** by default the question mark part of the URL isn't in the key. So `?level=Easy` and `?level=Hard` would give the same saved answer. Use `query_string=True` for filtered lists.

**Clearing:** `cache.delete("key")` removes one, and `cache.clear()` removes everything. The second is simple and safe in a small project, only a little wasteful.

```python
@cache.memoize(timeout=60)
def booking_count(user_id):
    return Booking.query.filter_by(user_id=user_id).count()

print(booking_count(3), booking_count(4))
cache.delete_memoized(booking_count, 3)       # forget only user 3
```
For a view with filters such as `?q=music`, use `@cache.cached(query_string=True)`.

### 156
Why Redis and not Memcached?
> Both keep values in memory and are equally fast for normal use. Memcached can do only that. Redis also knows lists and other forms, and with a list it can be a queue for jobs. Since you need such a queue for Celery anyway, one program does both tasks.

**In simple words:** Memcached is a coat hook: it does one thing well. Redis is a wardrobe with hooks, shelves and drawers.

**A good short answer:** "For caching alone, both would work. I also needed a broker for Celery and a place for its results. Celery supports Redis for all of that, and Memcached can't be a broker."

## Keeping it fresh
### 153 151
How do you choose the expiry time, and what do you do when data changes?
> A cache always lives with the danger of being old. So ask: how bad is it if somebody sees the state from a minute ago? For a list of offers, not at all. For the last free place, very. The time limit is the safety net. After a change, you also delete the entry yourself, so that nobody has to wait for the limit.

**In simple words:** milk has a date on it, because after that you don't trust it. Data in a cache has the same. How long it stays good depends on the kind.

**Two ways to keep it fresh, and you need both:**

- **Time:** the key disappears by itself after a while. This is the safety net.
- **Deleting it:** when an admin changes something, the key is removed at once.

**Why delete after the commit and not before?** If you delete first, another request could come in between, read the old data, and save it again. Then the old version stays until the time is over.

**How to choose the number:** ask "what is the worst that can happen if a user sees data that is this old?" For a list of courses, five minutes is harmless. For the balance of an account, one second is too long.

```python
@app.route("/api/admin/items/<int:item_id>/close", methods=["PATCH"])
@role_required("admin")
def close_item(item_id):
    item = db.get_or_404(Item, item_id)
    item.status = "Closed"
    db.session.commit()
    cache.delete("open_items")                # after the commit, not before
    return jsonify(item.to_dict())
```
List every place that changes the data: create, edit, delete, and also a booking if the list shows places left.
W: If you delete before the commit, another request can save the old data again in between.

### 154
How would you prove that caching works? ~demo
> You can't see a cache, but you can catch it. If the function prints something, this appears only when it really runs. At the second call nothing is printed, and still the answer comes, only faster. So somebody else must have given it: the cache.

**The best proof is a `print`.** The time difference on a laptop can be tiny, because SQLite is fast too. But if "reading from the database" appears only for the first call, there is nothing left to argue about.

**A second proof:** open `redis-cli` with `monitor`. It prints every command that Redis receives. Reload the page, and you see a `GET`, and after a miss also a `SET`.

**A third one:** set `SQLALCHEMY_ECHO` to `True`. On a hit, no SELECT line appears.

**Practise it once.** Many students know the theory, but can't find the right key under pressure.

A clear demonstration:

1. Clear the key and call the endpoint. The terminal prints "from database".
2. Call it again. Nothing is printed.
3. Show the key and its TTL in `redis-cli`.
4. Edit an item as the admin and call again. It prints again, with the new data.
W: Check that the app really uses Redis. If `CACHE_TYPE` is `SimpleCache`, the values are in Flask's own memory, and examiners have noticed this.

### 149
If Flask restarts but Redis keeps running, is the cache lost?
> Flask and Redis are two programs. If one restarts, the other doesn't notice. So the values stay. It is different if the cache lives inside Flask itself (SimpleCache): then it dies with Flask. This question really asks whether you know in which program your data lies.

**In simple words:** Redis is a separate shop next door. If you close your own shop for five minutes, the other one stays open.

**A typical question:** "What happens to the data in the cache if Flask crashes?" The full answer has two parts. The cache stays, because Redis is another process. And even if it were lost, nothing bad would happen, because the next request reads from the database and fills it again.

**The same is true for jobs.** If Flask stops, waiting Celery jobs stay in Redis, and the worker continues with them.

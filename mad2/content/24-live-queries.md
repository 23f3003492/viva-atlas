# Live coding: database queries | Turn a sentence into a query, then into JSON. | Demo and live coding
@lesson
**Turn the examiner's sentence into a query, piece by piece.**

"Show the *names* of *users* who booked an *open* item in *Delhi*."

1. **What do you return?** Users → start with `User.query`
2. **Which tables connect it?** User → Booking → Item → `.join(Booking).join(Item)`
3. **What are the conditions?** open, Delhi → `.filter(...)`
4. **Repeats?** A user may have two such bookings → `.distinct()`
5. **How many?** All → `.all()`

```python
users = (User.query.join(Booking, Booking.user_id == User.id)
         .join(Item, Item.id == Booking.item_id)
         .filter(Item.status == "Open", Item.location == "Delhi")
         .distinct().all())
print([u.name for u in users])
```

**Then wrap it in a route** and return a list of dictionaries.

**The questions name many different apps, but there are only five query types:** filter, join, count, group and compare dates. If you can write these five on your own tables, the story doesn't matter.
@end

## Models and basics
### 206
Define a User model, add a user and read it back. ~code
> This is the shortest way from nothing to a stored user: describe the table, create it, make an object, save it, read it again. Reading it is the proof. Without commit, everything looks right as long as the program runs, and afterwards nothing is there.

**In simple words:** first you design the form, then you print it, then you fill one in, and then you look it up.

**"Create a model from scratch"** nearly always means three or four columns that the examiner names: ID, name, address, or username and role "with a default value". Listen for the words "default", "unique" and "required", because each one is a small addition to the column.

**The template to remember:** `class Name(db.Model):`, then `id = db.Column(db.Integer, primary_key=True)`, then one line for each field.

**Common slips:** writing `db.string` with a small s, forgetting `db.Model`, or putting `primary_key` into quotation marks.

```python
class Member(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    role = db.Column(db.String(20), nullable=False, default="user")

db.create_all()
db.session.add(Member(username="asha", role="admin"))
db.session.commit()
print(Member.query.filter_by(username="asha").first().role)     # admin
```

### 223
Define a Report table with a flag that shows if it was generated. ~code
> A yes-or-no question gets a Boolean column. It needs a beginning, and that is False: a new report isn't finished. When the task is done, it sets the value to True. That way, other parts of the app can see the state without knowing anything about Celery.

**In simple words:** a list of jobs with a small box at the end of each line that you tick when it is done.

**Why Boolean and not the text "yes"?** With a Boolean there are only two possibilities, and you can write `if report.is_generated`. With text, somebody writes "Yes", "yes" or "done".

**A better version for real life:** save the time in a column `generated_at`. Empty means "not yet", and you also know when it happened.

```python
class Report(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    is_generated = db.Column(db.Boolean, nullable=False, default=False)
```

### 212
Write a POST endpoint that saves a username and email. ~code
> You check that both values are there, and you save. But what if the email exists already? You could look first, but another request could be faster in between. The database notices it for certain and raises an error. You catch it, undo the attempt (rollback) and answer 409.

**In simple words:** try to put the letter into the box. If a letter with this name is already there, take yours back and say so.

**Why `try` around the commit and not around `add`?** `add` only puts it in the waiting area. The database looks at it at the commit, and that is where the error appears.

**Never forget the `rollback`.** Without it, the session stays broken, and the next query fails with a message that seems to have nothing to do with it.

```python
from sqlalchemy.exc import IntegrityError

@app.route("/api/quick-user", methods=["POST"])
def quick_user():
    data = request.get_json(silent=True) or {}
    if not data.get("username") or not data.get("email"):
        return jsonify(message="username and email are required"), 400
    user = User(name=data["username"], email=data["email"], password_hash="not set")
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(message="Email already exists"), 409
    return jsonify(id=user.id), 201
```

### 191
Write the query that the examiner describes. ~code
> A sentence in everyday language has to become a query. Take it apart: which things are meant (the model), which of them (the conditions), and what do I need of them (all, one, a number)? If you have these three, the query is almost a translation.

**Translate the sentence word by word.** For "show all staff whose name starts with A and who have more than 10 places":

| Words | Code |
|---|---|
| all staff | `User.query.filter(User.role == "staff"` |
| name starts with A | `User.name.ilike("a%")` |
| more than 10 places | a condition on `Item`, so you need a join |

```python
rows = (User.query.join(Item, Item.staff_id == User.id)
        .filter(User.role == "staff", User.name.ilike("m%"), Item.capacity > 10)
        .distinct().all())
print([u.name for u in rows])
```

**The most common requests:** all records with difficulty easy (or hard), all fully booked ones, all blocked users, all users, one user by ID, records longer than 40 minutes or with fewer than 50 marks. All of these are one or two conditions.

```python
a = Item.query.filter_by(status="Open").order_by(Item.name).all()           # list
b = Item.query.filter(Item.capacity > 10).count()                           # number
c = Booking.query.order_by(Booking.booked_at.desc()).first()                # one or None
d = Item.query.filter(Item.status.in_(["Open", "Pending"])).limit(5).all()  # up to five
```

### 221
Write a search that handles an empty box and no results. ~code
> A search has two silent cases that are easily forgotten. If the box is empty, the user wants to see everything and not nothing. If nothing fits, that isn't an error but a normal answer: an empty list. Vue turns it into a friendly sentence.

**In simple words:** if you don't say what you are looking for, the shop shows everything. If it doesn't have it, it says so politely.

**Why is "no results" not a 404?** The search itself worked. The answer is just an empty list. A 404 would mean that the address doesn't exist.

**Searching in two columns:** use `or_`:

```python
from sqlalchemy import or_
hits = Item.query.filter(or_(Item.name.ilike("%del%"), Item.location.ilike("%del%"))).all()
print(len(hits))
```

```python
@app.route("/api/search")
def search():
    word = request.args.get("q", "").strip()
    query = Item.query
    if word:
        query = query.filter(Item.name.ilike(f"%{word}%"))
    return jsonify([i.to_dict() for i in query.order_by(Item.name).all()])
```

## Users and roles
### 181 115
Return the blocked users and show them on the admin dashboard. ~code
> Two halves again. In the API, a filter for the status and a check that only the admin may ask. In Vue, a list that is loaded and shown. Only what the page needs is sent, so ID, name and email, and certainly not the password hash.

**In simple words:** the list of people who are not allowed in, shown only to the manager.

**The core is one line:** `User.query.filter_by(is_active=False).all()`. If your column is called `is_blacklisted` or `status`, use that. Say the name before you write it, to show that you know your own model.

**"Only the blocked staff"** needs one more condition: `filter_by(role="staff", is_active=False)`.

**If you write it in Notepad,** the examiner looks for four things: the route, the protection, the filter, and the conversion to JSON. Many forget the last one and return the objects themselves.

```python
@app.route("/api/admin/blocked")
@role_required("admin")
def blocked_users():
    users = User.query.filter_by(is_active=False).order_by(User.name).all()
    return jsonify([{"id": u.id, "name": u.name, "email": u.email} for u in users])
```
```vue
<template>
  <p v-if="users.length === 0">No blocked users.</p>
  <table v-else>
    <tr v-for="u in users" :key="u.id"><td>{{ u.name }}</td><td>{{ u.email }}</td></tr>
  </table>
</template>

<script>
export default {
  data() { return { users: [] }; },
  async mounted() {
    const response = await fetch("/api/admin/blocked", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (response.ok) this.users = await response.json();
  },
};
</script>
```
This is one of the most important live tasks, so write it with your own column name.

### 237
Return the names of all users with a given role. ~code
> The role is part of the address, so anybody can write anything there. Compare it with the list of known roles first, and answer 400 to all others. Then it is a simple filter. If only names are wanted, take only the names, because everything else would be too much.

**In simple words:** sort the people by the colour of their badge and read out one group.

**With Flask-Security, the role is a separate table.** A user can have several roles, so the query needs a join, for example `User.query.join(User.roles).filter(Role.name == "staff")`. Look at your model to see which kind you have.

**Why check the role's name first?** Without the check, `/users/stafff` would give an empty list, and you might think that there are no staff.

```python
@app.route("/api/admin/users/<role>")
@role_required("admin")
def users_by_role(role):
    if role not in ("admin", "staff", "user"):
        return jsonify(message="Unknown role"), 400
    return jsonify([u.name for u in User.query.filter_by(role=role)])
```

### 239
Count two groups, such as doctors and patients, and return both. ~code
> You could ask twice: how many doctors, how many patients? It is more elegant with one question: "count for each role". GROUP BY makes a pile for each role and counts it. A role without users has no pile and is missing in the answer, so you have to fill in a 0.

**In simple words:** instead of counting the red and then the blue marbles, you sort them into bowls once and count each bowl.

**The simple way is also fine:** `User.query.filter_by(role="staff").count()` twice. It sends two queries instead of one. With two roles nobody notices the difference.

**`group_by` in one sentence:** it puts rows with the same value together, so that `count` gives one number per group.

```python
@app.route("/api/admin/counts")
@role_required("admin")
def role_counts():
    counts = dict(db.session.query(User.role, db.func.count(User.id)).group_by(User.role).all())
    return jsonify(staff=counts.get("staff", 0), users=counts.get("user", 0))
```

### 215
Return the staff and show their details in Vue. ~code
> A simple list, but with a decision: what does the page need to know about a staff member? Only that goes into the dictionary. The rest of the model stays on the server. In Vue, `v-for` makes a row for each entry.

**In simple words:** a phone list for the office: name and number, but not the salary.

**A typical follow-up:** "Now show how many records each staff member has." Use the relationship, or a grouped count with a left join, so that people without any record appear with 0.

**Before you show it,** open the response in the Network tab and check that no field is there that the page doesn't need.

```python
@app.route("/api/staff")
@role_required("admin")
def staff_list():
    return jsonify([{"id": s.id, "name": s.name, "email": s.email}
                    for s in User.query.filter_by(role="staff")])
```
```html
<li v-for="s in staff" :key="s.id">{{ s.name }}: {{ s.email }}</li>
```

## Filters on the main record
### 182 188 189 204
List the main records by status, level or places left. ~code
> Status and level are written in the row itself, so a filter is enough. "Fully booked" is written nowhere. You only learn it by counting the bookings and comparing with the capacity. For that you need a group per item and having, which filters the groups.

**In simple words:** the same shelf, seen through different glasses: only the red ones, only the full ones, only the finished ones.

**The question "list all the easy ones" is probably the most important coding task.** The whole answer:

```python
@app.route("/api/items/level/<level>")
def by_level(level):
    items = Item.query.filter_by(level=level).all()
    return jsonify([i.to_dict() for i in items])
```

And in Vue: call it in a method, save it in `items`, and show it with `v-for`.

**Ask one question before you start:** "Should it be a separate route or a parameter of the existing one?" Both are right, and the question shows that you know the difference.

```python
@app.route("/api/list")
def filtered_list():
    query = Item.query
    if request.args.get("status"):                       # ?status=Completed
        query = query.filter_by(status=request.args["status"])
    if request.args.get("level"):                        # ?level=Hard
        query = query.filter_by(level=request.args["level"])
    return jsonify([i.to_dict() for i in query.all()])

def with_counts():
    active = db.and_(Booking.item_id == Item.id, Booking.status == "Booked")
    return Item.query.outerjoin(Booking, active).group_by(Item.id)

full = with_counts().having(db.func.count(Booking.id) >= Item.capacity).all()
free = with_counts().filter(Item.status == "Open").having(
    db.func.count(Booking.id) < Item.capacity).all()
print([i.name for i in full], [i.name for i in free])
```
| Asked for | Condition |
|---|---|
| Completed | `status == "Completed"`, or the end date is in the past |
| Fully booked | Active bookings >= capacity |
| Open with places | Open, and active bookings < capacity |

If your table stores the places left, it is simpler: `Item.query.filter_by(seats_left=0)`.

### 211 227
Return the records that belong to one staff member. ~code
> Whose records are meant? If it is about a certain staff member, the name stands in another table, so you connect the two. If it is about "my" records, the ID must come from the token. The same query, but a completely different question of trust.

**In simple words:** "show me Meera's list" and "show me my list" are two different questions. The first one is asked by the boss, the second by Meera.

**Why is a join needed for the name?** The item stores only the staff member's number. The name is in the user table.

**What if two people have the same name?** Then you get both lists. That is why the ID is better, and why a page should send the ID and only show the name.

```python
@app.route("/api/items/by/<name>")
@role_required("admin")
def items_by_staff(name):
    items = Item.query.join(User, User.id == Item.staff_id).filter(User.name.ilike(name)).all()
    return jsonify([i.to_dict() for i in items])

@app.route("/api/staff/my-items")
@role_required("staff")
def my_items():
    return jsonify([i.to_dict() for i in Item.query.filter_by(staff_id=current_user.id)])
```

### 392
Write a route for one kind of record, and show the result in Vue. ~code
> A task like this has two halves, and each can be wrong. So build one after the other. First the route, and look at its JSON in the browser. Only when it is right does Vue come. Otherwise, you search for a mistake in two places at once.

**Step 1, the route:**

```python
@app.route("/api/items/easy")
def easy_items():
    items = Item.query.filter_by(level="Easy").all()
    return jsonify([{"id": i.id, "name": i.name, "location": i.location} for i in items])
```

**Step 2, the component:**

```vue
<template>
  <h2>Easy ones</h2>
  <p v-if="error">{{ error }}</p>
  <p v-else-if="items.length === 0">There are none.</p>
  <ul v-else>
    <li v-for="item in items" :key="item.id">{{ item.name }}, {{ item.location }}</li>
  </ul>
</template>

<script>
export default {
  data() { return { items: [], error: "" }; },
  async mounted() {
    const response = await fetch("/api/items/easy");
    if (response.ok) this.items = await response.json();
    else this.error = "Could not load the list";
  },
};
</script>
```

**In simple words:** the route is the kitchen window, `fetch` is the walk to it, and `v-for` puts the plates on the table.

**This is one of the most important tasks,** with small changes: difficult ones, full ones, the ones of a certain staff member, exams longer than 40 minutes. In each case only the line with `filter` is different.

**Step 3, if it should be a page of its own:** add the component to the router and a link to the navbar. A working route alone isn't enough. Practise the complete way once.

F: The list is empty, although there are easy ones. What do you check? (The spelling in the database. "easy" and "Easy" are different values.)

## Joins
### 200 185
Find the users who booked a certain record, or a certain type of record. ~code
> Users and items don't know each other. Only the booking knows both. So the way from one to the other always leads through the table in the middle. If somebody has booked several matching items, they appear several times, and distinct removes the repetition.

**In simple words:** the item doesn't know its visitors, and the visitors don't know each other. Only the ticket stubs, the booking table, know who was where.

**How to find the way through the tables:** put your finger on the table you want in the end (`User`). Then follow the foreign keys to the table with the condition (`Item`). Every step is one `join`.

**"List the users who booked an easy one"** is a typical task. Say first: "I need user, booking and item," and you have already shown the important part.

**Why `distinct`?** If Asha booked two easy items, she would appear twice.

```python
def users_who_booked(condition):
    return (User.query.join(Booking, Booking.user_id == User.id)
            .join(Item, Item.id == Booking.item_id)
            .filter(condition, Booking.status != "Cancelled").distinct().all())

print([u.name for u in users_who_booked(Item.name == "Music Night")])
print([u.name for u in users_who_booked(Item.level == "Hard")])
```
T: "Students registered for the Maths exam", "trekkers on a hard trek" and "patients of Dr Rao" are all this query.

### 214 231 222
Return applications or appointments with a chosen status. ~code
> The status comes from the address, so check first if it is one that exists. Then ask who is asking: the admin may see all, and a user only their own. It is the same list with an additional condition that depends on the role.

**In simple words:** the same pile of applications, sorted by the stamp on them.

**The order of the steps is on purpose:** check the word, build the query, limit it to the user's own rows, and only then run it. If you filtered after loading, you would load other people's data for nothing.

**Where do the allowed values come from?** From your model. Keep them in one list, so that the route and the model can't disagree.

```python
@app.route("/api/bookings/status/<status>")
@jwt_required()
def bookings_by_status(status):
    if status not in ("Booked", "Cancelled", "Completed"):
        return jsonify(message="Unknown status"), 400
    query = Booking.query.filter_by(status=status)
    if current_user.role != "admin":
        query = query.filter_by(user_id=current_user.id)
    return jsonify([{"id": b.id, "user": b.user.name, "item": b.item.name} for b in query])
```

### 220
Write a query with an eligibility rule. ~code
> A rule such as "at least 7.5" compares two sides: what the user has and what the offer demands. If you put it into the query, nobody sees offers that don't fit. But seeing isn't applying. When the application arrives, the rule has to be checked once more, because the request can come without your page.

**In simple words:** the ride at the fair has a sign "from 1.40 m". The sign keeps small children from queueing. The person at the entrance checks again.

**Read the comparison aloud,** because it is easy to turn it round: "the minimum of the drive must be at most the user's CGPA".

**Several rules at once:** separate the conditions with commas. For a rule with a list, such as allowed branches, use `Drive.branch.in_([...])`, or a small table that links drives and branches.

```python
class Drive(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80))
    min_cgpa = db.Column(db.Float, default=0)
    deadline = db.Column(db.Date)

db.create_all()

def eligible_drives(cgpa):
    return (Drive.query.filter(Drive.min_cgpa <= cgpa, Drive.deadline >= date.today())
            .order_by(Drive.deadline).all())

print(eligible_drives(8.2))
```

### 244
List the occupied places with the person using each one. ~code
> You want to see who sits on which place. The booking knows both, but only as numbers. The names lie in two other tables. With joinedload, you fetch everything in one go. Without it, a new query runs for every row, which nobody notices with five rows and everybody with five hundred.

**In simple words:** the hotel's list for tonight: room 12, Asha. Room 14, Ravi.

**Why `joinedload`?** Without it, every row asks the database for the user's name again. With 200 rows, that is hundreds of small queries.

**And the empty places?** They don't appear here, because there is no booking for them. To see them too, start from the items and use a left join.

```python
from sqlalchemy.orm import joinedload

@app.route("/api/admin/occupied")
@role_required("admin")
def occupied():
    rows = (Booking.query.options(joinedload(Booking.user), joinedload(Booking.item))
            .filter_by(status="Booked").all())
    return jsonify([{"place": b.item.name, "user": b.user.name} for b in rows])
```
In a parking app, "active" means that the release time is still empty: `Reservation.query.filter_by(released_at=None)`.

### 248
Stop duplicate names for the same owner, but allow them for different owners. ~code
> "No name twice" would be too strict, because two owners may well both have a "Room A". Only the pair of owner and name must be unique. So the rule belongs over both columns together. The check in the API gives a friendly message, and the rule in the database gives certainty.

**In simple words:** in one family, two children shouldn't have the same name. In two different families, it is no problem.

**How to read the last line in the model:** `__table_args__` holds rules for the whole table. Here it says "this *pair* may appear only once". The comma at the end is needed, because Python expects a tuple.

**The same pattern** prevents duplicate bookings (user and item), duplicate slots (doctor and time), and duplicate seats (show and seat number).

```python
class Campaign(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    owner_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    name = db.Column(db.String(80), nullable=False)
    __table_args__ = (db.UniqueConstraint("owner_id", "name"),)

db.create_all()
db.session.add_all([Campaign(owner_id=2, name="Summer"), Campaign(owner_id=3, name="Summer")])
db.session.commit()                      # allowed: different owners
```

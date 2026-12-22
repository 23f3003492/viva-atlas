# Live changes | Change your own app while the examiner watches. | Demo and live coding
@lesson
**The request is usually small. The hard part is finding the right place calmly.**

1. **Repeat the request:** "You want the button green, only on this page."
2. **Find the place.** For looks: right-click → Inspect, read the class, and search the project for it. For data: look at the Network tab, read the URL, and search for that route.
3. **Say your plan** before you type.
4. **Change one thing,** save, and look.
5. **Show it works,** including one wrong or empty case.
6. **Undo it** if they ask: Ctrl+Z, or `git checkout -- <file>`.

**Which file is it?**

| Request | Go to |
|---|---|
| Colour, size, position | The component's template or `<style>` |
| Text, columns, showing or hiding | The component's template |
| Sorting, filtering, a new rule | The Flask route |
| A new field | Model → API → form → list |
| A schedule or an email | `tasks.py`, then restart the worker and beat |

**Nothing changed?** Check these: is the file saved, is it the right copy of the project, is the browser using an old file (Ctrl+F5), is the value cached in Redis?
@end

## Looks
### 258 276
Change the navbar's colour or position. ~change
> The navbar looks like part of every page, but it is one component. So one change is enough. Find it, look which class gives the colour, and exchange it. The position of the links is decided by their container and not by the links themselves.

**In simple words:** the navbar is one component that appears on every page. So one change is visible everywhere.

**Work in this order, and talk while you do it:** "I open the navbar component. This class sets the colour. I replace it, save, and Vite updates the page by itself."

**If nothing changes:** did you save the file? Are you editing the right copy of the project, namely the one that is running? Is a stronger rule winning? Look at the element with F12.

**With CDN projects,** reload with Ctrl + Shift + R, because the browser may keep the old CSS file.

```html
<nav class="navbar navbar-expand-lg navbar-dark bg-success">
  <div class="container justify-content-center">
    <router-link class="nav-link text-white mx-2" to="/">Home</router-link>
    <router-link class="nav-link text-white mx-2" to="/history">History</router-link>
  </div>
</nav>
```
| Request | Change |
|---|---|
| Stay at the top while scrolling | Add `sticky-top` |
| Move to the bottom | Add `fixed-bottom` |
| Links on the right | `justify-content-end` |

### 260
Change the background of one page only. ~change
> If you change the body, every page changes, because all of them live in the same document. So the colour must hang on something that only this page has: its outermost element. With a class there and a rule in the scoped style, it stays on this page.

**In simple words:** paint one room, not the whole house.

**"Change the home page's background to red, and the text to white"** is a typical task. It is two lines in the component's class: `background: red; color: white;`.

**Why `min-height: 100vh`?** Without it, the box is only as tall as its content, and the colour ends in the middle of the page. `100vh` means the full height of the window.

```vue
<template>
  <div class="login-page">Log in</div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #e8f4f1;
  /* image: background: url("/login.jpg") center / cover; */
}
</style>
```

### 261 267
Change the colour of one button, and show which rule applies. ~change
> You write a new colour, and nothing happens. That is no mystery: another rule was more precise. In the dev tools you see both, and the loser is crossed out. So don't write !important at once. Describe the button more precisely than Bootstrap does.

**In simple words:** give this one button its own name, and speak only to that name.

**The quickest way with Bootstrap** is to swap the class: `btn-primary` is blue, `btn-danger` is red, `btn-success` is green. If the examiner wants red, this one word is enough.

**And when the mouse is over it?** Your own colour may change back to blue on hover. Add `.btn.pay-btn:hover { background: #086a42; }`.

```html
<button class="btn btn-primary pay-btn">Confirm</button>
```
```css
.btn.pay-btn { background: #0a7d4f; border-color: #0a7d4f; }
```

### 262
Move an element, and check it on a phone. ~change
> An element stands where its parent puts it. So look at the parent first: is it a flex container, a grid, or normal flow? Change the arrangement there. Pushing with large margins seems to work, until the screen is narrower. That is why you check it at phone width at the end.

**In simple words:** don't push the furniture with your foot, a little here and a little there. Change the floor plan.

**Flexbox in two sentences:** the parent gets `display: flex`. Then `justify-content` places the children from left to right, and `align-items` from top to bottom.

**"Move the login box to the bottom"** is a typical task. Give the parent `min-height: 100vh`, `display: flex` and `align-items: flex-end`.

```html
<div class="d-flex justify-content-between align-items-center">
  <h2>Items</h2>
  <button class="btn btn-primary">Add</button>
</div>
```
`justify-content-between` puts them at the two ends. Use `center` or `end` for other places.

### 279
Change how a chart looks, without changing its data. ~change
> A chart has two parts: the data and the presentation. If only the look should change, you touch only the second part, the type and the colours. The numbers stay the same, and you can check that by moving the mouse over the same bar before and after.

**In simple words:** the same numbers in different clothes.

**In your project,** find the word `type:` in the component with the chart. That single word turns bars into a line or a circle.

**When does a type make no sense?** A pie for more than five or six parts can't be read. A line suggests time, so don't use it for categories such as "Easy" and "Hard".

```javascript
function chartConfig(labels, values) {
  return {
    type: "doughnut",                                   // was "bar"
    data: { labels, datasets: [{ data: values, backgroundColor: ["#4c78dd", "#35b38a", "#e6a23c"] }] },
  };
}
```

## Pages and lists
### 264
Add a button and make it work. ~change
> A button needs three things: a place in the template, a method, and something that shows that it worked. If the API is involved, there are two more: what the user sees while waiting, and what they see if it fails. A button without a reaction feels broken.

**In simple words:** a door bell needs two things: a button outside and something that rings inside.

**The three places you touch:** the button in the template, the method in `methods`, and the value in `data` that changes.

**"A button that shows a message from the API"** is the slightly longer version: a route that returns `{"message": "..."}`, a `fetch` in the method, and `{{ message }}` in the template. "Now change the message" then needs only one change in Flask.

**If a click does nothing,** open the console. Usually the method's name is spelled differently in the two places.

```vue
<template>
  <button @click="refresh">Refresh</button>
  <p>Updated {{ times }} times</p>
</template>

<script>
export default {
  data() { return { times: 0 }; },
  methods: {
    refresh() { this.times += 1; },
  },
};
</script>
```

### 268
Change some text or a value on the page. ~change
> First find out who wrote the text. If it stands in the template, change it there. If it stands between curly braces, it is only a name, and you have to follow the name: is it in data, does it come from the parent, or from the API? You change it at its origin.

**In simple words:** first find out who wrote the sign. If it is printed on the wall, change the wall. If somebody writes it new every day, talk to them.

**How to find it quickly:** use the search over the whole project (Ctrl + Shift + F) with the exact text from the page. If you don't find it, it comes from data.

**"Show an alert after login"** is a similar small request: `alert("Logged in successfully")` in the login method, after the check of `response.ok` and before `$router.push`.

T: `{{ item.status }}` shows "Pending" and they want "Waiting". Change what is shown, not the database: `{{ item.status === "Pending" ? "Waiting" : item.status }}`.

### 265 277
Change the order of a list, or show only the first five. ~change
> You can sort in Vue or in the database. If the page has only a part of the data, only the database can do it correctly, because "the five newest" must be chosen from all rows. If two rows have the same value, their order is accidental, so add the ID as a second criterion.

**In simple words:** ask the librarian for "the five newest books". Don't have all the books brought to you and sort them on the floor.

**The word pairs:** `asc()` goes up, from A to Z and from old to new, and it is the default. `desc()` goes down.

**In Vue, copy before you sort:** `sort()` changes the original list. The three dots make a copy first. Without them, a computed value would change its own data, and Vue may warn about it.

**What happens to records without a date?** In SQLite they count as the smallest value, so they come first when you sort upwards.

```python
@app.route("/api/latest")
def latest():
    items = Item.query.order_by(Item.start_date.desc(), Item.id.desc()).limit(5).all()
    return jsonify([i.to_dict() for i in items])
```
If the complete list is already in Vue, a computed value also works: `[...this.items].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 5)`.
W: `sort` changes the original array. Copy it first with `[...this.items]`.

### 274
Show only the records with one status. ~change
> Fewer rows means a filter, and the question is where. In the query, so that only the right ones are sent. Or in a computed list, if everything is already there and it should switch quickly. In both cases, think of the status that nobody has: then the page needs a message.

**In simple words:** a coloured filter in front of a lamp. All the light is still there, but only one colour gets through.

**Frontend or backend?** Listen to the wording. "On the page, show only…" is Vue, with a computed value. "Write a route that returns only…" is Flask. When you aren't sure, ask.

**A typical task:** "In the admin's list, show only the ones with medium difficulty." In Vue, change the `v-for` from `items` to a computed value `mediumItems`, and define it with `filter`.

```vue
<template>
  <select v-model="status">
    <option value="">All</option>
    <option>Booked</option>
    <option>Completed</option>
  </select>
  <p v-if="shown.length === 0">Nothing with this status.</p>
  <p v-for="a in shown" :key="a.id">{{ a.name }}</p>
</template>

<script>
export default {
  data() { return { status: "", list: [{ id: 1, name: "Visit 1", status: "Booked" }] }; },
  computed: {
    shown() { return this.list.filter(a => !this.status || a.status === this.status); },
  },
};
</script>
```

### 278
Add a loading message to a page. ~change
> Between the click and the answer lies a moment in which the user knows nothing. A value called loading fills it. It becomes true before the request and false afterwards. If you do that only after a success, the message stays forever after an error. `finally` runs in both cases.

**In simple words:** a small sign, "back in a minute", on the shop door.

**Where does it go?** Every request takes time, even if it is only 20 milliseconds on your laptop. On a slow connection, an empty page looks like a broken one.

**Why is `loading` set to false in the example's data?** It becomes true at the start of `mounted`. You could also start with true, and then nothing flashes for a moment. Both work.

```vue
<template>
  <p v-if="loading">Loading...</p>
  <p v-else>{{ items.length }} items</p>
</template>

<script>
export default {
  data() { return { loading: false, items: [] }; },
  async mounted() {
    this.loading = true;
    try {
      const response = await fetch("/api/list");
      this.items = await response.json();
    } catch {
      this.items = [];
    } finally {
      this.loading = false;
    }
  },
};
</script>
```
To show it on a fast computer, set the Network tab to "Slow 3G".

### 280
Replace the cards with a table. ~change
> The data doesn't care how it is shown. A card and a table row are two views of the same object. So `v-for` moves from the card to the row, and every value gets a cell. If you didn't have to touch the script, you did it right.

**In simple words:** the same goods, but now in a price list instead of in a shop window.

**What stays:** the `v-for` with its key, the data, and the buttons with their methods. Copy the button into the last cell of the row, and it still works.

**On phones,** wide tables are hard to read. Wrap it in `<div class="table-responsive">`.

```html
<table class="table">
  <thead><tr><th>Name</th><th>Location</th><th>Status</th></tr></thead>
  <tbody>
    <tr v-for="item in items" :key="item.id">
      <td>{{ item.name }}</td><td>{{ item.location }}</td><td>{{ item.status }}</td>
    </tr>
  </tbody>
</table>
```

### 281
Add a total count to the page. ~change
> Counting can be done in two places, and the right one depends on what the page knows. If it has the complete list, a computed value is enough and is always up to date. If it has only one page of ten rows, the number would be 10. Then the database has to count.

**In simple words:** a counter above the door that shows how many people are inside.

**Watch out with pages:** if the API sends only ten rows at a time, `items.length` is 10 and not the total. Then the number must come from the server, from `count()`.

**Why computed?** Because the number then changes by itself when a row is added or deleted. If you stored it in `data`, you would have to correct it by hand every time.

```vue
<template><p>{{ openCount }} open of {{ items.length }}</p></template>

<script>
export default {
  data() { return { items: [{ id: 1, status: "Open" }, { id: 2, status: "Closed" }] }; },
  computed: {
    openCount() { return this.items.filter(i => i.status === "Open").length; },
  },
};
</script>
```

### 395
Show a message when a certain word is typed into the search box. ~change
> The word is already in your data, because `v-model` writes it there with every key. So nobody has to be told that it changed. You only write a condition in the template: show this if the word is "hello". Compare without spaces and capital letters, because people type both.

```vue
<template>
  <input v-model="search" placeholder="Search">
  <p v-if="search.trim().toLowerCase() === 'hello'">Welcome to the viva!</p>
</template>
<script>
export default {
  data() { return { search: "" }; },
};
</script>
```

**In simple words:** the box and the message look at the same value. When it changes, both change.

**Why do examiners like this one?** It is short, but it shows whether you understand where the typed text goes. Students who looked for the answer in Flask lost a lot of time.

**If your page has a search box already,** use its variable. Find the name in the `v-model` of the input.

### 396
Add a button that leads to the profile page. ~change
> A button that leads to another page is really a link that looks like a button. So take `router-link` and give it the button classes. The target must exist in the router, or the page stays empty. If only logged-in users should see it, a `v-if` is enough.

```html
<router-link v-if="loggedIn" class="btn btn-outline-light" to="/profile">My profile</router-link>
```

**In simple words:** a new door needs a room behind it. The button is the door, and the route is the room.

**Check in this order if it doesn't work:**

1. Is the path in `router/index.js` spelled in the same way?
2. Is the component imported there?
3. Does a navigation guard send you away again?

**As a normal button with a method:** `<button @click="$router.push('/profile')">My profile</button>` does the same. A link is better, because it can be opened in a new tab.

### 397
Add a search by date. ~change
> A date input delivers text in the form 2026-12-23. That is practical: in this form, alphabetical order is the same as the order in time, and equal days are equal texts. So you can compare without converting. If the box is empty, there should be no filter.

```vue
<template>
  <input v-model="day" type="date">
  <button @click="day = ''">Clear</button>
  <p v-if="shown.length === 0">Nothing on this day.</p>
  <p v-for="item in shown" :key="item.id">{{ item.name }} ({{ item.start_date }})</p>
</template>
<script>
export default {
  data() {
    return { day: "", items: [{ id: 1, name: "Camp", start_date: "2027-01-05" }] };
  },
  computed: {
    shown() { return this.items.filter(i => !this.day || i.start_date === this.day); },
  },
};
</script>
```

**In simple words:** lay the calendar page over the list and look at what matches.

**"From this day on"** is just as easy: use `>=` instead of `===`. Texts in the form YYYY-MM-DD sort in the same order as the dates themselves. This doesn't work with DD-MM-YYYY.

**If nothing is ever found,** print one `start_date` in the console. If it contains a time or looks like "Tue, 05 Jan", convert it in `to_dict` with `.isoformat()`.

## Fields and forms
### 259 271
Add a new field, all the way from the database to the page. ~change
> A new field travels through the whole app: column, table, API, form, list. If it is missing at one station, it gets lost there, and usually without an error message. So go along the way of the data in order. And think of the old rows, which don't have this value yet.

```drawing
new-field
```

**In simple words:** a new question on a form. You must print it on the form, make a column for it in the register, and show it on the card.

**Go through the layers in one direction and tick them off.** If the value doesn't appear, check where it gets lost: in the Payload of the request? In the database? In the Response?

**The step that is always forgotten is number 2.** `db.create_all()` doesn't change a table that already exists. You then see "no such column". Either run the `ALTER TABLE`, or, if you only have test data, delete the database file and create it again.

**"Add a confirm password field"** is a different kind of request. It doesn't belong in the database at all. You compare the two values and save only one.

| Step | Example |
|---|---|
| 1. Model | `phone = db.Column(db.String(15))` |
| 2. Existing table | `ALTER TABLE user ADD COLUMN phone VARCHAR(15);` |
| 3. API input | `user.phone = data.get("phone")` |
| 4. API output | Add `"phone": self.phone` to `to_dict` |
| 5. Form | `<input v-model.trim="form.phone">` |
| 6. Page | `<td>{{ user.phone ?? "-" }}</td>` |

```sql
ALTER TABLE user ADD COLUMN phone VARCHAR(15);
```
W: `db.create_all()` never changes a table that already exists. Without step 2, you get "no such column". Copy the database file before you change it.

### 269
Let users edit their own profile. ~change
> Users may change their profile, but not everything in it. If the route simply took over everything that is sent, somebody could send "role": "admin". So there is a list of allowed fields, and everything else is ignored. Which user is changed is decided by the token and not by the request.

**In simple words:** you may change the curtains in your flat, but not the number on the door.

**The list of allowed fields is the important part.** If you copied everything from the request into the user, somebody could send `{"role": "admin"}` and promote themselves. This fault has a name: mass assignment.

**After saving, update the page:** put the returned name into your data or your store. Otherwise the navbar shows the old name until the next refresh.

```python
@app.route("/api/me", methods=["PATCH"])
@jwt_required()
def edit_me():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify(message="Name is required"), 400
    current_user.name = name
    db.session.commit()
    return jsonify(id=current_user.id, name=current_user.name)
```

### 272
Add a dropdown to a form, filled from the database. ~change
> A dropdown shows names but works with numbers. The options come from the database, so they have to be loaded before the user opens the list. The value of each option is the ID, and `v-model` gives you this ID. You never need the name on the server.

**In simple words:** a menu instead of a blank line. Nobody can order something that doesn't exist.

**Two things in one option:** `:value` is what is sent, and the text between the tags is what people read. Without the colon, `value="s.id"` would send the text "s.id".

**Why `null` with a disabled option?** It shows "Choose staff" at the beginning, but can't be chosen again. Before sending, check that the value isn't null.

**On the server,** check that the ID exists and really belongs to a staff member.

```vue
<template>
  <select v-model="staffId">
    <option :value="null" disabled>Choose staff</option>
    <option v-for="s in staff" :key="s.id" :value="s.id">{{ s.name }}</option>
  </select>
  <p>Selected ID: {{ staffId }}</p>
</template>

<script>
export default {
  data() { return { staffId: null, staff: [{ id: 2, name: "Meera" }] }; },
};
</script>
```
W: Write `:value="s.id"` with the colon. The API should also check that this ID belongs to a staff member.

### 275
Change where the user goes after registration. ~change
> After the registration the app decides where to go, and that is one line with `$router.push`. The more interesting question is what makes sense. A new user has an account but isn't logged in yet. If they should go straight to the dashboard, the API has to deliver a token as well.

**In simple words:** the last sentence of the registration: "Thank you, and now please go to counter 3."

**`push` or `replace`?** With `push`, the back button returns to the registration form. With `replace`, it doesn't, and that is often nicer after a login.

**Different targets for different roles** are usual after login: `this.$router.push(role === "admin" ? "/admin" : "/dashboard")`. Be ready to show this line.

```javascript
const methods = {
  afterRegister(response) {
    if (response.ok) this.$router.push({ path: "/login", query: { registered: "1" } });
  },
};
```

### 398
Add a confirm password field to the registration. ~change
> The second password is there only for a typing mistake: whoever types it twice in the same way probably meant it. So compare both before sending and stop if they differ. The second one has done its duty then and is never stored.

```vue
<template>
  <form @submit.prevent="register">
    <input v-model="form.password" type="password" placeholder="Password" required>
    <input v-model="confirm" type="password" placeholder="Repeat the password" required>
    <p v-if="confirm && !same">The passwords are not the same.</p>
    <button :disabled="!same">Register</button>
  </form>
</template>
<script>
export default {
  data() { return { form: { password: "" }, confirm: "" }; },
  computed: {
    same() { return this.form.password !== "" && this.form.password === this.confirm; },
  },
  methods: {
    async register() {
      if (!this.same) return;
      await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...this.form, confirm_password: this.confirm }),
      });
    },
  },
};
</script>
```

The check in Flask, before the user is created:

```python
def password_error(data):
    if data.get("password") != data.get("confirm_password"):
        return "The passwords are not the same"
    return None

print(password_error({"password": "secret12", "confirm_password": "secret13"}))
```

**In simple words:** you write your new PIN twice, so that a slip of the finger doesn't lock you out.

**Do you need a new column in the database?** No, and that is the trap in this task. The second value has done its job as soon as the two were compared.

**Is the check in Flask necessary?** It isn't a security question, because a user can only harm their own account. But examiners often ask for "frontend and backend", so know both.

## Rules and jobs
### 263
Change the fee rule. ~change
> A rule about money belongs in one place on the server. If you find it, the change is small. The mistakes are at the borders: is exactly one hour one hour or already two? What do 61 minutes cost? Check these cases before and after the change.

**In simple words:** change the price list in the office, not the number on one receipt.

**Find the one place.** If the rate is written in three files, a change is dangerous. A constant at the top of the file, or a column in the database, solves this. If yours is written in several places, say that you would clean it up.

**Do old records change?** Only if the fee is calculated again every time. If it was saved with the booking, old bookings keep their price, and that is what customers expect.

```python
import math

def fee(minutes, rate=30, block=30):               # now 30 rupees for each 30 minutes
    return max(math.ceil(minutes / block), 1) * rate

print(fee(30), fee(31), fee(0))                    # 30 60 30
```
If Vue also shows an estimate, change it too, or better, get the number from the API.

### 266
Change an eligibility rule, such as a minimum mark. ~change
> The page can show the limit, but only the API can enforce it. So change it there first and then on the page, so that both say the same. Then test at the border: one person just below it and one exactly on it. "At least 60" and "more than 60" differ only there.

**In simple words:** the entrance rule changed from 12 to 14 years. The person at the door must know it, not only the poster.

**An example:** "The admin mustn't create a hard item with more than 15 places." It is one condition in the create route:

```python
def limit_error(level, capacity):
    if level == "Hard" and capacity > 15:
        return "A hard item can have at most 15 places"
    return None
print(limit_error("Hard", 16), limit_error("Hard", 15), limit_error("Easy", 40))
```

In the route: if the function returns a text, send it back with status 400. And don't forget the **edit** route, or somebody creates an easy item with 40 places and then changes it to hard.

```python
def can_apply(cgpa, backlogs, min_cgpa=7.0):
    if cgpa < min_cgpa:
        return False, f"You need a CGPA of {min_cgpa} or more"
    if backlogs > 0:                                  # the new rule
        return False, "You must have no active backlogs"
    return True, ""

print(can_apply(7.0, 0), can_apply(6.9, 0), can_apply(8.0, 1))
```

### 270
Change a scheduled task to run every two minutes. ~change
> You change the time and not the task. But beat reads its plan only at the start, so without a restart nothing happens. For a test, every two minutes is practical. Don't forget to change it back, or your users will get a reminder every two minutes.

**In simple words:** set the alarm to "every two minutes", to prove that it rings.

**The steps, with both terminals visible:**

1. Change the line and save.
2. Stop beat with Ctrl + C and start it again.
3. Wait. Beat prints "Sending due task", then the worker prints "received".
4. Show the email.
5. Change it back.

**Do you have to restart the worker too?** Only if you changed the task itself. For the time alone, beat is enough. If you aren't sure, restart both.

**While you wait,** explain what will happen. Two silent minutes are long.

```python
from celery.schedules import crontab

celery.conf.beat_schedule = {
    "daily-reminder": {
        "task": "tasks.daily_reminder",
        "schedule": crontab(minute="*/2"),       # was crontab(hour=18, minute=0)
    },
}
```
This is one of the most common live changes in MAD2. Practise it, with both terminals visible.
W: `*/2` runs at even minutes, so the first run can take up to two minutes. Say that while you wait, or use `10.0` for every 10 seconds.

### 273
Add a column to the CSV export. ~change
> A CSV file has no names for its cells. Only the position says what a value means. So heading and value must stand in the same place, or all the columns after them are shifted. The worker has loaded the old code, so it has to be restarted.

**In simple words:** a new column in a table needs a heading and a value in every row, at the same place.

**The typical error** is a file in which the values have moved: the location stands under "Status". It happens when the heading was added at the end and the value in the middle.

**Without restarting the worker, you get the old file.** The worker still has the old code in memory. Also check that you are not opening an earlier download.

```python
import csv, io

text = io.StringIO()
writer = csv.writer(text)
writer.writerow(["Item", "Location", "Status"])           # Location is new
for b in Booking.query.all():
    writer.writerow([b.item.name, b.item.location, b.status])
print(text.getvalue().splitlines()[0])
```

### 282
Change the priority of a background task.
> If a queue is full, an urgent job waits behind a hundred unimportant ones. The clearest solution is a second line, as at the airport: one queue for urgent jobs with its own worker. Priorities within one queue exist too, but with Redis they are limited and need extra settings.

**In simple words:** an express checkout in the supermarket. The urgent customers have their own queue, and nobody with a full trolley blocks them.

**Why is a simple priority number not enough?** The worker takes several jobs in advance. An urgent job that arrives later has to wait for those. With separate queues this doesn't happen.

**Does this project need it?** Hardly. But an example helps: a password email should arrive at once, while the monthly report can wait.

```python
@celery.task
def urgent_job():
    return "done"

urgent_job.apply_async(queue="urgent")
```
```bash
celery -A tasks.celery worker -Q urgent,celery --loglevel=info
```
W: If no worker listens to `urgent`, the task waits forever. `celery` is the name of the default queue.

### 399
Make new bookings wait for approval by the admin. ~change
> Until now a booking was a yes or no at once. Now there is a state in between: Pending. So you need a new value for the status, a list for the admin, and two ways out of it. The tricky question is when a place is taken. Time passes between the booking and the approval, so check again at the approval.

```python
@app.route("/api/admin/bookings/pending")
@role_required("admin")
def pending_bookings():
    rows = Booking.query.filter_by(status="Pending").all()
    return jsonify([{"id": b.id, "user": b.user.name, "item": b.item.name} for b in rows])

@app.route("/api/admin/bookings/<int:booking_id>", methods=["PATCH"])
@role_required("admin")
def decide_booking(booking_id):
    booking = db.get_or_404(Booking, booking_id)
    decision = (request.get_json(silent=True) or {}).get("status")
    if decision not in ("Booked", "Rejected"):
        return jsonify(message="status must be Booked or Rejected"), 400
    if booking.status != "Pending":
        return jsonify(message="This was already decided"), 409
    if decision == "Booked":
        taken = Booking.query.filter_by(item_id=booking.item_id, status="Booked").count()
        if taken >= booking.item.capacity:
            return jsonify(message="No places left"), 409
    booking.status = decision
    db.session.commit()
    return jsonify(id=booking.id, status=booking.status)
```

**In simple words:** the booking used to be a ticket machine. Now it is a letter box, and somebody has to read the letters.

**This is a large live task.** You don't have to finish everything. Say the four parts first, and then start with the first one:

1. The status when booking
2. The admin's list
3. The two buttons with their route
4. The user's view

**What else depends on the status?** Reminders and reports count only "Booked", so pending ones are left out. And the check for duplicates should look for Pending as well, or a user could send ten requests for the same item.

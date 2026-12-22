# Demonstrate and explain your project | The demo opens almost every viva. Make it smooth. | Demo and live coding
@lesson
**The demo is the most important part of the MAD2 viva.** It is also the only part you can prepare completely.

**Prepare the data the day before.** An empty app looks broken. Have at least:

- 1 admin, 3 users (one of them blocked), and 2 staff if your project has them
- 5 main records with different statuses, one with only 1 place left, one starting **tomorrow** for the reminder
- Some bookings from **last month**, so the report has numbers

**Tell one story instead of clicking randomly:**

1. One sentence: what the app does and who uses it.
2. **Admin:** log in, show the counts, create a record, assign staff.
3. **Staff:** open it for booking.
4. **User:** register, search, book it, see it in the history.
5. **Rules:** book the same thing again and show the refusal. Try a full one.
6. **Background jobs:** start the CSV export and open the file. Send the reminder and show the inbox.
7. **Cache:** call a list twice and show the difference.
8. **Admin:** refresh, and the count has gone up.

**Tip:** use one normal window and one private window, so that you can be admin and user at the same time. Tabs of the same window share localStorage, so a second login there replaces the first.

**For every screen, be ready for "Show me the code for this."** Know the component, the route and the model behind each button.
@end

## Opening
### 3
Introduce yourself and your project.
> Somebody who doesn't know your project needs a picture before the details. What is the problem, who uses the app, and what is the most important thing they do with it? Then everything that you show later has a place. The tools come last and with their purpose: Celery isn't interesting in itself, but "it sends the reminders" is.

**In simple words:** it is the trailer, not the film. After thirty seconds, the examiner should know what the app does and who uses it.

**A good order:** name, problem, roles, main action, technology. Then stop, and start the demo.

**What makes it weak:** starting with a list of tools ("I used Flask, Vue, SQLite, Redis…") before saying what the app is for, or reading it from a sheet.

**Practise it aloud five times.** The first minute decides how nervous you feel for the rest. If this part runs by itself, you have a calm start.

Fill the blanks and keep it under 30 seconds. Two filled examples:

- **Exams:** "The admin creates exam slots, examiners run them, and students register and see their results."
- **Parking:** "The admin manages lots and sees how full they are, and users reserve and release spots."
W: Only mention features that work. The next request will be to show them.

### 1 15
Give a complete demo of your application. ~demo
> A list of pages is quickly forgotten, but a story stays. So follow one thing through its whole life: somebody creates it, somebody finds it and books it, and the first person sees the result. On the way, you pass all important features in their natural order. The background jobs are the end of the story.

**The examiner may stop you at any time.** The demo can take 20 minutes, or only two features, or be skipped for code. So show the most important parts first: login, the main action, the background jobs.

**Prepare the data beforehand.** One record that is open, one that is full, one that has ended, one blocked user. Typing test data during the viva costs time and leads to mistakes.

**Use two browser windows,** a normal one for the admin and a private one for the user. You don't have to log out and in again, and you can show how a change by the admin reaches the user.

**Say more than "and this is the page".** Better: "Only the admin sees this button. The API checks it too." If you explain the technology during the demo, fewer questions are left for later.

Use the script in this chapter's lesson. After each important action, **show the proof**: the new row, the changed count, the JSON in the Network tab, or the email.

Say what is happening while the page changes: "The page didn't reload. Vue changed the list after the API answered."
W: Practise on the exact zip you submitted, not on your newer working copy.

### 9
Compare the dashboards of two roles. ~demo
> A dashboard answers the question "what do I need to know and do?" For the admin, that is everything: numbers, users, approvals. For a user, it is the offers and their own bookings. If you compare two roles, look not only at what they see, but also at which line in the API makes sure that it stays like this.

**In simple words:** the same building looks different for the manager, the staff and a visitor.

**Where does the difference come from?** Be ready to show it in three places: the role in the database, the route guard in Vue, and the role check in Flask.

**A typical follow-up:** "Can two items be given to the same staff member?" or "Can the staff see items that aren't theirs?" Try these cases once before the viva, so that you know the answer and don't discover it live.

| Action | Admin | Staff | User |
|---|---|---|---|
| Create or delete the main records | Yes | No | No |
| Block accounts | Yes | No | No |
| Update a record | Yes | Assigned ones | No |
| Book or apply | No | No | Yes |
| See bookings | All | For assigned ones | Own only |

Make this table for your own project, and be ready to prove one "No" with Postman.

## Features
### 5
Demonstrate registration, login and logout. ~demo
> Registration, login and logout are the easy part when everything goes well. You learn more from what goes wrong: a wrong password, an email that already exists, or the address of the dashboard after logging out. A good app has a friendly and clear answer in each of these cases.

**Test it with a completely new user.** Your test account always works. A new registration sometimes shows an error that you haven't seen for weeks.

**What you can point to, while it runs:**

- After registration: the new row, with a password hash and not the password
- After login: the token in the browser's storage
- After logout: the token is gone, and the dashboard's address leads back to login

**"How do login and registration share one page?"** Some projects do that. The answer is a value such as `showRegister` in `data`. The link switches it, and `v-if` shows one form or the other. The address doesn't change.

Keep the Network tab open and point out the login response with the token.

### 7
Demonstrate search and filters. ~demo
> A search gets more precise with each condition: first the name, then also the place. The interesting cases are at the edges. What if nothing fits? Then there should be a sentence and not an empty page. And what if everything is cleared? Then everything should be there again.

**In simple words:** show that it finds something, that it finds nothing, and that it returns to everything.

**The live tasks that grow out of this:** "add a filter for the date", "search by location as well", "when I type *hello*, show *Welcome to the viva*". So know exactly where your search word is stored and where the filtering happens. The last one needs only one line in the template: `<p v-if="search === 'hello'">Welcome to the viva</p>`.

**Say something about speed:** "While the user types, I filter the loaded list, so there is no request for every letter. For a big database, I would send the word to the API after a short pause."

Be ready to say where the filtering happens: in Vue on a list that is already loaded, or in the database through the API. For large lists, the database is better.

### 13 14 22
Show how the admin approves, blocks and restores users. ~demo
> Approving, blocking and restoring are changes of one status. The work is done by the places that look at this status: the login refuses, and so does every request with an old token. Because nothing was deleted, everything can be undone, and the past stays complete.

**In simple words:** blocking is taking back the key. The person and their history still exist, but the door stays closed.

**Block or delete?** Say why you block: bookings point to this user. If the row disappeared, the history would have holes.

**A typical live task:** "Show me all blocked staff", as a query, as a route, or as a list on the page. The page in chapter 24 has exactly this example.

**Test it with an open session.** Log in as the user in a private window, block them in the other, and click something as the user. If it still works, your check only runs at login.

F: The user was logged in when you blocked them. What happens? (Your role check also reads `is_active`, so the next request gets a 403.)

### 2 4 6 8 12 19 20 24
Demonstrate your app's main workflow from start to finish. ~demo
> A workflow is the path of a record through different hands. At each station, ask three things: who acts, what changes in the database, and who may see it now? If you can answer that for each station, you know your app better than if you know all of its pages.

**Practise the path until you don't have to think.** Many failed demos had working code, but the student chose a record whose date had passed, or forgot to open the booking.

**Write down your path with names:** "Login as admin → create 'Trek A' for next week → assign Meera → log in as Meera → open it → log in as Asha → book." Keep this note next to you.

**Know the rule behind every step.** "Why can't I book this one?" "Because its status is Pending, and only Open can be booked." If you can point to the line in the code, even better.

Find your project and check that you can show every step:

| Project | The path to show |
|---|---|
| Exams | Create a slot → assign an examiner → student registers → result recorded → history |
| Trekking | Create a trek → assign staff → staff open it → user books → completed |
| Hospital | Add a doctor → set availability → patient books → treatment recorded → history |
| Placement | Company registers → approved → drive created → student applies → shortlisted → selected |
| Parking | Create a lot → user reserves a spot → occupied → released → cost shown |
| Quiz | Create a quiz and questions → student attempts → score saved → summary |
| Tickets | Create a show → user books → seats go down → booking shown |

Then show one refusal: a duplicate, a full record, or a wrong role.

### 23
How do you stop a duplicate category or name? ~demo
> "Yoga" and "yoga " are the same for people and different for a computer. So before comparing, you bring both into the same form: without spaces at the ends and in small letters. Then the API looks for an existing one. The unique rule in the database is there for the case that two requests arrive at the same time.

**In simple words:** two folders with the same label on one shelf. Sooner or later, something is put into the wrong one.

**Why compare in small letters?** For the database, "Music", "music" and "MUSIC " are three different texts. For people, they are the same.

**"What error happens if you insert a duplicate into a unique column?"** An `IntegrityError`, with the text "UNIQUE constraint failed". You catch it, roll back, and return 409.

```python
def name_taken(name):
    return Item.query.filter(db.func.lower(Item.name) == name.strip().lower()).first() is not None

print(name_taken("  MUSIC night "))      # True
```

### 25
How do you calculate the places left?
> You could store the number of free places and change it with every booking. But if one place in the code forgets it, the number is wrong from then on. So it is safer to calculate it anew: capacity minus active bookings. Cancelled ones don't count, and therefore their places become free without any extra code.

**In simple words:** you don't write the number of free chairs on the wall. You count the people and subtract.

**Stored or counted?** Many projects store `available_slots` and reduce it with every booking. That also works, but then every action must adjust it: booking minus one, cancelling plus one, changing the capacity too. If you do it this way, show all these places.

**A question to check your own code:** the admin reduces the capacity from 20 to 5, and 10 people have already booked. What does the page show? With `max(..., 0)` it shows 0 and not −5.

```python
def places_left(item):
    booked = Booking.query.filter_by(item_id=item.id, status="Booked").count()
    return max(item.capacity - booked, 0)
```

### 11
Who can see and apply to a record? What changes after selection?
> Not everybody may see everything at every time. Before selection, a user sees the offer. After it, they also see where and when to come. The decision must be made in the API: a field that isn't sent can't be found. If the page only hides it, it is still in the answer.

**In simple words:** everybody can read the advertisement for a job. Only the person who was chosen gets the contract.

**Two separate checks:** "may I see it?" and "may I apply for it?" A closed record can still be visible in the history, although nobody can apply any more.

**Where is it decided?** In the API, which leaves out the fields that a user mustn't see. If Flask sends everything and Vue only hides it, anyone can read it in the Network tab. Check this in your own project before the viva.

T: In a placement app: eligible students see an approved drive, and only a selected student sees the offer letter.

## Explaining your code
### 347 355
Show me the code behind this feature and explain it. ~demo
> A feature is a chain through the whole app: button, method, API call, route, query, and back. Begin at the button, because you can see it, and follow the names. At each station, ask what comes in and what goes out. After a few features you notice that they are all built in the same way.

**In simple words:** don't read the code aloud. Tell what it is for. "This checks if there is a place left" is an explanation. "If active count greater or equal capacity" is reading.

**Examiners open files at random.** You may have to go through nearly every file, or explain one single line, such as what sends the POST request. So look through every file once, also the small ones: `main.js`, the config, the decorators.

**If you find a line that you don't understand,** you have two choices before you submit: learn it or remove it. In the viva, it is too late for both.

**A good exercise: remove a few lines from your own `main.js` and fill them in again.** If you know what each line is for, that is easy. If you have only seen it working, it isn't.

Use the same four words for any function:

1. **Input:** where do the values come from?
2. **Decisions:** what does each `if` protect against?
3. **Change:** what is saved?
4. **Output:** what is returned, and who uses it?

Practise on your three largest functions. If a line has no purpose that you can explain, remove it before you submit.

### 361 362
How is this amount or total calculated?
> An amount that a user has to pay must not be calculated in their browser, because they can change it there. So the server does it from its own stored values. If you want to understand a formula, take simple numbers, calculate by hand, and look especially at the borders: exactly one hour, nothing at all.

**In simple words:** a bill should show how the total was made. If you can calculate one example by hand and the page shows the same number, you have proved it.

**Prepare one example with easy numbers,** such as 2 hours at 40 rupees. Say it aloud, and then show it in the app.

**Why not calculate in Vue?** Vue may show an estimate. But if the page sends the price to the server, a user can change it to 1 rupee. The server must calculate it again from its own data.

**Money and decimals:** `0.1 + 0.2` gives `0.30000000000000004` in both Python and JavaScript. For real money, store whole paise, or use a decimal type.

```python
import math

def parking_cost(minutes, rate_per_hour):
    hours = max(math.ceil(minutes / 60), 1)      # part of an hour counts as a full hour
    return hours * rate_per_hour

print(parking_cost(60, 40), parking_cost(61, 40), parking_cost(5, 40))   # 40 80 40
```
For a total or profit, use the same method: "revenue is the sum of the prices, minus the costs, for completed bookings only".
F: The price changes tomorrow. Do old bookings change? (They shouldn't. Save the price in the booking.)

### 363
Explain a chart in your app, from the database to the screen.
> A chart is the end of a small journey. The database counts in groups, the API sends two lists (names and numbers), and Chart.js draws them. The library needs a real place on the page, so it can start only in `mounted`. The kind of chart depends on the question: comparing, development or shares.

**In simple words:** a chart is only a drawing of a small table. First make the table, then draw it.

**Follow the numbers:** the query gives `[("Open", 3), ("Closed", 1)]`. The API splits it into labels and values. Chart.js draws one bar for each.

**Why `unmounted`?** If you leave the page and come back, a new chart would be drawn on top of the old one. `destroy()` removes it, and you avoid the error "Canvas is already in use".

**A question to be ready for:** "Is this chart live?" No. It shows the data from the moment when the page was opened. After a new booking, you have to load it again.

```python
@app.route("/api/admin/chart")
@role_required("admin")
def chart_data():
    rows = db.session.query(Item.status, db.func.count(Item.id)).group_by(Item.status).all()
    return jsonify(labels=[status for status, _ in rows], values=[count for _, count in rows])
```
```vue
<template><canvas ref="chart"></canvas></template>

<script>
import Chart from "chart.js/auto";
import { api } from "../api";

export default {
  async mounted() {
    const { labels, values } = await api("/admin/chart");
    this.chart = new Chart(this.$refs.chart, {
      type: "bar",
      data: { labels, datasets: [{ label: "Items", data: values }] },
    });
  },
  unmounted() { this.chart?.destroy(); },
};
</script>
```

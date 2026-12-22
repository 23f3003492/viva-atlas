# How the project and viva work | What you build, in what order, and how you are marked. | Start here
@lesson
**The project in one line.** You build a web app again, but this time as two programs that talk to each other: a **Vue** frontend and a **Flask** API. **Redis** makes it faster and **Celery** does the slow work in the background.

**What changes each term, and what does not.** The *story* changes: exams, treks, parking, hospitals, job drives. The *skeleton* stays the same:

- an **admin** who already exists in the database
- one or two **other roles** who log in
- a **main thing** the app is about, often with limited places
- a **record that links a user to that thing**
- a **status** that moves, such as Pending → Open → Closed → Completed
- a **daily reminder**, a **monthly report** and a **CSV export**
- **caching** on the busy lists

**So the answers here don't depend on any one project.** The code uses three neutral names. Swap in your own:

| Your project | `Item`: the main thing | `Booking`: links a user to it | `staff`: a middle role |
|---|---|---|---|
| Exams | Exam slot | Registration | Examiner |
| Trekking | Trek | Booking | Trek staff |
| Parking | Lot or spot | Reservation | none |
| Hospital | Doctor's time | Appointment | Doctor |
| Placement | Drive | Application | Company |

**In the viva, always answer with your own names.** Learn the idea here, then say it with your own tables, routes and components.

### Build it in this order

This is the usual milestone order. The chapters follow it too.

| Step | What you finish | Rough time |
|---|---|---|
| 1 | Private GitHub repository, README, collaborator | 1 day |
| 2 | Models, relationships, admin created by code | 5 to 7 days |
| 3 | Login and roles | 5 days |
| 4 | Admin dashboard | 7 to 9 days |
| 5 | Staff dashboard | 7 days |
| 6 | User dashboard and booking | 7 days |
| 7 | History and status rules | 5 to 6 days |
| 8 | Celery: reminder, report, export | 7 to 8 days |
| 9 | Redis caching | 3 days |

Finish these before you add charts, animations or payment screens. Commit after each step with its own message.

### The two vivas

From recent terms. Rules can change, so check your own term's document.

| | Level 1 | Level 2 |
|---|---|---|
| Marks | 40 | 60 |
| Pass | 20 | 20 |
| Checks | Does it run, does it meet the core features, did you write it | Code changes, depth, course theory |

- Below 20 in Level 1 is a U grade, with no reattempt.
- 20 to 29 in Level 1 is an E grade, and you do not go to Level 2.
- 30 or more in Level 1 makes you eligible for Level 2.
- Below 20 in Level 2 is a D. Scoring 0 or being absent is an E.
- You must have the project running within 10 minutes of the checksum check.

**What to prepare for each level:**

- **Level 1:** your ID, GitHub, the download and the start of the app. Then a demo, some theory and a small coding task.
- **The usual code task** is a route with one filter, such as "all easy ones", and then the Vue part that shows the result. Practise it in an empty Notepad.
- **Level 2:** your files, one by one. You explain what a line is for, and often change the running app.
- **Theory:** authentication and authorization, where the token is stored, CDN or CLI, `v-if` and `v-show`, caching, Celery with Redis, and the CSV export from the click to the file.

**What gets people flagged.** Three things: a complex project with weak basic answers, not being able to write or change simple code, and rude behaviour. A simple app you understand fully is safer than an impressive one you don't.

**How to use this path.** Go chapter by chapter. Read the lesson, then open each question and read the explanation. Afterwards close it and explain it to somebody in your own words. If you get stuck, you know what to read again.
@end

## Plan your preparation
### 370
How do you practise for live coding?
> You can understand every line of your project and still sit in front of an empty file without an idea. Reading and writing are two skills. The second one grows only by doing it: start from nothing, build one small thing (a route, a query, a component), run it, and repair what breaks. After a week, the empty file no longer frightens you.

**Why an empty file?** Reading code and writing code are two different skills. Your own project always looks easy when you read it. In an empty Notepad there are no colours, no suggestions and nothing to copy from, so practise there.

**The most useful things to practise:**

- a login or registration route
- a route that lists records with one condition, such as "difficulty is easy"
- the Vue part that calls that route and shows the result with `v-for`
- a small JavaScript function: a loop, an if–else, or multiplying two numbers
- a model with three or four columns

If you can write these five from memory, you can handle most requests, because the others are small changes to them.

**A useful habit:** write the plan as comments first. "Read the input, check it, query, return JSON." Then fill in the lines. If you run out of time, the examiner still sees that you know the steps.

A 30-minute daily drill:

1. Write a route that returns a list as JSON.
2. Add a filter from the URL.
3. Protect it with login.
4. Fetch it in Vue and show it with `v-for`.
5. Add a button that changes something and updates the list.
6. Break one part on purpose, and find it from the error.

Do it in Notepad sometimes. Some examiners ask for exactly that.

### 369
What do you do when you don't know the answer, or get stuck in a live change?
> Everybody gets stuck. The difference is what happens next. Say what you are trying to do, read the error slowly, and check one thing after the other. This isn't only for the examiner: speaking your thoughts forces you to order them, and very often you find the mistake while you explain it.

**In simple words:** the examiner expects some gaps. What they really judge is whether they can trust you when you say that you know something. One honest "I'm not sure" makes your other answers more believable.

**Three kinds of not knowing, and what to say:**

- **You forgot the word:** describe the idea. "I don't remember the name, but it is the setting that deletes the children with the parent."
- **You never used it:** "I didn't need it here. I used this instead, because…"
- **You don't understand the question:** ask. "Do you mean the check in Vue or the one in Flask?" Asking also gives you time to think.

**Don't go silent.** If you say what you are trying, the examiner can give you a hint or credit for the approach.

Example: "I haven't used WebSockets. I know they keep a connection open in both directions. In my app, the page asks the server again when it needs fresh data."

When stuck in code, narrow it down in this order: browser console → Network tab → Flask terminal → database.
W: Never go silent. Talking through the problem shows understanding even when the code isn't finished.

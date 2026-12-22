# Demonstrate and explain your project | The demo opens almost every viva. Make it smooth. | Demo and live coding
@lesson
**The demo is the most important part of the MAD1 viva.** It is also the only part you can prepare completely.

**Prepare the data the day before.** An empty app looks broken. Have at least:

- 1 admin, 3 users (one of them blocked), and 2 of any middle role (one approved, one waiting)
- 5 main records with different statuses, one of them with only 1 place left
- A few linking records, such as bookings or attempts, in different states

**Tell one story instead of clicking randomly.** A 5-minute script:

1. One sentence: what the app does and who uses it.
2. **Admin:** log in, show the counts, create one main record.
3. **Middle role,** if you have one: register, show they can't enter before approval, approve them, assign the record.
4. **User:** register, search for that record, act on it (book, apply, reserve or attempt), and show it in their history.
5. **Rules:** try the same action again and show the refusal. Try a full or closed one.
6. **Admin:** refresh, and the count has gone up.

**Tip:** use one normal window and one private window, so that you can be admin and user at the same time without logging out.

**For every screen, be ready for the next question: "Show me the code for this."** Know which file and function is behind each button.
@end

## Opening
### 19
Introduce yourself and your project.
> Someone who hears about your project for the first time needs a frame before the details: what is the problem, who uses the app, and what is the most important thing that they can do? With these three, everything that you show later has a place. Tools come last, because they matter only when the purpose is clear.

**In simple words:** the first 30 seconds set the direction. The examiner will ask about whatever you mention, so mention the things you know best.

**What to leave out:** your whole life story, your marks, and long lists of tools. What to keep: your name, what the app is for, who uses it, and its most important feature.

**Practise it aloud five times.** The start is when you are most nervous. If these sentences come by themselves, your voice settles and the rest is easier.

**If the examiner only says "start",** begin with this, and then ask: "Shall I run the project now?"

Fill the blanks for your own project and keep it under 30 seconds. Two filled examples:

- **Parking:** "It manages parking lots. The admin creates lots and sees how full they are, and users reserve and release spots."
- **Quiz:** "It is a quiz platform. The admin creates subjects, quizzes and questions, and users take quizzes and see their scores."
W: Only mention features that work. The next request will be to show them.

### 20
Give a complete demo of your application. ~demo
> A tour from page to page is hard to follow, because nothing connects the pages. A story is easier: one thing is created, somebody finds it, uses it, and the first person sees the result. On the way, you pass all the important features, and each step explains why the next one is needed.

**In simple words:** don't give a tour of the furniture. Tell a story with a beginning and an end: something is created, someone uses it, and the result is visible.

**Time it.** Aim for 8 to 10 minutes. In many Level 1 vivas, demo and setup took 15 to 20 minutes, and the examiner then moved to code. A long demo of small features uses up that time and leaves a weaker picture.

**Talk about the reason, not only the click.** "I press Book" says nothing. "I press Book, the server checks that there is space, and the count goes from 5 to 4" shows that you know what is behind it.

**Prepare two windows:** a normal one for the admin and a private one for the user. You then don't need to log out and in each time.

Use the script in this chapter's lesson. After each important action, **show the proof**: the new row in a list, the changed count, or the database table.

Include one refusal, such as a duplicate, a full item or a blocked user. It shows that the rules work, and examiners often ask for it anyway.
W: Practise on the exact zip you submitted, not on your newer working copy.

### 17
Show each role's dashboard. What can only the admin do? ~demo
> A role is a view of the same data with different rights. The admin manages everything, a staff member only what belongs to them, and a user sees the offers and their own history. To understand your app, ask for each page: who may see it, and which line of code makes sure of that?

**In simple words:** the same building looks different to a visitor, an employee and the manager, because different doors open for them.

**How to show the difference quickly:**

1. Admin window: point at two things only the admin has.
2. User window: point at what is missing there.
3. Copy an admin URL into the user window. The refusal is the proof.

**Expect the examiner to give the orders.** Many say "create a course", "now approve this person", "now book a place". Let them lead, and explain each step in one sentence while you do it.

| Action | Admin | Staff | User |
|---|---|---|---|
| Create or delete the main records | Yes | No | No |
| Approve or block accounts | Yes | No | No |
| Update a record | Yes | Assigned ones | No |
| Book or apply | No | No | Yes |
| See the bookings | All | For assigned ones | Own only |

Make this table for your own project. The most common follow-up is "prove that a user can't do that", so be ready to paste an admin URL while logged in as a user.

### 394
How did you go from the problem statement to your design?
> A problem statement is a text, and an app has tables and routes. The bridge is to read with three colours: people, things and actions. People become roles, things become tables, and actions become routes. After that you build from the inside out: first the data, then the login, then the features.

**In simple words:** before you cook, you read the whole recipe, list the ingredients, and decide what to do first.

**A small example.** The statement says: "The admin creates items. Users can book an open item."

| Word in the text | Becomes |
|---|---|
| admin, users | Two roles in one User table |
| item, open | An Item table with a status |
| creates | The route `/admin/items/new` |
| can book | A Booking table and the route `/items/5/book` |

**Expect the follow-up "What did you understand from the problem statement?"** The examiner wants to hear your own words, not the text again. Say who has which problem, and how your app solves it, in two sentences.

**Mention one decision that you made yourself,** where the statement left something open. It shows that you thought about it.

### 395
What was the hardest part, and what did you learn?
> A real difficulty has a course: something didn't work, you searched, you found the reason, and since then you do something differently. The last part is the learning. If you go through your own project and look for such moments, you will understand your code better than by reading it once more.

**In simple words:** it is a short detective story. The crime, the clues, the solution, the lesson.

**A filled example:**

"Cancelled bookings still counted as taken places, so an item looked full when it wasn't. I noticed it when I tested with a capacity of 1. The count had no condition on the status. I added it. Since then I test every rule at its limit."

**Good topics:** counting only active records, a circular import, relationships that didn't load, a role check that was missing on one page, the database not changing after a new column.

**Weak topics:** "The CSS was difficult", or "There were no problems." The first is thin, and the second sounds as if somebody else did the work.
F: What would you do differently if you started again? (Name one concrete thing, such as using blueprints from the start or committing more often.)

### 396
Which features did you not implement?
> Almost no project is complete. The useful question is what the missing part would need: a new column, a table, a route, a background job? If you can say that, you have understood the feature, even without having built it.

**In simple words:** a house seller who says "the back door sticks, and here is the price of a new one" is trusted. One who keeps quiet until you try the door isn't.

**Prepare a list before the viva.** Go through the problem statement line by line and mark each feature: works, partly works, missing.

**For each missing one, have one sentence with a plan:** "Editing a slot is missing. It would need a form filled with the current values, a POST route, and a check that nobody has booked it yet."

**If a core feature is missing,** try to understand at least how it would be written. You may be asked to build something small on the spot instead.
W: Don't say "it was working yesterday". If something crashes in the demo, read the error aloud and explain what it means.

## Accounts
### 18
Demonstrate registration, login and logout. ~demo
> These three belong together: registration creates the account, login opens it, and logout closes the session. Whether they really work shows in the failures. What happens with a wrong password, with an email that already exists, or if somebody opens the dashboard's address after logging out? A good app has a clear answer to each.

**In simple words:** show that the door opens for the right key, and also that it stays closed for the wrong one.

**Seven small tests, in one minute:**

1. Register a new user.
2. Register again with the same email → refused.
3. Log in with a wrong password → refused.
4. Log in correctly → the right dashboard.
5. Log out.
6. Press the browser's Back button and click something → login page.
7. Type the dashboard's URL → login page.

**Know the code behind each one.** "Where is this message created?" is a common follow-up. It is the `flash(...)` line in the route, and it is shown by the loop in `base.html`.

Also try, before the viva: an email that already exists, an empty field, and the dashboard URL after logout.

### 14 187
Show how an account gets approved or rejected. ~demo
> Some accounts shouldn't start working at once, for example those of staff. So the account is saved, but with the status "waiting", and the login refuses it. When the admin approves, only this status changes. Nothing is copied or moved. The whole approval is one word in one column.

**In simple words:** it is like a job application. Sending it doesn't make you an employee. Someone has to say yes, and only then does your card open the door.

**The states and who moves them:**

| From | To | Who |
|---|---|---|
| (new) | Pending | The person who registers |
| Pending | Approved | Admin |
| Pending | Rejected | Admin |
| Approved | Blocked | Admin |

**Show all of it once:** register as staff, try to log in (refused, with a clear message), approve as admin, log in again (works).

```python
@app.route("/admin/staff/<int:user_id>/reject", methods=["POST"])
def reject_staff(user_id):
    staff = db.get_or_404(User, user_id)
    staff.is_approved = False
    staff.is_blacklisted = True
    db.session.commit()
    flash(f"{staff.name} was rejected", "info")
    return redirect(url_for("admin_dashboard"))
```
With only True/False you can't tell "waiting" from "rejected". A status column with Pending, Approved and Rejected is cleaner.

### 15 313
Edit a profile and explain how the change is saved. ~demo
> Editing is reading and writing in one page. First the form is filled with the current values. When it comes back, the route loads the same user again, checks the new values, changes the object and commits. The proof that it was saved is in the database, not on the page. So log out, log in again and look.

**In simple words:** take the form from the folder, correct a line, and put it back in the same place. You don't create a second form.

**What often goes wrong:**

- The boxes are empty when the page opens. You forgot `value="{{ user.name }}"`.
- The email is changed to one that already exists. Check for that, but exclude the user's own row.
- Everything looks saved, but it isn't. The commit is missing.
- The user can edit somebody else. The route takes the ID from the URL and doesn't use the session.

```python
@app.route("/profile/edit", methods=["GET", "POST"])
def edit_profile():
    user = db.get_or_404(User, session.get("user_id") or 0)
    if request.method == "POST":
        user.name = request.form.get("name", "").strip() or user.name
        db.session.commit()          # UPDATE user SET name=... WHERE id=...
        return redirect(url_for("edit_profile"))
    return render_template("profile.html", user=user)
```
Prove that it persisted: log out, log in again, and the new name is still there.

## Features
### 13 310
Demonstrate search and explain how it works. ~demo
> A search is a filter that the user builds. The words travel in the address (GET), so a search can be bookmarked. The route begins with "all items" and adds one condition for each box that was filled in. Empty boxes add nothing. And if nothing fits, the page should say so.

**In simple words:** a search is a normal list with one extra condition. Without a word, the condition isn't added, and you see everything.

**Explain the path of one word:**

1. The user types "art". The form uses GET, so the URL becomes `/items?q=art`.
2. The route reads it with `request.args.get("q", "")`.
3. If it isn't empty, a filter is added: `Item.name.ilike("%art%")`.
4. The template shows the rows, or "No items found".

**The most common change** is "make it also search by another field". You add a second condition with `|`, which means OR. There is a separate card for it in *Live coding: fields and rules*.

Show four cases: one match, several matches, no match, and an empty search (which should show everything). Then trace the code: form → `request.args` → query → template. The full query is in *Live coding: queries*.

### 315
Show me the code behind this feature. ~demo
> Every feature has a way in, and it is the address. Look at the URL of the page or the button, search the project for this route, and you stand at the beginning of the code. From there, read in the order in which it runs: what comes in, what is checked, what changes, what goes out.

**In simple words:** the examiner points at the screen and asks "where is this made?" You need to get from what is visible to the lines behind it, without scrolling around.

**An example, from the screen to the code:**

1. The button says "Approve". Hover over it, or inspect it: the form's action is `/admin/users/4/approve`.
2. Search the project for `/approve`.
3. You find `@app.route("/admin/users/<int:user_id>/approve", methods=["POST"])`.
4. Read the function aloud.
5. Search the templates for the function's name, to show where the button is.

**In reverse as well:** the examiner may point at a route and ask "which page uses this?" Search for the name of the function.

The quickest way to find any code:

1. Look at the browser's address bar, or hover over the button to see its URL.
2. Search the project for that path (Ctrl+Shift+F).
3. Explain the function in this order: **what comes in → what is checked → what changes in the database → what goes back.**
W: This is one of the most important requests. Practise it for every core feature.

### 357
What happens if I remove this line? ~demo
> To know what a line is for, imagine that it is gone. Who used its result? Some lines break the start of the app, others only one page, and the most dangerous ones break nothing visible, such as a missing check. This is the best exercise for your own code: pick a line and predict, then try it.

**In simple words:** a doctor who knows what each organ does can say what happens if it stops working. You are being asked for the same about your code.

**A method for any line:**

1. *What does it produce?* A value, a check, or a change.
2. *Who uses that?* Look for the variable below.
3. *What is then missing?* An error, a wrong result, or nothing visible.

**Silent failures are the best examples.** Remove `commit()` and there is no error, but the data is gone. Remove `@login_required` and everything works, for everybody. These show that you understand more than the error messages do.

Lines examiners like to point at:

| Line | If removed |
|---|---|
| `db.session.commit()` | Looks fine, but nothing is saved |
| `methods=["GET", "POST"]` | Submitting the form gives 405 |
| `return` before `redirect(...)` | TypeError: the view returned None |
| `app.secret_key` | Session and flash raise an error |
| `{% endfor %}` | TemplateSyntaxError |
| `with app.app_context():` | "Working outside of application context" |

### 295
Trace a calculation in your project, such as a price or a score. ~demo
> A calculation is hard to follow in the head, but easy with small numbers. Take 2 hours at 50 rupees, work it out on paper, and then see if the program says the same. After that, test the borders: zero hours, a part of an hour, an end before the start.

**In simple words:** do the sum on paper as if you were a customer checking a bill. Then show that the code gets the same number.

**Prepare one example from your project,** with small numbers that you can calculate in your head, and know these answers:

- Is it rounded, and in which direction?
- What is the smallest possible result?
- What happens with a missing value?
- Where is it stored, or is it calculated each time?

**Show the exact line** in which the calculation happens. If it happens in the template, be ready to explain why, because it usually belongs in the route or the model.

A time-based cost is a common example:
```python
import math
from datetime import datetime

def cost(start, end, price_per_hour):
    hours = (end - start).total_seconds() / 3600
    return math.ceil(hours) * price_per_hour

print(cost(datetime(2026, 1, 1, 10, 0), datetime(2026, 1, 1, 12, 30), 20))  # 60
```
10:00 to 12:30 is 2.5 hours, rounded up to 3, times 20 = 60. Be ready to say what happens for zero minutes, or if the end is before the start.
T: The same method works for a quiz score, a consultation fee, or a price multiplied by the number of people.

## Six patterns behind every project
### 7 337
Pattern 1: something with limited places. Go from creating it to booking it. ~demo
> Many apps are the same story with different names: a trek, a class, an event. Something has a limited number of places, and people take them. The heart is one comparison: active bookings against capacity. If you understand that, you can explain creating, booking, "full" and cancelling.

**In simple words:** it is a bus with a fixed number of seats. Everything else in this kind of project is built around that number.

**The story to tell while you demonstrate:** "I create an item with 2 places. I book as the first user, and 1 is left. I book as the second, and it is full. The third user is refused. The first one cancels, and now the third can book." With a capacity of 2, the whole rule is visible in two minutes.

**The usual questions after it:** Where is the capacity check? What if two people click at the same time? Can the admin lower the capacity? Can someone book twice?

**Seen in:** trekking (slots), events, classes, exam centres (seats).

**What to show at each step:**

| Step | Proof |
|---|---|
| Create it and open it | It appears in the user's list only when it is open |
| Book it | The places left go down by one |
| Book again as the same user | Refused |
| Book when full | Refused |
| Cancel | The places left go up by one |

**The rule to explain:** the active bookings must never be more than the capacity.

### 9
Pattern 2: the app assigns a unit. Reserve it, then release it. ~demo
> Here the user doesn't choose the exact thing. They choose the parking lot, and the app finds a free spot. So each spot is a row of its own with a status. Reserving means finding the first free row and marking it as taken. Releasing means calculating the cost and marking it as free again.

**In simple words:** it is a cloakroom with numbered hooks. You don't choose the hook. The attendant takes the first free one, gives you its number, and frees it when you collect your coat.

**What the tables look like:** the group (a lot), its units (spots, one row each with a status), and the reservation (who, which unit, from when until when, at what cost).

**The usual questions:** How do you find the first free unit? (`filter_by(status="Free").first()`.) What if none is free? (`first()` gives None, so check it.) What happens to the units if the admin raises the number from 10 to 15? (Five new rows are added.)

**Seen in:** parking (lots and spots), lockers, hotel rooms, library copies.

**What makes it different:** each unit is its own row with its own status, so "how many are free" is a count of the rows marked free.

**The rules to explain:**

- A unit can have only one active reservation.
- The admin can't delete a group while one of its units is occupied.
- The cost comes from the start and end times saved by the server, not from the page.

### 8
Pattern 3: an appointment with a person. Go from availability to history. ~demo
> What is booked here is a person's time. A place in time can be taken by one person only, so the rule isn't "how many", but "is this moment still free?" First the provider says when they are available. Then the user takes one of these times, and later it becomes part of the history.

**In simple words:** it is a doctor's diary. Each line in the diary is one time, and only one name fits on it.

**The story to tell:** the provider opens Monday 10 to 12, the user sees the free times, books 10:30, and that time disappears for everyone else. The provider marks it as completed and writes a note, and the user reads it in the history.

**The usual questions:** What stops two people from taking 10:30? How do you show only free times? Can the user reschedule? What happens to the appointments if the provider is removed?

**Seen in:** hospital (doctor and patient), salons, tutoring, service requests.

**What makes it different:** a time slot holds exactly **one** person. So provider, date and time together must be unique:

```python norun
__table_args__ = (db.UniqueConstraint("provider_id", "date", "time"),)
```

**The rules to explain:** no double booking, no booking in the past, and only the provider and that user can see the notes.
W: If cancelled appointments stay in the same table, this constraint would block the time from being booked again. Then check in the route for an *active* appointment instead.

### 10
Pattern 4: an application that moves through stages. ~demo
> An application isn't finished when it is sent. It travels through stages: applied, shortlisted, selected or rejected. In the database, this journey is only a status that changes. The interesting rules are who may change it, and from which stage to which.

**In simple words:** it is a parcel with tracking. It moves through fixed stations, everyone can see where it is, and it can't jump back to the start.

**The story to tell:** the organisation creates an opening, the admin approves it, a student applies, the organisation shortlists and then selects, and at each step the student's page shows the new status.

**The usual questions:** Where is the list of allowed statuses? Can someone apply after the deadline? Can they apply twice? How does the organisation see only its own applicants?

**Seen in:** placement (company, drive, application), admissions, sponsorship, loans.

**What makes it different:** usually there is no limit on applicants, but there is a deadline and an eligibility rule. The status is the main feature.

**The rules to explain:**

- One application per user per opening.
- Only allowed moves: Applied → Shortlisted → Selected or Rejected. A rejected one should not jump to selected by accident.
- An organisation sees only its own applicants.

### 6 5
Pattern 5: an activity that ends with a result. ~demo
> First somebody takes part, and later there is a result, such as marks. To whom does the result belong? Not to the student alone, because they take many exams. Not to the exam alone, because many students take it. It belongs to the pair, and so to the registration that connects them.

**In simple words:** an exam has a timetable and a hall, but in the end it is about the mark sheet. The mark belongs to one student in one exam.

**The story to tell:** the admin creates the exam, a student registers for it, the examiner enters the marks afterwards, and the student sees them. Show also that marks can't be entered for somebody who didn't register.

**The usual questions:** Can marks be higher than the maximum? Who may change them afterwards? When does the "evaluate" button appear? How do you list everyone above 80?

**Seen in:** exams (marks), competitions (ranks), courses (grades), completed bookings (reviews).

**What makes it different:** marks need both a student *and* an exam, so they go in the linking table, or in a Result table that points to it.

**The rules to explain:** results only for people who registered, marks between 0 and the maximum, only the assigned person can enter them, and users see only their own.

### 11
Pattern 6: a quiz. Create it, take it and see the score. ~demo
> A quiz has three layers: the quiz contains questions, and each question contains options, one of them correct. When a user sends the answers, the server compares them. The correct options must never be sent to the browser before that, or everybody could read them there.

**In simple words:** a teacher gives out question papers, collects the answers, and marks them with a key that students never see.

**The story to tell:** the admin creates a subject, a quiz and three questions. A user answers two correctly and one wrongly, and gets 2 out of 3. Work it out aloud before you submit, so the result proves your code.

**The usual questions:** Where are the correct answers stored, and can the user see them in the page source? What if the user leaves a question empty? Can the quiz be taken again? What happens when the time is over?

**Tables:** Subject → Chapter → Quiz → Question, and a Score row that links a user to a quiz.

**The rules to explain:**

- Scoring happens on the server, and the correct answers are not sent to the page.
- A time limit must also be checked on the server, because the page's timer can be changed.
- Decide whether a user can retake a quiz, and which score counts.

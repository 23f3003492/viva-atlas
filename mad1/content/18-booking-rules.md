# Business rules and edge cases | The heart of every MAD1 project, whatever the theme. | Login, security and APIs
@lesson
**A business rule is a condition your app must never break.** "No more bookings than places" is one. "One application per student" and "one attempt per quiz" are others.

Whether the user is booking, reserving, applying or attempting, the route asks the same questions:

1. Is the user logged in and allowed?
2. Does the thing exist?
3. Is it **open**?
4. Has this user **already booked** it?
5. Is there still **space**, or is the deadline still ahead?
6. Only then: save the booking.

Written in code:

```python
@app.route("/items/<int:item_id>/book", methods=["POST"])
def book(item_id):
    user = db.session.get(User, session.get("user_id") or 0)
    if user is None:
        return redirect(url_for("login"))
    item = db.get_or_404(Item, item_id)
    if item.status != "Open":
        flash("This item is not open for booking", "warning")
    elif Booking.query.filter_by(user_id=user.id, item_id=item.id, status="Booked").first():
        flash("You have already booked this item", "warning")
    elif Booking.query.filter_by(item_id=item.id, status="Booked").count() >= item.capacity:
        flash("This item is full", "danger")
    else:
        db.session.add(Booking(user_id=user.id, item_id=item.id))
        db.session.commit()
        flash("Item booked!", "success")
    return redirect(url_for("items"))
```

**Two ways to track free places.** Either *store* a number and reduce it on each booking, or *count* the active bookings and compare with the total. Counting can't go out of step. Storing is quicker to read but must be updated on every booking **and** every cancellation. Know which one you used.

**Edge cases are where marks are won.** What if the last place is taken by two people at once? What if the capacity is reduced from 20 to 5 when 12 are booked? What if a user is blacklisted after booking? You don't need to handle everything, but have an answer.
@end

## Capacity
### 314
Show your booking logic and explain each check. ~demo
> A booking is only allowed if several things are true, and the order is like a series of doors. Logged in? Does the item exist? Is it open? Not booked already? Still space? If one door is closed, you stop there and say why. Only behind the last one is anything saved.

```drawing
booking-checks
```

**In simple words:** a booking route is a bouncer with a checklist. You get in only if every line is ticked, and you are told which line failed.

**What each check protects:**

1. **Logged in?** Otherwise, whose booking is it?
2. **Does the item exist?** Someone can type any number in the URL.
3. **Is it open?** Closed things shouldn't be booked.
4. **Already booked?** One person, one place.
5. **Is there space?** This is the line that prevents overbooking.

**"Show me the exact line that prevents overbooking"** is one of the most important requests. Know its line number in your own file. Be ready for the next question: "what happens if I change `>=` to `>`?" One extra person gets in.

Read your code in this order and give one reason per check. The full example is in this chapter's lesson.

Order matters: look the item up before reading its status, or you get an error on None.
F: What happens if you delete the capacity check? (More people can book than there are places.) | Which of these checks also exist in the template? (Perhaps a hidden button, but only the route protects the data.)

### 184
Add a check so nobody can book something that is full. ~code
> "Full" means that the number of active bookings has reached the capacity. So you count them just before saving and compare. The sign matters: with a capacity of 10, the tenth person may come in, so you refuse from 10 existing bookings on (>=). Cancelled ones don't take a place and aren't counted.

**In simple words:** before you sell a ticket, count the tickets already sold. If that number has reached the number of seats, stop.

**Why `>=` and not `==`?** Suppose the capacity was lowered from 10 to 5 while 7 were booked. With `==`, 7 isn't 5, so the check passes and sales continue. `>=` still says "full".

**Where to put it:** after you have the item, and just before `db.session.add`. If it stands earlier, more time passes between counting and saving, and somebody else can take the place.

```python
def places_left(item):
    booked = Booking.query.filter_by(item_id=item.id, status="Booked").count()
    return item.capacity - booked

item = db.session.get(Item, 1)
if places_left(item) <= 0:
    print("Full")
else:
    print("You can book")
```
Test with an item of 1 place: the first booking works, the second is refused. Cancel the first, and it should work again.
W: Count only `status="Booked"`. Counting cancelled ones makes an item look full forever.

### 332
What should the page show when the last place is taken?
> If something is full, people should see that and not wonder where it went. So it stays in the list, with a label and without a working button. But a page can be old: it was opened while there was still space. So the server decides again when the click arrives.

**In simple words:** a cinema doesn't remove a film from the board when it is sold out. It writes "Sold out" beside it. People then know that they didn't look in the wrong place.

**Two screens to think about:**

- The person who opens the page now sees "Full".
- The person who opened it five minutes ago still sees the button. They press it, and the server must answer with a message.

**A small addition that looks good:** show how many places are left when there are few, such as "2 left".

```html
{% if left > 0 %}
  <button class="btn btn-success">Book ({{ left }} left)</button>
{% else %}
  <button class="btn btn-secondary" disabled>Full</button>
{% endif %}
```

### 298 1 4
Two users book the last place at the same moment. What happens? ~demo
> Between "is there space?" and "save it" lies a tiny moment. If two people ask in the same moment, both hear yes, and both are saved. This is called a race condition. Checking more carefully doesn't help. The check and the change must become one single step that the database does for one person after the other.

```drawing
race
```

**In simple words:** two people see one last cake on the shelf. Both look, both see it, both reach out. Looking and taking are two separate moments, and that gap is the problem.

**The same thing on a timeline:**

| Time | User A | User B |
|---|---|---|
| 1 | Counts: 9 of 10 | |
| 2 | | Counts: 9 of 10 |
| 3 | Saves: 10 | |
| 4 | | Saves: 11 |

Each user's check was correct at that moment. Together they broke the rule.

**Three ways to close the gap:**

1. One atomic update, as shown below.
2. Lock the item's row while you check and save. PostgreSQL and MySQL support this.
3. A unique rule in the database, if places have numbers: two people can't hold seat 10.

With a stored counter of free places, let the database do both at once:

```sql norun
UPDATE item SET available = available - 1 WHERE id = 1 AND available > 0;
```
If it changed 1 row, you got the place. If it changed 0 rows, the item is full. The database runs these updates one at a time, so only one user can win.

**To demo the normal case:** set the capacity to 1, log in as two users in two browsers, and book from both. The second should see "full".
W: Be honest if you only have the simple count check: "This works for normal use. For exact simultaneous requests I would use an atomic update."

## Changes over time
### 16
What happens when a booking is cancelled? ~demo
> You could delete the booking, but then nobody would know that it ever existed. It is better to change its status to "Cancelled". The history stays complete, and the place becomes free by itself, because only active bookings are counted. Before that, make sure that it is really this user's booking.

**In simple words:** when you cancel a train ticket, the railway doesn't pretend that you never bought it. The record stays, marked as cancelled, and the seat can be sold again.

**The checks before cancelling:**

- Does the booking exist?
- Is it *this* user's booking? Otherwise anyone could cancel for others.
- Is it still active? A completed one shouldn't be cancelled.
- Is there a time limit, such as "not in the last 24 hours"?

**Show the whole effect:** note the places left, cancel, and show that the number went up by one and that the booking is in the history as Cancelled.

```python
@app.route("/bookings/<int:booking_id>/cancel", methods=["POST"])
def cancel(booking_id):
    booking = db.get_or_404(Booking, booking_id)
    if booking.user_id != session.get("user_id"):
        abort(403)                       # not your booking
    booking.status = "Cancelled"
    db.session.commit()
    flash("Booking cancelled", "info")
    return redirect(url_for("items"))
```
If you store available places as a number, you must also add 1 back here.

### 257
A record is edited after people have booked it. What happens to the bookings?
> A booking doesn't contain a copy of the item. It only points to it with its ID. So a new title or time is visible in all bookings at once. This is usually what you want. It becomes dangerous if the new capacity is smaller than the number of people who have already booked.

**In simple words:** a class moves to another room. The students are still in the class, and their timetable shows the new room, because it points to the class and doesn't contain a copy of the room number.

**Go through the possible edits one by one:**

- **The name or place changes:** everyone sees the new value. Usually fine.
- **The date changes:** technically fine, but users should be told.
- **The capacity goes down:** check against the number already booked.
- **The price changes:** old bookings should keep the old price, so copy it into the booking.
- **It is deleted:** refuse while bookings exist, or mark it as closed.

**A common question is "should the admin be allowed to do this at all?"** The problem statement often doesn't say. Choose a rule, explain why, and show the check.

```python
def can_set_capacity(item, new_total):
    booked = Booking.query.filter_by(item_id=item.id, status="Booked").count()
    return new_total >= booked
```
If the status becomes Closed, existing bookings remain and only new ones are refused.

If something must **not** change for old bookings, such as the price paid, store a copy of it in the booking.

### 12
What happens when a user is blocked or blacklisted? ~demo
> Blocking is a mark on the account, nothing more. It works only if somebody looks at it. The login has to look, so that the person can't come in. But what if they are already inside? Then each request must look as well. The old bookings stay, because the past doesn't change.

**In simple words:** a library cancels someone's card. They can't borrow any more, but the list of books they borrowed last year stays in the register.

**Check it in two places:**

1. **At login:** a blocked user can't start.
2. **On each request:** a user who was already inside is stopped at the next click.

**What about their open bookings?** Have an answer. Either they stay, or you cancel them so that the places become free. Both are reasonable if you say why.

**Test the other direction too.** Unblock them and log in again. If this fails, your flag is probably saved as text or checked in the wrong way.

Show it: blacklist a user as admin, try to log in as them, then restore them and try again.
W: If you check the blacklist only at login, a user who is already logged in continues normally. Checking it in the decorator or in `before_request` closes that gap.

### 392
How would you let a user reschedule a booking? ~code
> Moving a booking looks like one step, but contains two questions: may this user let go of the old place, and may they have the new one? For the new one, all rules of a normal booking apply. If everything is fine, only the link to the item changes, and the old place is free in the same moment.

**In simple words:** changing your train. You don't cancel first and then hope for a seat. You find a free seat on the new train, and only then give up the old one.

```python
@app.route("/bookings/<int:booking_id>/move", methods=["POST"])
def move_booking(booking_id):
    booking = db.get_or_404(Booking, booking_id)
    if booking.user_id != session.get("user_id"):
        abort(403)
    new_item = db.session.get(Item, request.form.get("item_id", type=int) or 0)
    if booking.status != "Booked" or new_item is None or new_item.status != "Open":
        flash("This change isn't possible", "warning")
    elif Booking.query.filter_by(user_id=booking.user_id, item_id=new_item.id, status="Booked").first():
        flash("You already have this one", "warning")
    elif Booking.query.filter_by(item_id=new_item.id, status="Booked").count() >= new_item.capacity:
        flash("The new one is full", "danger")
    else:
        booking.item_id = new_item.id
        db.session.commit()
        flash("Booking moved", "success")
    return redirect(url_for("my_bookings"))
```

**Why is this better than cancel plus book?** With two steps, the second can fail after the first has succeeded, and the user has nothing. Here it is one commit.

**More rules you can mention:** no change in the last 24 hours, no change after the result was entered, and a limit on how often.

It can also be a question about logic: "What is the workflow, and which checks do you need?" So be able to say the checks without the code.

## Edge cases and limits
### 301
Describe an edge case in your app and how you handle it.
> An edge case is a situation at the border of what you expected: an empty list, exactly the last place, the same page open in two tabs. In normal use everything works, and exactly there it breaks. You find them by asking at each step: what if there is none, what if it is the last, what if it happens twice?

**In simple words:** an edge case is what happens at the border: zero, one too many, the last second, the empty list, the second click. Normal use hides these; examiners look for them.

**How to find yours in ten minutes.** For each form and button, ask:

- What if it is empty?
- What if it is zero, or negative?
- What if it is done twice?
- What if someone else does it?
- What if it is done too late?

**A typical question: "What happens if the maximum capacity is 0?"** With a check like `count >= capacity`, 0 >= 0 is true, so the item is full from the start. That is safe, but strange, so the form should ask for at least 1.

Prepare two or three from this list and test them before the viva:

| Situation | Good behaviour |
|---|---|
| Same user books twice | Refused |
| Item closed while the page is open | Refused by the server |
| Staff opens another staff member's item | 403 |
| Capacity set to a negative number | Validation error |
| Deleting an item with bookings | Blocked, or history kept |
| Search finds nothing | "No items found" message |

### 300
What is one limitation of your project?
> Every project is a compromise, and knowing where it ends is a sign of understanding. SQLite, for example, lets only one write happen at a time. That is no problem for ten users, but it would be for ten thousand. A limitation is worth something when you also know what would have to change.

**In simple words:** a limitation isn't a confession. It shows that you know where your app would break, and what you would do next.

**A good answer has three parts:** what it is, when it would matter, and how you would fix it.

**Two filled examples:**

- "There is no pagination. With hundreds of records the list gets long. I'd add `paginate()` to the query and page links to the template."
- "Two exactly simultaneous bookings could overbook. I'd change the check to one atomic update."

**Choose one you can explain in depth,** because the next question will be about it. Avoid naming a core feature that is missing, unless you are asked directly.

Choose a real limitation and give the improvement with it. Others you can use: no email notifications, no pagination, tables must be recreated when a model changes, no automated tests.
W: "There are no limitations" is the one wrong answer.

### 393
What happens if the capacity is set to 0? ~demo
> Follow the number through the code. The check says: refuse if the bookings have reached the capacity. With 0 bookings and a capacity of 0, that is already true, so the item is full before anyone comes. Nothing breaks, but it makes no sense. So such a value should be refused when it is entered.

**In simple words:** a bus with no seats. Nobody gets hurt, but why is it on the road?

**Follow the numbers through your own code:**

- `count >= capacity` → `0 >= 0` → True → full. Good.
- `if capacity:` → 0 counts as False in Python. If you use this to test whether the field was filled, 0 is treated as "empty".
- `booked / capacity * 100` for a percentage → ZeroDivisionError, and the page shows a 500.

The last one is the real danger, and it often hides in a dashboard.

**Test the relatives of this question as well:** a negative number, an extremely large one, text instead of a number, and lowering the capacity below the number of existing bookings.

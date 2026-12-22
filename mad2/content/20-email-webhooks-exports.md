# Reminders, reports and exports | The three background jobs every project asks for. | Redis and Celery
@lesson
**Almost every MAD2 project asks for the same three jobs:**

| Job | Starts | Steps |
|---|---|---|
| **Daily reminder** | Beat, each evening | Find who needs it → write the message → send |
| **Monthly report** | Beat, on the 1st | Work out last month → count → fill an HTML page → email it |
| **CSV export** | The user's click | Queue the job → write the file → tell the user → download |

**Sending an email needs an SMTP server.** While developing, use a **test inbox** such as MailHog or Mailtrap. It catches every email, so nothing goes to real people.

```python
import smtplib
from email.message import EmailMessage

def send_email(to, subject, html):
    message = EmailMessage()
    message["From"] = "noreply@example.com"
    message["To"] = to
    message["Subject"] = subject
    message.set_content("Please open this email in an HTML reader.")
    message.add_alternative(html, subtype="html")
    with smtplib.SMTP("localhost", 1025) as server:      # MailHog
        server.send_message(message)
```

**A webhook is the other way to notify:** instead of an email, your app sends a small JSON message to a URL, for example of a Google Chat space.

**For the viva:** don't wait for 6 pm. Have a way to start each job now, and keep an older email open in case sending fails.
@end

## Webhooks
### 171
What is a webhook? Where could you use one?
> Normally you ask others for news. With a webhook, you leave your address, and they call you when something happens. Technically it is quite simple: a URL that receives a POST request with a little JSON. In MAD2, your app is mostly the caller and sends a reminder to a chat this way.

```drawing
webhook-polling
```

**In simple words:** you order something online. Either you phone the shop every hour to ask whether it has been sent, or the shop sends you a message when it is. The second is a webhook.

**It is nothing magical.** A webhook is an ordinary URL that waits for a POST request. "Hook" means that you hang your address on an event: "when this happens, call me here."

**In this project it usually goes outwards.** Google Chat gives you a secret address for a chat room. Your Celery task sends a POST with some text, and the message appears in the room.

**"Trigger the webhook now, please."** Don't wait for the schedule. Start the task by hand, as you would for a reminder, and show the message in the chat. Prepare the command beforehand.

**The webhook address is a secret.** Whoever has it can write into your room, so don't put it on GitHub.

```python norun
import requests

def send_chat(text):
    reply = requests.post(CHAT_WEBHOOK_URL, json={"text": text}, timeout=10)
    reply.raise_for_status()
```
W: The webhook URL is a secret. Anyone who has it can post, so keep it in an environment variable.

### 173 39
What is the difference between a webhook and an API call or polling?
> You are waiting for a parcel. Calling the company every hour is polling. If they ring your bell, that is a webhook. An API is the phone in general, with which you can ask. The webhook saves all the calls in which the answer is "not yet".

```drawing
webhook-polling
```

**In simple words:** polling is a child in the car asking "are we there yet?" every minute. A webhook is the driver saying "we have arrived".

**Why not always use webhooks?** The receiver needs an address that can be reached from outside. A browser has none. That is why Vue has to poll for the export, while two servers can use a webhook.

**Both use HTTP,** and both usually send JSON. So a webhook isn't a different technology. It is the same request, but started by the other side.

| | API polling | Webhook |
|---|---|---|
| Who starts | The one who needs the data | The one who has the news |
| When | Every few seconds or minutes | Only when something happens |
| Needs | A URL to call | A URL that others can reach |
| Example | Vue checking a job's status | A payment service reporting a payment |

## Reminders and email
### 170 168
How does your daily reminder work? How do you avoid sending it twice? ~code
> The reminder consists of two questions: when, and for whom? Beat answers the first and wakes the task every evening. The task answers the second with a query: who has a booking tomorrow? It groups by user, so that each gets one message. And it notes that it was sent, in case the task runs again.

**In simple words:** every evening, somebody goes through tomorrow's appointment book and calls everyone on the list, once per person.

**The task in five steps, for explaining aloud:**

1. Work out tomorrow's date.
2. Find the active bookings for that date.
3. Group them by user.
4. Build one message for each.
5. Send it, and note that it was sent.

**Expect "show me now".** The time is probably not six in the evening. So have two ways ready: start the task by hand, or change the schedule to every minute and restart beat.

**If nothing is sent,** the most common reason is missing data. The filter looks for tomorrow, and your sample record is from last week. Prepare one record for tomorrow before the viva.

**Send a message when there is nothing?** Some project documents ask for a reminder to users who did nothing that day. Read your own document, and know exactly which rule you implemented.

```python
@celery.task
def send_reminders():
    tomorrow = date.today() + timedelta(days=1)
    with app.app_context():
        rows = (Booking.query.join(Item).join(User, User.id == Booking.user_id)
                .filter(Item.start_date == tomorrow, Booking.status == "Booked",
                        User.is_active == True).all())
        names = {}
        for booking in rows:
            names.setdefault(booking.user.email, []).append(booking.item.name)
        for email, items in names.items():
            send_email(email, "Reminder for tomorrow", f"<p>Tomorrow: {', '.join(items)}</p>")
        return len(names)
```
The question examiners ask here is **"who gets it?"** Answer with your filter: which status, which date, which users.
F: One address fails. Do the others still get theirs? (Only if you catch the error for each email, or start one small task per user.)

### 172 163 174
What is SMTP? How does your app send email?
> An email doesn't go directly to the receiver. Your program hands it to a mail server, like a letter to the post office, and that takes care of the rest. SMTP is the language for this handover. You need the address of the server, its port and usually a login.

**In simple words:** SMTP is the post office for outgoing mail. You hand in the letter, and it does the rest.

**What happens in Python, step by step:** build a message with sender, receiver, subject and HTML. Connect to the server. Log in if needed. Send. Close the connection.

**Gmail or a test inbox?** With Gmail, the mail really arrives, but you need an app password and working internet during the viva. With MailHog or Mailpit, everything stays on your laptop. A test inbox is fine for a demo. Say clearly that only the host, the port and the login would change for real mail.

**"Where do the emails go?"** With a test inbox, the honest answer is: "Nowhere outside. MailHog catches every email and shows it at port 8025."

| Setting | Test inbox | Gmail |
|---|---|---|
| Host | `localhost` | `smtp.gmail.com` |
| Port | 1025 | 587, with TLS |
| Password | None | An app password, not your normal one |

Reading mail uses other protocols: IMAP or POP3.
W: "Sent" only means the server accepted it. The email can still bounce or land in spam.

### 169
How do you show that the emails work? ~demo
> Real emails are unsuitable for testing: they take time, end up in spam or reach real people. A test inbox catches them all and shows them on a page. And you don't have to wait for the evening, because a task can also be started by hand. What you test is the task, not the clock.

**Prepare the proof before the viva.** Send a reminder and a report the day before, and leave the inbox open in a tab. MailHog keeps its mails only in memory, so they are gone after it restarts.

**Show the whole chain, not only the inbox:** the code of the task, the terminal where the worker prints "succeeded", and then the email. If you show only the email, the examiner may ask how it got there.

**If the worker says "succeeded" but the inbox is empty,** the task probably found nobody. Print the number of users found, and check the date in your sample data.

**If it says "connection refused",** MailHog isn't running, or the port is wrong. Port 1025 is for sending and 8025 is for looking. They are often mixed up.

```bash
python -c "from tasks import send_reminders; send_reminders.delay()"
```
MailHog's inbox is at `http://localhost:8025`.

If nothing arrives, check in this order: worker running → task succeeded → host and port → did the filter find anyone?

### 417
What is MailHog, and why use it instead of real email?
> MailHog plays a mail server but doesn't deliver anything. It keeps the emails and shows them to you in the browser. For your code it is no different from a real server, only the address and the port are others. So you can test without a password and without bothering anybody.

```python
from email.message import EmailMessage

mail = EmailMessage()
mail["From"], mail["To"], mail["Subject"] = "app@example.com", "asha@mail.com", "Reminder"
mail.set_content("Your event is tomorrow.")
print(mail["Subject"], "|", mail.get_content().strip())        # Reminder | Your event is tomorrow.
# To send it: with smtplib.SMTP("localhost", 1025) as server: server.send_message(mail)
```

**In simple words:** a letter box in your own living room. You see whether the letter was written correctly, but the postman never comes.

**What is SMTP?** The protocol for *sending* mail. Reading it from a mailbox is done with IMAP or POP3.

**"Was a real mail sent?"** Say it clearly: "No, MailHog catches it. For a real one, I would enter the address and the login data of a mail provider, and store the password in an environment variable."

**An alternative** with the same idea is Mailpit, which is still being developed.

## Reports
### 175
How do you make the monthly report? ~code
> A report is a summary of a period that is over. So the task first needs the borders: the first and the last day of last month. Then it counts what lies between them, puts the numbers into an HTML template and sends it. That is why it runs on the 1st, when the old month is complete.

**In simple words:** on the first day of the month, the shop counts last month's receipts and writes a one-page summary for the owner.

**What belongs in it?** The numbers that your project document asks for: how many bookings, how many users, the most popular item, maybe the income. Three clear numbers are better than ten.

**Why HTML and not only text?** Tables and headings are easier to read. You can fill a Jinja template with `render_template`. That is one of the few places in MAD2 where Jinja is useful on the server.

**Try the difficult month.** In January, the previous month is December of the *previous year*. Code that only subtracts 1 from the month number gives month 0 and crashes. The function in the example handles it, because it goes one day back from the 1st.

```python
def last_month(today):
    end = today.replace(day=1)                          # 1st of this month
    start = (end - timedelta(days=1)).replace(day=1)    # 1st of last month
    return start, end

def report_data(today):
    start, end = last_month(today)
    top = (db.session.query(Item.name, db.func.count(Booking.id))
           .join(Booking, Booking.item_id == Item.id)
           .filter(Booking.booked_at >= start, Booking.booked_at < end)
           .group_by(Item.id).order_by(db.func.count(Booking.id).desc()).limit(5).all())
    total = Booking.query.filter(Booking.booked_at >= start, Booking.booked_at < end).count()
    return {"month": start.strftime("%B %Y"), "total": total, "top": top}

print(last_month(date(2027, 1, 1)))      # December 2026 to 1 January 2027
print(report_data(date.today())["month"])
```
`>= start` and `< end` include the last day completely. With `<= 31st`, everything after midnight on the 31st would be lost.
F: Why does it run on the 1st? (Because only then is the previous month complete.)

### 176 26
Explain your CSV export from the click to the file. ~code
> The export is made of three short conversations instead of one long wait. "Please start": Flask gives the job to a worker and returns a number. "Is it ready?": Vue asks with this number every few seconds. "Then give it to me": the download route delivers the file, but only to the person it belongs to.

```drawing
csv-export
```

**This is one of the most frequent "explain the flow" questions.** Tell it as a story with four people: the user, Flask, the worker and Vue. Who does what, and who waits for whom?

**The questions that usually follow:**

- "Where is the file saved?" Know the folder.
- "What if two users export at the same time?" Each file has the user's ID in its name, so they don't overwrite each other.
- "How does Vue know that it's ready?" It asks the status route again and again.
- "What if I change the user ID?" The download route takes the user from the token.

**What does CSV mean?** Comma-separated values: a plain text file with one row per line. Excel can open it, but it has no colours or formulas.

**`newline=""`** in the example prevents empty lines between the rows on Windows. It looks unimportant, but someone may point at it.

```python
import csv, os, tempfile

EXPORTS = tempfile.gettempdir()

@celery.task
def export_bookings(user_id):
    with app.app_context():
        path = os.path.join(EXPORTS, f"bookings_{user_id}.csv")
        with open(path, "w", newline="", encoding="utf-8") as file:
            writer = csv.writer(file)
            writer.writerow(["Booking ID", "Item", "Status", "Booked on"])
            for b in Booking.query.filter_by(user_id=user_id):
                writer.writerow([b.id, b.item.name, b.status, b.booked_at.date()])
    return os.path.basename(path)

@app.route("/api/exports", methods=["POST"])
@jwt_required()
def start_export():
    return jsonify(job_id=export_bookings.delay(current_user.id).id), 202

@app.route("/api/exports/file")
@jwt_required()
def download_export():
    path = os.path.join(EXPORTS, f"bookings_{current_user.id}.csv")
    if not os.path.exists(path):
        return jsonify(message="Not ready yet"), 404
    return send_file(path, as_attachment=True, download_name="my_bookings.csv")
```
A normal link can't send the token header, so in Vue you fetch the file and save it:
```javascript
async function download(token) {
  const response = await fetch("/api/exports/file", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("The file is not ready");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(await response.blob());
  link.download = "my_bookings.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
```
W: `newline=""` matters on Windows. Without it, there is an empty line after every row.
F: Why use Celery for a small file? (For ten rows it isn't needed. It matters when there are thousands, and the project asks for it to be asynchronous.)

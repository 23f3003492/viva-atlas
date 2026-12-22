# How the project and viva work | What you build, how you are marked, and what examiners look for. | Start here
@lesson
**The project in one line.** Every term IIT Madras publishes a new problem statement. You build that app with Flask, submit it, and then defend it in a viva.

**What changes each term, and what does not.** The *story* changes: a quiz app, a parking app, a hospital app, a placement portal, an event app. The *skeleton* stays the same:

- an **admin** who already exists in the database
- one or two **other roles** who register and log in
- a **main thing** the app is about (a quiz, a parking lot, a doctor, a job drive, an event), often with limited places
- a **record that links a user to that thing** (score, reservation, appointment, application, booking)
- a **status** that moves (Pending → Approved → Open → Closed → Completed)

This is why old viva questions look so different but are not. "Show the free parking spots in a lot" and "show the open events with seats left" are the same query on different tables.

**So the answers here don't depend on any one project.** The code examples use three neutral names. Swap in your own:

| Your project | `Item`: the main thing | `Booking`: links a user to it | `staff`: a middle role |
|---|---|---|---|
| Quiz | Quiz | Score | none |
| Parking | Lot or spot | Reservation | none |
| Hospital | Doctor's time | Appointment | Doctor |
| Placement | Drive | Application | Company |
| Trekking | Trek | Booking | Trek staff |

`capacity` is the limit on places, if your project has one.

**In the viva, always answer with your own names.** Learn the idea from here, then say it with the tables, routes and files of your project.

**The two vivas** (from recent terms; marks and rules can change, so check your own term's document):

| | Level 1 | Level 2 |
|---|---|---|
| Marks | 40 | 60 |
| Pass | 20 | 20 |
| Checks | Does it run, does it meet the core features, did you write it | Code changes, depth, course theory |
| Conducted by | IITM viva team | Industry experts and instructors |

- Below 20 in Level 1 is a U grade, with no reattempt.
- 20 to 29 in Level 1 is an E grade and you do not go to Level 2.
- 30 or more in Level 1 makes you eligible for Level 2.
- Below 20 in Level 2 is a D. Scoring 0 or being absent is an E.
- You must have the project running within 10 minutes of the checksum check.

**What to prepare for each level:**

- **Level 1:** your ID, GitHub, the download and a demo. Then theory questions and one or two small coding tasks, often in an empty Notepad.
- **Level 2:** your own code in more depth. You usually change the running project, for example by adding a field from the form to the database and back to the page.
- The border isn't strict. Code can come in Level 1, and theory in Level 2.

**What gets people flagged.** Not weak projects, but projects they cannot explain. A simple app you understand fully is safer than an impressive one you do not.

**How to use this path.** Go chapter by chapter. Read the lesson, then open each question and read the explanation. Afterwards close it and explain it to somebody in your own words. If you get stuck, you know what to read again.
@end

## Plan your preparation
### 342
What should you revise before the viva?
> A viva follows a path: your app has to start, then it has to work, then you explain the code, and only then come theory and small changes. Prepare in the same order, because each step depends on the one before. Theory is easier once you can connect every term to a place in your own code.

**Why this order works.** An examiner has 25 to 60 minutes. They can't check everything, so they start with proof that the project is yours, watch it run, and then dig into whatever you showed. If you revise in the same order, the parts that come up every time get the most practice.

**A simple three-day plan:**

1. **Day 1, the app.** Run the submitted copy from zero. Go through every role and write down anything you can't explain.
2. **Day 2, the code.** Open the models file first, then login, then the main feature. Say aloud what each line does.
3. **Day 3, writing.** Close the project. In an empty text file, write a route, a query, a form and a loop from memory. Then revise the theory words you used on the way.

The most important topics, in order:

1. Full demo of the app
2. Verification: ID card, checksum, GitHub collaborator
3. Authentication vs authorization
4. ORM and how a model maps to a table
5. Explaining the code behind a feature
6. MVC in your own project
7. Relationships, `backref` vs `back_populates`
8. Jinja and GET vs POST

Then practise the live tasks: a new route, a filtered query, a Jinja loop, a new form field, a button colour.

**A simple test for each topic:** can you define it in one sentence, point to it in your own code, and say what breaks without it? If you can do all three, move on.
W: Don't only revise theory. Knowing the definitions doesn't help you add one field to a form. Practise that too.

### 341
What do you do when you don't know the answer?
> Not knowing something is normal. What matters is what you do next. A guess usually makes things worse, because the next question builds on it. Say what you aren't sure about, then move to the nearest thing you do understand and reason from there. That shows how you think.

**In simple words:** an examiner expects some gaps. What they are really judging is whether you can be trusted when you say you know something. One honest "I'm not sure" makes your other answers more believable.

**Three kinds of not knowing, and what to say:**

- **You forgot the word:** describe it. "I don't remember the name, but it is the setting that deletes the children along with the parent."
- **You never used it:** "I didn't need it in my project. I used this instead, because…"
- **You don't understand the question:** ask. "Do you mean the check in the form or the one in the route?" This is normal and gives you time to think.

Use this pattern:

1. **Say it plainly:** "I haven't used that, but I think it is related to…"
2. **Give the nearest thing you know,** with an example from your code.
3. **Stop.** Don't invent.

Example: asked about `lazy='subquery'` and you only know `lazy=True`: "I used the default, which loads the related rows when I access them. I know there are options that load them earlier, but I haven't used subquery loading."
W: Guessing confidently is worse than "I don't know". Examiners check authenticity, and a wrong bluff looks like code you didn't write.

### 340
How do you practise for live coding?
> Reading code and writing code are different skills, like reading a language and speaking it. The only way to learn the second one is to start from an empty file. Build something tiny, run it, break it and repair it yourself. Your own errors teach you the most.

**Why a blank file?** Recognising code and writing code are different skills. Your own project always looks easy when you read it. In an empty Notepad there are no colours and no autocomplete, so practise there.

**So practise in the same conditions.** Use Notepad or any plain text editor, set a timer for ten minutes, and don't open your project. When you finish, paste the code into a real file and run it. The errors you get are your study list for the next day.

**If you get stuck in the middle,** write the steps as comments first, such as "get the ID, find the record, handle not found, send it to the page". Then turn each comment into code. Examiners often accept clear logic with a small syntax mistake.

A good 20-minute daily drill:

1. Blank folder, write the minimal Flask app from memory.
2. Add a form and read its fields.
3. Add one model, create the table, insert a row.
4. Query with a filter and show it in a table with a loop.
5. Break something on purpose and read the error.

Say each line aloud as you type. In the viva, silence makes the examiner wonder whether you understand; talking shows that you do.

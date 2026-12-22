# Viva day | Verification steps, and five programs to start. | Demo and live coding
@lesson
**The first ten minutes follow a fixed routine.** Practise it, so your nerves don't cost you time.

1. **Identity:** show your ID card, with the camera on.
2. **GitHub:** open your private repository, the collaborators page and the commit history.
3. **Download:** download your submitted zip from the portal, live.
4. **Checksum:** compute it and compare it with the portal's.
5. **Run:** extract it and start everything.
6. **Demo.**

You must have the project running within **10 minutes** of the checksum check, or you fail without further evaluation. MAD2 has five programs to start, so this is harder than in MAD1.

**Start them in this order, each in its own terminal:**

| # | Program | Command | It works when |
|---|---|---|---|
| 1 | Redis | `redis-server` | `redis-cli ping` says PONG |
| 2 | Flask | `python app.py` | The API opens in the browser |
| 3 | Celery worker | `celery -A tasks.celery worker -l info` | It prints "ready" and your tasks |
| 4 | Celery beat | `celery -A tasks.celery beat -l info` | It prints "beat: Starting" |
| 5 | Vue | `npm run dev` | The page opens |

Add MailHog if you use it for the emails.

**Save your own commands in one text file** and copy them. Don't type them under pressure.

**Before the day:** install everything, because no installing is allowed during the viva. That includes `node_modules`, which isn't in your zip. Practise with a fresh extraction of the submitted zip.

**Two devices.** You join the meeting with the laptop and with a phone. The phone stands at the side, so that your face, your hands and the laptop's screen are visible. One of the two is muted. Setting this up counts as part of the ten minutes, so do it before your slot begins.

**Use your student email** to join. Attendance is taken with it.

**Behaviour matters.** Rudeness alone can be treated as malpractice. If you disagree, say it politely and show the code.

**If your term's rules differ from these, follow your term's document.**
@end

## Verification
### 344 345 346
Show your ID card, and complete the camera and screen-sharing check. ~demo
> Before it is about the project, it has to be clear that it is you and that you work alone. That is quickly done if everything is prepared: the card, good light, the camera, the microphone. Share the whole screen, because you will switch between the browser, the terminals and the editor.

**Newer rule to know:** you join with **two devices**, the laptop and a phone. The phone stands so that the camera sees your face, your hands and the laptop's screen. One of the two is muted, so there is no echo. The setup counts as part of the ten minutes in which your app must be running, so do it before the slot begins.

**Join with your student email.** Attendance is checked with that address, and a personal account may not count.

**Things that cost other students time:** notifications popping up on the shared screen, a second monitor that wasn't shared, an empty phone battery, and earphones that weren't connected.

A soft copy of the ID card should also be ready to share. On a Mac, screen sharing needs a permission and a restart of the browser, so test it earlier.

### 336
Show your submitted code on GitHub and its history. ~demo
> The history of a repository tells how a project came into being. Each commit is a step with a date and a sentence. If models, login, dashboards and jobs appear one after the other, you can see how it grew. That says more than any explanation.

**In simple words:** the commit list is the diary of your project. The examiner wants to see that it was written day by day, and not on one evening.

**Some examiners look at the dates first.** If all your commits are on one day, expect harder coding questions, to see whether you really wrote the code. In that case, prepare the coding part especially well, and be honest about how you worked.

**Know two or three commits by heart:** what changed, and why. Pick ones with a clear message, such as "Prevent duplicate bookings".

```bash
git log --oneline
```
A single commit with everything in it will bring questions, so be ready to explain it.

### 335 155
Show that the course account is a collaborator. ~demo
> A private repository can be seen only by those who are invited. The course has to see it, so its account must be a collaborator. An invitation isn't enough. It counts only when it has been accepted, so look early.

**In simple words:** the collaborator is the reader you gave a key to. Your repository is private, and without this key nobody can check it.

**Why is it checked in nearly every viva?** It is the proof that the course could follow your work. You can lose several marks when it is missing, because it belongs to the first milestone and has a deadline.

**What if you added it late?** Say so, and show it anyway. Don't invent a story.

**Test it the day before:** open Settings → Collaborators while you are logged in to the right GitHub account. If you have two accounts, this is where confusion starts.

- Copy the username from your own term's document, because it can change.
- "Pending invite" means they haven't accepted yet.
- The repository must stay **private**.

### 337
What is the difference between Git and GitHub?
> Git is a program on your computer that remembers every state of your files. GitHub is a place on the internet where you can put a copy. You can use Git without GitHub, but not the other way round. Branches are side paths on which you can try something without endangering the main path.

**In simple words:** Git is the camera, and GitHub is the online album.

**You can use Git without GitHub.** All versions are in the hidden folder `.git` on your laptop. GitHub is needed only to share or back up.

**The three places of a change:** your files, the staging area (after `git add`), and the history (after `git commit`). `git push` then copies the history to GitHub.

**Words that may come up:** *clone* copies a repository to your computer. *Pull* gets the newest changes. *Merge* joins two branches. A *conflict* appears when two people changed the same line.

```bash
git add .
git commit -m "Add booking rules"
git push
```
F: What must not be committed? (`venv`, `node_modules`, the database with real data, and secrets. List them in `.gitignore`.)

### 338
Show one commit, and explain how it reached GitHub. ~demo
> A commit goes through three hands: you choose the files (add), you save them as a step with a message (commit), and you send it to GitHub (push). Its ID is calculated from the content. So if the ID is the same in both places, the content is the same too.

**In simple words:** a commit is a photo with a note on the back: what was changed, by whom and when.

**How to read a change:** green lines with a plus were added, red lines with a minus were removed. Explain the reason, not every line.

**The long number** is calculated from the content and the history. If one letter in an old commit changed, its number and all later ones would change too. That is why the same number on both sides is a proof.

```bash
git show --stat HEAD
git status
```
`git status` also says if your local branch is ahead of GitHub.

## Running the submitted copy
### 343 339
Prove that this copy is the one you submitted. ~demo
> You can't see from a file whether it was changed. But you can calculate a fingerprint from its content, the checksum. If only one letter is different, a completely different number comes out. If you zip your folder again, even that changes it, because the zip also stores times.

**In simple words:** a fingerprint. Two files with the same fingerprint are the same file. Change one comma, and the fingerprint is completely different.

**Why does unzipping and zipping again break it?** The new zip contains other times and maybe another order of the files. The code is the same, but the file isn't.

**Practise the command once,** and know where your download folder is. Many use `certutil -hashfile project.zip SHA256` on Windows, which gives the same value.

**What it proves:** that you are running the copy that was handed in, and not one that you improved yesterday.

```powershell
Get-FileHash .\project.zip -Algorithm SHA256
```
On Mac: `shasum -a 256 project.zip`. On Linux: `sha256sum project.zip`. Use the algorithm that the examiner names, such as `MD5`.
W: Extracting and zipping again always changes the checksum, even if the code is the same.

### 340
Extract your submission and start everything. ~demo
> On your computer, everything has been running for weeks, and you no longer notice what is needed. A fresh folder shows the truth. Five programs have to start, and each depends on something. A login in the browser is a good test at the end, because Vue, Flask and the database all have to work for it.

**Rehearse it with the downloaded zip, not with your working folder.** Then you notice what is missing: a `.env` file that isn't in the zip, a database that has to be created first, a package that isn't in `requirements.txt`.

**What does the clock measure?** In recent terms you had ten minutes until the app was running, and that included the camera setup. Five programs in ten minutes is enough if you have done it before, and very short if you haven't.

**Ask at the beginning:** "May I copy the commands from a text file?" Most students did this without any problem.

**If one part doesn't start,** say which one, show the error, and continue with the rest. A working app without email is much better than ten minutes of silence.

| Problem | Fix |
|---|---|
| `No module named flask` | The environment isn't activated |
| `vite is not recognized` | `node_modules` is missing in this folder |
| Port already in use | An old copy is running. Close it |
| Redis connection refused | Redis isn't running |
| Page opens, but no data | Flask is off, or the API address is wrong |
| Old version appears | An earlier server is still running |

### 341
Which programs must run together, and in what order?
> The order follows from who needs whom. Flask and Celery want to talk to Redis, so Redis comes first. Vue needs Flask. It is also useful to know what fails if one is missing: without beat only the planned jobs, without the worker all jobs, and without Redis the cache as well.

```drawing
startup-order
```

**In simple words:** first the power, then the machines, and last the shop window.

**Which one is really needed for what?**

| Feature | Vue | Flask | Redis | Worker | Beat |
|---|---|---|---|---|---|
| Login, booking | Yes | Yes | No | No | No |
| Cached list | Yes | Yes | Yes | No | No |
| CSV export | Yes | Yes | Yes | Yes | No |
| Daily reminder | No | No | Yes | Yes | Yes |

This table is a quick way to find an error. If the export hangs but the list works, look at the worker.

**The order isn't a strict law.** The worker tries again if Redis isn't there yet. But if you always start in the same order, you forget nothing.

F: Which of them does a simple login need? (Vue, Flask and the database.)

### 342
Set up a virtual environment, and prove that it is active. ~demo
> Two projects can need different versions of the same package. A virtual environment gives each one its own cupboard. Activating means: from now on, python and pip use this cupboard. You can check it by asking Python where it lives. The path must lead into the folder of the environment.

**In simple words:** each project gets its own toolbox. If one needs the old hammer and another the new one, nobody has to share.

**"Why do we need a virtual environment?"** The answer: "Two projects may need different versions of Flask. Without separate environments, installing one would break the other. It also makes `requirements.txt` clean, because it lists only this project's packages."

**Why isn't it in the zip?** It is large, and it contains paths from your computer, so it wouldn't work on another one. `requirements.txt` is the recipe to build it again.

**If activating fails on Windows** with a message about scripts being disabled, use the normal command prompt instead of PowerShell, with `venv\Scripts\activate.bat`.

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -c "import sys; print(sys.prefix)"
```
On Mac and Linux: `source venv/bin/activate`.

## Authorship
### 364
Did you use AI tools or other help? Which parts?
> Help isn't the problem. The problem is code that nobody can explain. The honest answer fits what your report says, and it is also the easiest to remember. Go through all the parts where you had help and change something in them. If you can do that, they are really yours.

**In simple words:** using a calculator is fine if you can explain the calculation. Claiming that you did it in your head isn't.

**What examiners do after a "yes":** they pick one of these parts and ask you to explain it line by line, or to change it. So prepare exactly the parts where you had help.

**What makes things worse:** a general "only a little for the CSS", when the comments and the style of the whole code say something else. Leave no comment in your code that you wouldn't write yourself, and none that you can't explain.

**If you can't explain a part,** simplify it before you submit. A short version that you understand is worth more than a clever one that you don't.

Example: "I used it to understand a Celery error and for some CSS. I wrote the routes, the rules and the components myself. I can change any part of it now."

Recent documents ask for a declaration of AI use in the report, even if you didn't use it.
W: Never deny it if your report says otherwise. If you can't explain a line, rewrite it in a simpler way before you submit.

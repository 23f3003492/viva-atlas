# Setup, environment and Git | Get the project running anywhere, and prove the work is yours. | Python and Flask
@lesson
**Three tools to understand before writing a route.**

**1. Virtual environment.** A private box of packages for one project. Without it, upgrading Flask for one project could break another.

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

On Mac or Linux, the second line is `source venv/bin/activate`. When it is active, `(venv)` appears in your prompt.

**2. requirements.txt.** A shopping list of packages with versions, so anyone can recreate your box.

**3. Git and GitHub.** Git saves snapshots (*commits*) of your code on your laptop. GitHub keeps a copy online. For this course GitHub is also your **evidence**: a history of small commits shows that you built the project over time.

```bash
git add .
git commit -m "Milestone-1 database models"
git push
```

Read it as: choose what to save, save it with a message, upload it.
@end

## Virtual environment and packages
### 182 307
What is a virtual environment and why use one?
> Project A needs Flask 2, and project B needs Flask 3. Installed in one place, they would fight. A virtual environment gives each project its own folder of packages, so they can't disturb each other. It also shows exactly what this project needs, without the leftovers of all others.

**In simple words:** a virtual environment is a separate kitchen for each recipe. One dish needs an old oven and another needs a new one. With separate kitchens, neither spoils the other.

**What really happens:**

1. `python -m venv venv` creates a folder with its own Python and an empty place for packages.
2. Activating it tells the terminal: "from now on, `python` and `pip` mean the ones in this folder".
3. `pip install` then puts packages there, and not in the whole computer.

**What you see in the viva:** `(venv)` at the start of the terminal line. If it is missing and Flask "is not installed", you have probably opened a new terminal without activating.

**If Windows blocks the activation script,** use the environment without activating it: `.\venv\Scripts\python.exe app.py`.

```powershell
python -m venv venv
venv\Scripts\activate
python -c "import sys; print(sys.prefix)"
```
The last line proves which Python is active: the path should end in your `venv` folder.
W: Don't put `venv` in the zip or on GitHub. It is large and contains paths specific to your machine.

### 308 305
What is requirements.txt?
> Your code runs on your computer because certain packages are installed there. Somebody else doesn't have them. `requirements.txt` is the shopping list: every package with its version. One command installs all of it, and the fixed versions make sure that it is the same as yours.

**In simple words:** it is a packing list. You don't send your whole wardrobe to a friend. You send the list, and they get the same things from the shop.

**The difference from the `venv` folder:** `requirements.txt` is a few lines of text and works on any computer. The `venv` folder has thousands of files made for *your* computer. So you submit the list, and never the folder.

**A quick check before you submit:** make a new empty environment, install only from the file, and start the app. If you see `ModuleNotFoundError`, a package is missing from the list.

```text
Flask==3.0.3
Flask-SQLAlchemy==3.1.1
Flask-Login==0.6.3
```
Create it from an active environment with `pip freeze > requirements.txt`.
F: What happens if a version is not pinned? (A newer version may install and break the app.)

### 347
What is your technology stack, and why each part?
> A stack is the set of tools that work together, each with its own job. One takes the requests (Flask), one builds the pages (Jinja), one makes them look good (Bootstrap), and one stores the data (SQLite, through SQLAlchemy). To understand your stack, ask for each tool: what would I have to do myself without it?

**In simple words:** a technology stack is the list of tools at each level of your app, from what the user sees down to where the data is stored.

**Answer from the top to the bottom, with one reason each:** what draws the page, what handles the request, what talks to the database, what stores the data. This order shows that you understand how they fit together, which a random list doesn't.

**"What is the difference between Flask and Flask-SQLAlchemy?"** is a real follow-up question. Flask handles web requests and knows nothing about databases. Flask-SQLAlchemy is an extension that connects the SQLAlchemy ORM to Flask, so that `db` uses your app's settings and each request gets a clean session.

| Part | Why |
|---|---|
| Flask | Small and easy to follow; required by the course |
| Jinja2 | Comes with Flask; fills HTML with data |
| Bootstrap | Responsive layout with little CSS |
| SQLite | A single file, no server to install; required by the course |
| SQLAlchemy | Write Python classes instead of raw SQL |

For each tool, prepare one alternative and why you didn't use it: Django instead of Flask, PostgreSQL instead of SQLite, raw SQL instead of SQLAlchemy.
W: Only list what you actually used. Every item you name is an invitation for a question.

### 346
Open your project and show how you run and inspect it. ~demo
> Running a project always follows the same path: open the folder, activate its environment, start the app, open the address. After that, three windows tell you everything: the browser shows the result, the terminal shows each request and error, and the database shows what was really saved.

**In simple words:** this is the examiner watching you drive your own car. They want to see that your hands know where everything is.

**A calm way to do it:**

1. Open the folder and say the name of the main file.
2. Start the app and point at the address in the terminal.
3. Click something in the browser, and point at the new line in the terminal. This shows the link between the two.
4. Open one route from that line, to show that you can find the code.

**Practise on the submitted copy,** in the folder where you will extract it. Paths, the environment and the database file may all differ from your working folder.

Be ready to show quickly:

1. The folder tree and what each file does
2. `python app.py` and the terminal log
3. The database file and its tables
4. How you find a function (Ctrl+Shift+F in VS Code)

### 422
What are environment variables? Why not write secrets into the code?
> Code is shared, but a secret mustn't be. If the secret key stands in the code, everyone who sees the repository has it, and it stays in the history even after you delete it. So the secret is kept outside, in the environment, and the code only asks for it by name.

```python
import os
os.environ["APP_SECRET"] = "only-for-this-example"          # normally set outside of the code
app.config["SECRET_KEY"] = os.environ.get("APP_SECRET", "dev-only")
print(app.config["SECRET_KEY"])                             # only-for-this-example
```

**In simple words:** you don't engrave the PIN on your bank card.

**The `.env` file must be in `.gitignore`.** If a key was pushed once, removing it in the next commit isn't enough. It stays in the history, so create a new key.

**Don't mix up two similar names:** a *virtual environment* is a folder with packages. *Environment variables* are settings.

## Git and GitHub
### 178
What is the difference between Git and GitHub?
> Git and GitHub are often mixed up, because they are used together. Git is the program on your computer that remembers every version of your files. GitHub is a website where you can put a copy of that history, so that others can see it and nothing is lost.

**In simple words:** Git is the "track changes" of your project, on your own laptop. GitHub is the shared shelf on the internet where you put a copy.

**What version control gives you:**

- **History:** what changed, when, and in which commit.
- **Safety:** you can go back to a version that worked.
- **Teamwork:** two people can change different parts and join them later.

**Can you use one without the other?** Git without GitHub, yes: everything stays on your computer. GitHub is made to store Git repositories, so it isn't much use without Git.

**Other sites like GitHub** are GitLab and Bitbucket. Git itself is the same with all of them.

| Works locally | Needs GitHub (a remote) |
|---|---|
| `git add`, `commit`, `log`, `diff`, `branch` | `git push`, `pull`, `fetch`, `clone` |

*Version control* is the general idea: keeping every version of the code, with who changed what and when.
F: What is a branch? (A separate line of work, so I can try something without touching the main version.) | What is a merge conflict? (Two changes to the same lines, which Git asks me to resolve.)

### 176
How do you commit and push a change? ~demo
> A change goes through three stations. First you choose what belongs together (`add`). Then you save it as one step in the history, with a message (`commit`). Until now, everything is only on your computer. The last step (`push`) sends your new commits to GitHub.

```drawing
git-stations
```

**In simple words:** `add` is putting things in a box, `commit` is closing the box and writing a label on it, and `push` is sending it by post.

**Why there are two steps before sending:** `add` lets you choose. If you changed five files but only two belong together, you can add those two, commit them with a clear message, and commit the rest separately.

**What makes a good message:** it says what the change does. "Add capacity check to booking route" is useful a month later. "update" and "final final" aren't.

**Commit as you work, not at the end.** Examiners look at the history to see how the project grew. Many small commits over weeks tell that story.

```bash
git status                 # what changed
git diff                   # the exact lines
git add app.py
git commit -m "Prevent booking when item is full"
git push
git log --oneline          # history
```
F: What does .gitignore do? (It lists files Git should not track, such as `venv/`, the database and secret keys.) | How do you undo uncommitted changes to a file? (`git restore filename`)

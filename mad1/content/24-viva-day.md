# Viva day | Verification steps and what to keep ready. | Demo and live coding
@lesson
**The first ten minutes follow a fixed routine.** Practise it, so your nerves don't cost you time.

1. **Identity:** show your ID card, with camera on.
2. **GitHub:** open your private repository, show the collaborators page and the commit history.
3. **Download:** download your submitted zip from the portal, live.
4. **Checksum:** compute it and compare it with the portal's.
5. **Run:** extract it, activate the environment, run the app.
6. **Demo.**

You must have the project running within **10 minutes** of the checksum check, or you fail without further evaluation. Rehearse steps 3 to 5 at least twice.

**The night before:**

- Soft copy of your ID card ready
- Laptop charged, charger at hand
- Mic, camera and **screen sharing** tested
- All packages installed; no installing is allowed during the viva
- Sample data ready
- Logged in to GitHub and the portal
- Notifications off, unrelated tabs closed

**Before the day, know how booking works.** In recent terms, slots opened every evening and closed at noon the next day, or as soon as they were full. Book early. A missed Level 1 slot meant a U grade, and a missed Level 2 slot meant an E.

**About the zip,** from recent instructions: it opens into one single folder, it is smaller than 10 MB, and it doesn't contain the `venv` folder. Test the download well before the last evening, because the portal gets slow near the deadline.

**Behaviour matters.** Rudeness to the examiner alone can be treated as malpractice. If you disagree, say it politely and show the code.

**If your term's rules differ from these, follow your term's document.** These come from recent instructions, and details can change.
@end

## Verification
### 304 302
Show your ID card and complete the camera check. ~demo
> Before anything else, it has to be clear that you are you. The card is compared with your face, and the camera shows that you are working alone. This takes little time if the card, the light, the camera and the screen sharing are ready beforehand.

**In simple words:** it is the check at the door of an exam hall. It takes a minute if you are ready, and it costs you calm if you are not.

**Have both forms ready:** the physical card, if you have one, and a digital copy or the student dashboard. An examiner may want to see it opened on the official page.

**If the internet drops,** join again with the same link. Keep a phone hotspot ready as a second connection.

Share your **entire screen**, not one window, because you will switch between the browser, terminal and editor. On a Mac, screen sharing needs a permission and a restart of the browser, so test it earlier.

### 177 303 24
Show your GitHub repository and its collaborators. ~demo
> The repository shows two things: that the course can follow your work, because its account is a collaborator, and how the project grew, because each commit has a date and a message. A history of many small steps is the natural trace of real work.

**In simple words:** the collaborator page shows whom you gave a key to. The history is the diary of your work.

**What a good history looks like to an examiner:** many commits over several weeks, with messages that say what was done, in an order that makes sense. The app grew step by step.

**If yours isn't like that,** be honest. "I built the first part before I created the repository, so the first commit is large. After that I committed each feature." Then show that you know the code, because that is the better proof.

**Open the page before the viva.** GitHub may ask for a code from your phone when you log in.

Path: repository → **Settings** → **Collaborators** → Add people → type the username given in your term's project document.

- The username can change each term, so copy it from your own document.
- "Pending invite" means they haven't accepted yet. That is not something you can finish yourself.
- The repository must stay **private**.
F: Why do they ask? (To see your commit history as proof of your own work.)

### 179 181
Show the submitted version and where the files are. ~demo
> A commit is a photo of the project at one moment. Your submission belongs to one of these photos. If you know which one, you can always show exactly what you handed in, even if you have changed something since then.

**In simple words:** the submitted zip is a photo of your project on one day. The history shows the way up to that day.

**Why they compare the two:** to make sure that you are showing the version that will be marked, and not one that you improved later.

**If you found a bug after submitting,** say so before the examiner finds it, and explain the fix. Don't show the corrected version as if it were the submitted one.

The history should show steady progress: models, then login, then each dashboard. A single commit with everything in it will bring questions, so be ready to explain.

## Running the submitted copy
### 306
What is a checksum, and how do you verify it? ~demo
> How can you be sure that two files are the same without comparing every byte? You calculate a short fingerprint of each. The same content always gives the same fingerprint, and a single changed letter gives a completely different one. So equal checksums mean that the file was not changed.

**In simple words:** a checksum is a fingerprint for a file. It is short, it belongs to exactly that content, and you can't rebuild the person from the fingerprint.

**Watch how sensitive it is:**

```python
import hashlib
print(hashlib.sha256(b"hello").hexdigest()[:10])
print(hashlib.sha256(b"Hello").hexdigest()[:10])
```

One letter is different, and the two results have nothing in common.

**The usual steps:** download the zip, *don't* extract it yet, run the command in the folder with the zip, and compare the first and last characters with the value on the portal. Practise it once, because typing a path under pressure is slow.

```powershell
Get-FileHash .\project.zip -Algorithm SHA256
```
On Mac: `shasum -a 256 project.zip`. On Linux: `sha256sum project.zip`. Use the algorithm that the examiner or portal names, such as `MD5`.
W: If it doesn't match, download the file from the portal again. Extracting and zipping again always changes the checksum, even if the code is the same.
F: Can you get the file back from its checksum? (No, it is one-way, like a hash.)

### 309 104
Download your submission and run it. ~demo
> The copy that counts is the one on the portal, not the folder that you work in. Running it from zero shows whether something is missing: a package, a file, a path that exists only on your computer. That is why you should do it once in peace before the day.

**In simple words:** the examiner wants to see your app start on a clean table, from the exact box that you handed in.

**Prepare a small text file with your commands,** and copy them from there. Most examiners allow it.

**What to expect about packages:** the official instruction is to have everything installed beforehand. Don't count on extra time for it. A ready environment saves five minutes in every case.

**The first start of a fresh copy** also creates the database. So your data from home isn't there. Either your code adds sample data, or you create some live. Know which.

```powershell
cd Downloads\project
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Do the `pip install` part **before** the viva, because installing during it isn't allowed. The simplest way is to keep a ready environment and activate it in the extracted folder.

| Problem | Fix |
|---|---|
| `No module named flask` | Environment not activated |
| Port already in use | Stop the other app, or use `port=5001` |
| Old version is running | An earlier terminal is still running. Close it |
| Scripts disabled on Windows | Use Command Prompt: `venv\Scripts\activate.bat` |

## Authorship
### 345
Did you use AI tools? Which parts?
> Using a tool isn't the problem. Not understanding the result is. The honest answer is also the simplest, because it must fit what your report says. For every part where you had help, make sure that you can explain it and change it, as if you had written it alone.

**In simple words:** a calculator is fine if you know what is being calculated. The question behind this question is: "Can you explain it, and change it?"

**Your answer, your report and your code must tell the same story.** If the report says 20 percent and the code has comments in a style that isn't yours, the examiner will ask about that part.

**Prepare the parts you had help with best of all.** You must be able to explain every line, and to find the right place for a small change.

**Saying "it wrote the frontend, so I can't answer"** doesn't help. You are responsible for everything you submitted, including the HTML.

Example: "I used it to understand a relationship error and for some Bootstrap layout. I wrote the routes and the main logic myself. I can change any part of it now."

Recent project documents allow AI only if you understand the code, and ask for a declaration in the report. Read the rule in your own term's document.
W: Never deny it if your report says otherwise. And before the viva, make sure you can explain every line that came from AI. If you can't, rewrite it in a simpler way that you can.

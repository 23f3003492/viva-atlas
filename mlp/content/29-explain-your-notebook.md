# Explain your notebook | Tell the story, and open any cell with confidence. | Viva and live coding
@lesson
**The examiner wants to know one thing: did you do this work, and do you understand it?**

**Tell a story in two or three minutes:**

1. **Problem:** what you predict, and how it is scored.
2. **Data:** its size and its main problems.
3. **Findings:** two things from the plots that changed your work.
4. **Preparation:** the pipeline.
5. **Models:** which ones, and how you compared them.
6. **Result:** the best one, its score, and one limit.

**Have the Level 1 checklist in mind.** The course names these parts, so make each one easy to find with a heading: problem and data, EDA with single features and pairs, missing values, scaling and encoding, a pipeline or functions for training and test data, new features, at least three models from different families, tuning, the comparison, and the best model.

**For any cell, use the same three answers:**

- **What** goes in, and what comes out?
- **Why** did you need this step?
- **What if** you remove it or change this value?

**Practise with this exercise:** scroll to a random cell and explain it in 30 seconds. Repeat until no cell surprises you. If you can't explain a line, learn it or replace it with a simpler one before the deadline.

**Know your numbers:** rows, columns, class sizes, best score, best settings.
@end

## The overview
### 1 791 2002 2001 43 616
Walk through your complete notebook. ~demo
> A notebook is a story in code. If you read out the lines, nobody can follow. If you tell what you wanted to know and what you found, it is exciting. For each section, one sentence is enough: what was the question, what came out, and what did I do because of it?
**In simple words:** you are the guide in your own museum. The visitor doesn't want to read every sign. They want to hear why each room is there.

**A plan for ten minutes,** which is what most Level 1 examiners give:

| Minutes | Part |
|---|---|
| 1 | Problem, target, metric |
| 2 | Data and the three most important findings |
| 2 | Preprocessing and pipeline |
| 1 | New features |
| 2 | Models and comparison |
| 1 | Tuning |
| 1 | Result, weakness, next step |

**At Level 2, you may talk for 20 to 40 minutes.** If you explain the reasons on your own, few questions are left. So use the time and say "why" after every "what".

**Prepare for interruptions.** Some examiners stop you at a cell and ask three questions. Answer, and then say "I'll go on with…".

W: Stop after two or three minutes. The examiner will ask about the parts they care about.

### 942
Explain your project to someone who isn't technical.
> Try it with your grandmother. No "features", no "training". "I showed the computer thousands of houses with their prices. Now it can estimate what a new one costs." If you can explain it like that, you have understood it. If you need technical words, there may still be a gap.
**In simple words:** tell it to your grandmother. If she nods, the answer is good.

**Forbidden words:** feature, model, F1, pipeline, hyperparameter. Replace them: "information", "the program", "how often it is right".

**Why examiners ask this:** whoever can explain it simply has understood it. Some also ask, "How could a company use this?" So have one sentence about the benefit ready.

### 2004 293
Show where each part is: EDA, preprocessing, pipeline and tuning. ~demo
> A notebook with a hundred cells and no headings is like a book without chapters. The outline makes jumping possible. For each part, there are three things to know: where it is, what it does, and why it is needed. If you can't say the last one for some cell, look at it once more.
**In simple words:** the examiner has a checklist and ticks off boxes. Make it easy to find each box.

**The usual list at Level 1:** the problem, the data, EDA with several plots, missing values, scaling, encoding, new features, the split, a pipeline or functions, at least three models, tuning, the comparison, and the final model.

**So use exactly these words as headings in your notebook.** An examiner who only scrolls will read the headings.

**If something isn't there,** say so before they search for it, and explain why.

## Code and models
### 52 474 2008
Explain this cell. Why did you write this line? ~demo
> For every line, there are four questions: what goes in, what happens, what comes out, and what would be missing without it? The fourth is the most important. If you delete the line and nothing changes, you don't need it. If something breaks, you know what it was good for.
**In simple words:** explain it like a sentence in a foreign language: first the meaning of the whole, and then the single words.

**A pattern of four sentences:** "This cell gets ___. It does ___. The result is ___. Without it, ___."

**This is where copied code is noticed.** Examiners pick exactly the strange words: a `.T`, a `lambda`, a parameter that nobody uses. Search your notebook for everything that you can't explain, and look it up or delete it.

**`.T`, for example,** turns a table around: rows become columns. People use it with `describe().T`, so that a long list of columns is easier to read.

F: "Remove this line. What happens?" (Think about the next step: does it need the result? Offer to run it and show.)

### 23 577 249 125 743 330 248
Explain the models you used. How does one of them work? ~demo
> A model is explained from the outside to the inside. First the idea in one sentence, as if for a child. Then how it learns. Then the two or three settings that matter. And finally why it fits these data. If you get stuck somewhere on the way, that is the place to read again.
**In simple words:** introduce each one like a friend: name, talent, and weakness.

**How deep should you go?** For every model in the notebook, three sentences. For the final one, five minutes: the idea, one round of learning, the loss, the main parameters, and why it fits.

**"Explain its mathematics."** At Level 2 this can come for each boosting library that you used. If you know the general steps of gradient boosting well, you only have to add what is special in each one.

The chapters under Models have a short answer for each one. Prepare at least your final model in depth.

### 785 1027
Explain the parameters of your model. ~demo
> Every setting is a decision, also if you didn't touch it. For each one you should know: what does it do, what happens if it is higher, what if it is lower? A default isn't a mistake. "I left it because the search found nothing better" is a good reason.
**In simple words:** if you turn a knob, you should know what it does.

**Make a table for your final model:** name, value, meaning, what happens if it is higher. Six or seven rows. This is the best preparation for Level 2, because you must be able to explain every parameter.

**If you find a parameter that you don't understand,** remove it and train again. If the score stays the same, leave it out. Every parameter less is one question less.

### 986
Which assumptions did you make?
> Every model rests on things that you simply believed. That tomorrow is like yesterday. That the labels are right. That a gap may be filled with a typical value. It isn't bad to assume something, but it is bad not to know it. For each one, ask: how could I check it, and what if it is wrong?
**In simple words:** each project stands on some things that you simply believed. Name them before somebody else finds them.

**One more to think about:** you assumed that the rows are independent. If the same owner appears many times, that isn't true.

**How to check the first one:** compare the average and the shares of some columns in the training and in the test file. If they are very different, your validation score won't fit the leaderboard.

## Difficulties and improvements
### 234 2005
What problems did you face, and how did you solve them?
> A problem becomes interesting through the way to its solution. What did you see that was strange? What did you suspect? How did you find out? What was it in the end? Nearly everyone has met one of these: a score that was too good, a column with hidden gaps, a training that never finished.
**In simple words:** tell a small detective story: the riddle, the clue, the solution.

**Good real problems from such projects:** a text column with several values in one cell, a tuning that ran for a whole day, a score that didn't move for a week, or a notebook that Kaggle couldn't finish in time.

**Avoid "I had no problems".** Nobody believes it. And avoid a problem without a solution, unless you say what you would try next.

### 223
What do you do if you get stuck on an error?
> An error message is a hint and not an insult. Read the last line first, because it says what is wrong. Then look for your own line. Print out what you have there: which form, which type? Nine times out of ten, it isn't what you thought. And make the example small: five rows are enough to understand it.
**In simple words:** don't panic, read. The error message is a letter that tells you what is wrong, and it usually says the most important thing at the end.

**If it happens during the viva,** talk while you search: "It says NaN. So the imputer wasn't applied. I'll check the number of missing values." This earns respect, even if the code doesn't run in the end.

**Two commands solve half of all problems:** `print(X.shape, X.dtypes)` and `print(type(x))`.

| Error | Usual cause |
|---|---|
| `could not convert string to float` | A text column wasn't encoded |
| `Input X contains NaN` | A missing value wasn't filled |
| `Found input variables with inconsistent numbers of samples` | X and y have different lengths |
| `feature names should match` | Training and test columns differ |

### 985 334 808
What are the limits of your work, and what would you improve?
> A limit is honest if it is concrete. "It could be better" says nothing. "It fails with the rarest class, because there are only 40 examples" says a lot and at the same time shows the next step: more examples, other weights, a new feature.
**In simple words:** a craftsman knows where the table wobbles.

**Choose a limit from one of these areas:** the data (few rows for one class), the validation (only one split), the features (a text column not used), or the model (hard to explain).

**Don't name something from the checklist as missing.** "I did no tuning" isn't a limit. It is a reason to fail Level 1.

W: "Try deep learning" isn't a plan. Say what is wrong now, and why the change would help.

### 226
What did you improve between your notebook versions? ~demo
> Versions show how you learned. From one to the next, usually one thing changed: a feature, a model, a repaired mistake. If you can say for three of them why and what it brought, the whole development becomes understandable.
**In simple words:** show how the project grew up.

**A tip that saves time:** give the versions names in Kaggle, such as "v7 group features". Among fifty versions called "Version 12", you won't find anything under pressure.

**What they really check:** that the work grew over weeks and didn't appear in one night.

## Your own work
### 224 2007
Did you use AI tools for the project?
> What counts is who understands it. If a tool suggested something, and you checked it, changed it and can explain it, then it is part of your work. If you only copied it, that shows at the first question. So go through these places and change something without help.
**In simple words:** using a calculator is no problem if you understand the calculation.

**Expect this question.** A good answer: "I used it to understand an error and to compare parameters, and I tested the suggestions with my validation. The features are my own ideas." And then you must be able to prove it.

**What makes things worse:** "Everything is my own", while the code has comments that nobody writes. Some examiners recognise it at once, and then they ask much harder coding questions.

**During the viva itself,** AI help is forbidden, also the suggestions in the editor. Switch them off before you share your screen.

W: If you can't explain a line, it doesn't matter who wrote it. It counts against you.

### 65
Which resources did you use?
> Nobody invents everything themselves. Good sources are the course, the documentation, and notebooks by others. What makes it your own is the adaptation: what did you take over, and what did you have to change because your data was different?
**In simple words:** a good cook can say from whom they learned the recipe.

**Be specific:** "The scikit-learn page about ColumnTransformer" sounds real. "The internet" doesn't.

**The project rules matter here:** learning from public material is fine, copying solutions or notebooks isn't. If you took an idea, name it and show what you changed.

### 201 291
What did you learn from this project?
> Facts can be looked up, but experience can't. So don't ask yourself which models you know now, but what you would do differently from the first day. For many, it is the insight that an honest validation is worth more than a complicated model.
**In simple words:** what would you tell yourself on the first day?

**Three honest lessons that many share:** a good validation is worth more than a high public score. Simple features beat complicated models. Cleaning takes more time than training.

**Add a small story,** because it makes the answer believable: which mistake taught you this?

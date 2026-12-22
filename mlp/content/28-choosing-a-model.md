# Choosing and improving the model | Decide with evidence, and defend it. | Evaluate and improve
@lesson
**Start with a baseline.** It is the simplest possible model, and it tells you if the clever ones are worth it.

```python
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

models = {
    "Baseline": DummyClassifier(strategy="most_frequent"),
    "Logistic regression": LogisticRegression(max_iter=1000),
    "Random forest": RandomForestClassifier(random_state=42),
}
for name, clf in models.items():
    pipe = Pipeline([("prep", preprocess), ("clf", clf)])
    scores = cross_val_score(pipe, X_train, y_train, cv=5, scoring="f1_macro")
    print(f"{name:20} {scores.mean():.2f} ± {scores.std():.2f}")
```

**A fair comparison** uses the same data, the same folds and the same metric for each model.

**The score isn't everything.** Also look at the gap to the training score, the time, and how easily you can explain it.

**If you want a better score, work in this order:**

1. Fix the data: missing values, wrong types, leakage.
2. Add better features.
3. Try a stronger model.
4. Tune it.
5. Combine models.

The first two usually bring the most.
@end

## Comparing models
### 523
What is your baseline model? ~demo
> Somebody says: "My model has 70%." Is that good? If always saying the same already gives 68%, it is nearly worthless. The baseline is this comparison: the simplest thing you could do. Everything more complicated has to show that it is better.
**In simple words:** before you praise the new medicine, compare it with a sugar pill.

**What is a dummy model?** `DummyClassifier(strategy="most_frequent")` always says the largest class. If your model isn't better, it has learned nothing.

**Two steps are ideal:** the dummy shows the floor, and a logistic regression shows what a simple, real model reaches. Everything above that is the reward for your work.

**It also tests the pipeline.** If even the simple model runs from the file to the submission, the rest is easier to build.

### 33 1026 567 568 939
Which models did you try, and why? ~demo
> If you compare five similar models, you learn little. If you choose different kinds, each one answers a question. The linear one: is the pattern simple? The forest: does something bent help? The boosting: what is possible at most? So a list becomes an experiment.
**In simple words:** a bicycle, a car and a lorry. You try different vehicles, not three colours of the same car.

**The course's checklist wants at least three models from different families.** Logistic regression, random forest and LightGBM fit well. XGBoost, LightGBM and CatBoost alone are three brothers.

**For each model, prepare two sentences:** why you tried it, and what it showed you. "The linear model was fast and reached 0.61. That told me that the relation isn't linear."

### 990 50 824 850 851 494 495 1025 206
How did you compare the models and choose one? ~demo
> A race is fair only if everybody runs the same distance. So the same split, the same folds, the same metric. Then the validation score decides, with a look at the gap to the training. A model that is a tiny bit better but hugely overfitted isn't the better choice.
**In simple words:** a fair race: same track, same day, same watch.

**What the time column is good for:** 0.001 more isn't worth ten hours, neither in real life nor on Kaggle.

**"What was the difference between the ensemble and the single models?"** Add the ensemble as a row to the same table, so that you see the gain at once.

**Make it visible:** a small bar chart of the scores explains your choice in a second. An example is in the chapter on live plots.

| Model | Training F1 | Validation F1 | Time |
|---|---|---|---|
| Logistic regression | 0.78 | 0.77 | 2 s |
| Random forest | 0.99 | 0.82 | 40 s |
| Boosting | 0.90 | 0.85 | 25 s |
The numbers are only an example. Make this table with yours.

### 1024
What conclusions did you draw from the comparison?
> The table with the scores isn't the end, it is the beginning of the thinking. If trees clearly beat the line, the pattern is bent. If the forest has a large gap, it has learned by heart. If all are about equally good, the limit lies in the data and not in the model.
**In simple words:** the table isn't the end. What does it *tell* you about the data?

**Typical conclusions:**

- Trees far better than linear → curves or combinations matter.
- All about equal → the features are the limit, not the model.
- Forest with a large gap → the data is noisy.

**The second one is especially useful,** because it leads to a clear next step: better features instead of more models.

### 658
Several models have nearly the same score. How do you choose?
> 0.843 or 0.841, is that a difference? Look at how much the marks of the individual folds vary. If they vary by 0.01, both are equal, and chance has decided. Then other things may count: which is faster, simpler, easier to explain? Or you use both, if they are wrong in different places.
**In simple words:** two runners finish within a hundredth of a second. Then you take the one who eats less.

**The rule behind it** has a name: Occam's razor. Of two equally good explanations, take the simpler one.

**How to compare fairly:** use the same folds and look at them in pairs. If model A wins in all five folds by a little, that says more than an average.

### 524
How does the metric affect which model you choose?
> The metric is the referee. If you change it, somebody else may win. A model that ignores the rare class wins with accuracy and loses with macro F1. So the referee is chosen before the game, and not after you know the result.
**In simple words:** if the prize goes to the fastest, the sprinter wins. If it goes to the one who runs longest, the marathon runner does. The rules decide the winner.

**An example:** model A has an accuracy of 0.92 and never finds the rare class. Model B has 0.88 and finds half of it. With accuracy A wins, with macro F1 B does.

**The honest way:** choose the metric at the beginning and write it at the top of the notebook. Changing it later, until your favourite wins, is cheating yourself.

### 883
What are the advantages and disadvantages of each model?
> Every model is a compromise. The line is understandable but stiff. The forest is reliable but large. Boosting is strong but sensitive. KNN is simple but slow with many rows. SVM is good with little data and exhausting with a lot. If you know the weakness of each, you also know when to take which.
**In simple words:** each tool has a job that it does best, and one that it does badly.

| Model | Strong | Weak |
|---|---|---|
| Logistic regression | Fast, explainable | No curves |
| Decision tree | Readable | Overfits |
| Random forest | Good without tuning | Large, slow in prediction |
| Boosting | Very accurate | Many settings |
| KNN | Simple idea | Slow, needs scaling |
| SVM | Small data, many columns | Slow for many rows |

**Then connect it to your data.** "I had 40,000 rows, so an SVM with a kernel would have been too slow."

### 2190
What is the no free lunch theorem?
> A hammer is excellent, just not for screws. The theorem says: averaged over all imaginable problems, no model is better than another. Each one is good because it assumes something, for example that the world is smooth. If that is true for your data, it wins. That is why you have to try.

**In simple words:** there is no shoe for swimming, climbing and dancing.

**Then why is boosting nearly always used for tables?** Because most tables have similar properties: mixed columns, borders and combinations. For these, trees fit well. For images or a simple straight relation, other models win.

## The best model
### 72 422 789 909 910
What was your best model, and why is it suitable? ~demo
> "The best" needs a comparison: better than what, and by how much? And it needs a reason in the data: many categories, bent connections, strange values. A model wins because its strengths fit just these data. If you also name one weakness, you have really understood it.
**In simple words:** the winner's speech: who, by how much, why, and what still isn't perfect.

**"It had the highest score" is only the beginning.** Add what in the data made it win: many categories, curved relations, missing values.

**Know the winner from the inside.** From the moment you name it, all questions will be about this model: how it learns, what each parameter means, and which features it uses most.

**"Why is it better than your second one?"** If the gap is small, say so. "They are nearly equal. I took the faster one."

W: "Because it had the best score" is only half an answer. Say what in the **data** made it work.

### 300
Why did your model perform well?
> A good result has causes, and you can prove them. Take away a feature: does the score fall? Compare with a line: was it the bend? Look at the importance: what does the model rely on? "The model is just good" explains nothing. The experiment does.
**In simple words:** don't say "because it is a strong model". Show what helped.

**What permutation importance does:** it shuffles one column, so that it becomes useless, and looks at how much the score falls. A large fall means an important feature.

**Why it is more honest than the built-in importance:** the one built into trees favours columns with many different values. Permutation importance is measured on data that the model hasn't seen.

```python
from sklearn.inspection import permutation_importance

model.fit(X_train, y_train)
result = permutation_importance(model, X_test, y_test, n_repeats=5, random_state=42)
print(pd.Series(result.importances_mean, index=X_test.columns).sort_values(ascending=False).round(2))
```

### 2055
You tuned one model but submitted another. Why?
> Tuning improves a model compared with itself, not necessarily compared with others. If a runner trains and gets faster, another one can still be faster without training. What decides is the common comparison under equal conditions, and there the other one won.
**In simple words:** you trained one runner very hard, and the other was still faster.

**Expect a critical look:** "Then why didn't you tune the other one as well?" Answer honestly: time, computing limits, or the order in which you worked. And say what you would tune first.

**Don't claim that the submitted model was tuned** if it wasn't. The code shows it.

### 2096
How do you find out which features your model uses most?
> How do you find out who is important in a team? You can count how often somebody has the ball (built-in importance). You can send them off and see whether the team gets worse (permutation). Or you can go through a single game and look at what each one contributed (SHAP). Each way overlooks something, so use more than one.

**In simple words:** who is important in the team? You can count how often somebody had the ball, send them off and see if the team gets worse, or watch a single match in slow motion.

| Method | Question it answers | Weakness |
|---|---|---|
| Built-in | How much was it used in training? | Prefers columns with many different values |
| Permutation | How much worse is it without it? | Copies of a feature hide each other |
| SHAP | Why this answer for this row? | Slower, and an additional library |

```python
from sklearn.ensemble import RandomForestClassifier

few = X_train[["area", "rooms"]]
forest = RandomForestClassifier(random_state=42).fit(few, y_train)
print(pd.Series(forest.feature_importances_, index=few.columns).round(2))
```

**What to say about the result:** the two or three strongest features, whether you expected them, and what you did with the weakest ones.

**A warning sign:** one feature is far above all the others. Then ask if it already contains the answer.

**Important doesn't mean cause.** It only means that the model found it useful.

F: SHAP isn't on your list of allowed libraries. What then? (Use permutation importance from scikit-learn, and say that you know SHAP.)

### 2191
How do you save a trained model and use it later?
> A trained model exists only in memory. When you close the notebook, it is gone. So you save it as a file. The important thing is to save the whole pipeline, because the model alone doesn't know how to fill gaps and how to scale. And note the versions, or it may not open later.

```python
import joblib, os, tempfile

model.fit(X_train, y_train)
path = os.path.join(tempfile.mkdtemp(), "model.joblib")
joblib.dump(model, path)
again = joblib.load(path)
print((again.predict(X_test) == model.predict(X_test)).all())       # True
```

**In simple words:** put the finished cake into the freezer, instead of baking it again for every guest.

**Why the whole pipeline?** If you save only the classifier, the next user doesn't know the medians, the scaling and the list of cities.

**Pickle or joblib?** Both do the same. joblib is faster for large arrays. Never load a file from a stranger, because loading it can run code.

**On Kaggle in this project,** pickle was on the list of forbidden tools, since all the work must be visible in the notebook.

### 2192
What can go wrong after a model is in use? What is data drift?
> A model is a photo of the past. But the world goes on: prices rise, new brands appear, people behave differently. The model keeps answering as if nothing had happened, and gets worse without any error message. That is drift. So you have to watch it like a car: check regularly and retrain when necessary.

```drawing
drift
```

| Kind | What changes | Example |
|---|---|---|
| Data drift | The inputs | More customers from villages |
| Concept drift | The relation | The same flat costs more after a new metro line |

**In simple words:** a map from 1990 still looks nice, but the roads have changed.

**How would you use your model in a company?** Save the pipeline, put it behind an API, log the inputs and predictions, compare with the truth later, and retrain at fixed times. This scenario question appears at Level 2.

## Improving the score
### 328 725 290 790
How can you improve the model's performance? What did you do?
> Don't turn any knob before you know what is wrong. First look at the mistakes: which class, which range? Often a pattern shows itself there, and from it follows what is missing: a feature, more data, another model. Then change one thing, measure, keep it or throw it away.
**In simple words:** a doctor doesn't prescribe everything at once. First the diagnosis, then one treatment, then a check.

**"What could you do to improve your score?"** ends almost every viva. A strong answer has three concrete points for *your* project: "Class 2 and 3 are mixed up most, so I would make features that separate them. I would test target encoding for the city. And I would combine LightGBM with a different kind of model."

**What sounds weak:** "More data and more tuning." It is true for every project in the world.

**How to look at the mistakes:** take 20 wrong predictions and read the rows. Often you see a pattern in a few minutes.

### 45 228 105 112 336
Tell me about your Kaggle submissions: score, rank and history. ~demo
> The list of your submissions is a diary. Each entry is an idea and its result. If you go through it in order, you see your way: the first simple attempt, what helped, what didn't. A modest rank with a clear way is easier to explain than a good one without.
**In simple words:** the submissions page is your diary. Walk through it calmly, from the first to the last.

**Your notebook in the viva should be one that crossed the cutoff.** A simpler version that you understand is better than the highest one that you don't. If they ask about the best version, say honestly why you show this one.

**A point that costs marks elsewhere:** a submission made by uploading a CSV file isn't counted. Only those made from the registered notebook are.

Know these before the viva: the number of submissions, the best score, and which notebook version made the final one.

### 227
Which changes improved your leaderboard score?
> Of twenty changes, usually two or three brought nearly everything. If you know which, you know what matters in these data. The cases are especially instructive in which your own validation rose and the leaderboard didn't. There, something about your validation wasn't right.
**In simple words:** which three decisions brought you most of the way?

**A nice way to show it is a staircase:** baseline 0.55 → cleaned text column 0.63 → LightGBM 0.69 → group statistics 0.71. Four numbers tell the whole story.

**A failed idea is valuable.** "SMOTE improved my validation, but not the leaderboard. Class weights did the same job without it."

### 684
Why did your score change on the private leaderboard?
> The public leaderboard shows only a part of the test data. If you try fifty times and always keep what works better there, you adapt to this part, including its accidents. In the end, the other part counts. So your own cross-validation is the more honest adviser.
**In simple words:** the teacher corrects half of your exam first and tells you the mark. If you keep changing your answers until this half is perfect, the other half needn't be any better.

**How large may the change be?** A few thousandths are normal. A fall from 0.75 to 0.68 shows that you tuned on the public part, or that there was a leak.

**What helps:** trust your cross-validation, use few, well-considered submissions, and choose the final one by validation and not by the public score.

### 2097
Where does your model make the most mistakes? ~demo
> A model rarely makes mistakes evenly. Usually there is one weak spot. The confusion matrix shows which one, and then comes the most useful step: read ten of the wrong rows yourself. Often you see at once what they have in common, and what the model can't know, because it isn't in the table.

**In simple words:** a good student doesn't only look at the mark. They look at which questions were wrong.

```python
model.fit(X_train, y_train)
check = X_test.copy()
check["real"], check["guess"] = y_test, model.predict(X_test)
wrong = check[check["real"] != check["guess"]]
print(len(wrong), "of", len(check), "are wrong")
print((check["real"] != check["guess"]).groupby(check["condition"]).mean().round(2))    # share of mistakes per group
```

**Questions to ask the wrong rows:** Are they all from one city? Do they have missing values? Is the model unsure (a probability near the border), or is it very sure and wrong?

**The third question is useful.** Unsure mistakes need better features. Very sure mistakes are often wrong labels or a special case that the model has never seen.

**It often comes as** "Have you analysed where your model doesn't perform well?" and "Why is the performance for this group bad, and how will you improve it?" One prepared example from your own data is enough.

F: Can you do this with the Kaggle test file? (No, its answers are hidden. Use your validation part.)

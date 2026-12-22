# Hyperparameter tuning | Find better settings without fooling yourself. | Evaluate and improve
@lesson
**An oven has settings: temperature and time.** You choose them before you bake. A model has settings too, called **hyperparameters**, such as `max_depth` and `learning_rate`.

**Parameters are different.** The model learns those itself, such as the weights in linear regression.

**Tuning means: try several settings, test each fairly, keep the best.**

- **Grid search** tries every combination.
- **Random search** tries a fixed number of random combinations.

**Counting the trainings (a favourite question):**

```text
grid:    max_depth has 3 values, n_estimators has 2 values  →  6 combinations
cv = 5:  each combination is trained 5 times                →  30 fits
refit:   the best one is trained again on all training data →  +1
```

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GridSearchCV

forest = Pipeline([("prep", preprocess), ("clf", RandomForestClassifier(random_state=42))])
grid = {"clf__max_depth": [3, 6, None], "clf__n_estimators": [50, 100]}
search = GridSearchCV(forest, grid, cv=5, scoring="f1")
search.fit(X_train, y_train)
print(search.best_params_, round(search.best_score_, 2))
```

**The double underscore** means "the setting `max_depth` of the step named `clf`".
@end

## The basics
### 14 386
What are hyperparameters, and why do you tune them?
> An oven has knobs: temperature, time, top or bottom heat. The recipe is the same, but the cake depends on the settings. Hyperparameters are such knobs. You set them before the training, because the model can't learn them itself. Good defaults are often enough, and trying out finds the best for your data.
**In simple words:** the knobs of an oven: temperature and time. The oven doesn't find them by itself. You try, and you taste the result.

**"Why do we need tuning at all?"** Because the best depth for 1,000 rows isn't the best for a million. The defaults are a compromise for everybody.

**"If the model is already good, should you still tune?"** Yes, briefly, but with a sense of proportion: a good feature often brings more than ten hours of searching.

**For the MLP viva,** tuning is on the checklist. Make sure that the code and its output are visible in your notebook. If it can't be seen, it counts as missing.

### 107
What is the difference between parameters and hyperparameters?
> Who decides on the value? If the model finds it out from the data during training, it is a parameter, for example the weight of a feature. If you set it beforehand, it is a hyperparameter, for example the maximum depth. So parameters are the result, and hyperparameters are the rules of the game.
**In simple words:** in a car, the driver chooses the gear (hyperparameter), and the engine finds its own speed (parameter).

**A quick test:** do you write it in the brackets before `fit`? Then it is a hyperparameter. Does it appear only after `fit`, such as `coef_`? Then it is a parameter.

**A typical question:** "What is the difference between a hyperparameter and hyperparameter tuning?" The first is a *setting*, such as `max_depth`. The second is the *work* of finding a good value for it.

### 124 383 123
How does tuning work, and which methods are there?
> Tuning is systematic trying. You name the knobs and the values, and for every combination the model is trained and tested several times. The best average wins. The methods only differ in how they choose what to try: everything, something at random, or something that looks promising after the experience so far.
**In simple words:** you look for the best recipe for tea: how much, how hot, how long. You can try all combinations, some at random, or let your last tries guide you.

**"Manual versus systematic tuning"** is a typical question. By hand is fine for understanding what a setting does. But you see only one setting at a time, you forget what you tried, and nobody can repeat it. A search is complete, documented and repeatable.

**What Optuna does differently:** it remembers which areas gave good results, and it searches more there. It can also stop hopeless trials early.

**Check the rules:** if you use Optuna, make sure that the library is on the allowed list of your term. In the latest one, it wasn't named.

| Method | Idea |
|---|---|
| By hand | Change one setting at a time |
| Grid search | Every combination |
| Random search | Random combinations |
| Bayesian (Optuna) | Uses earlier results to choose the next try |

### 2188
What is Bayesian optimisation? What does Optuna do?
> Somebody is looking for the best restaurant in a city. They could try all of them or choose at random. A clever person learns: "it was good in this street, so I'll look here." Bayesian optimisation does it like that. Optuna is a tool for it and also breaks off attempts early that don't look promising.

```python norun
import optuna

def objective(trial):
    depth = trial.suggest_int("max_depth", 3, 10)
    rate = trial.suggest_float("learning_rate", 0.01, 0.3, log=True)
    candidate = XGBClassifier(max_depth=depth, learning_rate=rate)
    return cross_val_score(candidate, X_train, y_train, cv=3, scoring="f1_macro").mean()

study = optuna.create_study(direction="maximize")
study.optimize(objective, n_trials=30)
print(study.best_params)
```

**In simple words:** looking for treasure. Grid search digs everywhere, random search digs at random, and Bayesian search digs more where it has already found coins.

| | Grid | Random | Bayesian |
|---|---|---|---|
| Learns from earlier tries | No | No | Yes |
| Runs in parallel easily | Yes | Yes | Less well |
| Extra library | No | No | Yes |

**The words to know:** a *trial* is one try, a *study* is the whole search, the *objective* is what is improved, and *pruning* here means stopping a bad trial early.

**Check the rules of your term.** Optuna wasn't on the list of allowed libraries in the latest one.

## Grid and random search
### 729
What is GridSearchCV?
> Grid search is thorough: it writes down all the combinations and tries every one. So it surely finds the best one on the list. The price is that it multiplies: three knobs with five values each are already 125 combinations, and each is trained several times.
**In simple words:** you try every key on the ring until the door opens best.

**What the three letters CV mean:** cross-validation. Each combination is tested on several folds, so that a lucky split can't win.

**The attributes to know:** `best_params_` (the winning settings), `best_score_` (their average score in the folds), `best_estimator_` (the finished model), and `cv_results_` (the complete table).

**A question that surprises:** "Is `best_score_` your final score?" No. It is a little too good, because it is the best of many. The final check uses data that wasn't in the search.

### 775 607
What is RandomizedSearchCV? What is n_iter?
> If there are 10,000 combinations, you can't try them all. Random search simply draws some of them, for example 20. How many is set by `n_iter`. So you decide on the time and not on the size of the list. And surprisingly often, one of them is nearly as good as the best.

```drawing
grid-random
```

**In simple words:** instead of all 500 keys, you try 30 at random. The chance is good that a very good one is among them.

**With numbers:** if 5% of all combinations are "very good", then 60 random tries find at least one of them with a probability of about 95%.

**`loguniform`** draws values so that the area from 0.01 to 0.1 is searched as much as the one from 10 to 100. For C and the learning rate, this is what you want.

**Without `random_state`,** you get other combinations each time.

```python
from scipy.stats import loguniform
from sklearn.model_selection import RandomizedSearchCV

search = RandomizedSearchCV(model, {"clf__C": loguniform(0.01, 100)}, n_iter=8, cv=3,
                            scoring="f1", random_state=42)
search.fit(X_train, y_train)
print(len(search.cv_results_["params"]), search.best_params_)      # 8 combinations tried
```

### 11 1044 2053 527
Compare GridSearchCV and RandomizedSearchCV. Why did you choose one?
> Usually, only one or two of the knobs really matter, you just don't know which. Grid search tries only a few values of the important one, again and again with others. Random search tries a new value each time. So with the same number of attempts, it sees more of what matters. For a small list, grid search is fine.

```drawing
grid-random
```

**In simple words:** grid search checks every table in the restaurant. Random search asks at ten tables and gets a good idea too.

**This is in the top five of Level 1 questions.** A complete answer has three parts: how each one works, when you use which, and which one you took and why.

**Why random is often enough:** suppose that only the depth matters and the other setting doesn't. A 5 × 5 grid makes 25 trainings but tests only 5 different depths. Random search with 25 tries tests up to 25 different ones.

**A good combination:** first random with a wide range, then a small grid around the best point.

| | Grid | Random |
|---|---|---|
| Tries | All combinations | `n_iter` combinations |
| Values | Lists | Lists or distributions |
| Best in the grid | Always found | Maybe |
| Time | Grows quickly | You decide |

### 614 612 2054
How many fits does GridSearchCV run?
> Count like with a menu: 3 starters and 2 main courses give 6 combinations. Each one is tested as often as there are folds, so with 5 folds 30 times. In the end, the winner is trained once more on all the data: 31. This calculation tells you beforehand if you have time for a coffee or for a whole night.
**In simple words:** combinations times folds, plus one for the end.

**Practise with your own numbers.** Example: `max_depth` has 3 values, `learning_rate` 3 and `n_estimators` 2. That is 18 combinations. With 5 folds: 90 fits, plus 1 is 91.

**Where the "plus one" comes from:** `refit=True`. The best settings are trained once more on all the training data.

**A favourite follow-up:** "One fit takes 2 minutes. How long does it take?" 91 × 2 is about 3 hours. With `n_jobs=4`, it is roughly a quarter of that.

F: How do you see it while it runs? (`verbose=1` prints "Fitting 5 folds for each of 6 candidates, totalling 30 fits".)

### 1043 526
How many fits does RandomizedSearchCV run?
> Here the list doesn't matter, only the number of draws. 20 draws with 5 folds each are 100 trainings, plus one at the end. So you know the time beforehand, no matter how many values you write into the list.
**In simple words:** you decide how many tries you pay for, and not the size of the menu.

**An example with a trap:** the lists have 2 × 2 = 4 combinations, and `n_iter=10`. Only 4 are possible, so it tries 4 and shows a warning.

**With distributions,** such as `loguniform`, there are infinitely many values, so all 10 are really tried.

### 574
What does cv control in a search?
> For each combination, the search needs a mark that you can trust. `cv` says how this mark is made: into how many parts the data is cut, or by which rule. More parts give a steadier mark and cost more time. With persons or with time, a plain number isn't enough, and you give a suitable splitter.
**In simple words:** how many different examiners each recipe must convince.

**A larger number isn't always better.** `cv=10` doubles the time compared with 5, and the winner is often the same. For slow models, 3 is a fair compromise. Say it like that if it was your reason.

**A mistake with grouped data:** if you made a careful group split by hand and then use `cv=5` in the search, the groups are mixed again inside the search.

### 148 2058 838 869
What do n_jobs and verbose do?
> These two settings change nothing about the result. `n_jobs` says how many helpers work at the same time, and -1 means everyone you have. `verbose` says how much you hear about it: silence or a report after each step.
**In simple words:** `n_jobs` is the number of cooks. `verbose` is how much they talk while cooking.

**"What is verbose in your code?"** It changes nothing in the result, only the printed messages. `verbose=0` keeps the notebook clean, but in a long training you don't know if it is still running.

**`n_jobs` inside and outside:** if both the search and the model use all cores, they get in each other's way. Give the cores to only one of them.

F: Is `n_jobs=-1` always best? (No. Each worker needs memory, so a large dataset can crash the notebook.)

### 525
Which scoring metrics can a search use?
> The search needs to know what "better" means. You tell it with the name of a metric. For errors there is a small trap: the search always looks for the largest value, but a small error is better. That is why their names begin with neg_, so the error is counted as negative.
**In simple words:** you tell the search what "good" means. If you say nothing, it uses its own opinion.

**The default** is the model's own `score`: accuracy for classifiers and R² for regression.

**Why "neg"?** A search always looks for the *highest* value. An error should be small. So scikit-learn multiplies it by −1, and −5 is better than −9.

**For several classes,** `"f1"` alone gives an error, because it is made for two. Write `"f1_macro"`.

W: Errors have "neg" in the name because the search always looks for the **highest** value. An RMSE of 5 appears as -5.

### 2189
What is successive halving (HalvingGridSearchCV)?
> A competition with several rounds: many begin, and everyone gets only a short time. The best third goes on and gets three times as much. So the weak ones cost hardly anything, and in the end only the best get the full effort. Instead of time, the combinations here get rows.

```drawing
halving
```

**In simple words:** a tournament. In the first round everybody plays a short match, and only the winners play the long ones.

```python
from sklearn.experimental import enable_halving_search_cv          # noqa: needed before the next import
from sklearn.model_selection import HalvingGridSearchCV
from sklearn.tree import DecisionTreeClassifier

search = HalvingGridSearchCV(DecisionTreeClassifier(random_state=42), {"max_depth": [1, 2, 3, 4, 5, 6]},
                             factor=3, cv=3, random_state=42)
search.fit(X_train[["area", "rooms"]], y_train)
print(search.n_candidates_, search.n_resources_)       # fewer candidates, more rows each time
```

**The risk:** a combination that needs much data to shine, such as a deep model, may be thrown out too early.

## Your own tuning
### 22 49 326 327 1028 928 306 478 969 938
Explain the tuning you did. Which settings, and why those values? ~demo
> A tuning is told completely if somebody could repeat it: which model, which settings, which values, how many folds, which metric. And what came out of it: before and after. If you know why you chose just these settings, for example because the model was overfitting, it is a story and not a list.
**In simple words:** tell it like an experiment: what did you change, what did you measure, and what came out?

**The feared follow-up is "Why these values?"** Never say "at random". Say "I started around the default of 31 leaves, and tried 15, 31, 63 and 127, always about twice as many. The best was 63, in the middle of my list, so I didn't have to extend it."

**If the values came from a tool or a tutorial,** be honest, and explain what each parameter does. The understanding is what counts.

**If the output is no longer visible,** because the search takes hours, write the best values and scores in a text cell. Then you can show them without running it again.

Prepare this small table for your own notebook:

| Setting | Values tried | Best | Why it matters |
|---|---|---|---|
| `max_depth` | 3, 6, None | 6 | Limits overfitting |

### 890 728
Why did you choose exactly these settings and values?
> You don't turn all the knobs, only those that change a lot. For trees, that is how complex they may become. Begin roughly: 3, 6, 12. If 6 is the best, look between 4 and 8. And if the best value lies at the edge of your list, the search isn't over, because something even better may be behind it.
**In simple words:** first you turn the large knobs, and later the small ones.

**How to justify a range:** the default is the middle. Then go up and down with factors. For the learning rate: 0.01, 0.03, 0.1, 0.3. For the depth: 4, 6, 8, 10.

**The sign that you must extend it:** the best value is the smallest or the largest in the list. The real best one may lie outside.

F: Why not tune everything? (The number of combinations would explode, and many settings hardly change the score.)

### 348 349 968
On how many models did you tune, and why only on those?
> Tuning costs time, so invest it where it is worthwhile. First let all models run with simple settings. Someone who is far behind rarely wins through fine adjustments. So you only refine the best two or three.
**In simple words:** in a competition, you don't give everybody the expensive training camp. You first see who runs fast.

**"Why didn't you tune your final model any further?"** A fair answer: "The last rounds brought less than 0.002, which is less than the difference between the folds. New features promised more."

**Is comparing untuned models unfair?** A little. Say it yourself: "A model that I dropped might have become better with tuning. I gave each one reasonable settings to reduce this risk."

### 926 967 657 347
How long did the tuning or training take? What if it is too slow?
> The time is made up of three things: how many combinations, how many folds, how long one training takes. If it is too long, you can save on each of them. The nicest trick: search with a tenth of the rows, because good settings are usually good there too, and train the final model with everything.
**In simple words:** the examiner wants to know if you know your own project. A rough number is enough.

**How to make it faster, ordered by effect:**

1. Tune on a sample, such as 30% of the rows, and train the end result on all.
2. Use 3 folds instead of 5.
3. Use random search with a fixed number of tries.
4. Use early stopping, so that bad combinations end quickly.

**"You tuned on half of the data. Is that allowed?"** Yes, if you say so. The best settings for a large sample are usually close to the best ones for all the data.

### 975 927 2051 2052
Did tuning improve the score? Should you tune a model that is already good?
> Tuning is the final polish, not the foundation. Often it brings one percent, while a good new feature brings five. And be careful with small gains: if the marks of the folds differ by 2 points anyway, a gain of 0.5 may be pure luck.
**In simple words:** polishing a car makes it nicer, but not faster. First check that the engine is right.

**How to judge a gain:** the scores of the folds go from 0.70 to 0.73. If tuning brings 0.003, this is inside the normal noise.

**If the tuned model is worse,** that is no shame. "The default was already good for this data" is a result too. Show both numbers.

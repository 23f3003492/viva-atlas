# Splitting, cross-validation and leakage | Test honestly, or the score means nothing. | Prepare the data
@lesson
**A student who sees the exam paper before the exam gets full marks, and nobody learns anything from it.** A model tested on its own training rows is the same. So we hide some rows.

- **Training set:** the model learns from it.
- **Validation set:** you compare models and settings on it.
- **Test set:** used once at the end. In your project, Kaggle keeps its answers hidden.

```python setup
from sklearn.model_selection import train_test_split

X = df.drop(columns=["price", "sold_fast"])
y = df["sold_fast"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)
```

The examples in the next chapters use these four names.

**Cross-validation is a fairer test.** Split the training data into 5 parts. Train on 4, test on the fifth, and repeat until each part was the test once. The average of the 5 scores depends less on luck.

**Data leakage** means that the model got information in training that it won't have in real life. The score looks great, and then the model fails on new data.

**The most common leak:** scaling or imputing the whole table **before** splitting. The mean then includes the test rows. **The fix:** split first, and put every step inside a pipeline.
@end

## Splitting
### 2057 573
What are the training, validation and test sets? Why do you need validation?
> Think of school. The training set is the exercise book: you learn from it. The validation set is the mock exam: you see what works and change something. The test set is the final exam: once, at the end. If you practise with the final exam, your mark says nothing any more.

```drawing
three-parts
```

**In simple words:** the training set is the textbook, the validation set is the practice exam, and the test set is the real exam. If you have seen the real questions before, your mark says nothing.

**Why isn't one hidden part enough?** You try 50 settings and take the best one on the test set. One of them was simply lucky there. The practice exam is allowed to be used many times. The real one isn't.

**With cross-validation,** you don't need a fixed validation set. The folds take turns.

**"Train, validation and test: what is each for?"** is one of the most important questions. Answer with three verbs: learn, choose, prove.

F: What does Kaggle's test file have? (Only features. The answers are hidden, so you can't calculate the score yourself.)

### 532 246 1006 531
Explain your train-test split. What changes with another ratio? ~demo
> It is about sharing a cake. The more rows for training, the more the model can learn. The more for testing, the more reliable the mark. 80 to 20 is a good habit and not a law. With a million rows, 1% for testing is already 10,000 and more than enough.
**In simple words:** you have 100 practice questions. The more you study, the better you learn, but you must keep a few unseen ones, to test yourself honestly. With only two left, the test is pure luck.

**What changes, in one line each:** 90:10 gives more to learn from, but a shaky score. 60:40 gives a steady score, but a weaker model.

**For a small dataset** use cross-validation instead of arguing about the ratio. Every row is then used for both, at different times.

**"Where did you do it, and why there?"** Be able to scroll to the cell. The important sentence is: "Before the imputer and the scaler learn anything."

F: What is the default in `train_test_split`? (25% for the test.)

### 794 800
What does stratify do, and why use it?
> If only 5 of 100 rows are positive and you split at random, it can happen that none of them lands in the test. Then you can't measure anything. stratify makes sure that both parts have the same mixture as the whole. With classes, you should nearly always use it.

```drawing
stratified
```

**In simple words:** when you divide a class of 8 girls and 2 boys into two groups, you put one boy into each. Without thinking about it, both could end up in the same group.

**How large is the risk?** With 10 rare rows in 200 and a test part of 20%, you expect 2 in the test. By chance it can be 0, and then recall for this class can't even be calculated.

**"Why stratified K-fold and not normal K-fold?"** It is the same idea for each fold. The answer in one sentence: "So that each fold has the same share of every class as the whole data."

```python
print(y_train.mean(), y_test.mean())        # 0.5 0.5
```
F: Can you stratify a regression target? (Not directly. You can cut it into ranges first and stratify by those.)

### 440 897 898
What does random_state=42 mean? Why 42?
> A computer can't really roll dice. It calculates numbers that look random, from a starting value. The same starting value gives the same numbers, and so the same split. `random_state` fixes it, so that you can repeat your result tomorrow. Which number you take doesn't matter.
**In simple words:** it is the number of a shuffled deck of cards. If you tell a friend "deck number 42", they get the cards in exactly the same order as you.

**Why you need it:** if the split changes at each run, you don't know whether the score rose because of your new feature or because of an easier test part.

**Don't tune it.** If you try 100 seeds and keep the best one, you have only found the luckiest split. Some examiners ask this as a trick question.

W: Don't try many values and keep the one with the best score. That is only fitting to luck.

### 831 863
How do you make your results reproducible?
> If you start your notebook again tomorrow, the same should come out. That fails at three points: chance (fix `random_state`), different versions (note them), and cells that were run in a wild order. The last one is the most common. So restart and run everything from top to bottom before you submit.
**In simple words:** a recipe that gives the same cake tomorrow and in your friend's kitchen.

**Why it can still differ a little:** training on a GPU, or with many threads, can add numbers in a different order, so the last decimals change. That is normal.

**On Kaggle,** the best proof is "Save & Run All". It starts from zero and shows that no cell depends on something that you deleted long ago. Do this well before the viva, because tuning cells can run for hours.

W: Some models can still differ slightly when they use several threads or a GPU.

## Cross-validation
### 67 2056 87
What is cross-validation, and how does K-fold work?
> One single exam can be lucky. So you let the model take five. The data is cut into five parts, and each part is the exam once, while the model learns from the other four. You get five marks. Their average is more reliable than one, and their spread shows how much chance is involved.

```drawing
k-fold
```

**In simple words:** five friends share the practice questions. Each time, four study theirs and are tested on the fifth friend's questions. After five rounds, every question has been used as a test exactly once.

**What the two numbers mean:** the average tells how good the model is. The spread tells how much this depends on luck. 0.82 ± 0.01 is trustworthy, and 0.82 ± 0.08 isn't.

**How large should K be?** 5 or 10 are normal. A larger K means more training data for each round, but also more time.

**"Which of the five models do you submit?"** None. They exist only to estimate the quality. After that, you train one new model on all the training data. Some people average the five instead, and that is fine too.

```python
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

scores = cross_val_score(DecisionTreeClassifier(max_depth=3, random_state=42),
                         X_train[["area", "rooms"]], y_train, cv=5, scoring="f1")
print(len(scores), scores.mean().round(2), scores.std().round(2))
```
F: Which model do you use at the end? (None of the five. You train a new one on all the training data.)

### 699
Which cross-validation did you use? ~demo
> The way of cutting must fit the data. With classes, every part should have the same mixture. If several rows belong to one person, the person must stay on one side. With time, the test must always lie after the training. If you cut wrongly, all your marks are too good, and you only notice it later.
**In simple words:** choose the test so that it looks like the real task. If you will meet new customers, test with new customers. If you will predict next month, test on a later month.

**The most common reason for a wrong choice** is the default. `cv=5` uses stratified folds for classifiers and normal folds for regression, both *without* shuffling. If your file is sorted, for example by price, this gives strange folds. Use `shuffle=True`.

**If you used a single split,** say so and give the reason: "Training takes 30 minutes, so I used one stratified split. For the final comparison, 5 folds would be more reliable."

| Data | Splitter |
|---|---|
| Classification | `StratifiedKFold` |
| Regression | `KFold(shuffle=True)` |
| Repeated owners | `GroupKFold` |
| Time order | `TimeSeriesSplit` |

### 320 319 318
What is time series cross-validation, and what does its number of splits mean?
> You can't learn from tomorrow's newspaper. `TimeSeriesSplit` respects this: it trains on January and tests on February, then trains on January and February and tests on March, and so on. So the training part grows, and the test always lies in the future. `n_splits` says how often this is done.

```drawing
time-series-split
```

**In simple words:** you practise with the exam papers of 2020 to 2022 and test yourself on 2023. Then you practise with 2020 to 2023 and test on 2024. Never the other way round.

**Look at the output in the example:** the numbers on the left are always smaller than those on the right. This is the picture of "learn from the past, test on the future".

**Its price:** the first folds train on very little data, so their scores are often lower. That is expected.

**`gap`** leaves some rows out between the two parts. It helps when neighbouring days are almost equal.

```python
from sklearn.model_selection import TimeSeriesSplit

for train, test in TimeSeriesSplit(n_splits=3).split(range(8)):
    print(train.tolist(), test.tolist())
# [0, 1] [2, 3]
# [0, 1, 2, 3] [4, 5]
# [0, 1, 2, 3, 4, 5] [6, 7]
```

### 2038 2039
Why use a group split or GroupKFold?
> A patient appears in the table with ten measurements. If seven are in training and three in the test, the model recognises the patient and not the illness. The mark is excellent, and with a new patient it fails. So all the rows of one person belong together, on one side.

```drawing
group-split
```

**In simple words:** to test whether a teacher can teach *new* children, you can't test with children who were already in the class.

**"Why GroupKFold and not a normal split?"** is a typical question. The answer has two halves: "Several rows belong to the same owner. With a random split, the model would recognise the owner instead of learning the pattern, and the score would be too good."

**How to discover that you need it:** a column such as customer, shop or building has far fewer different values than rows.

**Groups and classes together:** `StratifiedGroupKFold` tries to keep both rules.

```python
from sklearn.model_selection import GroupKFold

owner = ["a", "a", "b", "b", "c", "c"]
for train, test in GroupKFold(n_splits=3).split(range(6), groups=owner):
    print({owner[i] for i in train} & {owner[i] for i in test})      # set(): nobody is on both sides
```
F: When is it not needed? (If the hidden test data has the same owners as the training data, a random split may match it better.)

### 2094
Why use StratifiedKFold instead of KFold?
> Cut a cake without looking, and one piece may have all the cherries. `KFold` cuts like that. If a class is rare, one part has many of them and another none, and the marks jump. `StratifiedKFold` distributes the cherries evenly, so all five exams are equally difficult.

```drawing
stratified
```

**In simple words:** if you divide sweets among five children, KFold just counts the sweets. The stratified version also takes care that everyone gets some of the chocolate ones.

**See the difference:**

```python
from sklearn.model_selection import KFold, StratifiedKFold

labels = np.array([0] * 16 + [1] * 4)                   # a sorted file with a rare class
rows = np.zeros((20, 1))
for name, splitter in (("KFold", KFold(4)), ("Stratified", StratifiedKFold(4))):
    print(name, [int(labels[test].sum()) for _, test in splitter.split(rows, labels)])
# KFold [0, 0, 0, 4]
# Stratified [1, 1, 1, 1]
```

With KFold, three of the four folds have no rare class at all, so its recall can't be measured there.

**Shuffling helps KFold,** but only by chance. Stratifying guarantees it.

**For regression** you can't use it directly, because the target has no classes. You can cut the target into ranges and stratify by those.

F: Does `cross_val_score` stratify by itself? (Yes, if the model is a classifier and `cv` is a number. But it doesn't shuffle.)

### 2133
What is leave-one-out cross-validation?
> This is the extreme form: every single row is the exam once, and the model learns from all the others. No data is wasted. But with 10,000 rows you have to train 10,000 times. So it is worth it only when you have very little data, perhaps 50 rows.

**In simple words:** in a class of 20, everybody is examined once, and the other 19 help to prepare.

```python
from sklearn.model_selection import LeaveOneOut

print(LeaveOneOut().get_n_splits(np.zeros((20, 3))))       # 20 trainings
```

**Why not always use it?** With 50,000 rows, it means 50,000 trainings. For most projects, 5 or 10 folds give nearly the same answer.

**A detail:** precision or F1 can't be calculated for a single row. You collect all the predictions first and calculate the score once.

### 2134
What is the difference between hold-out validation and cross-validation?
> Hold-out is one exam, and cross-validation is several with an average. One exam is quick, but perhaps the questions happened to suit you. With a huge dataset that hardly matters, so one split is enough. With a few thousand rows, the average is clearly more trustworthy.

| | Hold-out | Cross-validation |
|---|---|---|
| Trainings | 1 | K |
| Every row is tested | No | Yes |
| Best for | Large data, slow models | Small and medium data |

**In simple words:** hold-out is one practice exam. Cross-validation is five, and you look at the average.

**Can you use both?** Yes, that is the clean way: keep a test part aside, use cross-validation on the rest for all decisions, and look at the test part once at the end.

### 2135
What is nested cross-validation?
> If you try 100 settings and take the best mark, some luck is in it: with a hundred attempts, somebody always has a good day. So the mark of the winner is a little too good. Nested cross-validation separates the two tasks. Inside, the setting is chosen, and outside, a part that was never involved gives the mark.

**In simple words:** if ten people guess and you praise only the best guess, it looks better than it is. The outer loop tests the winner with new questions.

```python
from sklearn.model_selection import GridSearchCV, cross_val_score
from sklearn.tree import DecisionTreeClassifier

few = X_train[["area", "rooms"]]
inner = GridSearchCV(DecisionTreeClassifier(random_state=42), {"max_depth": [2, 3, 5]}, cv=3)
print(cross_val_score(inner, few, y_train, cv=4).mean().round(2))        # an honest score for "search + model"
```

**The price:** 3 values × 3 folds, plus 1, is 10 fits, and that 4 times: 40 fits.

**Did you need it?** Usually not in a project with a separate test part. That part does the job of the outer loop.

## Data leakage
### 118 628
What is data leakage, and when does it happen?
> A student has seen the exam questions beforehand. The mark is great and says nothing. Data leakage is the same: information gets into the training that the model won't have in reality. Often it is quite inconspicuous, for example a mean that was calculated over all rows, including those of the test.

```drawing
leakage
```

**In simple words:** a student who has seen the exam paper the evening before. The mark is excellent, and it says nothing about the student.

**Three typical ways it gets in:**

1. **A column from the future,** such as "date of cancellation" when you predict who cancels.
2. **Preprocessing on all the data,** so that the mean contains the test rows.
3. **The same thing twice,** once on each side of the split.

**How strong is each one?** The first can give 99% and destroy the project. The second usually changes the score only a little, but examiners love to find it, because it shows whether you understand the principle.

**"Where could there be leakage in your notebook?"** Have an answer ready, even if it is "I checked these three places and found none".

T: Predicting if a patient has a disease, with "medicine given for that disease" as a feature. The model is almost perfect and useless, because the medicine comes after the diagnosis.
F: What makes you suspect it? (A score that is too good, or one feature that is far more important than the rest.)

### 627 865 2037
How did you prevent data leakage? ~demo
> The rule is simple: whatever is learned may only be learned from the training data. This applies not only to the model but also to every mean, every maximum and every list of categories. If you split first and pack all the steps into a pipeline, it happens by itself. Columns from the future you have to find yourself.
**In simple words:** wash your hands *before* you cook, not after. The split comes first, and everything that learns comes later.

**Why a pipeline does it for you:** in cross-validation, the whole pipeline is trained again in each fold. The imputer, the scaler and the encoder see only the training part of this fold. By hand, you would have to repeat all steps five times, and one mistake would be enough.

**Steps that learn nothing are harmless,** such as `area / rooms` or a log. You may do them before the split.

**What about target encoding?** This is the most dangerous one, because it uses the answer. It must be inside the folds.

```python
from sklearn.preprocessing import StandardScaler

scaler = StandardScaler().fit(X_train[["area"]])      # learn from the training data only
train_scaled = scaler.transform(X_train[["area"]])
test_scaled = scaler.transform(X_test[["area"]])      # transform only, never fit
```

### 832 2006
Why not train on the full data from the start? Why train on it at the end?
> There are two phases with different goals. As long as you compare, you need rows that the model doesn't know, or you can't tell who is better. When the decision has been made, these rows no longer need to be hidden, and they can help the model to learn. You then know its quality only from the comparison before.
**In simple words:** during your studies you keep some questions for practice exams. The night before the real exam, you study these as well, because now there is no reason to hold them back.

**"Did you train the final model on all the data or only on 80%?"** Look it up in your notebook now. Both are possible, but you must know it.

**One thing to take care of with early stopping:** it needs a validation part. For the final training, use the number of trees that you found before, and train without early stopping.

# Boosting: XGBoost, LightGBM and CatBoost | Each new tree fixes what is still wrong. | Models
@lesson
**Boosting is like correcting an essay again and again.** The first draft is rough. The second correction fixes the largest mistakes, and the next one fixes what is left.

**With numbers:** a house costs 100.

1. The first guess is the average of all prices: 60. The error is 40.
2. A small tree learns to predict the **error**, and says 40.
3. We add only a part of it, say 0.1 of it: 60 + 4 = 64. The error is now 36.
4. The next tree learns the new error, and so on.

The 0.1 is the **learning rate**. Small steps are safer, but need more trees.

**Bagging or boosting?**

| | Bagging | Boosting |
|---|---|---|
| Trees | Independent, at the same time | One after another |
| Each tree | Deep | Shallow |
| Mainly reduces | Variance | Bias |
| Too many trees | Harmless | Can overfit |

**XGBoost, LightGBM and CatBoost** are three fast versions of the same idea, gradient boosting.

```python
from xgboost import XGBClassifier

boost = Pipeline([("prep", preprocess), ("clf", XGBClassifier(n_estimators=100, learning_rate=0.1, max_depth=3))])
print(round(boost.fit(X_train, y_train).score(X_test, y_test), 2))
```
@end

## The idea
### 6 418
What is boosting, and how does it learn?
> A student does an exam, looks only at the mistakes, and practises exactly those. Then again. Boosting works in the same way: the first small tree is quite bad. The second learns what the first got wrong, the third what is still wrong after that. In the end, all of them are added up.

```drawing
boosting-rounds
```

**In simple words:** you write an essay, and a friend marks the mistakes. You correct them, and the next friend looks only at what is still wrong. After ten friends, the essay is very good.

**The sentence with the key words:** "sequential, each new model learns from the errors of the previous ones, and their outputs are added."

**What is learned inside the iterations?** In each round, a small tree is built that predicts the *remaining errors*. So it learns in which regions the current model is too high or too low.

**The risk** is in the last rounds: when only noise is left, the trees learn the noise.

F: How is AdaBoost different? (It gives wrongly predicted rows more weight. Gradient boosting trains the next tree on the remaining error.)

### 15 1038 734 2043 2044
What is the difference between bagging and boosting? Which reduces bias, and which variance?
> Bagging is a jury: everyone judges independently, and then they vote. That calms down models that are too excited (less variance). Boosting is a relay race: each one starts where the previous one stopped, and corrects. That improves models that know too little (less bias). So a jury can work at the same time, a relay race can't.

```drawing
bagging-boosting
```

**In simple words:** bagging is a jury. Everybody decides alone, and then they vote. Boosting is a relay race. Each runner starts where the one before stopped.

**This is probably the most important theory question.** Learn four differences:

| | Bagging | Boosting |
|---|---|---|
| Training | In parallel | One after another |
| Data | Random samples | All, with focus on the errors |
| Reduces | Variance | Bias |
| Example | Random forest | XGBoost, LightGBM, CatBoost, AdaBoost |

**"Which one can overfit more easily?"** Boosting, because it keeps learning. That is why it needs a learning rate and early stopping.

**"Which has the deeper trees?"** Bagging. In boosting, the trees are kept small.

F: But XGBoost uses many CPU cores? (Yes, inside each tree, to find the splits faster. The trees still come one after another.)

### 419 2045
What is gradient boosting? What does each new tree learn?
> The model begins with one number for everybody, for example the average price. For each house, something is still missing: the remaining error. A small tree learns to predict this error, and a part of its answer is added. Now a smaller error is left, and the next tree takes care of that. In general, the trees learn the negative gradient, the direction in which the loss falls.

```drawing
boosting-rounds
```

**In simple words:** the real price is 100. The first guess is 70, so 30 is missing. The next tree learns "add about 30". With a learning rate of 0.1 it adds 3, and now 27 is missing. And so on.

**Why "gradient"?** The missing part, 30, is exactly the negative gradient of the squared error (apart from a factor of 2). For other losses, such as log loss, the "missing part" is the difference between the true class and the predicted probability.

**The connection to gradient descent:** there, you move the weights against the gradient. Here, you add a whole tree that points in this direction.

**The final prediction:** the first guess + rate × tree 1 + rate × tree 2 + …

```python
from sklearn.tree import DecisionTreeRegressor

target = df["price"]
guess = np.full(len(df), target.mean())
for step in range(3):
    small = DecisionTreeRegressor(max_depth=2, random_state=42).fit(df[["area", "rooms"]], target - guess)
    guess += 0.5 * small.predict(df[["area", "rooms"]])
    print(step + 1, round(((target - guess) ** 2).mean(), 1))       # the error falls each time
```

### 2160
What is AdaBoost, and how does it work?
> After each round, AdaBoost says: "Look at these, you got them wrong." The rows with a mistake get more weight, so the next tree has to deal with them. In the end, all the trees vote, but not equally: whoever made fewer mistakes has more to say.

**In simple words:** a teacher repeats exactly those exercises that many got wrong in the last test.

**The steps:**

1. All rows have the same weight.
2. Train a stump, a tree with one question.
3. Calculate its error and give it a vote: a small error means a strong vote.
4. Raise the weights of the wrong rows, and repeat.

| | AdaBoost | Gradient boosting |
|---|---|---|
| Corrects by | New weights for rows | Learning the remaining error |
| Usual trees | Stumps | Small trees |
| Outliers | Very sensitive | Depends on the loss |

**Why is it sensitive to outliers?** A wrong label is predicted wrong each time, so its weight grows and grows, until the model thinks about hardly anything else.

## The three libraries
### 89 954
How does XGBoost work?
> XGBoost follows the same idea as gradient boosting but does it more carefully and faster. It looks not only at the slope but also at the curvature, so it knows better how far to go. It punishes complicated trees. And if a value is missing, it learns on which side such rows belong.
**In simple words:** normal gradient boosting asks "in which direction is it better?" XGBoost also asks "how strongly does the road bend?" With that, it can judge better how far to go.

**"Explain the mathematical workflow."** The steps:

1. Start with a constant prediction.
2. For every row, calculate the gradient g and the second derivative h of the loss.
3. For every possible split, calculate the gain from the sums of g and h on both sides.
4. Take the split with the largest gain, but only if it is larger than `gamma`.
5. The value of a leaf is −G / (H + λ), where G and H are the sums in it.
6. Multiply by the learning rate, add it, and repeat.

**Where is the regularisation?** λ (`reg_lambda`) makes the leaf values smaller, and `gamma` forbids splits that bring too little.

### 92 953 185 736
How does LightGBM work, and why is it fast?
> What takes so long in boosting? Trying every possible border for every feature. LightGBM sorts the values into about 255 drawers and only tries the borders between them. And it always continues growing where it brings the most. So it is fast and gets by with little memory. With little data, it easily learns too much.

```drawing
tree-growth
```

**In simple words:** instead of comparing each single price, you sort the prices into 255 boxes and compare only the boxes. And instead of cleaning the whole house evenly, you always clean the dirtiest room next.

**The four ideas with their names,** which make the answer sound complete:

| Idea | Name |
|---|---|
| Values are put into bins | Histogram-based splitting |
| The best leaf grows first | Leaf-wise growth |
| Rows with small errors are partly skipped | GOSS |
| Rarely used columns are bundled | EFB |

**Its danger** follows from the second idea: with little data, single leaves become very deep and specific. Lower `num_leaves` or raise `min_child_samples`.

**GOSS has to be switched on.** In normal use, LightGBM works with bins, leaf-wise growth and bundling.

### 735
What is the difference between level-wise and leaf-wise growth?
> Two gardeners grow a tree. The first grows it evenly, floor by floor (level-wise). The second always looks for the branch that promises the most and continues only there (leaf-wise). With the same number of leaves, the second usually achieves more. But a branch can become very deep and learn single rows by heart.

```drawing
tree-growth
```

**In simple words:** level-wise is painting a house floor by floor. Leaf-wise is always painting the ugliest wall first.

**Compare trees with 8 leaves:** level-wise always gives a balanced tree of depth 3. Leaf-wise may go down 6 questions on one side and stop after 1 on the other.

**That is why `max_depth` alone doesn't limit LightGBM well.** `num_leaves` does. A usual rule is to keep `num_leaves` clearly below 2 to the power of `max_depth`.

**"How does the tree grow in XGBoost?"** Level by level, by default. With `grow_policy="lossguide"`, it can also grow leaf-wise.

### 591 592 915 12 2047
Compare XGBoost, LightGBM and CatBoost.
> All three are the same idea in different versions. XGBoost is the experienced all-rounder. LightGBM is built for speed with large tables. CatBoost is built for columns with words and works well without much tuning. The differences in the score are often small, so try them out on your data.
**In simple words:** three brothers with the same parents. XGBoost is the careful one, LightGBM the fast one, and CatBoost the one who understands words.

**"Give me three differences between XGBoost and LightGBM."**

1. **Growth:** level by level against leaf by leaf.
2. **Speed and memory:** LightGBM is usually faster on large data.
3. **Small data:** LightGBM overfits more easily there.

**A fourth one, if they want more:** LightGBM handles categories directly if the column has the type `category`. XGBoost supports it too, but in many versions you must switch it on with `enable_categorical=True`.

**Be careful with "LightGBM is the best".** On your data, only your validation can say that.

| | XGBoost | LightGBM | CatBoost |
|---|---|---|---|
| Tree growth | Level-wise by default | Leaf-wise | Balanced, same question on a level |
| Strength | Reliable, much control | Speed on large data | Categories, good defaults |
| Main size setting | `max_depth` | `num_leaves` | `depth` |

### 279 2046
What is CatBoost, and why choose it?
> Many tables are full of words: city, brand, profession. You normally have to encode them, and with target encoding you easily give the answer away. CatBoost does it itself and looks only at rows that came before in a random order. So a row never helps to describe itself.
**In simple words:** CatBoost reads the word "Pune" and asks: "How did the houses in Pune do *that I have already seen*?" It never looks at the row it is just working on.

**How the encoding works:** the rows are put in a random order. For each row, the category gets the average target of the *earlier* rows with the same category, mixed with a general average. So a row never sees its own answer. This is called ordered target statistics.

**Its trees are special too:** all nodes on one level ask the same question. Such trees are called symmetric or oblivious. They are very fast in prediction and overfit less.

**Before you name it as your reason,** check your notebook. If you encoded the categories yourself, you didn't use this strength.

```python norun
from catboost import CatBoostClassifier

cat = CatBoostClassifier(iterations=300, learning_rate=0.05, cat_features=["city", "condition"], verbose=0)
cat.fit(X_train, y_train)         # text columns are allowed, but fill missing categories first
```

### 911 952
Can gradient boosting be converted into LightGBM?
> You can't turn a finished cake into another one, but you can use the other recipe. LightGBM is a way of doing gradient boosting. So you exchange the model in the pipeline and train again. Because the settings have other names and other defaults, you have to tune again too.
**In simple words:** you can't turn a finished cake into a different one. But you can bake again with another recipe.

**What translates into what:** `max_depth` stays, `min_child_weight` is close to `min_child_samples` but not the same, and `n_estimators` and `learning_rate` have the same meaning.

**A confusion behind this question:** "gradient boosting" is the *method*. LightGBM, XGBoost and scikit-learn's `GradientBoostingClassifier` are *programs* that use it.

### 2104
Calculate one round of XGBoost by hand.
> Boosting sounds mysterious until you have calculated one round with four rows. For each row: what does the model say, and what is right? The difference is the gradient. In each leaf you add these up and divide by a second sum that says how sure the step is. Out comes a correction, and a small part of it is added.

**In simple words:** each row says how much it is wrong and in which direction. The leaf listens to all its rows and suggests one common correction.

**Four rows, and the start is 0.5 for everybody:**

| Row | Real class | p | g = p − y | h = p(1 − p) |
|---|---|---|---|---|
| 1 | 1 | 0.5 | −0.5 | 0.25 |
| 2 | 1 | 0.5 | −0.5 | 0.25 |
| 3 | 0 | 0.5 | +0.5 | 0.25 |
| 4 | 0 | 0.5 | +0.5 | 0.25 |

A split separates rows 1 and 2 from rows 3 and 4. With λ = 1:

```text
left leaf:   G = -1.0, H = 0.5   value = -G / (H + λ) = 1.0 / 1.5 = 0.67
right leaf:  G = +1.0, H = 0.5   value = -0.67
gain = ½ × ( G²left/(H+λ) + G²right/(H+λ) - G²all/(Hall+λ) ) = ½ × (0.67 + 0.67 - 0) = 0.67
```

With a learning rate of 0.3, rows 1 and 2 get +0.2. That is a score, so it goes through the sigmoid: from 0.50 to 0.55. In the next round, the same is done with the new probabilities.

```python
g, h = np.array([-0.5, -0.5]), np.array([0.25, 0.25])
leaf = -g.sum() / (h.sum() + 1)
print(round(leaf, 2), round(1 / (1 + np.exp(-0.3 * leaf)), 2))      # 0.67 0.55
```

**What λ does here:** without it, the value would be 1.0 / 0.5 = 2. With it, 0.67. So it makes each correction more careful.

**For LightGBM and CatBoost,** this calculation is nearly the same. LightGBM differs in how it finds and grows the splits, and CatBoost in how it handles categories and avoids the leak.

F: What does `gamma` do in this example? (If it were larger than 0.67, the split wouldn't be made at all.)

### 2161
What is the difference between gradient boosting (GBM) and XGBoost?
> XGBoost is a further development, not a different idea. The classic version only knows the direction in which the error falls. XGBoost also knows the curvature, so it can choose its step better. In addition, it has a brake against trees that are too complicated, and it searches with several cores at the same time.

| | Classic GBM | XGBoost |
|---|---|---|
| Uses | Gradient | Gradient and second derivative |
| Regularisation | Learning rate, tree size | Also lambda, alpha, gamma |
| Missing values | Must be filled | Handled |
| Speed | One core | Several cores |

**In simple words:** the same car, but with a better engine, brakes and a navigation system.

**Which one is in scikit-learn?** `GradientBoostingClassifier` is the classic one. `HistGradientBoostingClassifier` is modern and works in a similar way to LightGBM: with bins, several cores and missing values.

### 2162
What is HistGradientBoosting in scikit-learn?
> scikit-learn's older gradient boosting tries every single value as a border, and that takes forever with 100,000 rows. The version with Hist first sorts the values into drawers, like a histogram, and only tries the borders of the drawers. It also copes with gaps by itself.

```python
from sklearn.ensemble import HistGradientBoostingClassifier

columns = ["area", "rooms", "age"]                 # age has missing values, and that is fine
fast = HistGradientBoostingClassifier(max_iter=100, random_state=42).fit(X_train[columns], y_train)
print(round(fast.score(X_test[columns], y_test), 2))
```

**In simple words:** the LightGBM idea, already in the toolbox, without another installation.

**Two names that differ:** the number of trees is called `max_iter` here, and not `n_estimators`. And it has no `feature_importances_`, so use permutation importance.

## Comparing with other models
### 58 2048
What is the difference between random forest and XGBoost or LightGBM?
> In a forest, large trees grow next to each other and then vote. In boosting, small trees grow one after the other, and each repairs something. A forest is hard to ruin. Boosting can achieve more but has more screws that you can turn in the wrong direction.
**In simple words:** a random forest asks a hundred people at the same time. Boosting asks one after another, and each hears what is still wrong.

**What differs in the trees:** deep in the forest, small in boosting. In a forest you could remove any tree without harm. In boosting, each tree depends on the ones before it.

**What to say about tuning:** a forest is good with its default settings. Boosting has more settings that matter, so it can become better, but also worse.

**When would you take the forest?** With noisy labels, little time for tuning, or as a robust comparison.

### 202
What is the difference between XGBoost and Extra Trees?
> Extra Trees goes one step further than a random forest: even the borders are chosen at random. That sounds crazy, but it makes the trees very different and very quick, and the vote evens it out. XGBoost does the opposite: each tree is built carefully and depends on the ones before.
**In simple words:** Extra Trees chooses the split limits by throwing dice, and lets the large number of trees repair it.

**Why would random limits help?** The trees become even more different from each other, so the average is calmer. It is also faster, because the best limit doesn't have to be searched.

**Compared with random forest:** by default, Extra Trees uses all the rows for each tree, without a bootstrap sample.

### 387 522
Why did you use only tree or boosting models?
> Tables have a special character: columns with completely different meanings, jumps, gaps, many exceptions. Trees can deal with that naturally, because they ask one question after the other. But "everybody does it" isn't a reason. A simple model next to it shows whether the effort was worth it.
**In simple words:** you used only one kind of tool. The examiner wants to know if that was a decision or a lack of ideas.

**The good answer has two parts:** why trees fit the data, and what you tried besides. "I had mixed columns, missing values and curved relations. A logistic regression with the same folds was clearly weaker."

**If all three of your models are boosting models,** expect criticism. They belong to the same family. The checklist asks for different families, so add a linear model or a random forest to the comparison, even if it loses.

## Settings
### 299 325 842
What do the main boosting parameters mean?
> Imagine a team that improves a text one after the other. How many people (`n_estimators`)? How much may each one change (`learning_rate`)? How deep do they go into details (`max_depth`)? Does everyone see the whole text or only a part (subsample, colsample)? With these four questions, you can explain nearly every setting.
**In simple words:** how many helpers, how much each may change, how detailed each may be, and how much of the data each sees.

**How to group them, if you must explain many:**

- **Amount of learning:** `n_estimators`, `learning_rate`
- **Size of the trees:** `max_depth`, `num_leaves`, `min_child_weight`
- **Randomness:** `subsample`, `colsample_bytree`
- **Punishment:** `reg_lambda` (L2), `reg_alpha` (L1), `gamma`

**"What is reg_lambda in your code?"** You must be able to answer this for your own notebook. Go through every parameter in your final model, one by one, and write a sentence for each. If you can't, remove it and check if the score changes.

| Parameter | Higher value means |
|---|---|
| `n_estimators` | More learning, slower, may overfit |
| `learning_rate` | Bigger steps, fewer trees needed, may overfit |
| `max_depth` | More complex trees |
| `subsample`, `colsample_bytree` | Less randomness |
| `reg_lambda`, `reg_alpha`, `gamma` | Simpler trees |

### 839 871
What are colsample_bytree, bylevel and bynode?
> All three hide a part of the columns so that the trees become different. They differ in how often the draw takes place: once per tree, once per level, or at each split. And they multiply. With 64 columns and three times one half, only 8 are left at the end.
**In simple words:** before the match, 32 of 64 players are chosen. Before each half, half of those. And before each kick, again half.

**The calculation:** 64 × 0.5 = 32, × 0.5 = 16, × 0.5 = 8.

**Why hide columns at all?** If one feature is very strong, every tree would begin with it. If it is sometimes missing, the others get a chance, and the model depends less on one column.

**In LightGBM** the names are `feature_fraction` (per tree) and `feature_fraction_bynode`.

### 518 1014 2083
What are the important LightGBM parameters?
> LightGBM grows leaf by leaf, so the most important brake isn't the depth but the number of leaves (`num_leaves`). `min_child_samples` makes sure that no leaf speaks about just three rows. The learning rate and the number of trees belong together: if one is smaller, the other has to be larger.
**In simple words:** the first knob to turn is the number of leaves. Everything else is fine-tuning.

**A sensible order for tuning:** fix the learning rate at 0.05 with early stopping → `num_leaves` → `min_child_samples` → the two fractions → the regularisation.

**Names that mean the same:** `bagging_fraction` is `subsample`, `feature_fraction` is `colsample_bytree`, and `min_data_in_leaf` is `min_child_samples`. It confuses many people that both versions appear in tutorials.

**One trap:** `bagging_fraction` has no effect unless `bagging_freq` is larger than 0.

W: If you set `max_depth=5`, keep `num_leaves` at or below 2⁵ = 32.

### 470
Why did you choose that learning rate?
> A small rate learns carefully and needs many trees, a large one learns quickly and overlooks details. So you don't try the rate alone, but let early stopping find the matching number of trees each time. At some point, the smaller value brings only hours of waiting and no better score.
**In simple words:** small steps are safer but take longer. You choose the smallest steps that you still have time for.

**What a good answer contains:** the values that you tried, how you found the number of trees for each, and the trade between score and time.

**If you took it from a tutorial,** say it like this: "I started with 0.05, because it is a common value for this size of data. I didn't compare it with others. I would do that next, with early stopping."

If you used the default (0.1 in LightGBM), say so. Don't invent a search.

### 2163
What do reg_alpha, reg_lambda and gamma do in XGBoost?
> All three say to a tree: "Don't exaggerate." `reg_lambda` makes large leaf values smaller. `reg_alpha` can set small ones to zero. `gamma` asks before each split: "Does it bring at least this much?" If not, the split isn't made.

**In simple words:** lambda says "speak more quietly", alpha says "if you have nothing to say, be silent", and gamma says "open a new room only if it is worth it".

| Setting | Default | Higher value |
|---|---|---|
| `reg_lambda` | 1 | Smaller leaf values |
| `reg_alpha` | 0 | More leaves with value 0 |
| `gamma` | 0 | Fewer splits |

**In LightGBM,** `reg_alpha` and `reg_lambda` have the same names, both 0 by default. The relative of gamma is `min_split_gain`.

**Where to see lambda at work:** the card "Calculate one round of XGBoost by hand" shows how it shrinks a leaf from 2 to 0.67.

## Overfitting and early stopping
### 517 1010 516 1009 2050
What is early stopping? If the best score is at iteration 100, when does it stop?
> If you practise too long for a mock exam, you learn its questions by heart. So you stop when the marks no longer get better. But a mark can fall for a moment and rise again, so you wait a while. This waiting is the patience. With the best at 100 and a patience of 50, it ends at 150, and the state from 100 is used.

```drawing
early-stopping
```

**In simple words:** you taste the soup every minute. If it hasn't become better for ten minutes, you turn off the stove, and you serve the best version.

**A small scenario, as examiners like to give:** the validation loss is 0.50, 0.42, 0.40, 0.41, 0.42, 0.43, and the patience is 3. The best is round 3, and after three rounds without improvement, it stops at round 6. The model uses round 3.

**What do you need?** A validation part that isn't used for training, and a metric to watch.

**"Does logistic regression have early stopping?"** The normal one stops when the weights hardly change, which is something else. `SGDClassifier(early_stopping=True)` really watches a validation score.

```python
from sklearn.datasets import load_breast_cancer
from xgboost import XGBClassifier

data = load_breast_cancer()
A, B, a, b = train_test_split(data.data, data.target, random_state=42, stratify=data.target)
early = XGBClassifier(n_estimators=1000, learning_rate=0.1, early_stopping_rounds=20, eval_metric="logloss")
early.fit(A, a, eval_set=[(B, b)], verbose=False)
print(early.best_iteration < 1000)          # True: it stopped early
```
W: The rows used for early stopping have influenced the model. Report the final score on other rows.

### 2059
Is early stopping the same as hyperparameter tuning?
> Early stopping answers one question: how long do I train? It does so during a single training. Tuning answers many: how deep, how fast, how many columns? For each answer, a new training is needed. In practice you do both: tuning chooses the settings, and early stopping finds the right end each time.
**In simple words:** early stopping decides when you leave the party. Tuning decides which party you go to.

**Why do people mix them up?** The number of trees *is* a hyperparameter, and early stopping finds it. But it finds only this one, and in a single training.

**How they work together:** in each trial of the tuning, a different depth and learning rate is used, and early stopping finds the right number of trees for exactly this combination. So you don't have to put `n_estimators` into the search.

### 872 873 840 841 445
XGBoost overfits. Should you change learning_rate and n_estimators?
> First understand what is happening: the late trees no longer learn a pattern, only noise. So fewer trees help, or a stop at the right moment. A smaller learning rate also helps, but then you need more trees, so you never change just one of the two. If that isn't enough, make the trees simpler.
**In simple words:** the student has begun to learn the answers of the practice exam by heart. Stop earlier, use fewer details, and vary the questions.

**The order you would try:**

1. Early stopping, because it costs nothing.
2. Smaller trees: `max_depth` from 8 to 5.
3. More randomness: `subsample` and `colsample_bytree` at 0.8.
4. Larger `min_child_weight`, more `reg_lambda`.
5. A lower learning rate with more trees.

**What to look at:** not only the gap. If the validation score rises, it was a good change, even if there is still a gap.

W: Lowering only the learning rate, with the same number of trees, may cause underfitting.

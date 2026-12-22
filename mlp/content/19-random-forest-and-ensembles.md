# Random forest and ensembles | Many models together beat one. | Models
@lesson
**Ask one friend to guess a cow's weight, and the guess may be far off. Ask 100 people and take the average, and it is often very close.** The mistakes cancel each other. That is an **ensemble**.

**It only works if the people think differently.** If all of them copy the same friend, 100 guesses are as bad as one.

**There are three ways to combine models:**

| | Idea | Example |
|---|---|---|
| **Bagging** | Same model on different samples, trained separately, then vote | Random forest |
| **Boosting** | Models in a row, each fixing the last one's mistakes | XGBoost |
| **Stacking** | Different models, and one more that learns to combine them | Ridge on top |

**A random forest makes its trees different in two ways:**

1. Each tree gets a random sample of the **rows**, with repeats.
2. At each split, it may choose from a random part of the **columns** only.

```python
from sklearn.ensemble import RandomForestClassifier

forest = Pipeline([("prep", preprocess), ("clf", RandomForestClassifier(n_estimators=200, random_state=42))])
print(round(forest.fit(X_train, y_train).score(X_test, y_test), 2))
```
@end

## Ensembles and bagging
### 411 617 912
What is an ensemble model, and which types are there?
> One expert can be mistaken. If you ask ten and combine their answers, the mistakes often cancel each other out. That works only if they are good and don't all make the same mistake. The kinds of ensembles differ in how the experts work together: next to each other, one after the other, or with a boss who decides.
**In simple words:** ask one person how many sweets are in the jar, and the answer may be far off. Ask a hundred and take the average, and it is surprisingly good.

**The condition:** the people must not copy from each other. If all models make the same mistake, the average has the same mistake.

**The four types in one line each:**

- **Bagging:** the same model on different samples, side by side.
- **Boosting:** the same kind of model, one after another.
- **Voting or averaging:** different models, equal or weighted votes.
- **Stacking:** a further model learns how to combine them.

**"Did the ensemble beat the single models?"** Know both numbers. If the gain was small, say so.

F: What is hard and soft voting? (Hard voting counts the predicted classes. Soft voting averages the probabilities.)

### 7 499
What is bagging? How much data does each model use?
> If you give ten people the same book, they learn the same. So with bagging, everyone gets a slightly different one: rows are drawn at random, and some come twice, others not at all. So each model sees about 63% of the different rows. In the end, they vote. The mistakes of the individuals cancel each other out.

```drawing
bagging-boosting
```

**In simple words:** each expert gets a different pile of old cases to study. Some cases appear twice, others are missing. Because of that, the experts think a little differently, and their common opinion is more reliable.

**Bootstrap by hand:** from the rows 1, 2, 3, 4, 5 you draw five times and put each one back: 2, 5, 2, 1, 4. Row 3 is missing, and row 2 appears twice.

**Why 63%?** The chance that a certain row is never drawn in n draws is (1 − 1/n)ⁿ. For many rows, that is about 0.37.

**A bagging example to name:** random forest. If they ask for the difference from bagging in general, a forest also uses a random part of the *columns* at each split.

F: What is the test on the unused rows called? (The out-of-bag score, `oob_score=True`.)

### 452
Why are bagging and boosting usually better than a single tree?
> A single deep tree is moody: change three rows, and it looks completely different. Bagging asks many of these moody trees and takes the average, so it becomes calmer. Boosting begins with trees that know too little and lets each one improve the last. The first lowers the variance, the second the bias.
**In simple words:** a single deep tree is like a person who changes their mind with every new story. A group of them is calmer, and a team that learns from mistakes is better still.

**Which problem does each one solve?** Bagging helps against *nervousness* (variance). Boosting helps against *being too simple* (bias).

**What you lose:** you can't draw 500 trees on one page. If a bank must explain each decision, one small tree may be the better choice, although it is less accurate.

### 500
What is a weak learner?
> A weak learner knows only a little more than a coin. A tree with a single question is like that. Alone it is nearly useless. But if you put hundreds of them together cleverly, each with a small, different piece of knowledge, a strong model comes out. This is the idea behind boosting.
**In simple words:** a student who gets 55 out of 100 true-or-false questions right. Alone not impressive, but better than a coin.

**Why start with weak ones?** A strong, deep tree already explains the training data completely. Nothing would be left for the next one to learn. Small trees leave room for the team.

**The smallest tree** has only one question and is called a stump. AdaBoost often uses stumps.

### 2157
What is the out-of-bag score?
> In bagging, each tree doesn't see about a third of the rows. For this tree, they are as good as new. So you can test it on them without putting anything aside. If you do that for all the trees, you get a validation score as a gift.

```python
from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(n_estimators=200, oob_score=True, random_state=42)
forest.fit(X_train[["area", "rooms"]], y_train)
print(round(forest.oob_score_, 2), round(forest.score(X_test[["area", "rooms"]], y_test), 2))
```

**In simple words:** in a jury, each member judges only the cases that they haven't prepared themselves.

**When not to rely on it:** with groups or time order. Out-of-bag rows are chosen at random, so rows of the same owner can be on both sides.

### 2158
What is the difference between hard voting and soft voting?
> Three friends decide about a film. Hard voting: each says yes or no, and the majority wins. Soft voting: each says how sure they are, and the average counts. If one is absolutely sure and the other two are nearly undecided, the result can be different. Soft uses more information, but the probabilities must be honest.

**An example where they disagree:** three models give the probability of class 1 as 0.9, 0.4 and 0.4.

- **Hard:** the votes are 1, 0, 0 → class 0.
- **Soft:** the average is 0.57 → class 1.

```python
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression

vote = VotingClassifier([("linear", LogisticRegression(max_iter=1000)),
                         ("forest", RandomForestClassifier(random_state=42))], voting="soft")
print(round(vote.fit(X_train[["area", "rooms"]], y_train).score(X_test[["area", "rooms"]], y_test), 2))
```

**In simple words:** hard is raising hands. Soft is saying how sure you are.

## Random forest
### 94 184 2042
What is a random forest, and how does it work?
> A forest is many trees that were deliberately made different. Each sees other rows, and at every question it may choose only from a few random features. So not all of them ask the same thing first. Each one is mistaken in its own way, and the vote evens it out. That is why it overfits much less than one deep tree.

```drawing
forest-vote
```

**In simple words:** you ask a hundred doctors. Each has seen other patients, and each may look at only some of the test results. Then they vote.

**The steps for explaining it aloud:**

1. Draw a random sample of rows for each tree.
2. At each split, look only at a random part of the columns.
3. Let the tree grow.
4. Let all trees vote, or take the average for numbers.

**Why the two random parts?** If all trees saw the same data and always used the strongest column first, they would be almost identical, and voting would be pointless.

**"Random forest: supervised or unsupervised?"** Supervised, because each tree needs the correct answers.

### 359
Do all trees get all the features?
> No, and this is the trick. If there is one very strong feature, every tree would begin with it, and all of them would look alike. Then the vote brings nothing. So at each split, only a random selection may take part. The trees become different, and their mistakes no longer go in the same direction.
**In simple words:** in each round of a quiz, you may use only four random hints out of sixteen. Sometimes the best hint is missing, and you must learn to use the others.

**With numbers:** 16 features, the square root is 4. So each split chooses the best out of 4 random columns, and the next split draws 4 new ones.

**For regression** in scikit-learn, the default is all features (`max_features=1.0`). This detail is easy to get wrong.

**The effect of a smaller number:** the trees become more different, but each one becomes weaker.

W: scikit-learn's `RandomForestRegressor` uses all features at each split by default (`max_features=1.0`).

### 54 520
Why did you use, or not use, random forest?
> A forest is like a reliable car: it starts at once, needs little care, and nearly always takes you there. You don't have to scale, and it finds curves by itself. A racing car (boosting) can be faster if you know how to tune it. So a forest is a good first choice and a good comparison.
**In simple words:** it is the reliable family car. Not the fastest, but it starts every morning, and you don't have to be a mechanic.

**"Why boosting instead of random forest?"** is the usual form of this question. An answer with evidence: "I tried both with the same folds. The forest had 0.68 and LightGBM 0.71, and LightGBM trained much faster. The forest also had a larger gap between the training and the validation score."

**If you didn't try it,** say that you would add it as a comparison, because it belongs to another family of models. The Level 1 checklist asks for models from different families.

### 845
What are the important parameters of random forest?
> There are two questions. How large may each tree become (`max_depth`, `min_samples_leaf`)? And how different should they be (`max_features`)? The number of trees is no danger: more only means more stable and slower. `n_jobs` changes only the speed.
**In simple words:** how many experts, how detailed each one may be, and how much they may see.

**If you can tune only two,** take `min_samples_leaf` and `max_features`. Just set `n_estimators` high enough, such as 300, and don't tune it.

**What not to say:** "n_jobs improves the score." It only uses more processor cores.

**`random_state`** isn't a parameter to tune either. It only makes the result repeatable.

| To reduce overfitting | Change |
|---|---|
| Smaller trees | Lower `max_depth`, raise `min_samples_leaf` |
| More different trees | Lower `max_features` |

### 70 323 610 611
What is n_estimators? What happens with 2,000 trees, and why use 100?
> If you ask 100 people about the weight of an ox, the average is quite good. With 2,000 it hardly gets better, it only takes longer. It is the same with a forest: at some point, more trees bring nothing, but they don't harm either. With boosting it is different, because there each new tree changes the result.
**In simple words:** ask ten people, and the average may be off. Ask a hundred, and it is good. Ask ten thousand, and you get almost the same answer, but it takes all day.

**The important difference, which is often asked:** in a random forest, more trees don't overfit. In boosting they can, because each new tree continues to learn, at the end only the noise.

**"What is n_estimators in XGBoost?"** The number of trees, which is also the number of boosting rounds. For several classes, XGBoost builds one tree *per class* in each round.

### 161
What is the loss function of a random forest?
> In boosting, all the trees work on a common goal. In a forest, each tree works for itself: at every split it looks for the best sorting (Gini or squared error) and knows nothing about the others. So there is no number that the whole forest makes smaller, only many small decisions and a vote at the end.
**In simple words:** there is no common boss with one goal. Each tree works for itself, and only the votes are counted at the end.

**Compare with boosting:** there, one loss for the whole team exists, and each new tree is built in order to reduce it. This is a deep difference between the two, and naming it makes a very good impression.

**The setting is called `criterion`:** `"gini"`, `"entropy"` or `"log_loss"` for classification, and `"squared_error"` for regression.

### 2159
How does a random forest calculate feature importance?
> Each split brings a little order. If you note which feature it was, and add it up over all trees, you see who has contributed how much. That is quick, but not quite fair: a feature with many different values has more chances to be chosen, even if it is only chance.

**In simple words:** whoever tidied up the most gets the most points.

**The weakness in practice:** a random ID column with a different value in each row can look important, because it offers so many possible splits. Permutation importance on validation data shows that it is worthless.

**How to show it:** `pd.Series(forest.feature_importances_, index=X.columns).nlargest(10).plot(kind="barh")`.

F: What does an importance of 0.4 mean? (This feature brought 40% of the total gain in purity. It doesn't say whether it raises or lowers the prediction.)

## Combining different models
### 505 503
How does stacking work? How does a Ridge model combine other models?
> Several experts give their opinion, and a boss has learned whom to trust when. In stacking, the predictions of the models are the input of a last model. If it is a Ridge, it learns one weight per expert. Important: the boss must judge the experts by rows that they didn't know, or it trusts the one who learned best by heart.

```drawing
stacking
```

**In simple words:** three advisers give you their opinions. After some time you know who is reliable in which question, and you weigh their words. The final model does exactly this.

**Why must the predictions come from cross-validation?** An adviser who has already seen the answers always looks perfect. The final model would trust the one who memorises best.

**Stacking or blending?** Stacking uses cross-validated predictions and learns the combination. Blending usually uses one held-out part or fixed weights. Many people use both words for everything.

**Keep the final model simple,** such as logistic regression or Ridge. A complicated one overfits quickly, because it has only a few columns.

```python
from sklearn.datasets import load_diabetes
from sklearn.ensemble import RandomForestRegressor, StackingRegressor
from sklearn.linear_model import LinearRegression, Ridge

data = load_diabetes()
stack = StackingRegressor(
    [("linear", LinearRegression()), ("forest", RandomForestRegressor(n_estimators=50, random_state=42))],
    final_estimator=Ridge(), cv=5)
stack.fit(data.data, data.target)
print(stack.final_estimator_.coef_.round(2))        # one weight for each model
```

### 501 502
How did you choose the weights of your ensemble?
> If one expert is better, their voice should count more. But how much? You try it out on validation data, for example 60 to 40. Equal weights are a surprisingly good beginning. If you choose the weights by the Kaggle score, you adapt to a small part of the test data that happens to be public.
**In simple words:** in a team, the best player gets the ball more often, but not every time.

**A clean way to do it:** save the validation predictions of each model, try weights from 0 to 1 in steps of 0.1, and calculate the metric for each mix. This takes seconds, because no model is trained again.

**Say how sure you are:** if 0.6/0.4 and 0.5/0.5 differ only in the fourth decimal, the weights don't really matter.

```python
a, b = np.array([0.2, 0.9, 0.6]), np.array([0.4, 0.5, 0.9])     # two models' probabilities
print((0.7 * a + 0.3 * b).round(2))                              # [0.26 0.78 0.69]
```

### 594 593
What is blending? Why can the score change after it?
> Blending mixes predictions like colours. If two models make different mistakes, one is too high where the other is too low, and the average is better than both. If they are nearly the same, nothing happens. And if one is much worse, it pulls the other down.
**In simple words:** mix two photos of the same scene that are blurred in different places, and the result is sharper. If both are blurred in the same place, nothing is gained.

**When it can get worse:** a model with 0.72 is mixed with one with 0.60. The weak one pulls the good one down, unless its weight is very small.

**A simple check before you blend:** calculate the correlation between the predictions of two models. Near 1 means that they say the same thing, so there is little to gain.

W: For an error such as RMSLE, a **lower** score is better. "It decreased" is good news there.

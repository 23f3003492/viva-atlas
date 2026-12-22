# Overfitting and underfitting | Learn the pattern, not the noise. | Evaluate and improve
@lesson
**Three students prepare for an exam:**

- One hardly studied. Bad in practice, bad in the exam. **Underfitting.**
- One memorised every answer. Perfect in practice, bad in the exam. **Overfitting.**
- One understood the topic. Good in both. **A good fit.**

**You find it by comparing two scores:**

| Training | Validation | Diagnosis | What to do |
|---|---|---|---|
| Low | Low | Underfitting | Stronger model, better features |
| Very high | Much lower | Overfitting | Simpler model, more data |
| High | Close to it | Good fit | Small tuning |

```python
from sklearn.tree import DecisionTreeClassifier

for depth in (1, 3, None):
    t = Pipeline([("prep", preprocess), ("clf", DecisionTreeClassifier(max_depth=depth, random_state=42))])
    t.fit(X_train, y_train)
    print(depth, round(t.score(X_train, y_train), 2), round(t.score(X_test, y_test), 2))
```

The tree without a limit scores 1.0 in training. It has memorised the data.

**Bias and variance** are the same idea in other words. **Bias** is the error of a model that is too simple. **Variance** is the error of a model that changes too much with its training data.
@end

## Recognising it
### 10 918
What are overfitting and underfitting?
> One student learns the answers of old exams by heart. In the exam, the questions are a little different, and he fails: overfitting. Another only read the headings and fails everywhere: underfitting. The third understood it and can solve new tasks. That is the one you want.

```drawing
fit-three-ways
```

**In simple words:** one student learns the answers of old exams by heart and fails when the questions change: overfitting. Another reads only the chapter titles: underfitting. The good student understands the ideas.

**This is a core question.** Add three things to the definition, and you have a complete answer: how you recognise it, an example from your models, and what you did about it.

**Two examples to have ready:** a decision tree without a depth limit gets 100% in training and 75% in validation. A straight line for a curved relation is bad on both.

### 275 917 964 2022
How do you recognise them from the results? ~code
> You need two marks, one on known data and one on new data. Known very good, new clearly worse: learned by heart. Both bad: not understood. Both good and close together: that is how it should be. One mark alone tells you nothing about it.

```drawing
depth-curve
```

**In simple words:** compare the marks in the practice exam and in the real exam.

| Training | Validation | Diagnosis |
|---|---|---|
| 0.99 | 0.70 | Overfitting |
| 0.60 | 0.59 | Underfitting |
| 0.74 | 0.72 | Good, as far as this model goes |
| 0.70 | 0.80 | Suspicious. Check the split |

**"How do you see it in a random forest?"** Its training score is always close to 1, because the trees are deep. So the gap alone doesn't mean much there. Look at whether the *validation* score gets better with smaller trees.

```python
model.fit(X_train, y_train)
train_score, test_score = model.score(X_train, y_train), model.score(X_test, y_test)
print(round(train_score, 2), round(test_score, 2), "gap", round(train_score - test_score, 2))
```
F: How large a gap is too large? (There is no fixed number. The validation score matters more. A model with a gap can still be the best one.)

### 235
Did your own model overfit? What is your evidence? ~demo
> Nearly every model overfits a little, so the question isn't whether, but how much, and what you did about it. The proof is two numbers side by side, training and validation. If the gap became smaller after a change and the validation stayed as good, you did the right thing.
**In simple words:** say your two numbers, name the gap, and tell what you did about it. An honest "yes, a little" is better than "no".

**If you don't have the training score,** calculate it before the viva. It is one line, and this question comes in nearly every session.

**A mature answer:** "There is a gap of 0.08. I could close it with stronger regularisation, but then the validation score fell too. So I accepted the gap, because the score on new data is what counts."

W: "No, it didn't" without numbers is a weak answer. Prepare the training score for your final model.

### 2185
What is a learning curve? ~code
> Should you collect more data? A learning curve answers that before you begin. It shows how the two marks develop when the model gets more and more rows. If the lines are still moving towards each other, more data helps. If they are already close together and both bad, only a better model helps.

```drawing
learning-curve
```

```python
import matplotlib.pyplot as plt
from sklearn.model_selection import learning_curve
from sklearn.tree import DecisionTreeClassifier

sizes, train_scores, test_scores = learning_curve(
    DecisionTreeClassifier(max_depth=4, random_state=42), df[["area", "rooms"]], df["sold_fast"],
    cv=5, train_sizes=[0.2, 0.5, 1.0], shuffle=True, random_state=42)
plt.plot(sizes, train_scores.mean(axis=1), marker="o", label="training")
plt.plot(sizes, test_scores.mean(axis=1), marker="o", label="validation")
plt.legend()
plt.show()
print(sizes, test_scores.mean(axis=1).round(2))
```

**In simple words:** does the student get better with more exercises, or have they reached their limit?

**Don't mix it up with two similar plots:** a *validation curve* has a hyperparameter on the x axis, such as the depth. A *loss curve* has the training rounds.

## Bias and variance
### 24 893 2021
What is the bias–variance trade-off?
> Four archers. One hits the same wrong place every time: high bias. Another aims at the right place, but the arrows are scattered everywhere: high variance. A model that is too simple is like the first, and one that is too flexible is like the second. If you improve one, the other often gets worse. You look for the best mixture.

```drawing
bias-variance
```

**In simple words:** two archers. The first always hits the same wrong spot: bias. The second shoots all over the target, but on average in the middle: variance. You want one who is close together and in the middle.

**The precise words:** bias causes the *approximation error* and leads to underfitting. Variance causes the *estimation error* and leads to overfitting.

**Why "trade-off"?** If you make the tree deeper, it can follow the pattern better (less bias), but it also reacts more to chance (more variance). You can rarely lower both with one setting.

**More data** is the exception: it lowers the variance without raising the bias.

| | High bias | High variance |
|---|---|---|
| Problem | Underfitting | Overfitting |
| Example | Linear model on a curve | Very deep tree |
| Training error | High | Low |
| Fix | More complex model | Simpler model, more data |

### 792 797
How do you know if a model is biased?
> Be careful, "biased" has two meanings. In statistics it means: too simple, always wrong in the same direction. In everyday life it means: unfair, for example worse for women than for men. You recognise the first by two bad marks, and the second by calculating the mark separately for each group.
**In simple words:** "biased" can mean "too simple", or it can mean "unfair". Two different problems with the same word.

**An example of the second kind:** a model for loans was trained on old decisions. If women were rejected too often in the past, the model learns to continue that, although nobody wrote it into the code.

**Removing the column isn't enough.** Other columns, such as the profession or the area, can carry the same information. So compare the errors for each group.

### 2186
What is irreducible error?
> Two houses are the same in all columns, and one was sold for more because the buyer was in a hurry. No model can know that, because it isn't in the table. This remainder is called irreducible error. It is comforting: 100% isn't the goal, and somebody who has 100% has probably made a mistake.

```text
expected error = bias² + variance + irreducible error
```

**In simple words:** two identical flats in the same house are sold at different prices, because one buyer was in a hurry. No column in the table says so.

**What it means for you:** if all your models stop at about the same score, you may be close to this limit. Then only new information helps, in other words better features.

### 2187
What does generalisation mean?
> Knowing the exercises is easy. Whether you have understood something shows itself in a new one. Generalising means exactly this: what was learned also works on unknown rows. Everything around it, splitting, cross-validating, regularising, is there only for this one goal.

**In simple words:** somebody who has learned to drive in one car can also drive another one.

**What limits it:** too little data, a model that is too complex, leakage, and a test situation that differs from the training.

**How to prove it in the viva:** show the cross-validation average, its spread, and the leaderboard score. If the three fit together, the model generalises.

## Fixing it
### 66 916 963 278
How do you prevent or reduce overfitting?
> A model learns by heart if it has too much freedom for too little data. So you can take away freedom (simpler, regularised, stopped earlier) or give it more data. Cross-validation doesn't heal anything, but it is the thermometer that shows you whether a remedy works.
**In simple words:** if a student memorises, you give them more varied exercises, forbid them to look at tiny details, and stop them before they know the practice exam by heart.

**Connect it with *your* model.** A general list is only half of the answer. "In my LightGBM, I lowered num_leaves from 127 to 31, raised min_child_samples to 50, and used early stopping. The gap went from 0.15 to 0.06."

**The strongest medicine is more data,** but on Kaggle you usually can't get any. Better features are second best.

**What doesn't help:** more trees in boosting, more depth, or more features without a test.

| Model | What to change |
|---|---|
| Decision tree | Lower `max_depth`, raise `min_samples_leaf` |
| Random forest | Raise `min_samples_leaf`, lower `max_features` |
| Boosting | Early stopping, shallower trees, lower learning rate |
| Linear models | More regularisation |
| Neural network | Dropout, early stopping, fewer neurons |

### 605
How do you improve a model that underfits?
> The model doesn't see the pattern, so don't give it more of the same but the ability to see it. That can be a more flexible model, better features, or less of a brake. More rows help little here: whoever doesn't understand the headings doesn't understand more of them either.
**In simple words:** if a student knows only the chapter titles, it doesn't help to give them the same titles again. They need a better book, or more time.

**What to try, in this order:** a stronger model, then better features, then less regularisation (a larger C, a smaller alpha), then more depth or more rounds.

**How to know that you went too far:** the training score keeps rising and the validation score begins to fall. Go one step back.

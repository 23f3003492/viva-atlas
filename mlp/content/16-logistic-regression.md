# Logistic regression | A line that says yes or no. | Models
@lesson
**Logistic regression answers yes-or-no questions with a probability.** "How likely is it that this house sells fast?"

It works in three steps:

1. **Score:** a weighted sum, as in linear regression. It can be any number.
2. **Sigmoid:** squeeze the score between 0 and 1.
3. **Threshold:** at 0.5 or more, answer 1. Otherwise answer 0.

```text
z = w1 × x1 + w2 × x2 + b
probability = 1 / (1 + e^(-z))
```

```python
def sigmoid(z):
    return 1 / (1 + np.exp(-z))

print(sigmoid(np.array([-4, 0, 4])).round(2))       # [0.02 0.5  0.98]
```

A score of 0 gives 0.5, "I don't know". A large positive score gives almost 1.

**Why "regression" in the name?** It first predicts a number, the probability. The threshold turns that number into a class.

```python
model.fit(X_train, y_train)                         # the pipeline from the last chapter
print(model.predict_proba(X_test)[:2].round(2))     # probability of 0 and of 1
print(model.predict(X_test)[:2])
```
@end

## How it works
### 13 741
Explain how logistic regression works and how it learns its weights.
> Think of points for and against. Each feature adds some points or takes some away, depending on its weight. The sum can be any number, so the sigmoid turns it into a probability between 0 and 1. If it is above 0.5, the answer is yes. Learning means shifting the weights until the probabilities fit the real answers.

```drawing
sigmoid
```

**In simple words:** a doctor adds up points: age gives 2 points, smoking 3, sport takes away 2. The total is changed into a chance of illness between 0 and 100%. If it is above 50%, the doctor says "at risk".

**The flow in four steps:** weighted sum → sigmoid → probability → threshold.

**With numbers:** the weights are 0.8 and −0.5, the constant is 0.1, and the inputs are 2 and 1. The sum is 1.6 − 0.5 + 0.1 = 1.2. The sigmoid of 1.2 is about 0.77. That is above 0.5, so the answer is class 1.

**Be prepared for this model even if you didn't use it.** It is one of the most important theory topics.

F: What does a weight mean? (If the feature grows by one, the log-odds change by that weight. A positive weight makes class 1 more likely.)

### 284 413 2040
Why is it called regression although it classifies?
> The name describes the inside and not the purpose. Inside, there is a weighted sum, as in linear regression, and out comes a number: a probability. Only at the end does somebody draw a border and say "above it yes, below it no". This last step makes a classification of it.
**In simple words:** the name tells how it works inside, not what you use it for. Inside, it calculates a straight-line formula, just like linear regression.

**What log-odds are:** a probability of 0.8 means odds of 0.8 to 0.2, so 4 to 1. The logarithm of 4 is 1.39. This number can be anything from minus to plus infinity, so a straight line can predict it. A probability can't, because it must stay between 0 and 1.

**The short version for the viva:** "It does regression on the log-odds. The classification comes from the threshold at the end."

```text
log(p / (1 - p)) = w1 × x1 + w2 × x2 + b
```

### 679 95
What is the sigmoid function? Write its formula.
> A sum of points can be -20 or +300, but a probability has to be between 0 and 1. The sigmoid is the bridge. It presses every number into this range, in the shape of an S: very negative becomes nearly 0, very positive nearly 1, and 0 becomes exactly 0.5.

```drawing
sigmoid
```

**In simple words:** a dimmer that never goes beyond fully off or fully on. However hard you turn, it stays between 0 and 1.

**Four values to know:** at 0 it is 0.5, at 2 about 0.88, at 5 about 0.99, and at −2 about 0.12.

**"Why do we need it?"** The weighted sum can be −7 or 300. That isn't a probability. The sigmoid turns it into one and keeps the order: a larger sum always gives a higher probability.

**To draw it:** an S lying on its side, close to 0 on the left, crossing 0.5 at zero, and close to 1 on the right.

**For several classes,** its relative is the softmax.

```text
sigmoid(z) = 1 / (1 + e^(-z))
```

### 32 925 675
What is the loss function of logistic regression? What is log loss?
> How do you judge a weather forecaster? Not only by right or wrong, but by how sure they were. If somebody says 99% sun and it rains, that is worse than 55%. Log loss does exactly this. Sure and right costs nearly nothing. Sure and wrong costs an enormous amount. So the model learns to be honest about its confidence.

```drawing
log-loss
```

**In simple words:** a weather forecaster who says "90% rain" and it rains gets a tiny penalty. If they say "99% sun" and it rains, the penalty is huge. Being wrong is bad, but being wrong and sure is much worse.

**How to read the formula:** only one half counts for each row. If the true class is 1, the second part is zero, and −log(p) remains. If it is 0, −log(1 − p) remains.

**How to draw it:** for the true class 1, a curve that comes down from very high near p = 0 and reaches 0 at p = 1. For class 0 it is the mirror image. Practise this drawing once.

```text
loss = - [ y × log(p) + (1 - y) × log(1 - p) ]
```
```python
for p in (0.9, 0.5, 0.1):                      # the true class is 1
    print(p, round(-np.log(p), 2))             # 0.11, 0.69, 2.3
```

### 557
Why not use squared error (MSE or RMSE) for logistic regression?
> Squared error has two weaknesses together with the sigmoid. The mountain gets several valleys, so you can end up in the wrong one. And when the model is completely wrong and very sure of it, the ground there is nearly flat: it hardly learns, exactly when it should learn the most. Log loss is steep there.
**In simple words:** with squared error, the landscape has flat areas and false valleys. A ball can get stuck. With log loss, it is one smooth bowl.

**The flat slope with numbers:** the truth is 1 and the model says 0.001. The squared error is about 1, at most, so the model hears "somewhat wrong". The log loss is about 6.9, and it hears "very wrong, move!"

**There is also a reason from statistics:** log loss comes from asking which weights make the observed classes most likely. This is called maximum likelihood.

### 740 2041
How does it work with more than two classes? What is softmax?
> With two classes, one probability is enough: if it is 0.8 for yes, it is 0.2 for no. With three, you need one for each, and together they must give 1. Softmax does that: it takes a score per class and shares out 100% among them. The other way is to build a separate yes-or-no model for each class.

```drawing
softmax
```

**In simple words:** in an election with several parties, each gets a share, and together they have 100%. The largest share wins.

**The formula:**

```text
softmax(z_i) = e^(z_i) / (e^(z_1) + e^(z_2) + … + e^(z_K))
```

**Why the exponential?** It makes every score positive, and it stretches the differences, so that the best class stands out clearly.

**"If we use the sigmoid for two classes, what do we use for more?"** Softmax. With exactly two classes, both give the same result.

```python
scores = np.array([2.0, 1.0, 0.1])
print((np.exp(scores) / np.exp(scores).sum()).round(2))       # [0.66 0.24 0.1 ]
```

### 2146
What are odds and log-odds?
> There are two ways of saying how likely something is. "80%" is a probability. "4 to 1" is odds: four times yes for one no. The logarithm of the odds can be any number, positive or negative. That is practical, because a straight line also gives any number. So logistic regression draws its line for the log-odds.

| p | Odds | Log-odds |
|---|---|---|
| 0.5 | 1 | 0 |
| 0.8 | 4 | 1.39 |
| 0.2 | 0.25 | −1.39 |

**In simple words:** a chance of 80% means "4 to 1". For every time it fails, it works four times.

**What a weight means:** if the weight of `rooms` is 0.7, one more room multiplies the odds by e^0.7, which is about 2. The probability itself doesn't double.

**The other name for log-odds is logit.** The sigmoid is its reverse.

### 2147
What is maximum likelihood estimation?
> You find footprints and ask: which animal explains them best? Maximum likelihood asks the same about a model: with which weights would the data that I have seen be the most probable? For logistic regression, it leads to exactly the same weights as the smallest log loss. They are two views of one thing.

**In simple words:** a coin shows heads 7 times out of 10. Which coin makes this result most likely? One with 70% heads. That is the maximum likelihood estimate.

**Why the logarithm?** The probability of all rows together is a product of many small numbers, and the computer would round it to 0. The logarithm turns the product into a sum. Changing the sign turns "as large as possible" into "as small as possible". The result is the log loss.

### 2148
What is a decision boundary?
> If you colour every point on a map by what the model says there, a line appears where the colour changes. That is the decision boundary. Its shape shows the character of the model: a straight line with logistic regression, steps with a tree, soft curves with KNN or an RBF kernel.

```drawing
decision-boundaries
```

**In simple words:** the border between two countries on a map. On which side you stand decides which class you get.

| Model | Shape |
|---|---|
| Logistic regression, linear SVM | Straight |
| Decision tree | Steps, parallel to the axes |
| Random forest, boosting | Many small steps |
| KNN, SVM with RBF | Curved |

**A very wild boundary is a sign of overfitting.** It bends around single points.

### 2149
What are one-vs-rest and one-vs-one?
> Many models can only decide between two. For four classes, you have to ask several times. One-vs-rest: "is it A or something else?", so four questions. One-vs-one: "A or B? A or C?", every pair, so six questions. In the end, whoever got the most votes or the highest score wins.

```text
one-vs-rest: K models              one-vs-one: K × (K - 1) / 2 models
```

**In simple words:** a singing contest. One-vs-rest asks for each singer: "is it this one or somebody else?" One-vs-one lets every pair compete, and the one with the most wins is first.

**Which one do the models use?** `SVC` trains one-vs-one inside. `LinearSVC` uses one-vs-rest. Logistic regression doesn't need either, because it can use softmax directly.

## Settings and threshold
### 46
What does C mean in logistic regression?
> `C` says how much the model may trust the training data. A small `C` means "stay simple, even if you make mistakes there". A large `C` means "try to get everything right", and then it also learns the accidents. Watch out: it works the other way round from alpha. A large `C` is little regularisation.
**In simple words:** C is freedom. A small C means strict parents. A large C means that the model may do what it wants.

**Why is it upside down?** In the formula, C is multiplied with the *error*, not with the penalty. A large C makes the error more important, so the penalty matters less. `alpha` in Ridge works in the opposite direction, and many mix them up.

**What to do in practice:** if the model overfits, make C smaller, such as 0.1 or 0.01. If it underfits, make it larger. Test values that differ by a factor of ten.

W: In Ridge and Lasso, a large `alpha` means a simpler model. Here a large `C` means a more complex one.

### 846 879
What are the important parameters of logistic regression? What is a solver?
> The settings answer four questions. How much freedom does the model get (C)? Which kind of penalty (penalty)? Does the rare class count more (`class_weight`)? How long may it search (`max_iter`)? The solver is the calculation method, and for normal cases the default is right.
**In simple words:** the solver is the walking style with which the model goes down the hill. The goal is the same for all, only the way differs.

**Which parameters should you be able to explain?** C, penalty, class_weight and max_iter. Four sentences are enough.

**"max_iter=1000: what does that mean?"** It is the largest number of steps, not a number of trees or epochs. If the model finishes after 40 steps, it stops there.

**If a combination isn't allowed,** such as L1 with lbfgs, you get an error. Use `liblinear` or `saga` for L1.

| Solver | Supports | Good for |
|---|---|---|
| `lbfgs` | L2 | The default, most cases |
| `liblinear` | L1, L2 | Small data, two classes |
| `saga` | L1, L2, ElasticNet | Large data |
F: You see "lbfgs failed to converge". What do you do? (Scale the features first, and then raise `max_iter`.)

### 678 888
Which threshold does it use? Why would you change it?
> 0.5 is only a habit. The model gives a probability, and you decide from when on it counts as yes. With a serious illness, you may already want to look more closely at 20%. With spam, you'd rather be 90% sure. Moving the threshold exchanges misses for false alarms. It doesn't make the model better or worse.

```drawing
threshold
```

**In simple words:** the bar in a high jump. If you put it lower, more people get over it, also some who aren't really good.

**An example with a cost:** missing a sick patient is worse than an extra test. So a threshold of 0.3 is sensible: everybody above 30% is tested again.

**The model isn't trained again.** You only read the same probabilities in a different way. That makes it one of the cheapest improvements for imbalanced data.

**With several classes** there is no threshold. The class with the highest probability wins.

```python
model.fit(X_train, y_train)
p = model.predict_proba(X_test)[:, 1]
print((p >= 0.5).sum(), (p >= 0.3).sum())        # a lower threshold gives more positives
```

### 713
What are hard and soft predictions?
> "It will rain" is a hard prediction. "It will rain with 60%" is a soft one. The second tells you more, because it contains the doubt. From a soft prediction you can always make a hard one, but not the other way round. For ROC-AUC and for moving the threshold, you need the soft one.
**In simple words:** "It will rain" is a hard prediction. "70% chance of rain" is a soft one. With the second you can decide for yourself if you need an umbrella.

**Two rows can have the same hard answer and be very different:** 0.51 and 0.99 are both class 1. If you check cases by hand, start with those near 0.5.

**For combining models,** the soft ones are usually better, because a very sure model then counts more than one that is only guessing.

## Assumptions and limits
### 676
What are the assumptions of logistic regression?
> The model assumes that each feature pushes the log-odds evenly in one direction: one year more, always the same push. The rows should be independent, and the features shouldn't repeat each other. It is more relaxed than linear regression elsewhere: the features needn't be normally distributed.
**In simple words:** the model believes that each feature pushes the answer in one direction only: more is always better, or more is always worse. If the middle is best, it can't see that.

**An example of a broken assumption:** the risk of illness is high for very young and very old people. One weight for the age can't describe that. Age groups as categories, or an extra column with age², solve it.

**How many rows do you need?** An old rule says at least ten rows of the smaller class for each feature.

### 677 739
How does it handle outliers? Compare it with SVM.
> In logistic regression, every point pulls a little on the border, also those far away. An extreme one pulls strongly. With SVM, only the points near the border count. Far away on the right side, a point has no influence. But an outlier on the wrong side disturbs both.
**In simple words:** logistic regression listens to everybody in the room, to some more and to others less. SVM listens only to the people who stand at the border.

**What an extreme value does:** the weighted sum contains weight × value. If the area is 100 times larger than normal, this product decides everything, whatever the other features say.

**The simple cure** is to clip or log the feature and then to scale. After that, both models behave well.

### 828 877
Can logistic regression predict rainfall?
> It depends on the question. "Will it rain tomorrow?" is a yes or no, and it can do that. "How much will it rain?" asks for an amount, and there it is the wrong tool, because it only gives probabilities between 0 and 1. So the same subject can be classification or regression.
**In simple words:** it can answer "Do I need an umbrella?", but not "How large must the bucket be?"

**A way to do both:** first one model decides if it rains, and then a second, trained only on rainy days, predicts the amount. This is a common design when a target has many zeros.

**The general lesson** is what the examiner wants to hear: look at the target. A class needs a classifier, and an amount needs a regressor.

# Classification metrics | Which mistakes did the model make? | Evaluate and improve
@lesson
**Picture an airport alarm that looks for dangerous bags.** Each bag has one of four results:

| | Alarm | No alarm |
|---|---|---|
| **Dangerous** | True positive (TP): caught | False negative (FN): **missed** |
| **Safe** | False positive (FP): false alarm | True negative (TN): correct |

That table is the **confusion matrix**, and every metric comes from it.

- **Precision:** of all alarms, how many were right? `TP / (TP + FP)`
- **Recall:** of all dangerous bags, how many were caught? `TP / (TP + FN)`
- **F1:** one number that is high only if **both** are high.
- **Accuracy:** how many of all bags were judged correctly?

**An example to calculate by hand:** TP = 40, FP = 10, FN = 20, TN = 30.

```text
Precision = 40 / 50   = 0.80
Recall    = 40 / 60   = 0.67
F1        = 2 × 0.80 × 0.67 / (0.80 + 0.67) = 0.73
Accuracy  = 70 / 100  = 0.70
```

**Which one matters?** Ask which mistake is worse. If missing something is worse, watch recall. If a false alarm is worse, watch precision.

**Practise this example on paper.** Examiners often ask you to write the matrix and calculate F1.
@end

## The confusion matrix and its metrics
### 41 2010
What is a confusion matrix, and how do you read it? ~demo
> A single number such as "85% right" hides where the mistakes are. The confusion matrix shows them: which class was it really, and what did the model say? Everything on the diagonal is right. Everything else is a mix-up, and you can see at once which two classes the model can't tell apart.

```drawing
confusion-matrix
```

**In simple words:** a table of right answers and mix-ups. The rows say what is true, the columns say what the model said.

**A typical question:** "A model saw 1,000 rows and predicted 850 No and 150 Yes. What does the confusion matrix look like?" The honest answer: you can't fill it with this alone. You only know the sums of the two *columns*. You also need to know how many of the 150 were really Yes. Say this, and then assume a number, such as 120, to show the calculation.

**For several classes,** look for the largest number away from the diagonal: "Class 2 is most often taken for class 3. They are neighbours, so that makes sense."

**"What did you learn from yours?"** is asked very often. Prepare one sentence about the most frequent mix-up, and one idea for improving it.

```python
from sklearn.metrics import confusion_matrix

actual    = [1, 1, 1, 0, 0, 0]
predicted = [1, 1, 0, 0, 0, 1]
print(confusion_matrix(actual, predicted))
# [[2 1]     TN FP
#  [1 2]]    FN TP
```
W: scikit-learn puts class 0 first, so TN is at the top left. Many books draw TP there. Say what your axes are before you explain.

### 342 2011
Compare accuracy, precision, recall and F1, with their formulas.
> Four numbers for four different questions. Accuracy: how often am I right at all? Precision: when I say yes, can you believe me? Recall: did I find everyone? F1: am I good at both? No number is the best. First you have to know which question matters.

```drawing
precision-recall
```

**In simple words:** a fishing net. Precision: how much of what is in the net is fish and not old boots? Recall: how many of the fish in the lake did you catch?

**One complete example by hand:** TP 40, FP 10, FN 20, TN 30.

```text
Accuracy  = 70 / 100 = 0.70
Precision = 40 / 50  = 0.80
Recall    = 40 / 60  = 0.67
F1        = 2 × 0.80 × 0.67 / 1.47 = 0.73
```

**A way to remember the bottom line:** precision divides by everything that was *predicted* positive. Recall divides by everything that is *really* positive.

**They pull against each other.** A lower threshold catches more fish and more boots.

```text
Accuracy  = (TP + TN) / (TP + TN + FP + FN)
Precision = TP / (TP + FP)
Recall    = TP / (TP + FN)
F1        = 2 × Precision × Recall / (Precision + Recall)
```

### 86
What is precision?
> Imagine an alarm. Precision asks: if it goes off, is there really a fire? If it often rings for nothing, soon nobody listens any more. It looks only at the cases in which the model said yes, and asks how many of these were right. It doesn't notice fires that were missed.

```drawing
precision-recall
```

**In simple words:** when the alarm rings, how often is there really a fire?

**Situations where it counts most:** spam filters, recommending expensive treatments, and accusing somebody of fraud. A false alarm hurts somebody.

**How to raise it:** use a higher threshold, so that the model says "positive" only when it is very sure. You pay with recall.

**The trap:** a model that calls only one single row positive, and is right, has a precision of 100%. So never give precision alone.

T: The model marks 50 emails as spam, and 40 really are. The precision is 40 / 50 = 0.8.

### 85
What is recall?
> Recall asks the opposite question: of all the fires, how many did the alarm notice? It looks only at the real cases. An alarm that rings all the time has a perfect recall, because it doesn't miss anything, and it is still useless. That is why recall never stands alone.

```drawing
precision-recall
```

**In simple words:** when there really is a fire, how often does the alarm ring?

**"For a cancer prediction, which metric would you use?"** Say recall, and why: "A missed patient may die. A false alarm means one more test."

**The two names for the errors:** a missed case is a false negative (type II error). A false alarm is a false positive (type I error). Recall is about the first, precision about the second.

T: There are 60 sick patients, and the model finds 40. The recall is 40 / 60 = 0.67.
F: How do you get 100% recall easily? (Call everyone positive. That is why you also look at precision.)

### 21 936 978 1035 498
What is the F1-score, and how is it calculated?
> If somebody has 100% in one subject and 0% in the other, the normal average is 50, which sounds acceptable. The harmonic mean says 0. F1 uses it for precision and recall. So you get a good F1 only if both are good, and the weaker one has more to say.
**In simple words:** a chain is as strong as its weakest link. F1 is high only if both links are strong.

**Why the harmonic mean and not the normal one?** Driving 60 km at 30 km/h and 60 km back at 60 km/h gives an average speed of 40 and not 45. The slow part counts more. In F1, the worse of the two values counts more.

**What it ignores:** the true negatives. For a rare class that is an advantage, because the many easy "no" rows can't improve the score.

**"The F1 is low. Which score would you show the client?"** Show F1 together with precision and recall for each class, and explain in plain words what is missed and what is a false alarm. Don't look for a metric that hides the problem.

```text
F1 = 2 × P × R / (P + R) = 2TP / (2TP + FP + FN)
```
T: With precision 1.0 and recall 0.1, the normal average is 0.55, but F1 is only 0.18.
F: What if recall is more important? (Use F2. It gives recall more weight. F0.5 favours precision.)

### 2177
What are TP, FP, FN and TN?
> Read the two letters from behind. The second one says what the model claimed: P for yes, N for no. The first says whether that was right: T or F. So a false positive is a yes that was wrong, a false alarm. And a false negative is a no that was wrong, something overlooked.

```drawing
confusion-matrix
```

**In simple words, for a disease test:**

| | Sick | Healthy |
|---|---|---|
| Test positive | TP: found | FP: worried for nothing |
| Test negative | FN: missed, dangerous | TN: rightly calmed |

```python
from sklearn.metrics import confusion_matrix

tn, fp, fn, tp = confusion_matrix([1, 1, 1, 0, 0, 0], [1, 1, 0, 0, 0, 1]).ravel()
print(tp, fp, fn, tn)           # 2 1 1 2
```

**The order of `ravel()`** is TN, FP, FN, TP. Many people get it wrong, so write it down.

**With several classes,** you calculate these four for each class, always "this class against all others".

### 2178
What are sensitivity and specificity?
> Two groups come to a test: the ill and the healthy. Sensitivity asks about the ill: how many did the test find? Specificity asks about the healthy: how many could it calm down rightly? A test can be excellent for one group and bad for the other. That is why doctors always state both.

```text
Sensitivity = TP / (TP + FN)          Specificity = TN / (TN + FP)
```

**In simple words:** sensitivity asks "do you find the sick?" Specificity asks "do you leave the healthy in peace?"

**By hand:** 100 sick, 90 found → sensitivity 0.9. 1,000 healthy, 950 recognised → specificity 0.95.

**Where you need both:** medicine, and the ROC curve. Its y axis is the sensitivity, and its x axis is 1 − specificity.

### 2179
How do you read a classification report? ~demo
> A classification report is a school report with a line for each class. Don't start with the average at the bottom, but with the weakest line: which class has the lowest F1, and is the problem precision or recall? Then look at the support. A mark from five rows says very little.

```python
from sklearn.metrics import classification_report

print(classification_report([0, 0, 0, 0, 1, 1, 2, 2], [0, 0, 0, 1, 1, 1, 2, 0], digits=2))
```

**In simple words:** a school report with one line for each subject and the average at the bottom.

**Read it like this:** "Class 2 has a precision of 1.0 and a recall of 0.5. So if the model says 2, it is right, but it misses half of them."

**A typical question:** "Why is macro lower than weighted?" Because the small classes are doing worse than the large ones.

### 2180
What are the Matthews correlation coefficient and Cohen's kappa?
> If 95% are "no", you get 95% accuracy by always saying "no". These two numbers can't be fooled in that way. They ask how much better you are than chance. 0 means "no better than guessing", and 1 means perfect. The Matthews coefficient uses all four fields of the confusion matrix for it.

```python
from sklearn.metrics import accuracy_score, cohen_kappa_score, matthews_corrcoef

truth, lazy = [0] * 95 + [1] * 5, [0] * 100
print(accuracy_score(truth, lazy), matthews_corrcoef(truth, lazy), cohen_kappa_score(truth, lazy))   # 0.95 0.0 0.0
```

**In simple words:** both see through somebody who always gives the same answer.

**Compared with F1:** F1 ignores the true negatives. The Matthews coefficient includes them.

**Balanced accuracy** is a simpler relative: the average of the recall of all classes.

## Several classes and averages
### 158 2012 497 1033
What is macro F1, and why use it?
> Imagine a class with three subjects, one with 100 hours and one with 5. Macro F1 gives every subject the same weight in the final mark. So a model can't hide behind the large class. If it is bad at the rare one, the average falls clearly.
**In simple words:** in a school, you don't average the marks of all pupils. You average the marks of the *classes*, so that a small class counts as much as a large one.

**By hand, with three classes:** the F1 values are 0.9, 0.8 and 0.4. Macro F1 is (0.9 + 0.8 + 0.4) / 3 = 0.7. The class with 0.4 pulls the score down, even if it has only 50 rows.

**What that means for your work:** one more correct row in the smallest class helps more than one in the largest. So look at the weakest class first.

**"What is the difference between F1 and macro F1?"** F1 is for one class. Macro F1 is the average of the F1 values of all classes.

```python
from sklearn.metrics import f1_score

actual    = [0] * 8 + [1] * 2
predicted = [0] * 10                          # the rare class is never found
print(round(f1_score(actual, predicted, average="macro", zero_division=0), 2))      # 0.44
print(round(f1_score(actual, predicted, average="weighted", zero_division=0), 2))   # 0.71
```
The accuracy here is 0.8, but macro F1 shows the problem.

### 935 977 697 696
What is the difference between macro, micro and weighted average?
> Three ways to make one number out of several classes. Macro: every class has one vote. Weighted: large classes have more votes. Micro: throw all the rows into one pot and calculate once. If one class is rare, macro shows the weakness, and the other two hide it.
**In simple words:** three ways of voting. Macro: each country has one vote. Weighted: each country's vote counts by its population. Micro: all people vote directly, and there are no countries.

**When accuracy and micro F1 are equal:** if each row has exactly one class. Then each mistake is a false positive for one class and a false negative for another, so precision and recall are the same number.

**How to use this in practice:** compare macro and weighted. If macro is clearly lower, the small classes are doing badly.

| Average | Who counts more | Use when |
|---|---|---|
| Macro | Every class the same | Rare classes matter |
| Weighted | Large classes | You want the overall picture |
| Micro | Every row the same | Total correctness matters |

### 110
What is support in a classification report? ~demo
> Support is simply how many real examples there are of this class. It isn't a mark, but it says how seriously you should take the mark. If there are only 5 examples, one more or less right changes the recall by 20 points.
**In simple words:** a restaurant with 5 stars from 3 guests, or one with 4.6 from 2,000. The number of guests is the support.

**With 5 rows,** each one changes the recall by 20 points. So 0.6 and 0.8 are only one row apart. Don't draw conclusions from that.

**Compare it with the training data.** If the shares of the classes in the test part are very different, you probably forgot to stratify.

```python
from sklearn.metrics import classification_report

model.fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test)))
```

### 2095
Your model often gets the most frequent class wrong. What can be the reason?
> You would think that the most frequent class is the easiest. But it can have a neighbour that looks nearly the same, such as medium next to high. Or you told the model to look after the rare classes, and now it overdoes it. Or the large class isn't one thing at all, but several with the same name. The confusion matrix shows where the rows go.

**In simple words:** if most visitors speak English and you still answer many of them in French, then somebody probably told you to pay more attention to the French ones.

**How to find the reason, step by step:**

1. **Look at the row** of this class in the confusion matrix. Where do its rows go?
2. **Compare the two classes** in the most important features. Do the box plots overlap?
3. **Train once without class weights.** If the class gets better and the rare ones get worse, the weights were the cause.

**Is it bad?** That depends on the metric. With macro F1, losing a little in the large class is acceptable if a rare class gains a lot. Say this, because it shows that it was a decision.

**What can help:** features that separate exactly these two classes, weaker weights, or a threshold for each class.

F: Look at numbers or at percentages? (Percentages of each row. In absolute numbers, the largest class nearly always has the most mistakes, simply because it has the most rows.)

## Choosing a metric
### 276 652
Which evaluation metrics exist, and how do you choose?
> The metric is the question that you ask the model. Do you predict a number or a class? Are the classes about equally large? What is worse, a false alarm or a miss? When you have answered these three, there are hardly any left to choose from. In a competition, the question is already given.
**In simple words:** you don't measure a swimmer with a scale. The measuring tool must fit the question.

**Three questions lead you to the metric:** Is it a class or a number? Are the classes equally large? Which mistake is worse?

**Practise with scenarios, because examiners love them:**

| Case | Metric, and why |
|---|---|
| Fraud | Recall, together with precision. Few cases, and a missed one costs money |
| Cancer test | Recall |
| Spam filter | Precision |
| Four price groups, unequal | Macro F1 |
| House price | RMSE or MAE |

**"Why" is always the second question.** Name the mistake and what it costs.

| Situation | Metric |
|---|---|
| Balanced classes | Accuracy |
| Imbalanced classes | F1, macro F1 |
| Missing a case is dangerous | Recall |
| False alarms are costly | Precision |
| The ranking or probability matters | ROC-AUC, log loss |

### 449 496 976 344 1036 937 596 2013
Why use F1 instead of accuracy?
> Accuracy counts how often you are right, and it doesn't care about whom. If 95 out of 100 are healthy, "all healthy" gives a mark of 95%, and not a single ill person was found. F1 looks at the class that matters and says 0. If all classes are equally large and equally important, accuracy is fine.

```drawing
accuracy-trap
```

**In simple words:** a night guard who sleeps every night and writes "nothing happened" is right on 364 of 365 days.

**The proof with numbers:** 950 "no" and 50 "yes". Always saying "no" gives an accuracy of 95%, a recall of 0 for "yes", and an F1 of 0.

**When accuracy is fine:** if the classes are about equal and both mistakes cost the same. Then it is even better, because everybody understands it.

**"Why is the F1 score low although accuracy is high?"** Because the model is good at the large class and bad at a small one. The confusion matrix shows which.

### 351 2086 448
Would you prioritise precision or recall for a disease test or for poisonous apples?
> Ask which mistake hurts more. Throwing away a good apple costs a few rupees. Eating a poisonous one costs a life. So nobody may be missed, and that is recall. But if you declare all apples to be poisonous, you haven't missed any and have nothing to eat. So keep an eye on precision.
**In simple words:** ask "which mistake would I regret more?"

**Poisonous apples:** eating a poisonous one is a disaster, throwing away a good one is a pity. So we want to find *all* poisonous ones: recall for the class "poisonous".

**The trap is the word "positive".** If the positive class is "safe to eat", the same wish means high *precision*: whatever we call safe must really be safe. So first say which class you call positive.

W: Always say what "positive" means. If positive means "safe to eat", you need high **precision** instead.
F: And a spam filter? (Precision, because losing a real email is worse than seeing one spam.)

### 559
Which metric did you use to compare your models? ~demo
> If you measure each model with a different ruler, you can't compare them. So one metric was fixed at the beginning and used for everything: comparing, tuning, choosing. Which one follows from the task or from the competition. If you change it afterwards, you are only choosing the ruler that flatters you.
**In simple words:** all runners must run the same distance, or the times can't be compared.

**Name also what you looked at besides it:** "I chose by macro F1. I also looked at the F1 of each class, because two models with the same average can fail in different classes."

**A typical mistake in notebooks:** `cross_val_score` without `scoring` uses accuracy for classifiers. So the tuning optimised accuracy, although the competition uses macro F1. Check yours.

## ROC-AUC
### 460 905 904 556
What are the ROC curve and ROC-AUC?
> A model gives probabilities, and you can put the threshold anywhere. At each place you find more real cases but also cause more false alarms. The ROC curve draws all these possibilities at once. The area under it says how well the model sorts: how often does a real case get a higher value than a false one? 0.5 is a coin.

```drawing
roc-curve
```

**In simple words:** a doctor sorts all patients from "surely healthy" to "surely sick". AUC tells how good the *order* is, without deciding where to draw the line.

**The example by hand:** the positives have 0.35 and 0.8, the negatives 0.1 and 0.4. There are four pairs. 0.35 beats 0.1 but not 0.4, and 0.8 beats both. So 3 of 4 pairs are right: 0.75.

**How to read the curve:** the upper left corner is perfect. The diagonal is guessing. Each point on the curve belongs to one threshold.

**With several classes,** each one is compared with the rest, and the values are averaged: `roc_auc_score(y, p, multi_class="ovr")`.

```python
from sklearn.metrics import roc_auc_score

print(roc_auc_score([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]))       # 0.75
```
The full name is "receiver operating characteristic, area under the curve".
F: What does an AUC of 0.2 mean? (The model ranks in the wrong direction. Swapping its answers gives 0.8.)

### 459 646
Why plot the ROC curve if you already have F1? Why not use it as the main metric?
> F1 judges a decision: with this threshold, it is this good. ROC judges the ability to sort, before you have decided on a threshold. So both are useful at different times. If the positive class is very rare, ROC looks too good, because the many easy negatives hide the false alarms.
**In simple words:** F1 judges one photo. The ROC curve is the whole film.

**Why it can look too good:** with 10 sick people among 10,000, a hundred false alarms are only 1% of the healthy ones, so the curve looks excellent. But out of 110 alarms, only 10 are right. Precision shows this, and the ROC curve doesn't.

**So for rare classes,** use the precision–recall curve and its area, the average precision.

### 889
Why use eval_metric="logloss"?
> If you only look at right or wrong, nothing changes for a long time during the training, and then there is a jump. Log loss notices every little improvement: from 60% sure to 65% sure. So it is a good signal for when to stop. The final choice is still made with the metric that counts.
**In simple words:** accuracy is a light that is either on or off. Log loss is a dimmer. If you want to see small progress, you need the dimmer.

**Metric or loss?** `eval_metric` only watches. What the model really learns from is `objective`. Both can be log loss, but they have different jobs.

**A sign to look for:** if the log loss rises while the F1 stays the same, the model is becoming too sure of its wrong answers. It is an early sign of overfitting.

### 2181
What is a precision–recall curve? When is it better than the ROC curve?
> Out of 10,000 cases, 20 are fraud. The ROC curve looks wonderful, because the model easily recognises the many normal ones. The precision–recall curve doesn't look at them. It asks only: how many of the 20 did you find, and how many of your alarms were right? So it shows the truth for rare things.

```python
import matplotlib.pyplot as plt
from sklearn.metrics import PrecisionRecallDisplay, average_precision_score

model.fit(X_train, y_train)
chance = model.predict_proba(X_test)[:, 1]
PrecisionRecallDisplay.from_predictions(y_test, chance)
print(round(average_precision_score(y_test, chance), 2))
plt.show()
```

**In simple words:** how many false alarms do you have to accept in order to find more of the real cases?

**A good curve** stays high at the top for as long as possible and drops only at the right end.

**How to choose a threshold with it:** decide which recall you need, such as 0.9, and read the best precision there.

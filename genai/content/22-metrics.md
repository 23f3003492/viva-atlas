# Metrics | How good is the model really? | Evaluate and improve
@lesson
**A fire alarm can fail in two ways:** it rings without a fire, or it stays silent when there is one.

| | Alarm rings | Alarm is silent |
|---|---|---|
| **Fire** | True positive (TP) | False negative (FN) |
| **No fire** | False positive (FP) | True negative (TN) |

- **Precision:** of all alarms, how many were real? `TP / (TP + FP)`
- **Recall:** of all fires, how many did we notice? `TP / (TP + FN)`
- **F1:** one number that is high only if both are high.
- **Accuracy:** how many of all cases were right?

**Several classes:** calculate F1 for each class. **Macro** F1 is the simple average, so a rare class counts as much as a common one.

```python
from sklearn.metrics import confusion_matrix, f1_score

truth = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
guess = [1, 1, 1, 0, 1, 0, 0, 0, 0, 0]
print(confusion_matrix(truth, guess).ravel())      # [5 1 1 3] = TN, FP, FN, TP
print(round(f1_score(truth, guess), 2))            # 0.75
```

By hand: precision is 3 / 4, recall is 3 / 4, so F1 is 0.75.
@end

## Classification
### 102
What is a confusion matrix? Define precision and recall.
> A single number doesn't tell you what goes wrong. The confusion matrix does: for each true class, it shows what the model said. From it come two questions. Precision: if it says "yes", is that right? Recall: of all the real ones, how many did it find?

```drawing
confusion-matrix
```

**In simple words:** a fishing net. Precision: how much in the net is fish and not old boots? Recall: how many fish of the lake did you catch?

**By hand:** TP 40, FP 10, FN 20: precision 0.80, recall 0.67, F1 0.73.

**"I know the formula, but why do we need them?"** The formulas alone aren't enough. Say what the mistake means: "A missed crack in a steel plate can break a bridge. A false alarm costs a worker one minute. So recall is more important here."

**In segmentation,** they are counted for pixels: TP is a pixel that is a defect and was marked as one.

### 288
Precision or recall: which one is more important?
> Which mistake hurts more? If a disease is overlooked, that can cost a life: recall. If an important mail lands in spam, that is annoying: precision. You can't have both perfectly, because if you become more careful with one, the other suffers. So decide with the consequences, not with the formula.

```drawing
precision-recall
```

**In simple words:** which mistake would you regret more?

**You can't have both for free.** A lower threshold raises recall and lowers precision. That is why you look at the curve and choose a point.

**Practise with three examples:** cancer test (recall), spam filter (precision), search engine (precision for the first results).

### 103
How is F1 calculated? What are macro, micro and weighted F1?
> F1 combines precision and recall into one number that is good only if both are. With several classes, you have to decide who counts how much. Macro: every class has one vote. Weighted: large classes have more. Micro: all the examples in one pot.
**In simple words:** macro: every class has one vote. Micro: every example has one vote.

**By hand, macro:** the F1 of three classes is 0.9, 0.8 and 0.3. The average is 0.67. The weak class pulls it down, even if it has only 20 examples.

**The link to Dice:** the Dice score is the F1 of the pixels. "Mean Dice over the classes" is therefore a macro F1.

| Average | How | Effect |
|---|---|---|
| Macro | Mean over the classes | Rare classes count fully |
| Micro | Count all TP, FP and FN together | Common classes dominate |
| Weighted | Mean weighted by class size | Common classes count more |
F: When is micro F1 equal to accuracy? (When each example has exactly one label.) | Why macro here? (Because every class should matter, also the rare ones.)

### 105
Why is F1 a harmonic mean? What is F-beta?
> A model says "yes" only once, and is right. Precision 100%, recall 1%. The normal average would be 50%, as if it were halfway good. The harmonic mean gives 2%, and that is honest. With F-beta you can say which of the two is more important to you.
**In simple words:** a chain is as strong as its weakest link.

**A metric that rewards recall** is F2. It suits problems in which a missed defect costs much more than a false alarm. If your metric has such weights, say what they mean in words, not only in the formula.

**By hand for beta 2, P = 0.5, R = 0.8:** 5 × 0.4 / (4 × 0.5 + 0.8) = 2 / 2.8 = 0.71. F1 would be 0.62. So a high recall is rewarded.

T: `F-beta = (1 + beta²) × P × R / (beta² × P + R)`.
F: What does the F stand for? (Nothing certain. The 1 is the value of beta.)

### 104
How do you choose the decision threshold?
> The model gives a probability, and you decide from when it counts as yes. 0.5 is only a habit. If you go lower, you find more and make more false alarms. The right place depends on the task, so you try many on the validation data. With several labels, each one may have its own.

```drawing
threshold
```

**In simple words:** how sure must the witness be before you believe them?

**For masks, there are often two decisions:** the threshold for each pixel, and the smallest area. "Mark a pixel above 0.4, but throw away spots with fewer than 200 pixels." Both are chosen on the validation part.

**One threshold for each class** is sensible, because rare classes usually get lower probabilities.

**The trap:** if you optimise 8 thresholds on 100 pictures, you fit them to exactly these pictures.

F: What does a precision-recall curve show? (Both values for every threshold. It is useful when positives are rare.)
W: Never choose the threshold on the test set.

### 324
Is 99% accuracy a good result?
> 99% sounds wonderful until you ask what the simplest solution would have achieved. If 99 out of 100 pictures have no defect, "no defect" is right 99 times, without a single look. So always compare with the simplest solution, and look at the rare class separately.

```drawing
accuracy-trap
```

**The typical question:** "A dataset has 1% defects, and your model has 99% accuracy. Is it good?"

```python
truth = torch.zeros(1000); truth[:10] = 1
lazy = torch.zeros(1000)                                      # always "no defect"
accuracy = (truth == lazy).float().mean().item()
recall = ((truth == 1) & (lazy == 1)).sum().item() / truth.sum().item()
print(round(accuracy, 2), recall)                             # 0.99 0.0
```

**In simple words:** a night guard who sleeps every night and reports "nothing happened" is nearly always right.

**When is accuracy fine?** If the classes are about equally large and both mistakes cost the same.

### 325
What are the ROC curve and AUC?
> A model sorts: at the top the likely cases, at the bottom the unlikely ones. How good is this order? The ROC curve goes through it from the top and notes: did I find a real one or a false alarm? The area under it is the chance that a real case stands above a false one. 0.5 would be sorted by chance.

```drawing
roc-curve
```

**In simple words:** the model sorts all the patients from healthy to sick. AUC says how good the order is, without deciding where to draw the line.

**Its weakness:** if positives are very rare, it looks better than it is. Then use the precision–recall curve.

**By hand:** positives have the scores 0.9 and 0.4, negatives 0.6 and 0.2. Four pairs: 0.9 beats both, 0.4 beats only 0.2. So 3 of 4 are right: 0.75.

## Ranking
### 107
What is MAP@3? Calculate an example.
> A quiz in which you may give three answers in order. If the first is right, there is a full point. If the second is right, half. If the third is right, a third. That rewards somebody who not only knows the answer but also puts it first. MAP@3 is the average of these points.

```drawing
map-at-3
```

**In simple words:** a quiz in which you may guess three times. The first right guess brings 1 point, the second half a point, the third a third.

**Why does it exist?** For recommendations and search, the order matters. Nobody looks at page 5.

**With several correct answers per question,** the formula is longer: you average the precision at each hit. For one correct answer, it is simply 1 / place.

T: Three questions with the correct answer in place 1, in place 3 and missing: (1 + 0.33 + 0) / 3 = 0.44.
F: How is top-3 accuracy different? (It gives 1 for any of the three places, so it ignores the order.)

### 289
Why does the competition use this metric?
> A metric is a wish. Somebody has thought about what is useful in practice and put it into a formula. If the user sees three suggestions, the order counts. If every class is important, no class may be ignored. Ask what the metric punishes, and you know what was intended.
**In simple words:** what you measure is what you get.

**"Why is the metric so complicated?"** If the metric were only Dice, a model could do badly on pictures without a defect, and nobody would notice. So competitions add parts: "Are clean pictures left clean?" and "How many false alarms?"

**Prepare it like this:** the name of each part, what it rewards, its weight, and which part your model is weakest in.

## Judging results
### 108
How did you compare your models, and which was the best?
> A race is fair only if everybody runs the same course: the same data, the same metric. Include the simplest solution too, so that you can see the distance. And the winner needs an explanation: what can it do that the others can't, and what does it cost in time and size?
**In simple words:** a fair race: same track, same day, same watch.

**The table that examiners look for in the report:** model, pretrained or not, number of weights, image size, epochs, validation score, leaderboard score, training time.

**And a sentence about the reason:** "The pretrained encoder found thin scratches that the scratch model missed. You can see it in class 2, where the score rose from 0.31 to 0.52."

**The curves in W&B** belong to it: three runs in one plot, with clear names.

W: The training score is no proof. Use the validation score, and mention if the leaderboard score differs.

### 110
How do you analyse the errors of your model?
> The error rate tells you how many mistakes there are, but not which. So read thirty of them yourself. After a short time, groups appear: very short texts, irony, wrong labels. The largest group is your next task. This half hour often brings more than a week of tuning.
**In simple words:** a doctor doesn't only count how many patients are ill. They look at who and why.

**For images:** show the ten worst predictions, with the picture, the true mask and the predicted mask side by side. Then make groups: missed completely, too small, wrong class, wrong label.

**"What do these numbers mean?"** is a typical question. If you have such a table in your notebook, be able to explain each column.

**The most convincing sentence:** "Most misses are defects under 100 pixels. So I would try larger images next."

F: What do you compare between right and wrong answers? (Length, class, and how confident the model was.)

### 290
Your validation score is good, but the leaderboard score is low. Why?
> At home everything was right, and in the exam it wasn't. There are four suspects: you had seen the questions (leakage), you had practised the same mock exam too often, you worked differently in the exam (preprocessing), or the exam was about something else. Check the third first, because it is the most common and the easiest to find.
**In simple words:** in the practice exam an A, in the real one a C. Either you knew the questions, or the real exam was different.

**The quickest check:** send ten validation examples through your *inference* code. If the score differs from the training notebook, the mistake is in there: other normalisation, other size, forgotten `eval()`, or wrong order of the classes.

**For masks, one more thing:** the masks must be brought back to the original size, and the run-length code must count in the right direction. A shift by one pixel ruins thin objects.

# Loss functions | One number that says how wrong the model is. | How a network learns
@lesson
**Loss is the game of "hot and cold" as a number.** After each guess, the model hears how far off it was. Training tries to make this number small.

**Cross-entropy looks only at the probability given to the correct answer:** `loss = -log(probability)`.

| Probability of the correct class | Loss |
|---|---|
| 0.9 (sure and right) | 0.11 |
| 0.5 (unsure) | 0.69 |
| 0.1 (sure and wrong) | 2.30 |

Being confident and wrong costs the most.

**Which loss fits?**

| Task | Loss in PyTorch |
|---|---|
| One of several classes | `CrossEntropyLoss` |
| Yes or no, or several labels at once | `BCEWithLogitsLoss` |
| A number, such as a price | `MSELoss` or `HuberLoss` |

```python
scores = torch.tensor([[2.0, 0.5, 0.1]])         # raw scores, no softmax
print(round(nn.CrossEntropyLoss()(scores, torch.tensor([0])).item(), 2))   # 0.32
print(round(nn.CrossEntropyLoss()(scores, torch.tensor([2])).item(), 2))   # 2.22
```
@end

## Classification
### 94
What is cross-entropy loss? Give the formula.
> How do you punish a wrong answer? Depending on how sure somebody was. Cross-entropy looks only at the probability that the model gave to the right class. 90%: hardly any punishment. 1%: a very large one. So the model learns not only to choose the right one, but also not to be sure without a reason.

```drawing
log-loss
```

**In simple words:** a weather forecaster who says "90% rain" and it rains gets a small penalty. If they say "1% rain" and it rains, the penalty is huge.

**By hand:** the correct class has a probability of 0.8 → 0.22. With 0.5 → 0.69. With 0.01 → 4.6.

**What is a loss function for at all?** It turns "how wrong" into one number that can be made smaller step by step. Accuracy can't do that, because it only jumps.

**In segmentation,** it is calculated for each pixel and then averaged. With 97% background, the average is small even if the object is missed completely. That is why people add Dice loss.

F: What would random guessing give for 5 classes? (-log(1/5) = 1.61. If your first loss is far above that, something is wrong.)

### 222
Why does CrossEntropyLoss take logits and not softmax outputs?
> PyTorch does the softmax itself, inside the loss, because it can calculate more precisely that way. If you also put one into your model, it happens twice. The probabilities are flattened, the model never seems really sure, and it learns slowly. The mean thing is that there is no error message.
**In simple words:** the machine has a peeler inside. If you peel the potato before, it is peeled twice.

**What happens with a double softmax?** The scores 5 and 0 become 0.99 and 0.01. A second softmax makes 0.73 and 0.27 out of them. The model can never look sure, so the loss can't get near 0.

**The same for BCE:** use `BCEWithLogitsLoss` and *no* sigmoid in the model. At prediction time, apply the sigmoid yourself.

W: So the model returns raw scores, and you use softmax only when you want to show probabilities.

### 223
What is the difference between BCELoss and BCEWithLogitsLoss?
> Both calculate the same loss for yes and no. The only difference is who does the sigmoid. With `BCELoss` it is you, and with `BCEWithLogitsLoss` it is the loss itself, in a way that doesn't fail with extreme numbers. So take the second and leave the sigmoid out of the model.
**In simple words:** both do the same job. One wants the vegetables washed, and the other washes them itself.

**The formula:**

```text
BCE = - [ y × log(p) + (1 - y) × log(1 - p) ]
```

**By hand:** the truth is 1 and p is 0.9: −log(0.9) = 0.11. The truth is 0 and p is 0.9: −log(0.1) = 2.3.

**Why is the second version safer?** For a score of 50, the sigmoid is rounded to exactly 1, and log(1 − 1) would be minus infinity. The combined version avoids that.

F: Why BCE for multi-label? (Each label is its own yes/no question.)

### 106
What is the difference between multi-class and multi-label classification?
> Two questions that look alike. "Which one of these is it?" has exactly one answer: multi-class. "Which of these apply?" can have none, one or several: multi-label. A photo can contain a dog and a ball at the same time. The whole end of the network depends on this: softmax or sigmoid, and the loss that goes with it.

```drawing
kinds-of-classes
```

**In simple words:** in a multi-class test, you tick one box. In a multi-label one, you tick all that apply.

**A third one is easy to mix up: binary.** It has two classes and one output.

**In segmentation,** the same question is asked for each pixel. "4 defect types, and a pixel can have none" is usually modelled as 4 masks with a sigmoid each.

**How many labels are in your data?** "One, the mask" may be too short, because the type of the defect is a label too. So think about it before: what exactly does one row of your label file contain?

| | Multi-class | Multi-label |
|---|---|---|
| Example | A digit from 0 to 9 | All topics of an article |
| Target | One class number | A 0 or 1 for each label |
| Output | Softmax | Sigmoid per label |
| Loss | `CrossEntropyLoss` | `BCEWithLogitsLoss` |
| Decision | Largest score | Each label above its threshold |

### 95
What is focal loss? How is it different from class weights?
> A teacher has two ways of dealing with a weak subject. Class weights: every task in this subject counts double. Focal loss: tasks that somebody already masters hardly count any more, so attention goes to the difficult ones, whatever the subject. gamma says how strongly the easy ones are ignored.

```drawing
focal-loss
```

**In simple words:** a teacher who doesn't spend time on pupils who already understand everything, and helps those who struggle.

**With numbers, gamma 2:** an easy example with p = 0.9 is multiplied by (0.1)² = 0.01. A hard one with p = 0.2 by (0.8)² = 0.64. So the hard one counts 64 times as much, relative to normal cross-entropy.

```text
focal loss = - alpha × (1 - p)^gamma × log(p)
```

**Where it comes from:** object detection, where there are thousands of easy background boxes for each object. For pixels, the situation is the same.

**The risk:** wrong labels look like "hard" examples, so the model concentrates on them.

F: Can you use both? (Yes. The alpha in focal loss is the class weight.)

### 224
What is pos_weight, and where do you use it?
> If there are nine "no" for each "yes", the model hears "no" nine times louder. `pos_weight` turns up the volume of the "yes". With 900 to 100, the factor 9 makes both equally loud. It is a good starting value, not a law.
**In simple words:** each found needle in the haystack is worth nine points, and each correctly recognised straw one.

**For masks,** you can count the pixels: background pixels divided by defect pixels. This can give numbers like 50 or 100. Then people take the square root or set a limit of about 10. Otherwise the model paints everything as a defect.

**Compare with a sampler:** `pos_weight` changes the *loss*. A weighted sampler changes *which examples* the model sees. Using both at full strength counts the correction twice.

F: What is the side effect? (More positives are found, but there are more false alarms too, so you check the threshold.)

### 97
What is label smoothing?
> If you demand 100% certainty, the model will push its scores further and further apart to get there. It becomes a know-all. With label smoothing you are content with 90%. The model stays a little more modest, and that often helps with new examples, especially if some labels are wrong.
**In simple words:** a wise teacher never says "I'm 100% sure".

**By hand with 5 classes and 0.1:** the correct class gets 0.9 + 0.02 = 0.92, and each other one 0.02.

**Why does it help?** To reach 100%, softmax would need an infinitely large score. The model keeps pushing its weights up. With 92% as the goal, it can stop.

**When not to use it:** if you need well-ordered confidence values afterwards, for example for distillation, or if the labels already are soft.

### 301
What is the difference between Dice loss and binary cross-entropy?
> Imagine a photo in which a scratch covers 1% of the area. BCE asks about each pixel separately, and 99% of the answers are "background, correct". So it is content with nearly any mask. Dice looks only at how well the scratch and the prediction cover each other. One is calm, the other looks at the goal, so people often add both.

| | BCE | Dice loss |
|---|---|---|
| Looks at | Each pixel | The whole object |
| Many background pixels | Dominate | Don't count |
| Gradient | Smooth | Can jump for tiny objects |
| Result | Well-ordered probabilities | Good overlap |

```text
BCE  = - mean [ y log(p) + (1 - y) log(1 - p) ]
Dice = 1 - 2 Σ (p × y) / ( Σ p + Σ y )
```

**In simple words:** BCE is a teacher who marks every letter. Dice is one who asks, "Did you hit the right place?"

**An example:** 100 pixels, 3 of them are defects, and the model says "nothing" (p = 0.05 everywhere). BCE: 0.97 × 0.05 + 0.03 × 3.0 = 0.14, which looks good. The Dice loss is about 0.96, which shows the failure.

**This is the most important theory question.** Learn both formulas, and the sentence about the background.

F: What is the problem if a picture has no object at all? (Without the small number eps, Dice would be 0 / 0. With it, an empty prediction gives a loss of 0.)

### 302
Which other loss functions are used for segmentation?
> Each of these losses is an opinion about what matters. Focal: pay attention to the hard pixels. Tversky: missing something is worse than marking too much, or the other way round, as you wish. Lovász: optimise exactly the overlap that will be measured. Often two are combined, because one gives calm and the other gives direction.

| Loss | Idea | When |
|---|---|---|
| Focal | Easy pixels count less | Very much background |
| Tversky | Two weights, for misses and for false alarms | One mistake is worse |
| Lovász | Follows the IoU | Fine-tuning at the end |
| BCE + Dice | Calm and aimed at the overlap | A good start |

```text
Tversky = TP / (TP + α × FP + β × FN)       α = β = 0.5 gives Dice
```

**In simple words:** all of them say "find the object". They only disagree about which mistake hurts more.

**If you used a rare one, expect questions.** You must be able to define every loss that you mention. A simple combination that you understand is safer.

## Numbers
### 96
What are MSE, MAE and Huber loss?
> With numbers, the question is how much a large error should hurt. MSE squares it, so a single outlier can dominate everything. MAE counts it simply, so it is calmer. Huber does both: precise with small errors, relaxed with large ones.
**In simple words:** three referees. MSE gets very angry about large mistakes. MAE stays equally calm. Huber is calm about large ones and precise about small ones.

**Why does the slope matter?** The slope of MAE is always the same, so close to the goal it takes steps that are too large. Near zero, MSE gets gentler. Huber combines the two good sides.

**Is it relevant for your project?** If you predict classes or masks, probably not. Know them anyway, because "Which loss functions do you know?" is a common question.

T: For an error of 10, MSE gives 100, MAE gives 10, and Huber with delta 1 gives 9.5.
F: Why not MSE for classification? (With sigmoid or softmax, its gradient becomes tiny when the model is confidently wrong. Cross-entropy doesn't have this problem.)

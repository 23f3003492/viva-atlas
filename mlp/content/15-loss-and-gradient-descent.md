# Loss and gradient descent | How a model finds its mistakes and fixes them. | Models
@lesson
**Imagine standing on a hill in thick fog. You want to reach the valley.** You can't see it, but you can feel which way the ground goes down. So you take a small step downhill, feel again, and repeat.

That is **gradient descent**:

- The **height** is the loss: how wrong the model is.
- Your **position** is the weights.
- The **slope under your feet** is the gradient.
- The **step size** is the learning rate.

```text
new weight = old weight - learning rate × gradient
```

**One example by hand.** The loss is `w²`, so its slope is `2w`. Start at w = 4 with a learning rate of 0.1:

```python
w = 4
for step in range(3):
    gradient = 2 * w
    w = w - 0.1 * gradient
    print(step + 1, round(w, 3))        # 3.2, then 2.56, then 2.048
```

It moves towards 0, where the loss is smallest.

**The learning rate decides everything.** If it is too small, you need forever. If it is too large, you jump over the valley, and may even climb.
@end

## Loss
### 40 783
What is a loss function, and why do you need one?
> In the children's game "hot or cold", you find a hidden thing only because somebody says whether you are getting closer. For a model, the loss is that voice. It turns all the mistakes into a single number. Without it, the model couldn't know whether a change was good.
**In simple words:** in the game "hot and cold", somebody says how far you are from the hidden object. Without this voice, you would search blindly. The loss is that voice.

**"What is its role in training?"** Three steps, again and again: predict, measure the loss, change the weights so that the loss falls.

**Loss, cost and metric:** the loss is usually meant for one row, the cost is the average over all rows, and the metric is for people. Many use the first two words for the same thing.

**"Which loss did your model use?"** For boosting in classification, it is log loss, also called cross-entropy, or softmax loss for several classes. Look at the `objective` setting of your model.

| Task | Usual loss |
|---|---|
| Regression | Mean squared error |
| Two classes | Log loss (binary cross-entropy) |
| Several classes | Cross-entropy |
F: Is a loss the same as a metric? (No. The model trains on the loss. You judge the result with the metric, such as F1.)

### 894
What makes a good loss function?
> A good loss tells the truth and shows the way. It must be small when the prediction is good, and grow when it is bad. And it should have a slope everywhere, because the training feels its way down. It is ideal if it looks like a bowl: then every way down leads to the same lowest point.
**In simple words:** a good coach doesn't just say "wrong". They say "a little more to the left".

**Accuracy only says right or wrong.** If the probability for the correct class rises from 0.20 to 0.45, accuracy doesn't move, although the model got better. Log loss notices it.

**Convex means bowl-shaped.** Wherever you put a ball into a bowl, it rolls to the same lowest point. Logistic regression has such a bowl. Neural networks have a landscape with many valleys.

F: Why not train on accuracy? (It stays flat when a weight changes slightly, so it gives no direction.)

### 2140
What is the difference between a loss function, a cost function and a metric?
> Three words for "how wrong", from three points of view. The loss is about one row. The cost is the average over all rows, and training makes it smaller. The metric is for people: F1 or accuracy, something you can report. The model often can't learn from the metric directly, because it has no slope.

| | For | Example | Used for |
|---|---|---|---|
| Loss | One row | Squared error of one house | Learning |
| Cost | All rows | MSE, or MSE + penalty | Learning |
| Metric | All rows | F1, R², accuracy | Judging |

**In simple words:** the loss is one wrong answer, the cost is the whole test, and the metric is the mark on the certificate.

**Why not train directly on F1?** It changes in jumps, so it gives no direction. The loss changes smoothly with every small step.

### 2141
What are hinge loss and Huber loss?
> Every loss expresses an opinion about which mistakes matter. Hinge loss is content as soon as a point is on the right side with enough distance: more isn't rewarded. Huber loss is strict with small errors like the squared one, but calmer with large ones, so that a single outlier doesn't take over command.

```text
hinge = max(0, 1 - y × score)          with y = -1 or +1
huber = ½ e²            if |e| ≤ δ
        δ (|e| - ½ δ)   otherwise
```

**In simple words:** hinge says "right, and by a safe distance: I'm satisfied". Huber says "small mistakes I take seriously, but I don't panic about a crazy one".

**Compare three losses for an error of 10:** squared 100, absolute 10, and Huber with δ = 1 about 9.5.

**Where you find them:** `SGDClassifier(loss="hinge")` is the default there, and `HuberRegressor` or the boosting objective `huber` for the other.

## Gradient descent
### 78 345
Explain gradient descent, and draw it.
> You stand on a mountain in thick fog and want to get down to the valley. You can't see it, but you can feel with your feet where it goes down. So you take a small step in that direction and feel again. The mountain is the loss, your place is the weights, and the slope is the gradient. That is gradient descent.

```drawing
gradient-descent
```

**In simple words:** you stand on a hill in thick fog and want to go down. You feel with your foot which way is steepest, take a step, and feel again.

**One step with numbers:** the loss is w², and w is 4. The gradient is 2 × 4 = 8. With a learning rate of 0.1, the new w is 4 − 0.1 × 8 = 3.2. Then the gradient is 6.4, and w becomes 2.56. The steps get smaller by themselves, because the slope gets flatter.

**Why "against" the gradient?** The gradient points uphill. We want to go down.

**When does it stop?** When the loss hardly changes, or after a maximum number of steps.

```python
x = np.array([1, 2, 3, 4])
target = np.array([3, 5, 7, 9])               # really 2x + 1
w, b = 0.0, 0.0
for _ in range(2000):
    error = (w * x + b) - target
    w -= 0.05 * 2 * (error * x).mean()
    b -= 0.05 * 2 * error.mean()
print(round(w, 2), round(b, 2))               # 2.0 1.0
```
To draw it: a U-shaped curve with the weight on the x axis and the loss on the y axis. Mark dots going down, with smaller steps near the bottom.

### 162 599 598
What is the difference between batch, stochastic and mini-batch gradient descent? What is SGD?
> Before each step you want to know which way is down. You can ask all the rows: exact but slow. Or only one: quick, but it may be mistaken, and you stagger (stochastic). Or a small group, for example 32: quick enough and usually right. This is mini-batch, and it is what people normally use.
**In simple words:** you want to know if the soup needs salt. Batch: you eat the whole pot and then decide. Stochastic: you taste one drop. Mini-batch: you taste one spoon, and that is what everybody does.

**Why is noise not only bad?** The jumpy path of SGD can jump out of a small dip and find a better place.

**An epoch** is one pass through all the data. With 1,000 rows and a batch size of 100, one epoch has 10 steps.

**Which one does gradient boosting use?** None of them in this form. It doesn't move weights. It adds trees. But the idea, moving against the gradient of the loss, is the same.

| | Rows per step | Path |
|---|---|---|
| Batch | All | Smooth, slow |
| Stochastic | 1 | Fast, jumpy |
| Mini-batch | 32 to 256 | A good balance |
In scikit-learn, `SGDClassifier` trains linear models this way. It suits very large data, and it needs scaled features.

### 2142
What is the difference between an optimizer, a loss function and the learning rate?
> Three roles on the way down into the valley. The loss function is the altimeter: it says how high you still are. The optimizer is the guide who decides in which direction to go. The learning rate is the length of your steps. They belong together, but each can be exchanged.

**In simple words:** you drive to a friend's house. The loss is the distance that is still left. The optimizer is the driver. The learning rate is the speed.

**One round, with all three:**

1. The model predicts.
2. The **loss** compares the predictions with the truth.
3. The gradient says in which direction the loss grows.
4. The **optimizer** moves the weights the other way.
5. The **learning rate** decides how far.

**Where are they in your notebook?**

| Model | Loss | Optimizer |
|---|---|---|
| Logistic regression | Log loss | The solver, such as lbfgs |
| `SGDClassifier` | Hinge or log loss | Stochastic gradient descent |
| `MLPClassifier` | Log loss | Adam |
| Boosting | Log loss, squared error | No optimizer for weights. It adds trees along the gradient |
| Decision tree, random forest | Gini or entropy at each split | None. It searches for the best split |

The last two rows are the answer to "Which optimizer did *you* use?" for most MLP projects.

F: Is a hyperparameter search an optimizer? (In everyday language yes, but the word normally means the method that changes the weights during training.)

### 2143
What are an epoch, a batch and an iteration?
> You read a book of 1,000 pages in portions of 100. Each portion is a batch, and after each you learn something: that is an iteration. After ten portions you have finished the book: one epoch. Usually you read it several times, because once isn't enough to understand it.

**In simple words:** you learn 1,000 words. A batch is one page with 100 words. Each page is an iteration. When you have gone through all the pages once, that is an epoch.

**How many epochs are enough?** Until the validation loss stops falling. After that, the model begins to memorise.

**In boosting, the word is "round" or "iteration".** One round adds one tree, or one per class. There are no batches.

### 2144
What are a local minimum, a global minimum and a convex function?
> If you only ever go downhill, you end up in a hollow. But is it the deepest one? A local minimum is a hollow somewhere on the mountain, and the global minimum is the deepest of all. A convex function has only one, like a bowl. Then you can't end up in the wrong place, and that is the case with linear and logistic regression.

```drawing
two-valleys
```

**In simple words:** a hiker in the fog reaches a hollow and thinks it is the valley. In a bowl this can't happen.

**Which models are convex?** Linear regression, logistic regression and linear SVM. Neural networks and K-means aren't, so their result depends on the start.

**What helps against bad local minima:** several starts, the noise of mini-batches, momentum, and a good learning rate.

**A saddle point** is a third case: flat, but neither a top nor a bottom, like the middle of a horse's saddle. In large networks, these are more common than bad local minima.

### 2145
What is the Adam optimizer, and how is it different from SGD?
> SGD goes the same length in every direction and forgets each step at once. Adam has two improvements. It keeps its momentum like a rolling ball, so small bumps don't stop it. And it chooses the length of the step for each weight separately. So it usually gets there faster, and you have to adjust less.

```text
m = β1 m + (1 - β1) g          average direction (momentum)
v = β2 v + (1 - β2) g²         average size (as in RMSprop)
w = w - rate × m̂ / (√v̂ + ε)
```

**In simple words:** SGD is a walker with the same stride everywhere. Adam takes large steps on calm ground and small ones where it shakes.

| | SGD | Momentum | RMSprop | Adam |
|---|---|---|---|---|
| Remembers the direction | No | Yes | No | Yes |
| Own step for each weight | No | No | Yes | Yes |

**The usual settings:** learning rate 0.001, β1 = 0.9 and β2 = 0.999. You don't have to know the formula by heart, but know what m and v stand for.

**Is Adam always better?** No. For some large networks, SGD with momentum gives better results on new data in the end. Adam is simply a good first choice.

F: What does the hat on m and v mean? (A correction for the first steps, when both averages still start near zero.)

## Learning rate
### 18 560 210 183 655 324 182
What is the learning rate? What happens if it is too high or too low?
> The learning rate is the length of your steps in the fog. If they are too long, you jump across the valley to the other side, and perhaps even higher up. If they are too short, you get there someday, or give up before that. So you look for the largest step with which the loss still falls calmly.

```drawing
learning-rates
```

**In simple words:** parking a car. If you always move two metres at a time, you never get into the space. If you move two centimetres at a time, you arrive tomorrow.

**"What does the learning rate signify in your model?"** In boosting: how much each new tree is trusted. With 0.1, only a tenth of its correction is added. So many small, careful corrections replace a few large ones.

**"What happens with a high one?"** In boosting, the first few trees fit the training data quickly, including its noise, and it overfits sooner. In gradient descent, the loss jumps up and down or explodes.

**The pair to remember:** a lower learning rate needs more trees. Halve one, and you usually have to double the other.

In boosting, it means how much each new tree may change the prediction. A lower value needs more trees.

### 420 656 896
How do you choose the learning rate? Why 0.01 or 0.1 instead of 1 or 2?
> There is no value that is always right, because every mountain is different. That is why you try values that differ greatly from each other: 0.001, 0.01, 0.1. If the loss jumps or grows, it was too much. If it hardly moves, too little. With values above 1, nearly every model jumps out of the valley.

```drawing
learning-rates
```

**In simple words:** you don't find the right volume of a radio by calculating. You turn the knob, first in large steps, and then finely.

**Why multiply by ten and not add?** The difference between 0.01 and 0.02 is large, and the one between 0.91 and 0.92 is meaningless. So the values are spread by factors.

**Look at the curve of the loss:** falling smoothly is good. A zigzag means too high. An almost flat line that still falls at the end means too low, or too few steps.

```python
w = 4
for _ in range(3):
    w = w - 1.5 * (2 * w)
    print(w)                 # -8.0, then 16.0, then -32.0: it runs away
```

### 654
Should the learning rate change during training?
> At the beginning you are far away, and large steps save time. Near the goal, they make you jump back and forth over the lowest point. So it is sensible to take smaller and smaller steps. Such a plan is called a schedule.
**In simple words:** on the motorway you drive fast. In front of your garage, you roll.

**Three common plans:** step (every 10 epochs, divide by 10), cosine (falls along a smooth curve), and "reduce when the validation score no longer improves".

**In boosting,** a constant rate with early stopping is the usual way. So you can say that you didn't need a schedule in your project.

### 151
What are optimizers? Which ones do you know?
> An optimizer is the way in which a model improves its weights. The simplest one takes a step downhill (SGD). With momentum, it gathers speed like a ball. RMSprop takes smaller steps where it is steep. Adam does both. They all have the same goal and differ in how quickly and calmly they reach it.
**In simple words:** four people walk down the same mountain. SGD takes one careful step after another. Momentum is a rolling ball that gathers speed. RMSprop wears special shoes for each kind of ground. Adam is the ball with the shoes.

**"What is an optimiser?"** is a typical question. The general answer: "It is the method that changes the model's weights in order to reduce the loss." For logistic regression in scikit-learn, this is the solver, such as lbfgs.

**Remember the difference:** the loss says how wrong the model is. The optimiser decides what to do about it.

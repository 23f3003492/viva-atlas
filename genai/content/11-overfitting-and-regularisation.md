# Overfitting and regularisation | Learning the rule, not the examples. | How a network learns
@lesson
**A student who memorises last year's answers gets 100% on last year's exam, and fails this year's.** That is overfitting: the model remembers the training examples instead of learning the rule.

**You see it by comparing two curves:**

| Training loss | Validation loss | Meaning |
|---|---|---|
| High | High | Underfitting: it has learned too little |
| Low | Low | Good |
| Keeps falling | Starts rising | Overfitting: stop here |

**Ways to reduce overfitting:** more data or augmentation, dropout, weight decay, early stopping, a smaller model, or freezing pretrained layers.

```python
val_loss = [0.70, 0.52, 0.44, 0.46, 0.51, 0.60]
best, patience, waited = float("inf"), 2, 0

for epoch, loss in enumerate(val_loss, start=1):
    if loss < best:
        best, waited = loss, 0              # better: save the model here
    else:
        waited += 1
    if waited == patience:
        print("stop at epoch", epoch, "best loss", best)    # stop at epoch 5 best loss 0.44
        break
```

This is **early stopping**.
@end

## Overfitting
### 98
What are overfitting and underfitting? How do you detect and fix them?
> One student learns the solutions by heart, and another doesn't understand the subject. The first shines in practice and fails in the exam: overfitting. The second is bad at both: underfitting. In deep learning, you see it in two curves. If the training loss falls while the validation loss rises, learning by heart has begun.

```drawing
fit-three-ways
```

**In simple words:** one student learns the answers by heart and fails when the questions change. Another has only read the headings and fails everywhere.

**"High validation score, low test score. What do you do?"** Possible reasons: you chose too many settings by looking at the validation part, the two sets are different, or there is a leak. Ways out: a new split, K-fold, fewer decisions by validation, and a look at the test images.

**Two methods against overfitting, in general:** augmentation and early stopping. They are the quickest to explain. Then dropout, weight decay, and a smaller model.

**The picture to draw:** two curves that fall together, and then one of them turns up again.

F: Is a small gap a problem? (No. Some gap is normal.) | Which of your models overfits most? (Compare the gap between both scores in your logs.)

### 236
What are bias and variance?
> Bias is a prejudice: the model is too simple and always wrong in the same direction. Variance is nervousness: with slightly different data, it would have learned something completely different. If you make it more flexible, the prejudice falls and the nervousness rises. You look for the middle.

```drawing
bias-variance
```

**In simple words:** two archers. One always hits the same wrong spot (bias). The other shoots all around the middle (variance).

**In deep learning, the trade-off is weaker than in the textbook.** Very large networks can have a low bias and still a low variance, if they are pretrained and regularised well.

**Practical use:** both scores bad → bias → larger model, longer training. Large gap → variance → more data, more regularisation.

### 237
What is early stopping?
> If you keep practising the same tasks, at some point you only learn them by heart. So you test yourself after each round and stop when it no longer gets better. Because a bad round can be chance, you wait for a few more: that is the patience. In the end, you use the best state, not the last.

```drawing
early-stopping
```

**In simple words:** the soup is best after 20 minutes. If you taste every minute and it hasn't got better for five minutes, you stop, and you serve the version of minute 20.

**What exactly do you watch?** The number that counts: the validation score, such as Dice or F1. The validation loss can rise a little while the score still improves.

**Code:** remember the best score, save the model when it is beaten, and count the epochs since then.

**Many projects simply train for a fixed number of epochs and keep the best checkpoint.** That gives the same model. It only costs more time.

## Regularisation
### 99
What is dropout, and how does it work?
> If in a team one person always does everything, the others learn nothing. So in every practice some are sent home at random. Then everybody has to be able to do something. Dropout does this with neurons. In the real game all of them play, and so that the total strength is right, the remaining ones were amplified during practice.

```drawing
dropout
```

**In simple words:** a football team trains without two random players each time. In the end, nobody is irreplaceable.

**Where to put it:** in fully connected layers and in transformers, after attention and the feed-forward part. In convolutions, normal dropout helps less, because neighbouring pixels carry the same information. There, `Dropout2d` switches off whole channels.

**Dropout and batch norm together** can disturb each other. Many CNNs therefore use only batch norm, and dropout just before the last layer.

```python
drop = nn.Dropout(0.5)
x = torch.ones(1, 6)
drop.train(); print(drop(x))     # some zeros, the others become 2
drop.eval();  print(drop(x))     # all ones: nothing changes
```
F: Why the scaling? (So the expected total stays the same in training and inference.) | What if p is too high or too low? (Too high: underfitting. Too low: little effect. 0.1 to 0.5 is common.)

### 238
Can dropout be used during inference?
> Usually not, because the same input would give a different answer every time. But you can use exactly that: ask the model twenty times with dropout on. If it always says the same, it is sure. If the answers jump around, it is guessing. This is called Monte Carlo dropout.
**In simple words:** ask the same tired expert twenty times. If the answers are always the same, they are sure. If they differ, be careful.

**How to do it in code:** `model.eval()`, then switch only the dropout layers back to train mode, predict 20 times and look at the spread.

**What it is good for:** sending uncertain cases to a person.

### 100
What are L1 and L2 regularisation?
> Both are a tax on large weights. L1 takes the same amount from each, so small ones end at exactly 0. L2 takes more from large ones and hardly anything from small ones, so all of them stay but become smaller. In deep learning you mostly meet the second, as weight decay.
**In simple words:** L1 fires people, L2 cuts everybody's salary.

**By hand for the weights 3 and −4:** L1 = 7, L2 = 25.

**Why is L1 rare in deep learning?** With millions of weights, single zeros don't make the model faster. L2, in the form of weight decay, keeps it calm.

**Connected with an optimizer:** `weight_decay=0.01` in AdamW is the whole code.

F: Is there an L4? (You can define it with fourth powers, but it isn't used in practice.)

## Normalisation
### 101
What is batch normalisation?
> Imagine a production line in which every station gets differently sized parts all the time. Each would constantly have to adjust. Batch norm puts a station in between that brings everything to the same size. Then each layer can learn in peace. In the exam it uses stored averages, because there may be only one example.

```drawing
norm-directions
```

**In simple words:** after each round, all players are brought back to the starting line. Nobody runs away, and nobody is left behind.

**"Why do we use it, and what does it calculate?"** For each channel: subtract the mean of the batch, divide by the standard deviation, then multiply by a learned scale and add a learned shift.

**Why learn scale and shift again?** So that the network can undo the normalisation if that is better.

**The order in a block:** convolution → batch norm → ReLU. Exactly this block, twice in a row, is the building stone of a U-Net, and you should be able to write it.

**Train and eval differ here,** and that is the most common reason for "good in training, terrible in the validation" with tiny batches.

F: When does it work badly? (With very small batches, because the statistics are unreliable.)

### 239
What is the difference between batch norm and layer norm?
> Think of a table with students as rows and subjects as columns. Batch norm looks down a column: all students in one subject. Layer norm looks along a row: all subjects of one student. The second doesn't need any classmates, so it also works with one single text, and that is why transformers use it.

```drawing
norm-directions
```

**In simple words:** a table with students as rows and subjects as columns. Batch norm compares one *subject* over all students. Layer norm compares all subjects of one *student*.

**Why do transformers use layer norm?** Texts have different lengths, and batches are often small. The statistics of a batch would be unreliable.

**For images with shape (N, C, H, W):** batch norm averages over N, H and W, for each channel. Layer norm averages over C, H and W, for each image. Instance norm is only over H and W, and group norm is in between.

### 240
What is the difference between normalisation and regularisation?
> The words sound alike. Normalisation is about the numbers: bring them to a sensible size, so that learning runs calmly. Regularisation is about the model: hold it back, so that it doesn't learn by heart. Batch norm does the first and, as a side effect, a little of the second.
**In simple words:** normalisation is tidying up. Regularisation is a rule against showing off.

**"Standardisation or normalisation?"** Standardisation: subtract the mean and divide by the standard deviation. Normalisation (min–max): bring the values between 0 and 1. For images, dividing by 255 is the second, and the ImageNet mean and standard deviation the first.

**You may have to do it by code** for one image:

```python
image = torch.rand(3, 8, 8) * 255
standard = (image - image.mean()) / image.std()
print(abs(round(standard.mean().item(), 2)), round(standard.std().item(), 2))      # 0.0 1.0
```

F: And standardisation? (Subtract the mean and divide by the standard deviation. Min-max normalisation brings values into the range 0 to 1.)

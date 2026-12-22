# Explore the data | Look before you train. | Prepare the data
@lesson
**A cook tastes the ingredients before cooking.** Exploring the data, or EDA, is the same: you look at it before you build anything.

**Four questions are enough to start:**

1. What does one example look like?
2. How many examples does each class have?
3. How long are the texts, recordings or pictures?
4. Is anything broken: empty, duplicated or wrongly labelled?

```python
import pandas as pd

df = pd.DataFrame({
    "text": ["I love it", "Broke after a day", "It is fine", "Love love love", "It is fine", None],
    "label": ["good", "bad", "good", "good", "good", "bad"],
})
print(df.shape)                                 # (6, 2)
print(df["label"].value_counts().to_dict())     # {'good': 4, 'bad': 2}
print(df["text"].isna().sum())                  # 1
print(df["text"].dropna().str.split().str.len().max())   # 4
```

**The most important part comes after:** every finding should lead to a decision.

| Finding | Decision |
|---|---|
| One class is rare | Weighted loss, macro F1 |
| Most texts are under 100 tokens | Maximum length of 128 |
| Same row twice | Remove it before splitting |
@end

## Why and what
### 23
Why do we do EDA? What did yours show?
> Before you cook, you look into the fridge. EDA does this for data: what is there, how much of it, what is missing, what is strange? For deep learning people often skip it and wonder later why nothing works. Each finding should have a consequence, for example uneven classes and therefore another loss.
**In simple words:** a doctor looks at the patient before writing a prescription.

**In deep learning, many skip it,** because the model "finds everything by itself". But examiners ask for it: "Do you have any EDA? Show me."

**What to look at, by data type:**

- **Text:** length, class counts, empty texts, languages.
- **Images:** size, channels, brightness, broken files, and how much of the image is the object.
- **Audio:** length, sampling rate, silence.

**The sentence that counts:** "I saw ___, so I did ___." For example: "Only 3% of the pixels are defects, so I used Dice loss and not only cross-entropy."

W: "I made some plots" is not an answer. Always finish with what you changed.

### 24
Explain your dataset.
> To know a dataset means to be able to describe it to someone who can't see it: where it comes from, how many examples there are, what one looks like, which answers there are and how often. The best sentence begins with "for example". And every real dataset has at least one weakness that you should know.
**In simple words:** introduce the data like a person: name, where from, how many, and what is unusual about it.

**Numbers to know by heart:** training and test examples, classes, the largest and the smallest class, and the size of one input.

**Have one example open.** Show the raw input and its label. If the labels are stored in a special format, such as run-length encoding for masks, explain it.

**"What if some labels are wrong?"** For example, an image shows a scratch, but the mask is empty. Good answers: look at the worst predictions, correct or drop clear mistakes, use label smoothing, and don't trust a single example too much.

F: What if new examples come in another language? (A model trained on English will do badly. It needs a multilingual model and examples in that language.) | What if the data is very noisy? (Clean the worst part, use a pretrained model that has seen varied data, and choose a robust loss.)

### 25
Pick one plot and explain it.
> A plot is an answer, so first remember the question. Then read it in four steps: what do the axes show, what is the main pattern, what doesn't fit, and what did you do because of it? With a training curve, the most interesting thing is the distance between the two lines.
**In simple words:** don't start with the message. First tell the listener where to look.

**The plot that examiners choose most** is the loss curve in W&B. Practise it with these four sentences: "This is the epoch, this is the loss. Both fall until epoch 8. Then the validation loss rises, while the training loss goes on falling. So I kept the model of epoch 8."

**If a curve jumps,** say what could cause it: a small batch, a high learning rate, or few validation examples.

**Write one line under every plot in your notebook.** Then you never stand in front of it without words.

T: "The horizontal axis is the number of tokens, the vertical one the number of texts. Most are below 100, with a few above 400. So I chose 128 tokens."

### 297
What does EDA look like for images and masks?
> With tables you count, with pictures you have to look. How large are they, how bright, how many contain an object at all, and how much of the area does it cover? If defects cover only 2% of the pixels, you know at once that a normal loss will have problems. And always lay a few masks over their pictures, because mistakes hide there.

**In simple words:** before you teach somebody to find needles, you count the needles, measure them, and look at the hay.

| Finding | Decision |
|---|---|
| All three channels are the same | It is greyscale. One channel is enough |
| Half of the images are empty | Don't show all of them in training |
| Objects cover 1% of the pixels | Dice or focal loss |
| Some objects are 3 pixels thin | Don't make the images much smaller |
| One class is very rare | Sampler, or a higher weight |

**"What percentage of the images is clean? Show it by code."**

```python
import numpy as np
masks = np.zeros((10, 8, 8)); masks[:4, 2:5, 2:5] = 1          # 4 of 10 images have an object
clean = (masks.sum(axis=(1, 2)) == 0).mean() * 100
print(f"{clean:.0f}% of the images are clean")                 # 60% of the images are clean
```

**Draw the mask over the image** with `plt.imshow(image, cmap="gray")` and `plt.imshow(mask, alpha=0.4)`. It also proves that your masks were read correctly.

## Statistics that come up
### 26
What is correlation, and how do you read a heatmap?
> Correlation says whether two things go together: both up (towards 1), one up and one down (towards -1), or no straight-line connection (0). A heatmap paints this number for each pair. In emotion data you may see that sadness and disappointment often come together. A model that treats them as completely separate then has a hard time.

```drawing
correlations
```

**In simple words:** if one goes up, does the other go up as well?

**Where it appears in a deep learning project:** between labels (which defects or emotions appear together), between the predictions of two models (for an ensemble, a low correlation is good), and between channels of an image.

**A useful check:** are the three colour channels of the images the same? If they are, the picture is really greyscale, and one channel would be enough.

**What it doesn't see:** curves. Two things can depend on each other completely and still have a correlation of 0.

F: Does correlation mean that one causes the other? (No.)

### 27
What are the median and the IQR?
> Line up all the values. The person in the middle is the median. Now look at the middle half and measure how wide it is: that is the IQR. A single extreme value at the end of the line changes neither of them. The mean, on the other hand, would jump. So these two are the calm way of describing data.
**In simple words:** line everybody up by height. The person in the middle is the median. The IQR is the distance between the persons at one quarter and three quarters of the line.

**What it is used for here:** choosing the maximum length of texts or clips. The mean would be pulled up by a few very long ones. A percentile, such as 95, is the best guide.

**In the example,** the mean would be about 50, because of the single 300. The median says 9. Which one describes a normal text?

```python
import numpy as np

lengths = np.array([5, 7, 8, 9, 10, 12, 300])
q1, q3 = np.percentile(lengths, [25, 75])
print(np.median(lengths), q3 - q1)          # 9.0 3.5
```

### 208
What is a box plot?
> A box plot is a whole column in one small picture. The box contains the middle half, and the line in it is the median. The whiskers reach as far as the normal values go. Points beyond that are unusual. If you put several boxes next to each other, you see at once how groups differ.

```drawing
box-plot
```

**In simple words:** the box shows where half of the values live, and the dots are the ones who live far outside the town.

**An example for a deep learning project:** a box plot of the text length for each class. If one class has much longer texts, the model could learn the length instead of the meaning.

**What it hides:** two peaks. A histogram shows them.

# Clean and split the data | Fair tests, no leaks. | Prepare the data
@lesson
**An exam is only fair if nobody has seen the questions.** The same is true for a model. So we split the data:

- **Training set:** the model learns from it.
- **Validation set:** we compare models and settings with it.
- **Test set:** we use it once, at the very end.

**Data leakage** means that information from the validation or test data reaches the training. The score then looks great, and the model fails on new data.

**The safe order is:** remove duplicates, split, and only then fit anything that learns from the data, such as a vocabulary or a scaler.

```python
from sklearn.model_selection import train_test_split

texts = [f"review {i}" for i in range(10)]
labels = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1]
train_x, val_x, train_y, val_y = train_test_split(
    texts, labels, test_size=0.5, stratify=labels, random_state=42)
print(sum(train_y), sum(val_y))      # 1 1
```

`stratify` keeps the same share of each class in both parts. Without it, a rare class could be missing from one of them.
@end

## Cleaning
### 28
What preprocessing did you do, and why?
> How much you have to clean depends on who reads the data. A simple word counter is confused by capital letters and symbols, so you remove them. A pretrained model learned from real texts with all their quirks, so too much cleaning takes away what it knows. Follow one example through all the steps, and ask of each step whom it helps.
**In simple words:** you wash and cut the vegetables in the same way for every meal, so that the cook always gets the same.

**Ask yourself for each step:** would the pretrained model expect this? ImageNet models want images with a certain mean and standard deviation. BERT wants natural text with punctuation.

**An image example:** greyscale images, but the pretrained network expects 3 channels. So the single channel is repeated three times. That adds no information. It only makes the shape fit.

**Contrast and brightness** are changed for two reasons: to make faint details visible (preprocessing, for all images), or to make the model robust (augmentation, only in training). Say which one you mean.

| Data | Typical steps |
|---|---|
| Text | Remove markup, handle missing text, tokenise, pad |
| Images | Resize, scale the pixels, normalise |
| Audio | One sampling rate, one length, spectrogram |
W: Use the same preprocessing for training, validation and new data.

### 35
What are stop words? Should you remove them?
> Words such as "the" and "is" are everywhere. For a model that counts words, they are noise. For a model that reads sentences, they are the glue: "to be or not to be" would be empty without them. So the answer depends on the model. And be careful with "not", because it turns the meaning around.
**In simple words:** in a telegram you leave out "the" and "is", and it is still understood. In a poem you wouldn't.

**A test for your own data:** train a TF-IDF model with and without them. If the score stays the same, removing them only saves memory.

**Why transformers need them:** in "to be or not to be", every single word is a stop word. The meaning lies in how they stand together, and attention can use that.

T: "Not" is in many stop word lists. Removing it turns "not good" into "good", which is the opposite.

### 33
How do you handle duplicates and missing values?
> A duplicate is dangerous because of the split. If one copy lands in training and the other in validation, the model has already seen the answer. So remove them before you split. Gaps are filled or dropped, and if you fill them with a typical value, it must come from the training data.
**In simple words:** a double entry in the guest list is a nuisance. A double entry in the training *and* the test list is a cheat.

**For images, exact copies aren't the only problem.** Two photos of the same object, or two crops of the same picture, are nearly the same. Put them on the same side.

**An empty label isn't always missing.** In segmentation, an empty mask means "no defect here", and that is useful information. In some projects, many images are like this. Decide deliberately how many of them the model should see.

F: And in time series? (Use only earlier values, for example the last known one. Filling with a later value would leak the future.)

### 34
Why do you convert the labels to numbers?
> A loss function calculates, and you can't calculate with "sadness". So each class gets a number, starting at 0. That is only a name plate, not a value: class 4 isn't twice class 2. Keep the list in both directions, or later the model says "4" and nobody knows what it means.
**In simple words:** shirts get numbers so that the referee can write them down. Number 4 isn't twice as good as number 2.

**Keep the mapping with the model.** If you sort the class names differently at inference, all the predictions are wrong, although the model is perfect.

**For several labels at once,** you don't use one number but a row of zeros and ones, such as `[1, 0, 1, 0]`. For segmentation, you have one such mask for each class.

```python
names = sorted({"joy", "anger", "fear"})
label2id = {name: i for i, name in enumerate(names)}
id2label = {i: name for name, i in label2id.items()}
print(label2id["fear"], id2label[1])     # 1 fear
```

### 298
Why do we normalise images with the ImageNet mean and standard deviation?
> A pretrained model grew up with images of a certain brightness. If you give it numbers in another range, it is as if you put on sunglasses that it has never worn. The mean and the standard deviation of ImageNet bring your images into the familiar range. If you train from zero, any sensible scaling will do, as long as it is always the same.

```text
value = (pixel / 255 - mean) / std
mean = [0.485, 0.456, 0.406]      std = [0.229, 0.224, 0.225]
```

**In simple words:** the model learned to read with a certain pair of glasses. Give it the same glasses.

**By hand:** a white pixel in the red channel: (1 − 0.485) / 0.229 = 2.25. A black one: −2.12.

**The most common mistake is at prediction time:** the training uses the normalisation, and the inference code doesn't. There is no error, only bad results.

F: Your images are greyscale. Which numbers do you take? (With the channel repeated three times, the same three. They needn't fit your data exactly. They must fit what the model knows.)

### 299
What would you do if the images had different sizes?
> A batch is a stack, and a stack needs sheets of the same size. You have three options, and each costs something. Resizing: everything fits, but thin things can disappear. Cutting out: details stay, but perhaps the object is outside. Padding: nothing is lost, but the model calculates a lot of empty space.

```drawing
same-size
```

**In simple words:** pictures for one album: shrink them, cut them, or put a white frame around them.

**For segmentation, the mask gets the same treatment,** but with "nearest neighbour" instead of smooth interpolation. A mask must stay 0 or 1. Smooth resizing creates values such as 0.4, and class numbers such as "2.5" that don't exist.

**And the way back:** the predicted mask must be brought to the original size before you submit it.

**Fully convolutional networks** such as U-Net accept any size that can be divided by 32 (or by 2 for each pooling step). So at prediction time, you can use one image at a time with its own size.

## A fair split
### 29
What is data leakage, and how did you prevent it?
> If a student has seen the exam questions, the mark says nothing. Leakage is exactly this: during training the model learns something that it couldn't know in reality. It is often inconspicuous, for example a vocabulary or a mean that was made from all the data. The rule: first split, and then learn everything only from the training part.
**In simple words:** you practise with the real exam paper and then are proud of your mark.

**The places where it hides in deep learning:**

1. Two crops or frames from the same picture, one on each side.
2. Mean and standard deviation calculated from all images.
3. Augmentation *before* the split, so that a flipped copy lands in the validation part.
4. Choosing the threshold on the same data that you report the score on.

**The third one is typical for images.** Always split first and augment afterwards.

**"What did you do against it?"** Name the split, the moment of the split, and one check, such as "I made sure that no file name is in both parts".

F: At which stage can it happen? (Anywhere before the final test: cleaning, scaling, augmentation, or choosing settings by looking at the test score.) | What sign would make you suspicious? (A nearly perfect validation score from the start.)

### 209
What is the difference between data cleaning and data leakage?
> They sound similar and are quite different. Cleaning is work that you do on purpose: removing dirt. Leakage is an accident: knowledge from the test drips into the training. They meet when you clean carelessly, for example by filling gaps with an average from all rows.
**In simple words:** cleaning is sweeping the floor. Leakage is a window that you forgot to close.

**The rule that connects them:** steps that look at one example alone, such as removing HTML, are harmless everywhere. Steps that learn a number from many examples, such as a mean, must learn it from the training part only.

### 210
What is vocabulary leakage?
> The vocabulary is the list of words that the model knows. If you also collect words from the test texts, it gets a hint about what is coming. In reality, new words will appear that nobody expected. So the list comes only from the training texts, and everything else becomes "unknown".
**In simple words:** the dictionary must not contain words that you only know from the exam.

**How serious is it?** Usually small, because the vectors of these words weren't trained anyway. But it makes the test unrealistic: in real life, unknown words will come, and you want to know how the model copes.

F: Is a pretrained tokenizer a leak? (No. Its vocabulary was fixed before and doesn't depend on your data.)

### 30
How did you split the data? What is stratified K-fold?
> You hide a part of the data to test honestly. But which part? If you happen to catch an easy one, the score is too good. K-fold takes turns: each part is the test once, and in the end you take the average. Stratified makes sure that every part contains rare classes too.

```drawing
stratified
```

```drawing
k-fold
```

**In simple words:** K-fold is five practice exams instead of one. Stratified means that each one has the same mix of easy and hard questions.

**"Why 88 to 12?"** Examiners ask for the reason behind the exact ratio. "I wanted as much training data as possible, and 12% still gives enough examples of the rarest class for a stable score."

**Stratifying for segmentation** is less simple, because an image can contain several defects or none. Many use the combination of defects, or the class of the rarest one, as the group.

**Write a split by hand** at least once. The code is in the chapter on live Python.

F: Why isn't it always used in deep learning? (It costs K full trainings.) | What if several rows come from the same person or song? (Keep them in one part with a group split.)

## Uneven data
### 31
What is class imbalance, and how do you handle it?
> If 95 out of 100 examples are normal, it is convenient for the model to always say "normal". It is right 95 times and has learned nothing. You can make the rare ones more expensive (loss) or show them more often (sampler). And you need a metric that doesn't fall for the trick, such as macro F1.

```drawing
accuracy-trap
```

**In simple words:** a class with 95 quiet children and 5 loud ones. If you count only the noise level on average, you never notice the 5.

**Three kinds to know:**

- **Between classes:** defect A appears 200 times, defect C 5,000 times.
- **Between images:** half of them have no defect at all.
- **Between pixels:** in an image with a defect, 97% of the pixels are still background.

**Which tool for which:** weights or a sampler for the first, choosing fewer empty images for the second, and Dice or focal loss for the third.

**A classic question:** "A dataset has 1% defects, and the model has 99% accuracy. Is it good?" No. It could simply always say "no defect". Look at recall, F1 or Dice.

F: Undersampling or oversampling? (Undersampling drops common examples and loses data. Oversampling repeats rare ones and can overfit them.) | Which data do you resample? (Only the training part.)

### 32
What is data augmentation? Which kinds did you use?
> A mirrored cat is still a cat. For us that is clear, but the model has to learn it. Augmentation shows it the same example in many disguises: turned, brighter, cut out. So it learns what matters and doesn't memorise pictures. The label must stay right, though: a mirrored 6 isn't a 6 any more.

```drawing
augmentation
```

**In simple words:** you show a child the same dog from the left, from the right, in the sun and in the shade. Afterwards it recognises dogs and not one single photo.

**"How does it improve the model if no new information is added?"** It tells the model what does *not* matter. A scratch stays a scratch when the picture is mirrored. The model would otherwise have to learn this from many examples.

**For segmentation, the mask must be changed in the same way.** If you flip the image and not the mask, you train the model with wrong answers. Changes of brightness leave the mask alone.

**Would you use a vertical flip?** Only if such pictures can really appear. For steel strips yes, for photos of cars no.

**Test-time augmentation** is something else: you flip the image at *prediction* time, predict twice, flip back and average.

| Data | Examples | Careful |
|---|---|---|
| Image | Flip, crop, change brightness | A flipped 6 or a flipped letter changes meaning |
| Text | Replace words, translate there and back | The meaning may change |
| Audio | Noise, volume, hide parts of the spectrogram | Too much noise hides the sound |
W: Augmenting before the split puts near-copies in both parts, which is leakage.

### 300
What is a weighted sampler? How is it different from a weighted loss?
> Two ways to help the rare classes. The sampler invites them more often, so that they appear in more batches. The loss leaves the guest list as it is, but takes their mistakes more seriously. Both have the same goal. If you do both fully, the rare class suddenly becomes too important.

```python
from torch.utils.data import DataLoader, TensorDataset, WeightedRandomSampler

labels = torch.tensor([0] * 90 + [1] * 10)
weights = 1.0 / torch.bincount(labels)[labels]                   # rare class: larger weight
sampler = WeightedRandomSampler(weights, num_samples=1000, replacement=True)
loader = DataLoader(TensorDataset(labels), batch_size=1000, sampler=sampler)
seen = next(iter(loader))[0].float().mean().item()
print(0.4 < seen < 0.6)            # True: about half of the examples are now class 1
```

**In simple words:** the sampler invites the quiet pupils to speak more often. The loss listens more carefully when they do.

**The side effect:** the model now believes that rare things are common, and may give more false alarms. So choose the threshold on validation data with the *normal* shares.

**`shuffle=True` and a sampler** don't go together. The sampler already decides the order.

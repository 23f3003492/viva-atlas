# Transfer learning and fine-tuning | Start from what others have trained. | Models
@lesson
**Someone who plays the piano learns the organ quickly.** They don't start from zero, because they already read music. Transfer learning is the same: we take a model that has learned a general skill and teach it our task.

**There are three ways, from light to heavy:**

| Way | What is trained | When |
|---|---|---|
| Feature extraction | Only the new classifier | Little data, little time |
| LoRA | The classifier and small extra matrices | Large models |
| Full fine-tuning | Everything, with a low learning rate | Enough data and memory |

**Freezing** means: these weights stay as they are.

```python
backbone = nn.Sequential(nn.Linear(100, 50), nn.ReLU())     # stands for a pretrained model
head = nn.Linear(50, 3)                                     # our new classifier

for p in backbone.parameters():
    p.requires_grad = False                                 # frozen

model = nn.Sequential(backbone, head)
trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
total = sum(p.numel() for p in model.parameters())
print(trainable, "of", total)                               # 153 of 5203
```
@end

## Transfer learning
### 71
What are transfer learning and fine-tuning? How did you do it?
> Someone who can play the piano learns the organ faster than a beginner. Transfer learning uses this: a model that has already learned to see or to read is taken as the start for your task. You exchange only the last layer and train on, carefully, so that it doesn't forget what it knows.

```drawing
fine-tuning
```

**In simple words:** whoever can play the piano learns the organ more quickly. The knowledge of notes and rhythm is taken along.

**The steps in code:** load the weights → replace the last layer → decide which layers may learn → low learning rate → a few epochs.

**In segmentation,** usually only the *encoder* is pretrained. The decoder starts at random. So it is sensible to give it a higher learning rate.

**"Which other transfer learning models do you know?"** ResNet, EfficientNet, ConvNeXt, DenseNet, MobileNet, and for transformers ViT, Swin and MiT.

F: Which layers did you freeze? (Name them, and give the reason: early layers hold general knowledge, later ones are more specific.)

### 273
What is the difference between feature extraction and full fine-tuning?
> How much of the experienced model may still change? With feature extraction, nothing: it only delivers its view, and a new small layer learns to use it. That is quick and safe. With full fine-tuning, everything may change. That usually gives better results, but it needs more data and care.

```drawing
fine-tuning
```

**In simple words:** you rent a finished kitchen and only cook in it (feature extraction), or you also rebuild it to your taste (fine-tuning).

**How to decide:** little data, similar task → freeze. More data, or a different kind of picture → train everything.

**The way in between is the best in many projects:** first only the new part for one or two epochs, then unfreeze everything with a tenth of the learning rate.

### 274
What does it mean to freeze layers? How do you do it?
> Freezing means: this weight stays as it is. PyTorch then doesn't calculate a gradient for it, which saves time and memory. Often one begins with the pretrained part frozen until the new layer makes sense. Then the upper layers are thawed and may join in with small steps.

```drawing
fine-tuning
```

**In simple words:** you put a padlock on the settings that already work.

**The code:**

```python
model = nn.Sequential(nn.Linear(8, 16), nn.ReLU(), nn.Linear(16, 2))
for p in model[0].parameters():            # the part that shall stay as it is
    p.requires_grad = False
print(sum(p.numel() for p in model.parameters() if p.requires_grad))      # 34: only the last layer
```

**With a U-Net from a library:** `for p in model.encoder.parameters(): p.requires_grad = False`.

**What you save:** time and memory, because no gradients are calculated for these layers. They still work in the forward pass.

F: What else must you watch? (Batch norm still updates its averages in train mode, so frozen CNN layers should stay in eval mode.)

### 73
What do you load from Hugging Face?
> A pretrained model isn't one file but a set: the weights, the building plan and the matching tokenizer. `from_pretrained` fetches all of them with one name. The warning about new weights isn't an error. It says that the last layer is still a beginner and has to be trained.
**In simple words:** a library for models. You borrow the book (weights), the table of contents (configuration) and the right glasses (tokenizer).

**What is a "checkpoint"?** A saved state of the weights, such as `bert-base-uncased`. "Uncased" means that everything is made lower-case.

**For images** there are the libraries `timm` and `segmentation_models_pytorch`. One line, `smp.Unet("resnet34", encoder_weights="imagenet", classes=4)`, builds a complete U-Net. Be able to say what is behind this line.

F: What does AutoModel do? (It reads the configuration and chooses the right class.) | Which class do you need for classification? (`AutoModelForSequenceClassification`, which adds the classifier.)

## Lighter fine-tuning
### 72
What is LoRA, and how does it work?
> You don't have to reprint a thick book to correct it. You can also lay a slip of paper in it. LoRA leaves the large matrix untouched and learns two thin ones beside it, whose product is the correction. Instead of a million numbers, you learn perhaps 16,000. So even a very large model can be adapted on one GPU.

```drawing
lora
```

**In simple words:** you don't rewrite the textbook. You put sticky notes into it.

**The calculation:** a matrix with 768 × 768 has 589,824 weights. Two small ones with r = 8 have 768 × 8 + 8 × 768 = 12,288. That is 2%.

**Why does so little work?** The change that is needed for a new task is simple, compared with the whole knowledge. In mathematics: it has a low rank.

**At the end** you can add B × A to W. Then the model is as fast as before. Or you keep several sets of notes for several tasks.

```python
d, r = 768, 8
print(d * d, "full,", d * r + r * d, "with LoRA")     # 589824 full, 12288 with LoRA
```
F: What does the name mean? (Low-rank adaptation.) | Where is it added? (Usually to the query and value matrices of the attention.)

### 275
What is QLoRA?
> LoRA already saves the training of the large weights, but they still have to lie in memory. QLoRA stores them more coarsely, with 4 bits instead of 16, as you save a photo with fewer colours. For the frozen part, this is good enough. Only the thin correction matrices are calculated precisely.
**In simple words:** the textbook is printed in very small letters to save paper. Your sticky notes stay in normal size.

**The numbers:** a model with 7 billion weights needs 28 GB with 32 bits, 14 GB with 16, and about 3.5 GB with 4. So it fits on a free GPU.

**What is the price?** A small loss of accuracy, and training is a bit slower, because the weights must be unpacked for each calculation.

### 276
What is the difference between training, fine-tuning and inference?
> Three stages of a life. Training from scratch: school from the first class, long and expensive. Fine-tuning: a training course for somebody who already knows a lot. Inference: the job, in which nothing more is learned and only the knowledge is used. Most projects consist of the last two.
**In simple words:** going to school, taking a further course, and working.

| | Start | Learning rate | Backward pass |
|---|---|---|---|
| From scratch | Random | High | Yes |
| Fine-tuning | Pretrained | Low | Yes |
| Inference | Finished | – | No |

**What does "epoch 1 already has a good score" tell you?** That the model was pretrained.

# ResNet, EfficientNet and U-Net | Well-known networks for images and spectrograms. | Models
@lesson
**A message passed through 50 people arrives changed.** The same happens in a very deep network: the signal, and the gradient on the way back, gets weaker at every step.

**ResNet adds shortcuts.** Each block hears the original message too, and adds only its own small correction: `output = block(x) + x`.

**EfficientNet asks another question:** if you have more computing power, should you make the network deeper, wider, or give it larger images? Its answer is a little of all three, in a fixed ratio.

**U-Net gives an answer for each pixel**, for example "which pixels are road?". It first makes the image smaller to understand it, then larger again to draw the result.

```python
class ResidualBlock(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv2d(channels, channels, 3, padding=1), nn.BatchNorm2d(channels), nn.ReLU(),
            nn.Conv2d(channels, channels, 3, padding=1), nn.BatchNorm2d(channels))

    def forward(self, x):
        return torch.relu(self.conv(x) + x)      # the shortcut

print(ResidualBlock(16)(torch.randn(2, 16, 8, 8)).shape)    # torch.Size([2, 16, 8, 8])
```
@end

## ResNet
### 248
What is ResNet? What problem do residual connections solve?
> More layers should be better, but beyond a certain depth, networks suddenly became worse, even in training. The message got lost on the way. ResNet builds shortcuts: each block gets the original and only adds its correction. If it has nothing to add, it passes everything on. So a hundred layers and more can be trained.

```drawing
residual-block
```

**In simple words:** instead of writing the whole text again, you write only the corrections in the margin. If there is nothing to correct, you leave it empty.

**In a formula:** `output = F(x) + x`. The block learns F(x), the difference. "Do nothing" is easy to learn: all weights near 0.

**Why does it help the gradient?** The derivative of x is 1. So at least this part of the gradient always comes through, however deep the network is.

**"Why is it called ResNet34?"** "Res" for residual, and 34 for the number of layers with weights: 33 convolutions and 1 linear layer.

**ResNet or U-Net?** ResNet is a classifier: one answer per picture. U-Net gives an answer per pixel. They are often combined: ResNet34 as the encoder of a U-Net.

F: What if the shapes differ? (A 1 × 1 convolution on the shortcut makes them match.)

### 249
Why ResNet18 and not ResNet50? What is the difference?
> The number says how many layers with weights there are. More layers can do more, but they need more data and time, and they learn by heart more easily. ResNet18 is the small, quick car, ResNet50 the larger one. Begin with the small one, and change only if the validation shows that it is worth it.
**In simple words:** a bicycle for the city and a lorry for the motorway.

| | Layers | Weights | Block |
|---|---|---|---|
| ResNet18 | 18 | 11.7 million | Two 3 × 3 |
| ResNet34 | 34 | 21.8 million | Two 3 × 3 |
| ResNet50 | 50 | 25.6 million | 1 × 1, 3 × 3, 1 × 1 |

**Interesting:** ResNet50 has 16 more layers than ResNet34, but hardly more weights. That is the effect of the bottleneck block: make it narrow, calculate, make it wide again.

## EfficientNet
### 115
What is EfficientNet, and why is it called efficient?
> If you want more performance, you can build a network deeper, wider, or feed it larger pictures. Most models exaggerate one of the three. EfficientNet increases all three together, in a tested ratio, and uses especially light building blocks. So it gets a lot of accuracy out of few weights.

```drawing
compound-scaling
```

**In simple words:** other networks simply added more floors. EfficientNet asked how high, how wide and how detailed the house should be for a given budget.

**"What does efficient mean here?"** High accuracy with few weights and few calculations. B0 has 5.3 million weights and is about as good as a ResNet50 with 25.6 million.

**Which activation does it use?** SiLU, also called Swish. This was a follow-up question.

**A practical note:** few weights don't automatically mean fast. The special convolutions run less well on some GPUs.

### 250
What is compound scaling? What does the 3 in B3 mean?
> If a camera gets a better lens, it should also have a better sensor, or the lens is wasted. Compound scaling thinks in the same way: larger pictures need more layers and more channels. One single number controls all three. The B0 to B7 are the sizes, like S to XL.

```drawing
compound-scaling
```

**In simple words:** if you enlarge a photo, you also need a larger frame and a larger wall. Only one of them alone looks wrong.

**How much more work does each step mean?** The three factors were chosen so that the calculations about double: 1.2 × 1.1² × 1.15² ≈ 1.92.

**B4** has about 19 million weights and 380-pixel images.

| Grows with phi | Factor per step |
|---|---|
| Depth, the number of layers | 1.2 |
| Width, the number of channels | 1.1 |
| Resolution, the image size | 1.15 |

### 251
What are MBConv and squeeze-and-excitation?
> MBConv is a clever, cheap convolution: make it wide, look at each channel separately, make it narrow again. Squeeze-and-excitation is a volume control behind it: one average per channel, and from it the network learns which channels are important for this picture. These are turned up, and the others down.
**In simple words:** a normal convolution looks at all channels together and is expensive. MBConv first lets each channel work alone, and then mixes the results.

**The calculation shows the saving:** from 32 to 64 channels with 3 × 3: normal 3 × 3 × 32 × 64 = 18,432 weights. Separated: 3 × 3 × 32 + 32 × 64 = 2,336. That is about one eighth.

**"What does SE stand for?"** Squeeze-and-excitation. Squeeze: one average for each channel. Excitation: a tiny network gives each channel a factor between 0 and 1. Important channels stay loud, and others are turned down.

**MB** stands for *mobile bottleneck*, because the block was invented for phones.

F: Why is it called inverted? (A normal bottleneck is wide, narrow, wide. This one is narrow, wide, narrow.)

## Segmentation
### 116
What is U-Net? What are the skip connections for?
> You want to colour in every pixel that belongs to a scratch. For that you need two things: understanding (is this a scratch?) and precision (where exactly is its edge?). When the picture is made smaller, understanding grows, but precision is lost. U-Net therefore makes it small and then large again, and on the way back it fetches the sharp details over bridges: the skip connections.
**In simple words:** you make a summary of a picture, understand it, and then paint it again in the original size. While painting, you look at your first sketches, so that the edges are right. These sketches are the skip connections.

**This drawing is the heart of the topic.** Learn to draw it:

```drawing
u-net
```

**How to read it:** the height of a bar is the size of the picture, and its width stands for the number of channels, such as 64. Each bar is a block of two convolutions. After the last one, a 1 × 1 convolution makes the mask.

**The parts in one sentence each:**

- **Encoder:** two convolutions and pooling, again and again. The picture gets smaller, and the channels grow: 64, 128, 256, 512. It finds out *what* is there.
- **Bottleneck:** the lowest point. It has the smallest picture and the most channels, and sees the largest part of the image.
- **Decoder:** enlarges and joins the matching map of the encoder. It finds out *where*.
- **Last layer:** 1 × 1 convolution, one score per class for every pixel.

**"Why joining and not adding?"** Joining keeps both pieces of information complete, and the next convolution decides what it needs. Adding mixes them at once. ResNet adds, because it wants to correct the same information.

**What happens without skip connections?** The masks are roughly in the right place, but blurred, and thin scratches disappear.

F: Are they the same as in ResNet? (No. U-Net joins the maps side by side, ResNet adds them.)

### 252
What is Dice loss?
> Two people colour the same scratch. How much do they agree? You count twice the common area and divide by both areas together: 1 is perfect, 0 is nothing in common. The large empty background doesn't appear in this at all. That is why it suits small objects, and 1 minus this value is the loss.

```drawing
dice
```

**In simple words:** two people colour the same picture. Dice asks how much of their colour is in the same place.

**"Why Dice and not only BCE?"** With 97% background, BCE is already small if the model says "nothing here" everywhere. Dice doesn't count the background at all. A model that finds nothing gets a loss of 1.

**"A model has 98% pixel accuracy and a Dice of 0.04. Why?"** Exactly because of this: it paints nearly nothing, the background is right, and the object is missed.

**Why combine them?** BCE gives calm gradients for every pixel, and Dice takes care of the overlap. The usual sum: `BCE + Dice`.

**Dice is the F1-score of the pixels:** 2 × TP / (2 × TP + FP + FN).

**"Soft" Dice** uses the probabilities and not the finished mask. Otherwise there would be no gradient, because a threshold has no slope.

T: Two masks of 4 pixels each share 2: Dice is 2 × 2 / 8 = 0.5, so the loss is 0.5.

### 310
What is the difference between classification, detection and segmentation?
> Three questions, each more precise than the last. What is in the picture? (Classification: one word.) Where is it? (Detection: a box around it.) Which pixels belong to it exactly? (Segmentation: a mask.) The more precise, the more expensive the labels, because somebody has to draw them.

```drawing
three-tasks
```

| Task | Answer | Output |
|---|---|---|
| Classification | "There is a scratch" | One label |
| Detection | "It is in this box" | Boxes and labels |
| Semantic segmentation | "These pixels are scratches" | A mask per class |
| Instance segmentation | "This is scratch 1, and that is scratch 2" | A mask per object |

**In simple words:** classification says *what*, detection says *where roughly*, and segmentation says *exactly where*.

**The output shapes:** (classes) for classification, and (classes, height, width) for segmentation.

**How does the model change?** A classifier throws away the position at the end, with pooling. A segmentation model has a decoder that brings it back.

**This is one of the most frequent opening questions.** Have an example from your own data ready.

F: Which metric fits which task? (Accuracy or F1, mAP for boxes, and Dice or IoU for masks.)

### 311
What are an encoder, a decoder and the bottleneck?
> Somebody reads a long book, writes a summary on one page, and somebody else writes a story from it. The reader is the encoder, the page is the bottleneck, the writer is the decoder. Because the page is small, only what is important fits. That is exactly the point.

```drawing
seq2seq
```

**In simple words:** you read a long letter (encoder), remember the core in one sentence (bottleneck), and write an answer (decoder).

**With numbers in a U-Net:** 128 × 128 × 32 → 64 × 64 × 64 → **32 × 32 × 128** → 64 × 64 × 64 → 128 × 128 × 32.

**Why is the bottleneck important?** Each of its places sees a large part of the image. So it can understand that a thin line belongs to a long scratch.

**What it can't do alone:** the exact borders. That information comes through the skip connections.

**The same words appear elsewhere:** in translation, the encoder reads the sentence, and the decoder writes it in the other language.

### 312
What is run-length encoding (RLE)? Why are masks stored that way?
> A mask with 400,000 zeros and ones is wasteful, because it nearly always says the same many times in a row. You could say on the phone: "from place 500, three ones". RLE writes masks like this: start and length. Objects are connected, so few pairs are enough.

```drawing
run-length
```

**By hand:** the pixels are `0 0 1 1 1 0 0 1 1 0`. The ones start at place 3 with a length of 3, and at place 8 with a length of 2. The code is `3 3 8 2`.

**In simple words:** instead of "white, white, black, black, black" you say "from the third, three black ones".

**Two traps that ruined many submissions:**

1. **Counting often starts at 1 and not at 0.**
2. **The direction:** many competitions count from top to bottom, column by column, and not row by row.

**How do you check your code?** Encode a mask, decode it again, and compare. They must be exactly the same.

**An empty string** means that there is no object.

F: What does a wrong direction look like? (The mask becomes many thin stripes. You see it at once if you draw it over the image.)

### 313
What is IoU, and how is it different from the Dice score?
> Both measure how well two areas cover each other. IoU: the common part, divided by everything that is covered at all. Dice: counts the common part twice, so it is a little friendlier. The same mask has an IoU of 0.5 and a Dice of 0.67. Which model is better for a picture, both say the same.

```drawing
dice
```

```text
IoU  = overlap / union
Dice = 2 × overlap / (area A + area B)          Dice = 2 IoU / (1 + IoU)
```

**By hand:** two masks of 4 pixels each share 2. IoU = 2 / 6 = 0.33, Dice = 4 / 8 = 0.5.

**In simple words:** two circles of light on a wall. IoU asks how much of the lit area is lit by both.

```python
def iou(a, b, eps=1e-6):
    a, b = a.bool(), b.bool()
    return ((a & b).sum() + eps).item() / ((a | b).sum() + eps).item()
a = torch.tensor([1, 1, 1, 1, 0, 0]); b = torch.tensor([0, 0, 1, 1, 1, 1])
print(round(iou(a, b), 2))              # 0.33
```

**Its other name** is the Jaccard index. In detection, a box counts as found if its IoU is above 0.5, for example.

### 314
What is semantic segmentation post-processing? Which steps are common?
> The network doesn't give a clean mask but probabilities, with crumbs everywhere. So you tidy up: from what value does it count (threshold), which spots are too tiny to be real, which holes should be closed? How strictly you tidy is tried out on validation data.

**In simple words:** after painting, you wipe away the little splashes.

**The order matters:** average the models or flipped versions → threshold → remove small spots → encode. If you use the threshold first and average afterwards, you lose the information about how sure each model was.

**Finding connected spots,** here with SciPy:

```python
import numpy as np
from scipy import ndimage

mask = np.zeros((8, 8), int); mask[1:4, 1:4] = 1; mask[6, 6] = 1            # one object and one splash
spots, count = ndimage.label(mask)
sizes = np.bincount(spots.ravel())
clean = (sizes[spots] >= 4) & (spots > 0)
print(count, mask.sum(), clean.sum())       # 2 10 9
```

With OpenCV, the function is `cv2.connectedComponentsWithStats`.

**Why does it often help so much?** On a clean image, even a single false pixel can cost the full points for this image in some metrics.

### 315
Which segmentation architectures do you know besides U-Net?
> All of them face the same problem: seeing the whole and still being precise at the edges. U-Net does it with bridges, U-Net++ with even more bridges. FPN looks at several sizes. DeepLab spreads the window apart, so that it sees more. SegFormer lets a transformer look. If you know the problem, you can classify each of them.

| Model | Main idea |
|---|---|
| U-Net | Skip connections side by side |
| U-Net++ | Many small steps between encoder and decoder |
| FPN | A pyramid: adds up maps of several sizes |
| DeepLabV3+ | Dilated convolutions with several distances |
| SegFormer | Transformer encoder, very simple decoder |

**In simple words:** all of them answer the same question: how do you see the forest and the trees at the same time?

**What is FPN?** A feature pyramid network. The deep map with much meaning is enlarged and *added* to the finer ones. U-Net *joins* them side by side.

**What are dilated convolutions?** The kernel has gaps, so a 3 × 3 kernel covers 5 × 5 or more, without more weights and without pooling.

**Say clearly which one you used, and why.** "FPN needs less memory than U-Net, and my images were very wide" is a good reason.

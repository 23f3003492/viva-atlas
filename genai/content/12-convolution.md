# CNNs: finding patterns | Small windows that slide over an image. | Models
@lesson
**Looking for a face in a crowd photo, you move your eyes over it bit by bit.** A convolution does the same: a small window, the **kernel**, slides over the image and looks for one pattern, such as an edge.

- Early layers find edges and colours.
- Middle layers find corners and textures.
- Late layers find whole parts, such as an eye.

**The same kernel is used everywhere,** so it finds the pattern in any place and needs few weights.

**One block has four parts:** convolution → batch norm → ReLU → pooling. Pooling makes the picture smaller and keeps the strongest signals.

**The size after a layer:** `(size + 2 × padding - kernel) / stride + 1`, rounded down.

```python
block = nn.Sequential(
    nn.Conv2d(3, 16, kernel_size=3, padding=1),   # 3 colours in, 16 patterns out
    nn.BatchNorm2d(16),
    nn.ReLU(),
    nn.MaxPool2d(2),                              # half the height and width
)
images = torch.randn(8, 3, 32, 32)                # 8 images, 3 colours, 32 x 32
print(block(images).shape)                        # torch.Size([8, 16, 16, 16])
```
@end

## Convolution
### 111
What is a CNN, and how does it work?
> You look for a face by running your eyes over the picture, not by looking at each pixel separately. A CNN does the same with small windows. Each window looks for one pattern, such as an edge. The next layer looks for patterns in these patterns: a corner, an eye, a face. At the end, all of that becomes a score for each class.

```drawing
cnn
```

**In simple words:** you slide a small magnifying glass over a picture, always looking for the same thing, such as a vertical edge. A CNN has hundreds of such glasses, and it learns by itself what each one should look for.

**"Explain all the layers."** One line for each:

| Layer | Job |
|---|---|
| Convolution | Finds patterns |
| Batch norm | Keeps the numbers in a stable range |
| ReLU | Adds the bend |
| Pooling | Makes the picture smaller, keeps the strongest |
| Flatten or global average | From maps to one list |
| Linear | From the list to the classes |

**Why the name "convolution"?** It is the mathematical operation of sliding one function over another. In practice, deep learning uses a version without mirroring the filter, called cross-correlation.

**What does "receptive field" mean?** The part of the original picture that a neuron can see. It grows with each layer: two layers of 3 × 3 see 5 × 5 pixels.

F: What do you lose with a very deep plain CNN? (Gradients get weak. ResNet solves it with shortcuts.)

### 241
Why are CNNs better than fully connected layers for images?
> A cat in the top left is the same cat as in the bottom right. A normal layer would have to learn it anew for each place, with a weight for each pixel. A convolution uses the same small window everywhere. So it needs far fewer weights and recognises a pattern wherever it is.
**In simple words:** if you know what a cat's ear looks like, you recognise it at the top left and at the bottom right. A fully connected layer would have to learn it again for every place.

**The two ideas have names:** *weight sharing* (the same filter everywhere) and *local connections* (only neighbours).

**The example with larger images:** for 224 × 224 × 3, a fully connected layer with 16 neurons needs 2.4 million weights. The convolution still needs 448.

**What does it assume?** That neighbours belong together. For a table with the columns age, city and price, this is wrong, because the order of columns has no meaning.

```python
dense = nn.Linear(3 * 32 * 32, 16)
conv = nn.Conv2d(3, 16, 3)
print(sum(p.numel() for p in dense.parameters()))    # 49168
print(sum(p.numel() for p in conv.parameters()))     # 448
```
T: The convolution: 3 × 3 × 3 weights plus 1 bias = 28 for each of the 16 filters, so 448.

### 242
How do you calculate the output size of a convolution?
> How often does a window of width 3 fit into a row of 5? Three times: at 1-3, 2-4 and 3-5. The formula only counts this. Padding makes the row longer, the kernel takes something away, and the stride says how far the window jumps. Draw it once with small numbers, and you can always derive it.

```drawing
kernel-stride-padding
```

**In simple words:** how many steps can a window take before it hits the wall?

**A typical question:** the picture is 100 × 100, the kernel 3 × 3, the stride 1. How many positions? (100 − 3) / 1 + 1 = 98 in each direction, so 98 × 98 = 9,604.

**Two cases to remember:** 3 × 3 with padding 1 and stride 1 keeps the size. 2 × 2 with stride 2 halves it.

**Going back up:** for a transposed convolution, the formula is (size − 1) × stride − 2 × padding + kernel. With kernel 2 and stride 2, it doubles exactly: (16 − 1) × 2 + 2 = 32.

T: A 32 × 32 image with a 3 × 3 kernel, padding 1 and stride 1: (32 + 2 - 3) / 1 + 1 = 32, so the size stays. With stride 2 it becomes 16.
F: A 32 × 32 image and a 1 × 1 kernel without padding? (Still 32 × 32.)

### 243
What are the kernel, stride and padding?
> Three questions about the sliding window. How large is it (kernel)? How far does it jump each time (stride)? Does the picture get an extra border, so that the edge isn't neglected (padding)? With kernel 3, stride 1 and padding 1, the picture stays exactly the same size.

```drawing
kernel-stride-padding
```

**In simple words:** the kernel is the size of your window, the stride is how far you step to the side, and padding is a frame around the picture.

**By hand:** the patch is [[1, 2], [3, 4]] and the kernel [[1, 0], [0, 1]]. Multiply place by place and add up: 1 + 4 = 5.

**Why are kernels mostly 3 × 3?** Two small ones see as much as one 5 × 5, but have fewer weights (18 instead of 25) and one more activation in between.

**Dilation** is the fourth setting: holes in the kernel. It sees further with the same number of weights. DeepLab uses this.

### 244
What does a 1 × 1 convolution do?
> A window of one pixel sounds pointless, because there are no neighbours. But each pixel has many channels, and these are mixed. So it is a small calculation at every point: 256 channels become 64. This makes the expensive layers behind it much cheaper.
**In simple words:** a sound engineer who mixes 64 tracks into 16, at each moment separately.

**With numbers:** from 256 to 64 channels, a 1 × 1 convolution needs 256 × 64 + 64 = 16,448 weights. A 3 × 3 one would need nine times as many.

**In a U-Net,** the very last layer is a 1 × 1 convolution. It turns the 64 channels of each pixel into one score per class.

### 245
Why do you increase the channels from 16 to 32 to 64?
> At the beginning there is little to discover: edges, colours. Sixteen windows are enough. Further on, these are combined to corners, textures, parts, and there are many more possibilities. At the same time the picture becomes smaller. So the work stays about the same: less area, more meaning.
**In simple words:** there are only 26 letters, but thousands of words and millions of sentences.

**Follow the size:** 128 × 128 with 16 channels has 262,144 values. After pooling and doubling: 64 × 64 with 32 channels, 131,072. So the amount is halved in each step, although there are more channels.

**In a U-Net,** it goes back in the second half: from 512 to 256, 128 and 64, while the picture grows.

F: Why start with 16? (It is a small, common choice, not a rule. You check whether more channels improve the validation score.)

### 246
What does "2d" mean in Conv2d? When do you use Conv1d?
> The number says in how many directions the window can move. Over a photo, it moves right and down: 2d. Over a sentence or a sound, only forwards: 1d. That each point has three colours or 300 numbers doesn't count, because the window always covers all the channels at once.
**In simple words:** in how many directions may the window walk?

**Conv3d** exists too: height, width and depth or time, for videos and medical scans.

**The shapes:** Conv1d wants (batch, channels, length), Conv2d (batch, channels, height, width). For text, the embedding size is the number of channels, so you must swap two dimensions first.

### 307
What is convolution? Calculate one step by hand.
> Lay a small stencil with nine numbers on the picture. Multiply each number by the pixel below it, and add everything up. If the picture looks like the stencil there, the result is large. Then push it one step further. So a large picture becomes a map of where the pattern was found.

```drawing
convolution-step
```

**By hand,** with a kernel that finds vertical edges:

```text
image part        kernel          products, added up
0  0  9          -1  0  1         0 + 0 + 9
0  0  9     ×    -1  0  1    →    0 + 0 + 9     =  27, a strong edge
0  0  9          -1  0  1         0 + 0 + 9
```

On a part where all pixels are 9, the result is 0: no edge.

```python
picture = torch.tensor([[0., 0., 9.]] * 3).view(1, 1, 3, 3)
kernel = torch.tensor([[-1., 0., 1.]] * 3).view(1, 1, 3, 3)
print(F.conv2d(picture, kernel).item())          # 27.0
```

**In simple words:** a stencil that you move across the picture. Where it fits well, a light goes on.

**Who chooses the numbers in the kernel?** Nobody. They start at random and are learned.

**For colour images,** the kernel has the same depth as the image, 3 × 3 × 3. The results of the three channels are added.

F: What is a feature map? (The complete output of one kernel: a picture that shows where its pattern was found.)

### 308
What is a depthwise separable convolution?
> A normal convolution does two things at once: look at neighbours and mix channels. If you do them one after the other, it gets much cheaper. First each channel gets its own small window, then a 1 × 1 convolution mixes. The result is nearly as good, with about an eighth of the weights. That is why it runs on phones.

```python
normal = nn.Conv2d(32, 64, 3, padding=1, bias=False)
separable = nn.Sequential(nn.Conv2d(32, 32, 3, padding=1, groups=32, bias=False),
                          nn.Conv2d(32, 64, 1, bias=False))
count = lambda m: sum(p.numel() for p in m.parameters())
print(count(normal), count(separable))           # 18432 2336
```

**In simple words:** instead of 64 cooks who each prepare all 32 ingredients, 32 helpers each prepare one ingredient, and 64 cooks only mix.

**The keyword in code** is `groups`. With `groups` equal to the number of channels, every channel is alone.

### 345
What is the receptive field?
> How much of the picture does one neuron see? In the first layer, only 3 × 3 pixels. One layer further, it looks at several of these, so 5 × 5. The deeper, the more, and with each reduction of the picture it grows quickly. If the object is larger than what it sees, it can only guess.

```drawing
receptive-field
```

**By hand:** one 3 × 3 convolution sees 3 pixels in each direction. Two see 5, and three see 7. With a pooling of 2 in between, each further step counts double.

**In simple words:** the higher you climb in a tower, the more of the city you see.

**What it means for your model:** for long, thin objects, a deep network, dilated convolutions or attention is needed. This is a good reason to give when you are asked, "Why did you choose this model?"

## Pooling and the classifier
### 112
What is pooling? Compare max, average and adaptive pooling.
> Pooling makes the picture smaller, like a summary. Max pooling keeps only the strongest value of each field: was the pattern there or not? Average pooling keeps the mean. With adaptive pooling, you don't say how large the field is, but how large the result should be.

```drawing
max-pooling
```

**In simple words:** a newspaper reduces a long report to its headline. Max pooling takes the loudest sentence, average pooling a summary.

**By hand:** [[1, 3], [2, 8]] becomes 8 with max and 3.5 with average pooling.

**"Why do we use it?"** Three reasons: less to calculate, the following layers see a larger part of the picture, and small shifts of an object don't matter so much.

**The price in segmentation:** the exact place is lost, and that is exactly what you need there. U-Net brings it back with skip connections.

**An alternative** is a convolution with stride 2. It also halves the size, but it learns *how*.

F: Does pooling have weights? (No.) | What do you lose? (The exact position.)

### 247
What does AdaptiveAvgPool2d(1) do, and why use it?
> After the convolutions there are 256 maps, each showing where a pattern was found. For the answer "cat or dog", the place doesn't matter, only how strongly it was found. So you take the average of each map: 256 numbers. That works with any picture size and saves a huge number of weights.

```drawing
cnn
```

**In simple words:** each channel gets one question: "How strongly did you see your pattern, on average, in the whole picture?"

**Why is this so practical?** You can train with 128 × 128 and predict with 256 × 256, without changing anything in the network.

**Its other name** is global average pooling.

**What is lost?** Where the pattern was. For classification that doesn't matter.

### 113
What is flattening?
> A stack of maps is three-dimensional, but the last layer wants a simple row. Flattening lays all the numbers one after the other: 64 maps of 4 × 4 become 1,024 numbers. Nothing is calculated, only arranged differently.
**In simple words:** a chocolate bar is broken into pieces that are laid out in a line. Nothing is lost, only the form changes.

**In code:** `x.flatten(1)`. The 1 is important: it keeps the first dimension, the batch. With `x.flatten()`, all pictures would be thrown together.

**The hidden cost:** 512 maps of 7 × 7 make 25,088 numbers. A linear layer to 1,000 neurons then has 25 million weights. That is why modern networks use global average pooling instead.

### 114
Why does your linear layer expect 256 inputs? Why 3 input channels?
> A plug must fit the socket. The linear layer has to have exactly as many inputs as the layer before it gives out. If 256 averaged maps arrive, it is 256. The 3 at the beginning comes from the picture: red, green, blue. If one of these numbers is wrong, you get the best-known error message in deep learning.
**In simple words:** a plug must have as many pins as the socket.

**If you get it wrong,** the message is "mat1 and mat2 shapes cannot be multiplied (4x1024 and 256x10)". The second number, 1024, is what really arrives. Write that into the linear layer.

**"Your images are greyscale. Why 3 channels?"** Because the pretrained network was trained with colour photos. Either you repeat the channel three times, or you replace the first layer by one with 1 input channel and add up its three weights.

F: How do you find the number quickly? (Send a dummy tensor through the layers and print the shape.)

### 309
What are upsampling and transposed convolution? Do they do the same?
> On the way to a mask, the picture has to become large again. Upsampling does it by a fixed rule: copy or blend pixels. A transposed convolution learns how to do it. That can be better, but sometimes a chessboard pattern appears. Many take the simple way and let a normal convolution tidy up afterwards.

```python
x = torch.randn(1, 64, 16, 16)
print(nn.Upsample(scale_factor=2, mode="bilinear")(x).shape)                # torch.Size([1, 64, 32, 32])
print(nn.ConvTranspose2d(64, 32, kernel_size=2, stride=2)(x).shape)         # torch.Size([1, 32, 32, 32])
```

**In simple words:** upsampling is enlarging a photo on a copier. A transposed convolution is an artist who paints a larger version.

| | Upsampling | Transposed convolution |
|---|---|---|
| Weights | None | Learned |
| Changes the channels | No | Can |
| Risk | Blurred | Chessboard pattern |

**"Which one does the downsampling?"** Neither. That is pooling, or a convolution with stride 2.

**Is it the reverse of a convolution?** Only for the shape. It doesn't bring back the original values, so the name "deconvolution" is misleading.

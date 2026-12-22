# Transformers | The architecture behind BERT, GPT and AST. | Models
@lesson
**A transformer is a stack of identical floors.** On every floor two things happen:

1. **Talk:** the tokens exchange information (attention).
2. **Think:** each token works on what it has heard, on its own (feed-forward network).

After each of them the input is added back (**residual connection**) and the numbers are normalised (**layer norm**).

**There are three kinds:**

| Kind | It is like | Example | Good for |
|---|---|---|---|
| Encoder | A reader who sees the whole page | BERT | Classification, search |
| Decoder | A writer who sees only what is already written | GPT | Generating text |
| Encoder–decoder | A translator who reads, then writes | T5 | Translation, summaries |

```python
class Block(nn.Module):
    def __init__(self, size=64, heads=4):
        super().__init__()
        self.attention = nn.MultiheadAttention(size, heads, batch_first=True)
        self.think = nn.Sequential(nn.Linear(size, 4 * size), nn.GELU(), nn.Linear(4 * size, size))
        self.norm1, self.norm2 = nn.LayerNorm(size), nn.LayerNorm(size)

    def forward(self, x):
        x = self.norm1(x + self.attention(x, x, x)[0])
        return self.norm2(x + self.think(x))

print(Block()(torch.randn(2, 10, 64)).shape)       # torch.Size([2, 10, 64])
```

The shape stays the same, so blocks can be stacked.
@end

## The architecture
### 63
What is a transformer? Draw and explain its architecture. ~demo
> A transformer is a meeting that takes place several times in a row. Every word sits at the table. First everyone listens to everyone else (attention), then each one thinks about it alone (feed-forward). After twelve such rounds, every word knows very well what it means in this sentence. Before that, the words are turned into vectors and get a place number. After it, a small head makes the answer.

```drawing
transformer-encoder
```

**In simple words:** a round table at which everybody listens to everybody (attention), and then each one thinks alone for a moment (feed-forward). This is repeated twelve times.

**"Explain the full architecture and mechanism."** An order that works:

1. Cut into tokens (or patches).
2. Turn them into vectors and add the positions.
3. One block: attention → add and normalise → feed-forward → add and normalise.
4. Repeat N times. The shape stays the same.
5. The head for the task.

**Transformer or CNN?** A CNN looks at neighbours first and sees the whole picture only in deep layers. A transformer sees everything from the first layer. A CNN needs less data, because closeness is built in.

**The original paper** is "Attention Is All You Need" from 2017. It had an encoder and a decoder for translation.

T: On paper you draw from bottom to top: tokens → embeddings + positions → box (attention → add and norm → feed-forward → add and norm) × N → head.

### 262
What is the difference between an encoder and a decoder?
> Reading and writing are different. When you read, you can see the whole text, forwards and backwards: that is the encoder. When you write, you only know what is already there: that is the decoder. For translating you need both, and then the writer looks over at the reader's text: that is cross-attention.

```drawing
encoder-decoder
```

**In simple words:** the encoder reads the book. The decoder writes the review.

**"Encoder and decoder in general?"** The question often comes without "transformer". In a U-Net, the encoder compresses the picture and the decoder builds the mask. In an autoencoder, the encoder makes a short code and the decoder rebuilds the original. The idea is always the same: understand, then produce.

**Decoder-only models can understand too.** GPT classifies very well if you ask it. But for pure classification, an encoder is smaller and quicker.

F: Which one for classification? (Usually an encoder, because the full text is available.) | An example of a decoder? (GPT or Llama.)

### 263
Why are transformers better than RNNs?
> An RNN passes a message from hand to hand. That takes long, and on the way something gets lost. In a transformer, everybody talks directly to everybody, at the same time. That is fast and loses nothing. But if everyone talks to everyone, twice as many words need four times as many conversations.
**In simple words:** an RNN passes a note from hand to hand along a row. In a transformer, everybody reads the notice board at the same time.

**With numbers:** for 100 words, the RNN needs 100 steps one after another. The transformer needs one step, but compares 10,000 pairs.

**Its weakness is long inputs.** 10,000 words mean 100 million pairs. That is why there are special versions with windows or fewer connections.

### 64
What do residual connections and layer norm do in a transformer?
> Twelve rounds in a row, that could easily go wrong: the numbers grow, or the original is forgotten. Residual connections always add the input again, so nothing gets lost, and the learning signal has a free way back. Layer norm brings the numbers back to a sensible size after each part. Without the two, deep transformers couldn't be trained.
**In simple words:** the residual connection keeps the original next to the correction. Layer norm makes sure that nobody shouts.

**What would happen without them?** With 12 or more blocks, the signal would fade or explode, and training would fail in the first minutes.

**In code (pre-norm):** `x = x + attention(norm(x))`, then `x = x + feed_forward(norm(x))`. Two lines, and the whole block is there.

F: What are pre-norm and post-norm? (The original model and BERT normalise after adding. Most newer models normalise before each part, which trains more stably.)

### 65
What does the feed-forward network in a transformer do?
> In attention, the words collect information. But collecting isn't understanding. After that, each word gets a quiet moment for itself: its vector is made four times as wide, bent, and made narrow again. In this wide space there is room for thinking. This part contains most of the weights.
**In simple words:** after the meeting, everybody goes back to their desk and thinks about what they have heard.

**Where are most of the weights?** Here, not in the attention. In BERT-base, each feed-forward part has about 4.7 million, and each attention about 2.4 million.

**Why wider and then narrower again?** There is more room in between to combine features. The narrow end makes the blocks stackable.

### 264
Take one sentence and explain its way through BERT. ~demo
> Follow three words. "I love music" becomes five pieces, because a beginning and an end are added. Each piece becomes a list of 768 numbers. So there is a table with 5 rows and 768 columns, and it keeps this form through all twelve blocks. Only the content becomes richer. At the end, you take the first row and calculate the classes from it.

```drawing
bert-shapes
```

**In simple words:** follow one letter through the post office, stamp by stamp.

**With all the shapes:** text → 5 IDs → (5, 768) → 12 blocks, always (5, 768) → `[CLS]` → (768) → linear → (5 classes) → softmax → "joy, 0.91".

**Practise it with paper and pen.** Drawing helps you more than any text. Say the shape at each arrow.

### 265
What is weight tying?
> At the entrance there is a table that says which vector belongs to each word. At the exit there is one that says which word belongs to a vector. That is the same knowledge in two directions, so you can use the same table twice. This saves millions of weights, and both ends learn from each other.
**In simple words:** the same dictionary for translating into the secret language and back.

**How much does it save?** 30,000 words × 768 numbers = 23 million weights.

**Why does it make sense?** If the model's thought is close to the vector of "tea", then "tea" should also be the next word.

## Transformers for images

### 317
What is a vision transformer (ViT)? What is a patch?
> How do you read a picture like a sentence? You cut it into little squares, like a puzzle. Each piece becomes a "word" with a vector and a place number. From then on, everything is an ordinary transformer. A picture of 224 × 224 with pieces of 16 × 16 is a sentence with 196 words.

```drawing
vit
```

```python
image = torch.randn(1, 3, 224, 224)
patch = nn.Conv2d(3, 768, kernel_size=16, stride=16)        # one vector for each 16 × 16 square
tokens = patch(image).flatten(2).transpose(1, 2)
print(tokens.shape)                                         # torch.Size([1, 196, 768])
```

**By hand:** 224 / 16 = 14, and 14 × 14 = 196 patches.

**In simple words:** a jigsaw puzzle. Every piece may look at every other one, and together they understand the picture.

**Its weakness:** it needs a lot of data, because it isn't told that neighbouring pieces belong together. So one nearly always starts with a pretrained model.

F: Why use a convolution to make the patches? (With kernel size = stride, it cuts and multiplies in a single step. It is the quickest way.)

### 318
What are SegFormer and MiT? What is overlapping patch embedding?
> A simple vision transformer sees the picture in only one coarse size. For a mask, you need fine and coarse at the same time. MiT, the encoder of SegFormer, therefore works in four steps, from fine to coarse, like a CNN. Its pieces overlap, so that nothing is cut through at the edge. What follows is tiny, because the encoder has done the work.

**In simple words:** a transformer that learned the good habits of a CNN: several sizes and soft borders.

| | ViT | MiT |
|---|---|---|
| Output | One size | Four sizes (1/4, 1/8, 1/16, 1/32) |
| Patches | Side by side | Overlapping |
| Positions | Added | Come from a small convolution |
| Attention | Over all patches | With fewer keys and values, so it is cheaper |

**What do B0 to B5 mean?** The size of the model, as in EfficientNet. B0 has about 4 million weights, and B5 over 80 million.

**At Level 2, students who used this model were questioned about nothing else** for half of the viva. If you used it, prepare patches, self-attention, multi-head attention and the decoder.

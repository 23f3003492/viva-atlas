# Attention | Every word asks: which other words matter to me? | Models
@lesson
**You search in a library.** You have a question in mind (**query**). Each book has a label (**key**) and a content (**value**). You compare your question with all labels, and read most from the books that fit best.

In self-attention every word does this with all words of the sentence, including itself.

**"The cat slept because it was tired."** The query of "it" fits the key of "cat" best, so "it" takes over much of the meaning of "cat".

**The formula:** `attention = softmax(Q × Kᵀ / √d) × V`

1. `Q × Kᵀ`: how well does each query fit each key?
2. `/ √d`: keep the scores moderate, where d is the size of a key.
3. `softmax`: turn them into shares that add up to 1.
4. `× V`: mix the values with these shares.

```python
def attention(q, k, v, mask=None):
    scores = q @ k.transpose(-2, -1) / k.size(-1) ** 0.5
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))
    weights = torch.softmax(scores, dim=-1)
    return weights @ v, weights

words = torch.randn(1, 5, 16)                       # 1 text, 5 tokens
mixed, weights = attention(words, words, words)
print(mixed.shape, weights.shape)                   # torch.Size([1, 5, 16]) torch.Size([1, 5, 5])
```
@end

## Self-attention
### 59
What is self-attention? Give the formula.
> "The animal didn't cross the street because it was tired." What does "it" mean? To understand that, the word has to look at the others. In self-attention, every word asks all the others: "how important are you to me?" The answers become shares that add up to 1. Then it takes in a mixture, a lot from the important ones, little from the rest.

```drawing
attention-example
```

**In simple words:** a meeting. Everybody has a question (query), a name tag that says what they know (key), and the knowledge itself (value). You compare your question with all name tags and listen most to those that fit.

**Step by step, which is asked very often:**

1. Make Q, K and V from each token.
2. Scores: Q times K transposed.
3. Divide by √d.
4. Softmax for each row.
5. Multiply by V and add up.

**A tiny example by hand:** the scores of a word with three words are 2, 1 and 0. Softmax: 0.67, 0.24, 0.09. The new vector is 67% of the first value, 24% of the second and 9% of the third.

**In "The animal didn't cross the street because it was tired",** "it" gives most of its attention to "animal".

**For images,** the tokens are patches. A patch with a piece of a scratch can then "see" the rest of the scratch at the other end of the picture.

F: What is the shape of the weights? (One row and one column per token. Each row adds up to 1.) | Why does cost grow with length? (Every token is compared with every other, so doubling the length needs four times the work.)

### 259
Where do the queries, keys and values come from?
> Think of a library. You come with a question (query). Each book has a label on its spine (key), and inside is the content (value). You compare your question with all the labels and read the most from the books that fit best. Every word plays all three roles, and for that it has three different, learned translations of itself.

```drawing
attention-steps
```

**In simple words:** the same person plays three roles: asking, being asked, and answering.

**The shapes:** X is (length, 768), W_q is (768, 64), so Q is (length, 64). The same for K and V.

**Why not simply use X three times?** Then a word would always fit itself best, and the relation would always be the same in both directions. But "it" should look at "animal", and "animal" needn't look at "it".

### 260
Why do we divide by the square root of d?
> If you add up many products, the numbers become large. Softmax reacts extremely to that: the largest gets nearly 100%, all the others nothing. Then there is hardly any learning signal left. Dividing by the root of the length brings the scores back to a calm range. So it is a volume control and nothing mysterious.
**In simple words:** if somebody shouts, you hear only them. Turn down the volume, and you hear the others again.

**With numbers:** the scores 20, 10 and 0 give the weights 1.00, 0.00, 0.00. Divided by 8 (the root of 64): 2.5, 1.25 and 0 give 0.73, 0.21, 0.06.

**Why exactly the root?** If the numbers in Q and K have a spread of 1, their dot product over d numbers has a spread of √d. Dividing brings it back to 1.

### 60
What is multi-head attention, and why use it?
> If you read a sentence, you pay attention to several things at the same time: who does something, to whom, when, in what tone. A single attention can only have one point of view. So you let several work side by side, each with its own. At the end, their notes are put together.

```drawing
multi-head
```

**In simple words:** one team of detectives. One looks for fingerprints, one asks the neighbours, one checks the phone. At the end, they put their notes together.

**The shapes for BERT-base:** 768 numbers are cut into 12 × 64. Each head works with 64. Then they are joined to 768 again and go through a linear layer.

**What do heads really learn?** Some have a clear job, such as "look at the previous word" or "find the noun for this adjective". Many can't be explained, and some can be removed without damage.

**The number of heads must divide the size.** Otherwise there is an error at the start.

T: BERT-base has 768 numbers per token and 12 heads, so each head works with 64.
F: Does it cost more than one large head? (About the same, because each head is smaller.)

### 61
What is the difference between self-, masked and cross-attention?
> The calculation is always the same, only the view is different. Self-attention: everyone sees everyone. Masked: everyone sees only what came before, because when writing, the future isn't known yet. Cross: one text looks at another, for example the translation at the original.

```drawing
who-sees-whom
```

**In simple words:** self: everybody in the room talks with everybody. Masked: you may only listen to those who came before you. Cross: you ask people in another room.

**Where each one is:**

| Model | Uses |
|---|---|
| BERT, vision transformer | Self |
| GPT | Masked |
| T5, translation | Self in the encoder, masked and cross in the decoder |

**Why the mask in training?** GPT learns to guess the next word. If it could see it, it would only copy.

| Type | Query from | Key and value from | Sees |
|---|---|---|---|
| Self | The same text | The same text | All tokens |
| Masked | The same text | The same text | Only itself and earlier tokens |
| Cross | The decoder | The encoder | All tokens of the input |
T: In translation, cross-attention lets each new word look at the original sentence.

### 261
What is Bahdanau attention? What is attention pooling?
> This was the first attention, still with RNNs. When translating, the decoder was allowed to look back at every word of the original and decide which one mattered now. Attention pooling uses the same idea for classification: not every word counts equally in the final judgement, and the model learns which ones do.
**In simple words:** before 2014, a translator had to remember the whole sentence and then translate without looking. Bahdanau allowed them to look back at the original for each word.

**The formula for additive attention:** `score = vᵀ × tanh(W × h_decoder + U × h_encoder)`. Transformers use the dot product instead, because it is faster.

**Attention pooling in your classifier** is useful for the viva, because you can show the weights: "For this text, the model listened most to the word *broken*."

```python
class AttentionPooling(nn.Module):
    def __init__(self, size):
        super().__init__()
        self.score = nn.Linear(size, 1)

    def forward(self, tokens, mask):                              # batch, length, size
        scores = self.score(tokens).squeeze(-1).masked_fill(mask == 0, float("-inf"))
        weights = torch.softmax(scores, dim=1).unsqueeze(-1)
        return (tokens * weights).sum(dim=1)

mask = torch.tensor([[1, 1, 0], [1, 1, 1]])
print(AttentionPooling(8)(torch.randn(2, 3, 8), mask).shape)      # torch.Size([2, 8])
```

### 316
What is the difference between a CNN and attention?
> A CNN looks through a small window: near things together, the same everywhere. Attention looks freely around the whole room and decides anew each time what matters. The first already knows that neighbours belong together, so it manages with little data. The second has to learn that first but can connect things that are far apart.

| | Convolution | Attention |
|---|---|---|
| Sees at once | Neighbours | Everything |
| Weights | Learned and then fixed | Calculated for each input |
| Position | Built in | Must be added |
| Cost | Grows with the size | Grows with the square of the size |

**In simple words:** a CNN reads with a magnifying glass. Attention reads the whole page and marks what belongs together.

**Many modern models combine both:** convolutions at the beginning for the details, and attention later for the large picture.

## Order
### 44
What is positional encoding, and why is it needed?
> Attention sees a sentence as a bag of words: "dog bites man" is the same as "man bites dog". So every word gets a number plate that says where it stands. The original transformer used wave patterns for that, and BERT learned a vector of its own for each place. It is simply added to the word.

```drawing
positions
```

**In simple words:** you throw the words of a sentence into a bag. To put them back in order, each one needs a number.

**Why sine waves and not simply 1, 2, 3?** The numbers would become large and drown the meaning. Waves stay between −1 and 1, and each position gets its own pattern.

**Three kinds to name:** fixed (sine and cosine), learned (BERT), and relative or rotary (modern LLMs).

**For images,** the patches need positions too. Otherwise the model wouldn't know whether a patch is at the top or at the bottom. SegFormer does without them and uses a small convolution instead, so it copes with different image sizes.

F: What is the disadvantage of learned positions? (They end at the trained length, 512 for BERT.) | What do newer LLMs use? (Often rotary position embeddings, RoPE, which build the distance between tokens into the attention.)

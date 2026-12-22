# Tokens, padding and masks | How text becomes a table of numbers. | Prepare the data
@lesson
**A network reads numbers, so we cut the text into pieces and give each piece a number.** The pieces are called tokens.

**The path of a sentence:**

1. Text: `I love tokenizers`
2. Tokens: `i`, `love`, `token`, `##izer`, `##s`
3. Add special tokens: `[CLS]` at the start and `[SEP]` at the end
4. IDs: one number for each token, looked up in the vocabulary
5. **Padding:** short sentences get `[PAD]` tokens until all have the same length

**The attention mask** tells the model which positions are real: 1 for a real token, 0 for padding.

```python
vocab = {"[PAD]": 0, "[UNK]": 1, "i": 2, "love": 3, "music": 4}

def encode(text, max_length=5):
    ids = [vocab.get(word, vocab["[UNK]"]) for word in text.lower().split()][:max_length]
    mask = [1] * len(ids)
    extra = max_length - len(ids)
    return ids + [vocab["[PAD]"]] * extra, mask + [0] * extra

print(encode("I love jazz"))      # ([2, 3, 1, 0, 0], [1, 1, 1, 0, 0])
```

"jazz" isn't in the vocabulary, so it becomes 1, the unknown token.
@end

## Tokens
### 36
What is tokenisation? Compare word, subword and character tokens.
> A model can only read numbers, so text has to be cut into pieces, and each piece gets a number. How large should the pieces be? Whole words: a new word is unknown. Single letters: everything is possible, but each one means nothing. Subwords are the compromise: common words stay whole, and rare ones are put together from parts.

```drawing
token-kinds
```

**In simple words:** you can cut a book into words, letters, or syllables. Whole words need a huge dictionary. Letters need only 26, but each says nothing. Syllables are the good compromise.

**What happens with a new word such as "ChatGPTify"?** A word tokenizer says "unknown", and the meaning is lost. A subword tokenizer makes pieces such as `Chat`, `G`, `PT`, `ify`, which it knows.

**Tokens aren't words.** For English, 100 tokens are about 75 words. For Hindi, the same text often needs many more tokens, because the vocabulary was mainly built from English.

**For images** the word means something similar: a vision transformer cuts the picture into patches, and each patch is one token.

| | "unhappiness" | Vocabulary |
|---|---|---|
| Word | `unhappiness` | Very large |
| Subword | `un`, `happiness` | Medium, about 30,000 |
| Character | `u`, `n`, `h` and so on | Very small |
F: Which one do modern models use? (Subword tokens.)

### 211
Which tokenizers do BERT, RoBERTa and DeBERTa use?
> Each model has learned with its own way of cutting. BERT marks parts of words with ##, RoBERTa and GPT-2 count the space as part of the word, DeBERTa uses SentencePiece. The number 2,307 means something different for each of them. So a tokenizer and its model belong together like a key and a lock.
**In simple words:** every model has its own secret code book. With another book, the same numbers mean other words.

**How to recognise them on the screen:** `##ing` is WordPiece. `Ġhello` is byte-level BPE, and the sign stands for a space. `▁hello` is SentencePiece.

**What happens if you mix them up?** There is no error message, as long as the IDs are small enough. The model simply reads nonsense and predicts badly. This is a mean mistake, so always load both with the same name.

### 37
How does byte pair encoding (BPE) work?
> BPE learns abbreviations, like people who write "btw". It begins with single letters and looks: which two stand next to each other most often? It joins them into one piece. Then it looks again. After thousands of rounds, frequent words are a single piece, and rare ones consist of several. So nothing is ever unknown.

```drawing
bpe-steps
```

**In simple words:** people who often write "by the way" shorten it to "btw". BPE does this automatically with the most frequent neighbours.

**By hand, with "low lower lowest":** `l` and `o` stand together three times → `lo`. `lo` and `w` three times → `low`. Then `low` and `e` twice → `lowe`.

**What is stored?** The list of joins, in their order. To cut a new word, the same joins are applied one after another.

**Where the name comes from:** it was first a method for compressing files. Frequent pairs of bytes were replaced by one new sign.

```python
from collections import Counter

words = [list("low"), list("lower"), list("lowest")]
for step in range(2):
    pairs = Counter(pair for w in words for pair in zip(w, w[1:]))
    a, b = pairs.most_common(1)[0][0]
    print("join", a, "+", b)              # join l + o, then join lo + w
    for w in words:
        i = 0
        while i < len(w) - 1:
            if (w[i], w[i + 1]) == (a, b):
                w[i:i + 2] = [a + b]
            i += 1
```
F: How is WordPiece different? (It joins the pair that improves the likelihood of the data the most, not simply the most frequent one.)

### 38
What is character encoding? How is it different from tokenisation?
> These are two different steps one after the other. A computer stores each character as bytes: that is encoding, for example UTF-8. Only then does the tokenizer decide which pieces the model sees. The first is about storing, the second about understanding.
**In simple words:** encoding is the alphabet of the computer. Tokenisation is how the reader divides the sentence.

**An example:** the letter "é" is stored as two bytes in UTF-8, and an emoji as four. A byte-level tokenizer can build every one of them from its 256 basic pieces.

**A practical trap:** if a CSV file is read with the wrong encoding, "é" becomes "Ã©". The model then sees rubbish. `encoding="utf-8"` in `read_csv` solves most cases.

### 39
What is a vocabulary, and how do you build one?
> It is a dictionary in which every piece has a number. You go through the training texts, count, leave out the very rare ones and number the rest. Two places are reserved: one for filling up and one for everything unknown. Its size also decides how many rows the embedding table has.
**In simple words:** a phone book from token to number.

**Why drop rare words?** A word that appears once can't be learned, but it costs a row in the embedding table. With 100,000 words and 128 numbers each, the table has 12.8 million weights.

**The error to remember:** "index out of range in self" means that an ID is larger than the embedding table.

**For pretrained models,** you don't build one. It comes with the tokenizer.

F: What happens with a new word? (It becomes `[UNK]`, or is split into known pieces by a subword tokenizer.) | How large must nn.Embedding be? (At least the largest ID plus one. Otherwise there is an index error.)

### 212
What are the special tokens CLS, SEP, PAD, UNK and MASK?
> Besides words, there are signs that belong to the system, like traffic signs between the houses. Here begins the text, here ends the sentence, this is only filling, this word I don't know, this one is hidden. They have no meaning in the language, but the model learns what to do at each of them.

```drawing
token-frame
```

**In simple words:** they are the stage directions in a script. They aren't spoken, but everybody needs them.

**Follow a pair of sentences:** `[CLS] How are you ? [SEP] I am fine . [SEP] [PAD] [PAD]`. The model knows where the text starts, where the second part begins, and what to ignore.

**For LLMs** there are others: a token for "end of text", and tokens that separate the user's message from the answer.

**Why 5 tokens give 7 IDs** is a popular question: `[CLS]` and `[SEP]` are added.

| Token | Job |
|---|---|
| `[CLS]` | Stands first. Its output is often used for classification |
| `[SEP]` | Ends a text, or separates two |
| `[PAD]` | Fills short texts |
| `[UNK]` | Replaces an unknown piece |
| `[MASK]` | Hides a token during pretraining |
F: Do all models use these names? (No. RoBERTa uses `<s>` and `</s>`, for example.)

## Length
### 40
What are padding, truncation and max_length?
> A batch is a rectangle, but sentences have different lengths. So short ones are filled up with empty tokens, and long ones are cut off. `max_length` is the width of the rectangle. If it is too small, you lose text. If it is too large, the model calculates mostly emptiness. A good value covers about 95% of your texts.

```drawing
padding-mask
```

**In simple words:** letters of different length must go into envelopes of the same size. Short ones get filling paper, and long ones are folded or cut.

**With numbers:** a batch with the lengths 5, 8 and 60 becomes three rows of 60. The first one consists of 92% padding. Sorting by length or dynamic padding avoids that.

**On which side?** BERT-like models pad on the right. GPT-like models are often padded on the left for generation, so that the last token is a real one.

**Images have the same problem.** "What would you do if the images had different sizes?" is a typical question: resize them all, cut crops of one size, or pad them. Resizing changes proportions, so padding is safer for thin objects.

F: What do you lose by cutting? (Everything after the limit, which may hold the important part.) | What is dynamic padding? (Padding each batch only to its own longest text, which is faster.) | What is padding_idx in nn.Embedding? (The row for padding. It stays zero and isn't trained.)

### 213
What happens if the input is longer than the model's token limit?
> A model has only so many places. BERT learned 512 of them, and for number 513 there is simply no position. So something has to happen to the text: cut it, preferably not at the important place, split it into overlapping parts, or use a model that was built for long texts.
**In simple words:** the glass holds 512 drops. Whatever you pour in after that runs over the edge.

**"4,000 tokens are allowed, and you send 6,000. What happens?"** Either the service refuses with an error, or the text is cut, and the model answers without knowing the missing part. The second is more dangerous, because nobody notices it.

**Three ways out:** shorten (summarise first), split (work through the parts and combine), or search (give only the relevant parts, as in RAG).

**The limit counts both sides in LLMs:** the question *and* the answer share the same window.

### 41
What is an attention mask?
> Padding fills up the short sentences, but the model shouldn't pay attention to it. The mask is a list that says for each place: real (1) or only filling (0). In attention, the filled places get an extremely low score, so after the softmax nothing is left of them. It is like a list of empty chairs at which nobody should look.

```drawing
padding-mask
```

**In simple words:** a sheet of paper with holes. It covers the filling, and only the real words can be seen.

**What happens inside:** the score for a hidden place becomes minus infinity. Softmax turns that into exactly 0, because e to the power of minus infinity is 0. The rest still adds up to 1.

**In a batch** it has the shape (batch, length), just like the input IDs. The tokenizer makes it for you.

**Two masks at once:** a GPT-like model in training uses the padding mask *and* the causal mask.

F: What happens without it? (The model treats padding as words, so the result depends on how much padding there is.) | Is it the same as a causal mask? (No. The causal mask hides future tokens.)

### 42
Can the length of an answer option bias a model?
> Models love shortcuts. If the right answer is often the longest one in your data, "take the longest" is easier to learn than understanding. You can uncover that with a stupid rival: a program that always takes the longest. If it is nearly as good as your model, the model may have learned the same trick.
**In simple words:** a clever pupil knows that the longest answer in a multiple-choice test is often the right one. Your model finds that out too.

**How to check it in one minute:** calculate the average length of right and wrong options, and the score of a rule that always takes the longest. If this rule is much better than guessing, there is a bias.

**Such shortcuts exist everywhere.** An X-ray model may learn the label of the hospital, and a defect model the shadow at the edge. Looking at what the model pays attention to helps to find them.

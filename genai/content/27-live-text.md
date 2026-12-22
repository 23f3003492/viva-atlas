# Live coding: text and metrics | Tokens, similarity and ranking. | Viva and live coding
@lesson
**Two tasks come up most often here: a small tokenizer and cosine similarity.** Learn both so well that you can write them without help.

**Cosine similarity in one line of thought:** multiply the vectors position by position, add up, and divide by both lengths.

```python
import numpy as np

def cosine(a, b):
    a, b = np.asarray(a, float), np.asarray(b, float)
    size = np.linalg.norm(a) * np.linalg.norm(b)
    return 0.0 if size == 0 else float(a @ b / size)

print(cosine([1, 0], [1, 0]), cosine([1, 0], [0, 1]), cosine([0, 0], [1, 1]))    # 1.0 0.0 0.0
```

**If you may use the documentation, say what you search for.** Knowing that `argsort` sorts positions is worth more than knowing its exact options.

Examples that download a model need the internet the first time. Run them once before the viva.
@end

## Tokens
### 142
Write a simple tokenizer and vocabulary. ~code
> A model doesn't know any words, only numbers. So you need a small dictionary: every new word gets the next number. Two places are reserved, 0 for filling up and 1 for everything unknown. With ten lines, you have built what every tokenizer does in principle.
**In simple words:** cut the text into words, and give each new one the next number.

**What the regular expression means:** `\w+` is one or more letters or digits.

**The next step** would be to pad all the lists to the same length and turn them into a tensor. Offer it.

```python
import re

def tokenize(text):
    return re.findall(r"\w+", text.lower())

def build_vocab(texts):
    vocab = {"[PAD]": 0, "[UNK]": 1}
    for text in texts:
        for token in tokenize(text):
            vocab.setdefault(token, len(vocab))
    return vocab

vocab = build_vocab(["Machine learning learns from data.", "Data matters."])
print([vocab.get(t, 1) for t in tokenize("Learning needs data")])      # [3, 1, 6]
```

### 143
Tokenize a sentence with a library. Why do 5 tokens give 7 IDs? ~code
> You wrote five words, and seven numbers come back. The tokenizer has put a frame around it: one sign for the beginning and one for the end. The model was trained with this frame and expects it. If more than seven come, a word was cut into parts.

```drawing
token-frame
```

**In simple words:** the tokenizer adds a hello and a goodbye.

**If you can't download anything in the viva,** explain the result: 5 tokens + `[CLS]` + `[SEP]` = 7.

**More useful calls:** `tokenizer(texts, padding=True, truncation=True, max_length=128, return_tensors="pt")` is the line that you use in real projects.

```python norun
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")
text = "Transformers are changing AI."
print(tokenizer.tokenize(text))                                   # ['transformers', 'are', 'changing', 'ai', '.']
ids = tokenizer(text)["input_ids"]
print(len(ids), tokenizer.convert_ids_to_tokens(ids))             # 7, with [CLS] and [SEP]
```

### 145
Remove all HTML tags from a text. ~code
> An HTML tag always looks the same: a pointed bracket, something in it, a pointed bracket. A pattern can describe that. "Something" must mean "anything but the closing bracket", or the pattern eats everything up to the last bracket in the text. And replace with a space, so that words don't grow together.
**In simple words:** throw away everything between pointed brackets.

**Read the pattern aloud:** "a smaller-than sign, then one or more characters that aren't a larger-than sign, then a larger-than sign."

**Why a space and not nothing?** `one<br>two` would become `onetwo`.

```python
import re

html = "<p>I <b>love</b> it</p>"
clean = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip()
print(clean)                               # I love it
```
F: When does it fail? (With text such as `a < b and c > d`, or with scripts. For real web pages, a parser such as BeautifulSoup is safer.)

### 144
Turn texts into numbers with TF-IDF. ~code
> The vectorizer first has to learn the vocabulary, and it may do so only from the training texts. That is fit. After that it only applies it (transform), also to new texts. Words that it doesn't know are simply left out.
**In simple words:** make the dictionary from the training texts, and use it for all others.

**Read the result:** 2 texts, 5 words. The new text "a new cat" has only one known word.

**Together with a classifier,** it is a complete baseline in three lines: `make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(texts, labels)`.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(["the cat sat", "the dog ran"])
print(X.shape, list(vectorizer.get_feature_names_out()))    # (2, 5) ['cat', 'dog', 'ran', 'sat', 'the']
print(vectorizer.transform(["a new cat"]).nnz)              # 1, only "cat" is known
```

### 141
Build question and answer pairs from a dictionary of options. ~code
> A multiple-choice question with four options can be asked as four yes-or-no questions: does this answer fit? So one question becomes four pairs, and exactly one of them gets a 1. The model then scores each pair, and the highest wins.
**In simple words:** from one question with five options, you make five small yes/no questions.

**Why like this?** The model gives each pair a score, and the highest one wins. So it works for any number of options.

**Another way** is `AutoModelForMultipleChoice`, which takes all the options together.

```python
question = "What is the capital of France?"
options = {"A": "Delhi", "B": "Paris", "C": "Beijing", "D": "Canberra", "E": "Sydney"}
answer = "B"

pairs = [(f"{question} [SEP] {text}", int(key == answer)) for key, text in options.items()]
print(pairs[1])            # ('What is the capital of France? [SEP] Paris', 1)
```

## Similarity
### 146
Find the two most similar vectors in a list. ~code
> If you have 100 vectors, you could compare every pair with a loop. But if all are brought to length 1, a single matrix product gives you all comparisons at once. In the diagonal, everybody meets themselves, and that is always 1, so you have to cover it up.
**In simple words:** bring all the arrows to length 1. Then multiplying is enough to see who points in the same direction.

**For only two vectors:**

```python
import numpy as np
def cosine(a, b):
    a, b = np.asarray(a, float), np.asarray(b, float)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))
print(round(cosine([1, 2, 3], [2, 4, 6]), 2), round(cosine([1, 0], [0, 1]), 2))     # 1.0 0.0
```

**Say what the results mean:** the first two point in the same direction, although one is twice as long. The other two are at right angles.

```python
import numpy as np

words = ["cat", "dog", "car"]
vectors = np.array([[1.0, 0.9], [0.9, 1.0], [-1.0, 0.2]])
unit = vectors / np.maximum(np.linalg.norm(vectors, axis=1, keepdims=True), 1e-9)
similar = unit @ unit.T
np.fill_diagonal(similar, -np.inf)
i, j = np.unravel_index(similar.argmax(), similar.shape)
print(words[i], words[j], round(similar[i, j], 2))          # cat dog 0.99
```

### 147
Embed 500 rows and return the 5 most similar to a question. ~code
> This is a small search engine. Every text gets a vector, and so does the question. Then you sort by similarity and take the first five. If you know this, you know the heart of RAG.
**In simple words:** a small search engine in seven lines.

**Why `normalize_embeddings=True`?** Then the simple product `vectors @ query` is already the cosine similarity.

**`argsort()[::-1][:5]`** means: sort upwards, turn around, take the first five.

```python norun
from sentence_transformers import SentenceTransformer

rows = df["text"].dropna().sample(500, random_state=42).tolist()
model = SentenceTransformer("all-MiniLM-L6-v2")                  # 384 numbers per text
vectors = model.encode(rows, normalize_embeddings=True)
query = model.encode(["How do plants grow?"], normalize_embeddings=True)[0]

scores = vectors @ query
for i in scores.argsort()[::-1][:5]:
    print(round(float(scores[i]), 3), rows[i])
```

### 148
Classify a sentence without training (zero-shot). ~code
> The model has never seen your labels, and still it can sort. How? It asks itself for each label: "Does this text say something about sport?" This is a question about language and not about your classes. So you can choose any labels you like, without training.
**In simple words:** you only give the names of the drawers, and the model sorts.

**What is behind it:** the model was trained to decide whether one sentence follows from another. "This example is a complaint" is checked against your text.

**When it isn't good:** with very special labels that nobody outside your company uses.

```python norun
from transformers import pipeline

classify = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
result = classify("The battery died after an hour.", candidate_labels=["praise", "complaint", "question"])
print(result["labels"][0], round(result["scores"][0], 2))

mood = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
print([r["label"] for r in mood(["I love it", "It is awful", "Great value"])])
```

### 149
Compare a similarity model with T5 on the same question. ~code
> Two completely different ways to an answer. One gives points to every option and takes the best. The other writes freely, and you have to find out which option it means. To compare them, both answers must be brought to the same form, for example a single letter.
**In simple words:** a multiple-choice test, once by comparing, and once by answering freely.

**Which one is right more often?** The similarity model finds what *sounds* alike, and not what is *true*. "Paris" wins here because the words often appear together.

**If the free answer fits no option,** count it as wrong or take the most similar option. Say which rule you chose.

```python norun
from sentence_transformers import SentenceTransformer
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

question, options = "What is the capital of France?", {"A": "Delhi", "B": "Paris"}

encoder = SentenceTransformer("all-MiniLM-L6-v2")
q = encoder.encode(question, normalize_embeddings=True)
o = encoder.encode(list(options.values()), normalize_embeddings=True)
print("similarity:", list(options)[int((o @ q).argmax())])

name = "google/flan-t5-small"
tokenizer, t5 = AutoTokenizer.from_pretrained(name), AutoModelForSeq2SeqLM.from_pretrained(name)
prompt = f"{question} Options: " + ", ".join(options.values())
output = t5.generate(**tokenizer(prompt, return_tensors="pt"), max_new_tokens=10)
text = tokenizer.decode(output[0], skip_special_tokens=True)
print("T5:", next((k for k, v in options.items() if v.lower() in text.lower()), "no match"))
```

## Ranking and metrics
### 150
Return the 3 labels with the highest probability. ~code
> You have a list of labels with probabilities and want the winners' podium. So sort by the value, from large to small, and take three. If two are equal, chance would decide. A second criterion, such as the alphabet, makes the result repeatable.
**In simple words:** the podium with places 1, 2 and 3.

**With tensors:** `values, places = torch.topk(probabilities, 3)`.

**The minus sign** in `argsort(-p)` turns "smallest first" into "largest first".

```python
probabilities = {"A": 0.10, "B": 0.45, "C": 0.20, "D": 0.05, "E": 0.20}
top = sorted(probabilities, key=lambda k: (-probabilities[k], k))[:3]
print(top)                                 # ['B', 'C', 'E']

import numpy as np
print(np.array(list("ABCDE"))[np.argsort(-np.array([0.10, 0.45, 0.20, 0.05, 0.20]), kind="stable")[:3]])   # ['B' 'C' 'E']
```

### 151
Write MAP@3. ~code
> For each question you ask: at which place is the right answer? First place: 1, second: 1/2, third: 1/3, not there: 0. That is one line. Then the average of all the questions. A small example by hand shows at once whether the code is right.

```drawing
map-at-3
```

**In simple words:** look for the right answer among three guesses, and give 1, 1/2 or 1/3 of a point.

**What `break` does:** after the hit, stop searching. Otherwise the same answer could count twice.

**Test it by hand with one example** before you run it. That makes a better impression than pressing "run" and hoping.

```python
def map_at_3(answers, guesses):
    total = 0
    for answer, guess in zip(answers, guesses):
        for place, label in enumerate(guess[:3], start=1):
            if label == answer:
                total += 1 / place
                break
    return total / len(answers)

print(round(map_at_3(["A", "B", "C"], [["A", "D", "E"], ["D", "E", "B"], ["A", "B", "D"]]), 2))    # 0.44
```

### 152
Count TP, TN, FP and FN. ~code
> Go through both lists at the same time, the truth and the prediction. There are only four combinations. Read the name from the back: P or N is what the model said, T or F whether it was right. If you count these four, you can calculate every other metric from them.

```drawing
confusion-matrix
```

**In simple words:** four boxes, and each pair of truth and prediction goes into one of them.

**Then the metrics are only divisions:** precision = tp / (tp + fp), recall = tp / (tp + fn).

**For masks,** the same code works. A mask is just a very long list of zeros and ones.

```python
import numpy as np

truth = np.array([1, 1, 0, 0, 1])
guess = np.array([1, 0, 0, 1, 1])
tp = int(((truth == 1) & (guess == 1)).sum())
tn = int(((truth == 0) & (guess == 0)).sum())
fp = int(((truth == 0) & (guess == 1)).sum())
fn = int(((truth == 1) & (guess == 0)).sum())
print(tp, tn, fp, fn)                      # 2 1 1 1
```

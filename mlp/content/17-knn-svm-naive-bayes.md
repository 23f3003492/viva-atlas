# KNN, SVM and Naive Bayes | Neighbours, borders and probabilities. | Models
@lesson
**Three simple ideas for classification.**

**KNN: ask your neighbours.** To classify a new house, find the 5 most similar houses. If 4 of them sold fast, say "fast". There is almost no training: it only stores the data and does the work when you ask.

**SVM: draw the widest road.** Many lines can separate two groups. SVM chooses the one with the widest empty road, the **margin**, between them. The points at the edge of the road are the **support vectors**. Only they decide where the road goes.

**Naive Bayes: count and multiply.** How often does the word "free" appear in spam, and in normal mail? It combines such probabilities for all words. It is called naive because it pretends that the words don't affect each other.

| | KNN | SVM | Naive Bayes |
|---|---|---|---|
| Needs scaling | Yes | Yes | No |
| Training | Almost none | Slow for many rows | Very fast |
| Prediction | Slow for many rows | Medium | Very fast |
| Good for | Small data | Medium data, clear borders | Text |

```python
from sklearn.base import clone
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC

for clf in (KNeighborsClassifier(n_neighbors=5), SVC()):
    pipe = Pipeline([("prep", clone(preprocess)), ("clf", clf)])
    print(type(clf).__name__, round(pipe.fit(X_train, y_train).score(X_test, y_test), 2))
```
@end

## KNN
### 19 55
How does KNN work, and why is it called a lazy learner?
> "Tell me who your friends are, and I'll tell you who you are." KNN looks for the K most similar rows and asks what they are. The majority decides. It learns nothing beforehand and only keeps all the data. That is why it is called lazy. The work comes at each prediction, because then it has to compare with all of them.

```drawing
knn-vote
```

**In simple words:** tell me who your neighbours are, and I'll tell you who you are.

**Follow one prediction:** K is 5. The five most similar houses are cheap, cheap, medium, cheap, medium. Three against two, so the answer is "cheap".

**The Euclidean distance** is the straight line that you know from school: the square root of the sum of the squared differences.

**Why scaling is a must here:** with an area in square feet and a number of rooms, a difference of 100 in the area hides any difference in rooms.

**When not to use it:** with many rows, because every prediction searches through all of them, and with many columns, because of the curse of dimensionality.

F: How do you choose K? (By cross-validation. A small K follows noise and a large K blurs the classes. An odd K avoids ties with two classes.) | Which distance? (Euclidean by default.)

### 281 784
What is the difference between KNN and K-means?
> Only the letter is the same. In KNN, the classes are known, and K neighbours vote on where a new point belongs. In K-means nobody knows any classes, and K is the number of groups that are to be found. The first answers "what is this?", the second "what kinds are there?"
**In simple words:** KNN asks the neighbours for an opinion. K-means divides a crowd into groups.

| | KNN | K-means |
|---|---|---|
| Type | Supervised | Unsupervised |
| Needs labels | Yes | No |
| K is | The number of neighbours | The number of groups |
| Result | A class or a number | A group number |

**A sentence that helps to remember it:** the N in KNN stands for *neighbours*, and the means in K-means are the *averages*, the centres of the groups.

### 2150
Which distance measures do you know?
> How far is it from here to the station? As the crow flies, that is Euclidean. Along the streets, that is Manhattan. Both are right, for different purposes. With texts, neither is good, because a long text is far from every short one. There you compare the direction, that is, the mixture of words: cosine.

```python
a, b = np.array([1, 2]), np.array([4, 6])
print(np.sqrt(((a - b) ** 2).sum()), abs(a - b).sum())                    # 5.0 7
print(round(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)), 2))          # 0.99, cosine similarity
```

**In simple words:** Euclidean is a bird, Manhattan is a taxi, and cosine asks if both look in the same direction.

**For categories** there is the Hamming distance: in how many places do the two rows differ?

**Which one in KNN?** The default in scikit-learn is Minkowski with `p=2`, which is Euclidean. With `p=1`, it is Manhattan.

### 2151
How do you choose K in KNN?
> How many people should you ask? If you ask only one, you depend on their mood: one odd neighbour, and the answer is wrong. If you ask the whole town, you always hear the same, whatever you ask. So the best number lies in between, and you find it by trying.

```drawing
small-large-k
```

```python
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

few = X_train[["area", "rooms"]]
for k in (1, 5, 15, 51):
    knn = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))
    print(k, cross_val_score(knn, few, y_train, cv=5).mean().round(2))
```

**In simple words:** with K = 1 you believe the first person you meet. With K = the whole town, you always hear the same answer, the most frequent one.

**An odd K** avoids ties with two classes. With three or more classes, ties are still possible.

**`weights="distance"`** gives close neighbours more votes than distant ones.

## SVM
### 31 693
Explain SVM. How does it classify?
> Two villages are to be separated by a road. There are many possible roads, but which is the best? The widest one, because then every house has the greatest distance. SVM looks for this widest road. Only the houses directly at the edge decide where it runs. These are the support vectors.

```drawing
svm-margin
```

**In simple words:** two villages, and you build a road between them. You want the widest possible road, without touching a house. The houses at the edge of the road decide where it goes. All the others could move, and nothing would change.

**"What are hard and soft margins?"** With a **hard margin**, no house may stand on the road. This works only if the villages are perfectly separate. With a **soft margin**, a few houses may, but each one costs something. C sets this price.

**In practice it is always soft,** because real data overlaps.

F: Why is a wide margin good? (New points can differ a little and still fall on the correct side.)

### 462 461
What is a kernel in SVM, and which types are there?
> Red points lie in the middle, and blue ones around them. No straight line can separate them. But if you lift the middle up, a flat sheet fits in between. A kernel does this lifting, without really calculating the new coordinates. It only calculates how similar two points would be up there.

```drawing
kernel-lift
```

**In simple words:** red and blue sweets lie mixed on a table, the red ones in the middle. You can't separate them with a ruler. You hit the table, the red ones jump up, and now you can slide a sheet of paper between them.

**What "trick" means:** you never calculate the new coordinates. The kernel gives you directly how similar two points would be up there. That saves an enormous amount of work.

**Which one to try first:** `rbf` for normal tables, `linear` for text and for very many columns.

| Kernel | Boundary |
|---|---|
| `linear` | Straight. Good for text and many features |
| `poly` | Curved, set by `degree` |
| `rbf` | Flexible. The default |
| `sigmoid` | S-shaped, rarely used |
T: Red points in the middle and blue points in a ring around them. No line separates them. Add the distance from the centre as a third dimension, and a flat sheet does.

### 694 695
What do C, gamma and degree mean in SVM?
> `C` is the strictness: with a large `C`, every mistake is expensive, and the border winds around single points. `gamma` is the reach of each point: with a large `gamma`, a point influences only its closest surroundings, and islands appear. If both are large, the model learns by heart. degree concerns only the polynomial kernel.
**In simple words:** C is how strict the teacher is about mistakes. Gamma is how far the light of each lamp reaches.

**Gamma in pictures:** with a high gamma, every training point has its own little island around it, and the boundary becomes wild. With a low gamma, the light of all lamps mixes, and the boundary becomes smooth.

**Both high together** is the typical overfit: 100% on the training data and a poor test score.

**The default `gamma="scale"`** takes the number of columns and their spread into account. It is a good start.

F: Your SVM overfits. What do you change? (Lower C or lower gamma.)

### 2103
What is the difference between a hard margin and a soft margin?
> A strict teacher allows no mistake at all, and a relaxed one accepts a few if the whole is right. A hard margin is strict: no point may stand on the road. If a single house is in the wrong place, there is no solution. A soft margin allows it but charges for it. C is the price.

```drawing
svm-margin
```

**In simple words:** a hard margin is a rule without exceptions. A soft margin is a rule with a fine.

| | Hard margin | Soft margin |
|---|---|---|
| Mistakes allowed | None | Some, at a price |
| Works with overlapping classes | No | Yes |
| Outliers | Very sensitive | Less sensitive |
| In scikit-learn | A very large C comes close | The normal case |

**What the model minimises,** in words: "keep the margin wide" plus "C times the sum of all violations". The size of one violation is called slack.

**How C moves you between the two:** C = 0.01 accepts many violations and gives a wide, calm margin. C = 1,000 hardly accepts any, and the boundary bends around single points.

F: Which points are support vectors in the soft version? (Those on the edge of the margin, inside it, or on the wrong side.)

### 2152
Can SVM be used for regression? What is SVR?
> SVM separates, but it can also predict numbers. For that, it lays a tube around the line. Whoever is inside costs nothing, small deviations don't matter. Only what sticks out counts. epsilon is the width of the tube. So this model isn't bothered by small inaccuracies.

**In simple words:** in classification, the road between the houses should be empty. In regression it is the other way round: as many houses as possible should stand *on* the road.

```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVR

svr = make_pipeline(StandardScaler(), SVR(C=100, epsilon=1.0)).fit(df[["area", "rooms"]], df["price"])
print(round(svr.score(df[["area", "rooms"]], df["price"]), 2))
```

**A larger epsilon** means a wider tube, fewer support vectors and a simpler model.

## Naive Bayes
### 672 737
What is Naive Bayes, and what are its limits?
> A mail contains the words "winner" and "free". Each word makes spam a little more likely. Naive Bayes multiplies these hints as if they had nothing to do with each other. That is naive, because words do occur together, but it works amazingly well. A word it has never seen would make everything zero, so each gets a small starting value.
**In simple words:** a friend sees that somebody carries an umbrella and wears boots, and guesses that it is raining. Each sign is counted alone, as if boots and umbrella had nothing to do with each other. That is the "naive" part.

**A small calculation for spam:** 40% of all mails are spam. "Free" appears in 50% of the spam and in 5% of the others. For a mail with "free": 0.4 × 0.5 = 0.20 against 0.6 × 0.05 = 0.03. So spam is much more likely, about 87%.

**Why does it work although it is wrong?** For the decision, only the order matters. Even if the probabilities are too extreme, the correct class is often still the largest.

```text
P(class | features) ∝ P(class) × P(feature 1 | class) × P(feature 2 | class) × …
```
| Version | For |
|---|---|
| GaussianNB | Numbers |
| MultinomialNB | Word counts |
| BernoulliNB | Yes/no features |

### 2153
What is Bayes' theorem? Give an example.
> A test for a rare disease is positive. Are you ill? That depends not only on how good the test is, but also on how rare the disease is. If one in a thousand has it, most positive results come from healthy people. Bayes' theorem is the calculation behind this: a new hint changes what you believed before, it doesn't replace it.

```text
P(A | B) = P(B | A) × P(A) / P(B)
```

**The classic example:** 1% of people have a disease. The test finds 99% of the sick, but also gives a false alarm for 5% of the healthy. Your test is positive. How likely are you to be sick?

```python
sick_and_positive = 0.01 * 0.99
healthy_and_positive = 0.99 * 0.05
print(round(sick_and_positive / (sick_and_positive + healthy_and_positive), 2))      # 0.17
```

**In simple words:** only 17%. There are so many healthy people that their few false alarms outnumber the real cases.

**The three names:** P(A) is the *prior*, what you believed before. P(B | A) is the *likelihood*. P(A | B) is the *posterior*, what you believe afterwards.

# Baselines and classical models | Simple models that your network must beat. | Models
@lesson
**Before you praise a runner, ask how fast a walker would be.** A **baseline** is this walker: a simple model that shows whether your complicated one is worth the effort.

**Try them in this order:**

1. **Dummy:** always say the most common class.
2. **Classical:** TF-IDF with logistic regression, for text.
3. **Your scratch network.**
4. **A pretrained model.**

```python
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

texts = ["great film", "loved it", "great fun", "boring film", "bad story", "really bad"]
labels = [1, 1, 1, 0, 0, 0]

dummy = DummyClassifier(strategy="most_frequent").fit(texts, labels)
simple = make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(texts, labels)
print(dummy.score(texts, labels), simple.predict(["great story, loved it"]))     # 0.5 [1]
```

If a small model is almost as good as your large one, that is an important result. Say it openly.
@end

## Why a baseline
### 127
What is a baseline or dummy model? Why do you need one?
> "My model has 80%." Is that good? If always choosing the most common class already gives 80%, it has learned nothing. The dummy is this comparison. Then comes a simple classical model. Only what the large model achieves beyond that is its real contribution.
**In simple words:** before you praise the new medicine, compare it with a sugar pill.

**Three steps that make a good table in the report:** always the most common class → TF-IDF with logistic regression, or a simple threshold for images → your network.

**For segmentation,** the simplest baseline is "no defect anywhere". Calculate its score! With some metrics, it is surprisingly high, and then you understand why a small gain above it isn't much.

### 286
What did deep learning add compared with classical machine learning?
> In classical machine learning, a person decides what to pay attention to, for example how often a word occurs. A deep network finds out for itself. That helps with pictures and language, where nobody can describe the features. The price is more data, more computing power and less understanding. For small tables it isn't worth it.
**In simple words:** in the past, an expert had to tell the computer what to look at. Now it finds that out by itself.

**The honest second half:** more data, more electricity, less explanation.

**"Linear regression: how are m and c found?"** By making the squared errors as small as possible, either with a direct formula or with gradient descent, exactly like in a network.

## Classical models
### 287
How does logistic regression work?
> Each feature adds points or takes some away, and the sum is pressed into a probability. That is logistic regression. Look closely: weighted sum, then a bend. That is exactly one neuron. So a neural network is many logistic regressions, connected in layers.

```drawing
sigmoid
```

**In simple words:** add up points, and turn the sum into a probability.

**In PyTorch** it is two lines: `nn.Linear(features, 1)` and `BCEWithLogitsLoss`.

**The connection to your network:** the last layer of every classifier is a logistic (or softmax) regression. Everything before it only prepares better features.

F: What is C? (The inverse of the regularisation strength. A small C means a simpler model.)

### 125
How does a decision tree choose a split? What do random forests and boosting add?
> A tree asks questions, and it takes the one after which the groups are the purest. A single tree is easily wrong. A forest asks many different trees and lets them vote. Boosting builds the trees one after the other, and each repairs the mistakes of those before.

```drawing
small-tree
```

**In simple words:** the game "20 questions". A good question halves the possibilities.

**By hand:** 10 examples, 5 and 5: Gini 0.5. A split gives (4, 1) and (1, 4). Each side: 1 − 0.64 − 0.04 = 0.32. The gain is 0.18.

**Why should you know this in a deep learning viva?** Because it is asked. Some examiners switch to classical machine learning to see how broad your knowledge is.

T: A group with 5 of class A and 5 of class B has Gini 1 - 0.25 - 0.25 = 0.5. A pure group has 0.

### 126
Compare bagging with boosting, and XGBoost with LightGBM.
> Bagging is a jury in which everybody judges independently, and then they vote: calmer. Boosting is a relay race in which each one continues where the last one stopped: more precise. XGBoost and LightGBM are both of the second kind. LightGBM always continues growing where it helps the most and is therefore usually faster.

```drawing
bagging-boosting
```

**In simple words:** bagging is a vote. Boosting is a relay race.

**Where it helps in your project:** you can put tree models on top of embeddings. Text → MiniLM → 384 numbers → LightGBM. That is a strong and quick baseline.

**Compared with an ensemble of networks:** averaging three different networks is the same idea as bagging. It reduces the variance.

F: What is the difference between an LGBMClassifier and an LGBMRanker? (A classifier predicts a class for each row. A ranker learns the order inside a group, such as the best answer to a question.)

### 128
What is PCA? Could you use it here?
> If you photograph a teapot, you choose the angle from which you recognise it best. PCA looks for such angles in data with hundreds of columns. With two of them you can draw a plot, with fifty you can feed a small model. And as always, the angle is chosen by the training data only.

```drawing
pca-axes
```

**In simple words:** you photograph a teapot from its best side. The photo has only two dimensions, and you still recognise it.

**How it is calculated, in short:** centre the data → covariance matrix → eigenvectors → keep those with the largest eigenvalues.

**For drawing embeddings,** t-SNE and UMAP show groups more clearly. PCA is quicker and always gives the same picture.

F: Does it use the labels? (No.)

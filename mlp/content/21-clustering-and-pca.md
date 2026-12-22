# Clustering and PCA | Learning without answers. | Models
@lesson
**Here there is no `y`.** We only look for structure in the data.

**K-means makes K groups:**

1. Place K centres.
2. Give each point to its nearest centre.
3. Move each centre to the average of its points.
4. Repeat 2 and 3 until nothing changes.

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

Z = StandardScaler().fit_transform(df[["area", "rooms"]])
groups = KMeans(n_clusters=3, n_init=10, random_state=42).fit_predict(Z)
print(np.bincount(groups))            # houses in each group
```

**PCA makes fewer columns.** Imagine a photo of a teapot. The photo has two dimensions, the teapot has three. From a good angle you still recognise it. PCA finds the angle that keeps the most information, which means the most spread.

- The **first component** is the direction with the largest spread.
- The **second** has the next largest, at a right angle to the first.

**Both need scaled features,** because both use distances or spread.
@end

## Clustering
### 39
Explain K-means step by step.
> Three friends are to open three pizzerias so that everybody has a short way. They start anywhere. Everybody goes to the nearest one. Then each pizzeria moves to the middle of its guests. Now some guests have a different nearest one, and it starts again. When nothing moves any more, K-means is finished.

```drawing
k-means
```

**In simple words:** you want to place three pizza shops in a town. You put them anywhere, everybody goes to the nearest one, and then each shop moves to the middle of its own customers. You repeat this until no shop moves any more.

**One round by hand:** the points are 1, 2, 9 and 10, and the centres start at 1 and 2. Point 1 goes to centre 1, all others to centre 2. The new centres are 1 and 7. Now 1 and 2 belong to the first, 9 and 10 to the second. The next centres are 1.5 and 9.5, and nothing changes any more.

**The result depends on the start,** so scikit-learn can run it several times (`n_init`) and keep the one with the lowest inertia.

**Scale the features first,** because everything here is about distances.

F: What are its limits? (You must choose K, it prefers round groups of similar size, and outliers pull the centres.)

### 79
What is the difference between K-means and K-means++?
> If all three pizzerias start next to each other in the same corner, it can end badly. K-means++ spreads them out at the beginning: the first is random, and each further one is preferably far from the others. After that, everything is the same. The better start usually leads to a better end, and faster.
**In simple words:** if three friends look for lost keys in a park, they shouldn't all start at the same bench. K-means++ sends them to different corners.

**How it chooses:** the first centre is a random point. For the next one, points that are far away from the existing centres have a higher chance. It is still random, only with better odds.

**What you gain:** fewer rounds until it stops, and fewer bad results.

**Know both** the difference and the reason.

### 682 681
How does clustering work, and how would you use it on customer data?
> Nobody has written down which kinds of customers there are. Clustering looks for people who are similar: in how often they come, how much they spend, when they were last there. Scale first, or only the money counts. The computer finds the groups, and a person has to give them names: "loyal, but thrifty".
**In simple words:** a shop owner says "I have three kinds of customers", without asking any of them for their type.

**The steps in a real project:** choose what "similar" means, build those features, scale them, cluster, look at the averages of each group, and give each one a name.

**The last step is the most important.** "Group 2" helps nobody. "Buys rarely, but spends a lot: send a personal offer" does.

**Clusters aren't a truth that you discover.** With another K you get another story. So say how you chose it.

F: How do you know the groups are good? (Silhouette score near 1, stable groups, and groups that make sense for the business.)

### 193
Name three unsupervised learning algorithms.
> Without answers, two things are possible: sorting things into groups, or describing them more simply. For groups there is K-means (round ones), DBSCAN (any shape) and hierarchical clustering (a family tree). For describing more simply there is PCA, which makes a few columns out of many.
**In simple words:** K-means draws circles, DBSCAN follows crowds, and PCA makes a summary.

**Know one sentence more about DBSCAN,** because it is often the follow-up: "It joins points that lie close together and calls lonely points noise. I don't have to choose the number of groups, but a distance and a minimum number of neighbours."

### 2164
What is DBSCAN? How is it different from K-means?
> Look at a city from an aeroplane at night. Where many lights are close together, there is a town, whatever its shape. Single lights belong to nobody. That is how DBSCAN sees. You don't say how many towns there are, but how close lights must be to belong together. K-means, on the other hand, always wants round groups and assigns everybody.

```drawing
dbscan
```

```python
from sklearn.cluster import DBSCAN, KMeans
from sklearn.datasets import make_moons

points, truth = make_moons(300, noise=0.05, random_state=42)        # two half moons
dense = DBSCAN(eps=0.2, min_samples=5).fit_predict(points)
print(sorted(set(dense.tolist())))                                  # [0, 1]; -1 would be noise
```

**In simple words:** people at a party. Whoever stands close to somebody in the group belongs to it. Whoever stands alone at the window belongs to nobody.

| | K-means | DBSCAN |
|---|---|---|
| You choose | K | `eps`, `min_samples` |
| Shape | Round | Any |
| Outliers | Pull the centres | Marked as noise |
| Different densities | Copes | Difficult |

F: How do you choose eps? (Plot the distance of each point to its k-th neighbour, sorted, and look for the bend.)

### 2165
What is hierarchical clustering?
> At the beginning, everyone is alone. Then the two who are most similar come together, then the next two, until all of them are one group. If you write down who came together when, you get a family tree, the dendrogram. And you can cut it at any height, depending on whether you want few or many groups.

**In simple words:** a family tree. First siblings are joined, then cousins, and at the end everybody belongs to one family.

**The advantage:** you don't have to decide on the number before. You can look at the tree first.

**The disadvantage:** it compares all pairs, so it is too slow for tens of thousands of rows.

**What "linkage" means:** how the distance between two *groups* is measured. Single uses the closest pair, complete the farthest one, average the mean, and Ward joins the groups that increase the spread the least.

### 2166
What is the silhouette score?
> Is a point in the right group? Compare two distances: to its own people and to the nearest strangers. If it is much closer to its own, the value is near 1. If both are equally far, it stands at the border: 0. If the strangers are closer, it is negative, and the point is probably in the wrong place.

```text
s = (b - a) / max(a, b)      a = distance to the own cluster, b = to the nearest other cluster
```

**In simple words:** do you feel closer to your own group than to the group next door?

**By hand:** a = 2 and b = 8 gives (8 − 2) / 8 = 0.75, a good fit.

**How to use it:** calculate it for K = 2, 3, 4 and so on, and take the highest. Unlike the inertia, it doesn't simply get better with more clusters.

## PCA
### 26 177
What is PCA, and how does it reduce the number of features?
> You want to photograph a bottle so that you recognise it. From above you only see a circle, from the side you see the shape. PCA looks for the best direction of view: the one in which the data is spread out the most. Then the second best. With two or three such directions, you keep most of it and have far fewer columns.

```drawing
pca-axes
```

**In simple words:** take a photo of a teapot. The photo has only two dimensions, and you still recognise the teapot if you choose a good angle. PCA looks for the best angle.

**"Explain the mathematics of PCA."** This is a favourite at Level 2. Learn it as six steps:

1. Subtract the mean of each column (and usually divide by the standard deviation).
2. Calculate the covariance matrix.
3. Find its eigenvectors and eigenvalues.
4. Sort them by eigenvalue, largest first.
5. Keep the first k.
6. Multiply the centred data by these k vectors.

**"How does PCA select features?"** Strictly speaking, it doesn't. It creates new ones. If you want to know which original columns matter, look at the weights in `components_`.

Steps: centre the data (and usually scale it) → covariance matrix → eigenvectors and eigenvalues → sort by eigenvalue → keep the top ones → project the data on them.

### 178 357
Is PCA supervised or unsupervised? Linear or non-linear?
> PCA never asks what you want to predict. It only looks at how the points are spread, so it is unsupervised. And its new directions are straight mixtures of the old columns, so it is linear. If the data lies on a bent band, a straight direction doesn't help. For that there are kernel PCA, t-SNE and UMAP.
**In simple words:** PCA gives you a summary of the book, without knowing what the exam will ask about.

**That is its weak point in prediction.** The direction with the largest spread needn't be the one that separates the classes. LDA, linear discriminant analysis, is the relative that looks at the classes. It is supervised.

**What "linear" means here:** PCA can turn the paper, but it can't unroll it. If the data lies on a rolled-up sheet, a linear method can't make it flat.

### 175
How do you choose the number of components?
> Each component explains a part of the differences, the first the most. Add them up until you have about 90 or 95%. What comes after that is mostly noise. If a model follows, there is a better judge than this rule: the validation score.

```drawing
explained-variance
```

**In simple words:** a summary with one page leaves out too much, and one with fifty is no summary. You stop when another page adds hardly anything new.

**Read the numbers:** the shares are 0.73, 0.23, 0.04 and 0.01. Added up: 0.73, 0.96, 0.99, 1.00. With two components you keep 96%.

**The picture is called a scree plot.** Look for the elbow, where the curve becomes flat.

**Two components are for drawing,** not automatically for a model.

```python
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA

digits = load_digits().data
pca = PCA(n_components=0.95).fit(digits)          # keep 95% of the variance
print(digits.shape[1], "->", pca.n_components_)   # 64 -> 29
```

### 356 354 355
What are eigenvectors? How do you calculate PCA by hand?
> Pull on a rubber sheet, and most arrows drawn on it turn. But a few keep their direction and only become longer or shorter. These are the eigenvectors, and the eigenvalue says how much longer. In PCA, the sheet is the covariance matrix, and its directions are exactly those in which the data is spread the most.
**In simple words:** pull a rubber sheet with a drawing on it. Most arrows change their direction. A few only become longer or shorter. Those are the eigenvectors, and the factor is the eigenvalue.

**The formula:** `A × v = λ × v`.

**What it means in PCA:** the first eigenvector is the direction in which the cloud of points is longest. Its eigenvalue says how long.

**How to survive the calculation in a viva:** they nearly always give a 2 × 2 matrix. Learn the four lines above: determinant, solve for λ, put λ in, find the direction. If you get stuck, say what the next step would be.

For the covariance matrix `[[2, 1], [1, 2]]`:
```text
det([[2-λ, 1], [1, 2-λ]]) = 0
(2 - λ)² - 1 = 0        →  λ = 3 or λ = 1
for λ = 3:  -x + y = 0  →  x = y  →  direction (1, 1) / √2
share of variance = 3 / (3 + 1) = 75%
```
```python
values, vectors = np.linalg.eigh(np.array([[2, 1], [1, 2]]))
print(values.round(2))             # [1. 3.]
```

### 176
How does PCA affect a model's performance?
> PCA tidies up: repeated information disappears, and also some noise. Models with distances often thank you for it. But PCA doesn't know what you want to predict. So it can happen that it throws away a small, quiet column that was the decisive one. That is why you compare with and without it.
**In simple words:** a summary saves time, but if the exam asks about a detail that isn't in it, you lose the point.

**When it helps:** many columns that repeat each other, slow models such as SVM, and models that suffer from many dimensions, such as KNN.

**Why does it often hurt trees?** A tree splits along one feature, such as "area above 2,000". A component mixes all the features, so clear borders become slanting ones, and the tree needs many small steps.

### 779 899
What is dimensionality reduction? Does it remove rows?
> A table has two sides, rows and columns. Dimensions are the columns. So nobody gets lost, every customer is still there. But each one is described by fewer numbers. You can choose some of the old columns (selection) or make new ones from all of them (PCA).
**In simple words:** you describe a person with 5 facts instead of 50. It is still the same number of people.

**The word "dimension" means column here.** That is the whole trap in this question. Rows are examples, columns are dimensions.

**Why do it:** faster training, less memory, less noise, and pictures in two dimensions.

### 2167
What is the difference between PCA and LDA?
> PCA and LDA both look for a good direction of view, but with a different goal. PCA wants to see as much difference as possible, no matter between whom. LDA knows the classes and wants to see them apart. So sometimes PCA chooses a direction in which everything overlaps, and LDA one in which the classes stand separately.

| | PCA | LDA |
|---|---|---|
| Uses the target | No | Yes |
| Goal | Keep the spread | Separate the classes |
| Components | Up to the number of features | At most classes − 1 |

**In simple words:** you photograph two groups of people. PCA chooses the angle from which the crowd looks widest. LDA chooses the one from which you see the two groups best.

**A trap:** in text analysis, LDA also means latent Dirichlet allocation, a method for finding topics. Say which one you mean.

### 2168
What is SVD, and how is it related to PCA?
> Every matrix can be taken apart into three simple steps: turn, stretch, turn. That is SVD. The stretch values say how important each direction is. If the data was centred before, the directions are exactly those of PCA. So PCA is usually calculated in this way, because it is more precise on a computer.

```python
Z = X_train[["area", "rooms"]].to_numpy()
Z = (Z - Z.mean(axis=0)) / Z.std(axis=0)
values = np.linalg.svd(Z, full_matrices=False)[1]

from sklearn.decomposition import PCA
print(np.allclose(values, PCA().fit(Z).singular_values_))       # True
```

**In simple words:** two different roads to the same viewpoint.

**`TruncatedSVD`** works without centring, so it keeps sparse tables sparse. That is why it is used for TF-IDF.

### 2169
What are t-SNE and UMAP?
> Imagine a crumpled piece of paper with coloured dots. A photo of it (PCA) shows everything on top of each other. t-SNE and UMAP smooth it out so that neighbours stay neighbours. That makes beautiful pictures with islands. But how far apart the islands lie means little, so use it for looking and not for calculating.

**In simple words:** PCA is a photo. t-SNE is a seating plan, in which friends sit next to each other, but the distance between the tables says nothing.

**What to be careful about:** the picture changes with the settings and the random start. The size of a group and the gap between two groups aren't reliable.

**In practice:** reduce to about 50 columns with PCA first, and then use t-SNE. UMAP is faster and can also place new rows, but it is a separate library.

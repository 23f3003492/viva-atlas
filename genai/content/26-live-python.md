# Live coding: Python and NumPy | Short tasks without a model. | Viva and live coding
@lesson
**Some examiners ask for a small Python task that has nothing to do with your project.** They want to see how you think.

**Work in this order, and talk while you do it:**

1. Repeat the task in your own words.
2. Give one example with its result.
3. Ask about special cases, such as an empty list.
4. Write the simplest solution that works.
5. Test it with your example and one special case.

```python
def is_even(n):
    return n % 2 == 0

print(is_even(4), is_even(7))      # True False
```

**Three tools solve most small tasks:** `%` gives the remainder, `//` divides without decimals, and `text[::-1]` reverses a text.
@end

## Numbers
### 132
Check whether a number is perfect. ~code
> 6 can be divided by 1, 2 and 3, and 1 + 2 + 3 is 6 again. Such numbers are called perfect. So the program has to find all the divisors and add them up. A divisor larger than half can't exist, except for the number itself, so you can stop there.
**In simple words:** add up everything that divides the number without a remainder, and see if you get the number itself.

**By hand for 28:** 1 + 2 + 4 + 7 + 14 = 28.

**Faster:** test only up to the square root, and add both partners of each pair. For 28: 1, (2, 14), (4, 7).

```python
def is_perfect(n):
    return n > 1 and sum(d for d in range(1, n // 2 + 1) if n % d == 0) == n

print(is_perfect(28), is_perfect(12))      # True False
```

### 133
Convert a decimal number to binary. ~code
> In binary there are only 0 and 1, and every place is worth double the one before. If you divide by 2, the remainder tells you the last place. Then divide the result again: the second to last. So the digits come out from back to front, and you have to put each new one at the front.
**In simple words:** ask again and again "even or odd?", and halve the number.

**By hand for 10:** 10 → 0, 5 → 1, 2 → 0, 1 → 1. Read from the bottom to the top: 1010.

**Be ready for general programming too,** not only for your model. Python has it built in: `bin(10)[2:]`. Mention it, but write the loop.

```python
def to_binary(n):
    if n == 0:
        return "0"
    digits = ""
    while n > 0:
        digits = str(n % 2) + digits
        n //= 2
    return digits

print(to_binary(10), to_binary(0))         # 1010 0
```

### 134
Find the LCM of two numbers. ~code
> One bus comes every 4 minutes, another every 6. When do they come at the same time? After 12, the smallest common multiple. The trick goes through the greatest common divisor, because product divided by divisor is the multiple. And Euclid found this divisor with nothing but remainders.
**In simple words:** when do two buses that leave every 4 and every 6 minutes leave at the same time again? After 12 minutes.

**The greatest common divisor on its own.** By hand for 48 and 18: 48 = 2 × 18 + 12, 18 = 12 + 6, 12 = 2 × 6 + 0. The answer is 6.

```python
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a
print(gcd(48, 18))          # 6
```

```python
def lcm(a, b):
    if a == 0 or b == 0:
        return 0
    x, y = a, b
    while y:
        x, y = y, x % y
    return abs(a * b) // abs(x)

print(lcm(4, 6), lcm(0, 5))                # 12 0
```

### 135
Print the first n Fibonacci numbers. ~code
> 1, 1, 2, 3, 5, 8: each number is the sum of the two before it. So you never need the whole list, only the last two. In each round, the two move on by one place. In Python, that fits in one line, because it changes both at the same time.
**In simple words:** each number is the sum of its two predecessors.

**Why not write it with recursion?** `fib(n-1) + fib(n-2)` looks nice, but calculates the same numbers again and again. For n = 40, that is over 300 million calls.

**A typical follow-up:** "Only the n-th number." Return `a` after the loop.

```python
def fibonacci(n):
    a, b, result = 0, 1, []
    for _ in range(n):
        result.append(a)
        a, b = b, a + b
    return result

print(fibonacci(7), fibonacci(0))          # [0, 1, 1, 2, 3, 5, 8] []
```

### 136
Pick a random number between 100 and 101.117. ~code
> There are two kinds of chance: whole numbers, like with a die, and any number in between, like with a wheel of fortune. Here you need the second. A seed makes the chance repeatable, so that the same "random" number comes tomorrow.
**In simple words:** a wheel of fortune with infinitely many positions between two marks.

**In PyTorch:** `100 + 1.117 * torch.rand(1)`. `rand` gives values between 0 and 1.

**Remember the difference:** `rand` is evenly spread between 0 and 1. `randn` follows the bell curve around 0.

```python
import random

random.seed(42)
number = random.uniform(100, 101.117)
print(100 <= number <= 101.117)            # True
```

### 331
Write a train-test split without scikit-learn. ~code
> Shuffle and cut, as with a pack of cards. But you must not shuffle the texts and the labels separately, or they no longer belong together. So you shuffle only the positions and use the same order for both. With a seed, the same split comes every time.

```python
import random

def split(data, labels, test_share=0.2, seed=42):
    places = list(range(len(data)))
    random.Random(seed).shuffle(places)
    cut = int(len(data) * test_share)
    test, train = places[:cut], places[cut:]
    pick = lambda values, where: [values[i] for i in where]
    return pick(data, train), pick(data, test), pick(labels, train), pick(labels, test)

X_train, X_test, y_train, y_test = split(list(range(10)), [n % 2 for n in range(10)])
print(len(X_train), len(X_test), all(x % 2 == y for x, y in zip(X_train, y_train)))      # 8 2 True
```

**In simple words:** shuffle the cards, and cut the deck once.

**The simple version** is enough. Then say: "For uneven classes I would do this for each class separately. That is a stratified split."

**The mistake that is looked for:** shuffling the inputs and the labels separately. Then nothing fits together any more.

## Text and lists
### 137
Check for a palindrome. Then find the longest palindromic substring. ~code
> "Anna" reads the same from both sides. To check that, compare it with its reversal. For the longest palindrome in a text, the reverse way of thinking is easier: begin in the middle and go outwards as long as both sides are equal. The middle can be a letter or the gap between two.
**In simple words:** read the word forwards and backwards. "Level" stays the same.

**The trick with the middle:** "babad" is tested at each letter. At the first `a`: b‑a‑b fits, further out it doesn't. So `bab`.

**If you only have time for the first part,** write `text == text[::-1]` and explain that `[::-1]` turns the text around.

```python
def is_palindrome(text):
    return text == text[::-1]

def longest_palindrome(text):
    best = ""
    for middle in range(len(text)):
        for left, right in [(middle, middle), (middle, middle + 1)]:
            while left >= 0 and right < len(text) and text[left] == text[right]:
                left, right = left - 1, right + 1
            if right - left - 1 > len(best):
                best = text[left + 1:right]
    return best

print(is_palindrome("level"), longest_palindrome("babad"), longest_palindrome("cbbd"))   # True bab bb
```
F: What is the complexity? (O(n²) time, because each of the n middles can grow up to n steps. Apart from the result, O(1) extra memory.)

### 138
Write run-length encoding. ~code
> Instead of "aaabb" you can say "three a, two b". So you go along and count as long as the same letter comes. When another one comes, you write down what you have and start again. The place where nearly everybody makes a mistake is the end: the last group must be written down too.

```drawing
run-length
```

**In simple words:** instead of "aaaa" you say "4 times a".

**This is one of the most frequent coding tasks.** The version without a library:

```python
def compress(text):
    if not text:
        return ""
    result, count = "", 1
    for previous, current in zip(text, text[1:]):
        if current == previous:
            count += 1
        else:
            result += previous + str(count)
            count = 1
    return result + text[-1] + str(count)
print(compress("aaaaabbbbcccdde"))      # a5b4c3d2e1
```

**Why did they ask it?** Because the masks were stored in this way. For masks, you write the *start* and the *length* of each run. That version has its own card.

**The classic mistake** is to forget the last group, because the loop ends before it is written.

```python
from itertools import groupby

def encode(text):
    return "".join(f"{letter}{len(list(group))}" for letter, group in groupby(text))

print(encode("aaabcc"), repr(encode("")))  # a3b1c2 ''
```
F: Without groupby? (Loop through the letters, keep the last one and a counter, and write both when the letter changes.)

### 139
Find the second largest number in a list. ~code
> You stand at the finish of a race and want to know the second place. You remember two names. If somebody comes who is faster than the first, the old first moves to second place. It is tricky with two equal values: does the same time count as second? Usually not.
**In simple words:** in a race, you remember the winner and the runner-up. If a new runner is faster than both, the winner becomes the runner-up.

**Follow it for 3, 9, 9, 7:** first 3 → (9, 3) → the second 9 is ignored → 7 is larger than 3 → (9, 7).

**Ask before you start:** "Do equal values count as one?" It shows that you think of special cases.

```python
def second_largest(numbers):
    first = second = None
    for n in numbers:
        if first is None or n > first:
            first, second = n, first
        elif n != first and (second is None or n > second):
            second = n
    return second

print(second_largest([3, 9, 9, 7]), second_largest([5, 5]))      # 7 None
```
F: A shorter way? (`sorted(set(numbers))[-2]`, but it sorts everything and needs at least two different values.)

## NumPy
### 140
Pad two arrays to the same length and stack them. ~code
> You can lay two strips of paper on top of each other only if they are equally long. So the shorter one is extended with zeros. After that, `vstack` puts them under each other as two rows. `hstack` puts them one after the other and doesn't need equal lengths at all.
**In simple words:** two shelves of different length. Before you put them on top of each other, you make the shorter one longer.

**In PyTorch:** `torch.stack` (new dimension) and `torch.cat` (along an existing one). In a U-Net, the skip connection uses `torch.cat([a, b], dim=1)`, so along the channels.

```python
import numpy as np

a, b = np.array([1, 2, 3]), np.array([4, 5])
b = np.pad(b, (0, len(a) - len(b)))
print(b)                                   # [4 5 0]
print(np.vstack([a, b]).shape)             # (2, 3)
print(np.hstack([a, b]).shape)             # (6,)
```

### 332
Load an image, show it and normalise it. ~code
> For the computer, a picture is a block of numbers: height, width, three colours, from 0 to 255. Normalising means moving the middle to 0 and the spread to 1, because networks learn better with such numbers. For looking at it, take the original, because the normalised one has strange colours.

```python
import os, tempfile
import numpy as np
from PIL import Image

path = os.path.join(tempfile.mkdtemp(), "test.png")
Image.fromarray(np.arange(48, dtype=np.uint8).reshape(4, 4, 3)).save(path)          # a tiny test image

image = np.array(Image.open(path).convert("RGB"), dtype=np.float32)
print(image.shape, image.min(), image.max())                    # (4, 4, 3) 0.0 47.0
standard = (image - image.mean()) / image.std()
print(round(abs(float(standard.mean())), 2), round(float(standard.std()), 2))       # 0.0 1.0
```

To show it: `plt.imshow(image.astype("uint8")); plt.axis("off")`.

**In simple words:** open the photo, turn it into numbers, and bring them to a common scale.

**Two smaller versions:** only "load an image and print it", and "convert it to RGB".

**With OpenCV, one trap:** `cv2.imread` gives the colours in the order blue, green, red. Use `cv2.cvtColor(image, cv2.COLOR_BGR2RGB)`, or your photo looks blue.

**For PyTorch,** the channels must come first: `torch.from_numpy(image).permute(2, 0, 1)`.

### 333
Check whether the three channels of an image are the same. ~code
> A grey picture can be stored as a colour picture, and then red, green and blue contain exactly the same. You find out by comparing the channels with each other. It is worth it, because then two thirds of the numbers are superfluous.

```python
import numpy as np

grey = np.random.randint(0, 255, (6, 6, 1))
image = np.repeat(grey, 3, axis=2)                     # the same channel three times
same = np.array_equal(image[..., 0], image[..., 1]) and np.array_equal(image[..., 1], image[..., 2])
print(same)                                            # True
```

**In simple words:** three photocopies of the same page are still only one page.

**What do you do with this finding?** For a model of your own, use one channel. It saves a little time. For a pretrained one, keep three, because its first layer expects them.

**For the complete dataset:** put it in a loop, and count in how many images the channels differ. A few exceptions can be a sign of a mistake in the data.

### 334
Blur an image with a Gaussian filter, and show the result. ~code
> Blurring means that each pixel takes something from its neighbours. The near ones count more, the far ones less, in the shape of a bell. sigma is the width of this bell. Small disturbances disappear, and so do fine lines, so it is always a trade.

```python
import numpy as np
from scipy.ndimage import gaussian_filter

image = np.zeros((7, 7)); image[3, 3] = 100            # one bright point
soft = gaussian_filter(image, sigma=1)
print(round(soft.max(), 1), round(soft.sum(), 1))      # 15.9 100.0: the point is spread out
```

With OpenCV: `cv2.GaussianBlur(image, (5, 5), 0)`. Then show it with `plt.imshow(soft, cmap="gray")`.

**In simple words:** you look at the picture through a slightly steamed-up window.

**"How are blur, contrast and brightness different?"** Brightness adds the same number to every pixel. Contrast multiplies, so dark gets darker and bright gets brighter. Blur mixes neighbours, so it is the only one that changes details.

**It is a convolution** with fixed weights. That connects the question with your CNN.

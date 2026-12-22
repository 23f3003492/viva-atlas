# The Python you need | Just enough Python to read and write a Flask app. | Python and Flask
@lesson
You don't need all of Python. For MAD1 you need these six things.

**1. Collections**
```python
items = ["Python Workshop", "Music Night"]              # list: ordered, changeable
item = {"name": "Python Workshop", "capacity": 20}    # dictionary: look up by key
levels = ("basic", "standard", "premium")     # tuple: ordered, fixed
```

**2. Loops and conditions**
```python
for name in ["Python Workshop", "Music Night"]:
    if name.startswith("P"):
        print(name)
```

**3. Functions** take inputs and return an output. A Flask route is just a function.

**4. Classes** are blueprints. A database table in Flask is written as a class, and each row is an object made from it.

**5. Decorators** are the `@something` lines above a function. They add behaviour to it. `@app.route("/items")` tells Flask "run this function for that URL".

**6. Imports** bring in code from other files: `from models import Item`.

If you can read these six, you can read any MAD1 project.
@end

## Collections
### 78 365
What is the difference between a list, a tuple and a dictionary?
> All three hold several values, but they answer different needs. A list is a row of things that may grow or change. A tuple is a fixed group that belongs together, such as a pair of coordinates. A dictionary finds a value by its name instead of by its position, such as a phone book.

```drawing
collections
```

**In simple words:** a list is a shopping list: it has an order, and you can add, cross out and change things. A tuple is a date of birth: day, month and year belong together and don't change. A dictionary is a phone book: you look up a name and get a number.

**Try each one:**

```python
names = ["Asha", "Ravi"]
names.append("Meera")          # a list can grow
point = (28.6, 77.2)           # a tuple stays as it is
user = {"name": "Asha", "age": 20}
print(names[0], point[1], user["name"])   # Asha 77.2 Asha
```

**Why have tuples at all, if lists can do more?** Because "can't change" is useful. It tells the reader that the values are fixed, it protects you from changing them by mistake, and it lets a tuple be a dictionary key.

| | List | Tuple | Dictionary | Set |
|---|---|---|---|---|
| Example | `[1, 2]` | `(1, 2)` | `{"a": 1}` | `{1, 2}` |
| Changeable | Yes | No | Yes | Yes |
| Access by | Position | Position | Key | Membership only |
| Duplicates | Yes | Yes | Keys no, values yes | No |
| `x in ...` speed | Slow for large | Slow for large | Fast by key | Fast |
T: `Item.query.all()` returns a list. The data given to `jsonify()` is usually a dictionary. The fixed choices of a dropdown can be a tuple.
F: Can a list be a dictionary key? (No, because it can change. A tuple of simple values can.)

### 416
What do mutable and immutable mean?
> Some objects can be changed in place, and others can't. If you append to a list, it is still the same list with one more item. If you "change" a string, Python makes a new one and leaves the old one alone. This matters when two names point to the same object: a change to a list is visible through both.

```python
a = [1, 2]
b = a                 # the same list with two names
b.append(3)
print(a)              # [1, 2, 3]
word = "cat"
print(word.upper(), word)      # CAT cat
```

**In simple words:** a list is a whiteboard, and a tuple is a printed page.

**Why it matters:** `b = a` copies nothing. If you want your own list, write `b = a.copy()`.

**A trap that examiners like:** `def add(x, items=[])`. The list is made only once, so it remembers the values of earlier calls. Write `items=None`, and create the list inside.

F: What can be a key in a dictionary? (Only something immutable, such as a string, a number or a tuple of them.)

### 417
What is a list comprehension?
> Very often you want a new list made from an old one: every price with tax, or only the even numbers. With a loop, this takes an empty list, a for and an append. A list comprehension says the same in one line: what you want, from where, and under which condition.

```python
numbers = [1, 2, 3, 4, 5]
print([n * n for n in numbers if n % 2 == 1])       # [1, 9, 25]
```

The same with a loop:

```python
result = []
for n in [1, 2, 3, 4, 5]:
    if n % 2 == 1:
        result.append(n * n)
print(result)                                       # [1, 9, 25]
```

**In simple words:** "Give me the square of each number, but only for the odd ones."

**In your project** you meet it when making JSON: `[{"id": i.id, "name": i.name} for i in items]`.

**When not to use it:** if there are several conditions or steps. Then a normal loop is easier to read.

## Functions and classes
### 77
What is a decorator?
> Suppose ten routes all need the same login check. You could copy it ten times. A decorator lets you write it once and wrap it around each function. When somebody calls the function, the wrapper runs first and decides if the original may run. The @ above the function is only a short way of doing this wrapping.

```drawing
decorator
```

**In simple words:** a decorator is gift wrapping. The gift inside is the same, but something now happens before you reach it. A security guard at a door is another picture: the room hasn't changed, but everyone passes the guard first.

**How to read the code from the outside in:**

1. The decorator receives your function as an ordinary value.
2. It defines a new function inside, usually called `wrapper`.
3. The wrapper does the extra work, and then calls the original.
4. The decorator returns the wrapper, and that takes the original's name.

**Why projects need them:** without a decorator, the login check would be copied into every route. Copy it into twenty routes and you will forget the twenty-first, and that page is open to everyone.

```python
from functools import wraps

def announce(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print("Calling", func.__name__)
        return func(*args, **kwargs)
    return wrapper

@announce
def add(a, b):
    return a + b

print(add(2, 3))   # Calling add, then 5
```
`@announce` above `add` means exactly `add = announce(add)`.
W: `@app.route` is slightly different: it *registers* the function for a URL and returns it unchanged.

### 80
Explain class, object, self and __init__.
> A class is a plan, and an object is a thing built from that plan. The plan for User says that each user has a name and an email. Each object then has its own values. `__init__` is the moment of building, where these values are filled in, and self means "this one here".

**In simple words:** a class is the empty admission form that a school prints. An object is one filled form. Every form has the same boxes, but each student's answers are different.

**What `self` really is:** when you write `asha.greet()`, Python calls `Student.greet(asha)`. The object before the dot becomes the first argument, and we name it `self`. That is why every method needs it, and why you don't pass it yourself.

**Is `__init__` a constructor?** People call it that, and it is a fine answer. To be exact, the object already exists when `__init__` runs; its job is to fill in the starting values.

**Inheritance in one line:** `class Item(db.Model)` means that Item gets everything `db.Model` can do, and adds its own columns.

```python
class Item:
    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity

    def is_full(self, booked):
        return booked >= self.capacity

workshop = Item("Python Workshop", 20)
print(workshop.is_full(20))   # True
```
T: A model such as `class Item(db.Model)` is the same idea. The class is the table and each object is a row. You don't write `__init__` there, because SQLAlchemy provides one that accepts the column names.

### 83
What are positional, keyword and command-line arguments?
> A function must know which value belongs to which parameter. It can decide by position (the first value goes to the first parameter) or by name (city="Pune"). Command-line arguments are something else: they are given to the whole program when you start it, and always arrive as text.

**In simple words:** positional arguments are like seats in a cinema row: the first person sits in the first seat. Keyword arguments are like name cards on a dinner table: the order in which people arrive doesn't matter.

**Where you already use them in Flask:**

- `render_template("items.html", items=items)` has one positional argument and one keyword argument.
- `@app.route("/login", methods=["GET", "POST"])` is the same.

**Default values** belong to the same topic. With `def greet(name, word="Hello")`, you can leave out the second one. Parameters with a default must come after those without.

```python
import sys

def book(user, item, status="Booked"):
    return f"{user} -> {item}: {status}"

print(book("Asha", "Music Night"))                        # positional, default status
print(book(item="Music Night", user="Asha"))              # keyword, any order
print(sys.argv)                                       # e.g. ['app.py', '5001']
```
F: What do *args and **kwargs do? (They collect any extra positional and keyword arguments, which is why decorators use them.)

### 81 272
What is a module, and when does the code inside a function run?
> A module is simply a Python file that other files can import. On import, Python reads the file from top to bottom and runs it. A def only creates the function at that moment and doesn't run what is inside. The inside runs when somebody calls it.

**In simple words:** a module is a recipe book. Opening the book (importing) doesn't cook anything. You only learn which recipes it has. A dish is cooked when you call its function.

**The part that surprises people:** lines that are *not* inside a function do run at import. So if `models.py` had a `print("hello")` at the left margin, you would see hello as soon as `app.py` imports it.

**That explains the last lines of `app.py`.** The check `if __name__ == "__main__":` stops the server from starting when another file only wants to import something from it.

```python norun
# helpers.py
def places_left(total, booked):
    return total - booked

# app.py
from helpers import places_left
print(places_left(20, 5))   # runs here, not at import
```
F: What is a circular import? (`app.py` imports `models.py`, which imports `app.py`. Creating `db` in its own file avoids it.)

### 372
What is an __init__.py file?
> Python needs to know that a folder isn't just a folder, but a package from which you can import. The file `__init__`.py is that sign. It may be empty. If it has code, this runs once at the first import, so larger Flask apps use it to build the app.

**In simple words:** a folder is only a drawer. `__init__.py` is the label on the drawer that says "this belongs to the program, and here is what you do when someone opens it".

**What it makes possible:**

```text
routes/
├── __init__.py
├── admin.py
└── user.py
```

Now `from routes.admin import admin_bp` works.

**Is it still needed?** Since Python 3.3, a folder without it can often be imported too. It is still good practice, because it makes the intention clear, and some tools expect it.

**Don't mix up the two names:** `__init__.py` is a file for a package. `__init__` is a method that runs when an object is created.

### 418
What are *args and **kwargs?
> Normally a function has a fixed number of parameters. Sometimes you can't know the number beforehand, for example in a decorator that should fit any function. The star collects all remaining values into a tuple, and two stars collect all named ones into a dictionary.

```python
def show(*args, **kwargs):
    return args, kwargs
print(show(1, 2, city="Delhi"))        # ((1, 2), {'city': 'Delhi'})
```

**In simple words:** `*args` is a bag for everything that arrives without a label, and `**kwargs` one for everything with a label.

**In a login decorator,** the inner function is `def wrapper(*args, **kwargs)`. It passes everything on, for example the `item_id` from the address. Without this, the decorator would work only for routes without parameters.

**The names are only a habit.** What counts are the stars.

### 419
What is a lambda function?
> Sometimes a function is so small and used so briefly that a name isn't worth it. When you sort users by age, Python only needs to know "take the age". lambda u: u.age says exactly that, in place. Anything longer deserves a normal def.

```python
people = [("Asha", 30), ("Ravi", 22)]
print(sorted(people, key=lambda p: p[1]))        # [('Ravi', 22), ('Asha', 30)]
```

**In simple words:** a sticky note instead of a notebook.

**Read it aloud:** "for each p, take p[1]". So the list is sorted by the age.

**Its limit:** one expression, and no loops or several lines. For more, write a normal `def`.

**In SQLAlchemy** you may see `default=lambda: datetime.now()`. The function is called for each new row. Without `lambda`, the time would be fixed when the app starts.

### 420
What is a constructor? What do __init__ and self do?
> When you write `User("Asha")`, Python first makes an empty object and then calls `__init__` to fill it. So `__init__` is where an object gets its first values. `self` is the object that is being filled. Without `self`, Python wouldn't know to which user the name belongs.

```python
class Ticket:
    def __init__(self, name, price):
        self.name, self.price = name, price
    def discount(self, percent):
        return self.price * (100 - percent) / 100

t = Ticket("Music Night", 200)            # calls __init__
print(t.discount(10))                     # 180.0
```

**In simple words:** the registration form that is filled in when somebody new arrives.

**Why don't your models have one?** `db.Model` already contains it. That is why `Item(name="Dance")` works, although you never wrote `__init__`.

**Who passes `self`?** Python does. `t.discount(10)` means `Ticket.discount(t, 10)`.

## Running code and errors
### 84
How do you trace a piece of Python code you have not seen before?
> Don't try to see the result at a glance. Be the computer: go line by line and keep a small table with the value of each variable. At an if, note which way it goes. For a loop, write down the first two rounds and the last. Most mistakes hide at the beginning and the end.

**In simple words:** be the computer. Take a sheet of paper, make one column for each variable, and change the values as each line runs. Don't jump to what you think the code does.

**A reliable order:**

1. Look at the function's inputs. Choose small, easy values.
2. Go line by line, and write the new value whenever a variable changes.
3. At a loop, write one line for each round.
4. At the end, say what is returned, not only what the variables hold.

**Say your reasoning aloud.** An examiner who hears "score is 40, the test is greater than or equal, so it passes" knows that you can read code, even if you slip on the final number.

```python
def summary(marks):
    total = 0
    for m in marks:
        if m >= 40:
            total += 1
    return total

print(summary([35, 40, 90]))   # 2
```
Trace: 35 fails the test, 40 passes because `>=` includes 40, 90 passes. So the result is 2.
W: Watch for the common traps: `>` vs `>=`, `=` vs `==`, `"5" + "5"` giving `"55"`, and a function with no `return` giving `None`.

### 79
How do you work with dates in Python?
> To a computer, "2026-12-23" is only text. It can't tell how many days are left until then. So you turn the text into a date object first (strptime), do the calculation with it, and turn it back into text only for showing it (strftime).

**In simple words:** "2026-12-25" is only ten characters to Python, just like "banana-123". Before you can ask "is it in the past?", you must turn the text into a real date.

**The usual path in a project:**

1. The date input sends text in the form `YYYY-MM-DD`.
2. `datetime.strptime(text, "%Y-%m-%d").date()` makes a date.
3. You compare it with `date.today()`, or save it in a `db.Date` column.
4. When you show it, `{{ item.start_date.strftime("%d %b %Y") }}` gives 25 Dec 2026.

**A common error:** `can't compare datetime.datetime to datetime.date`. One side has a time and the other doesn't. Add `.date()` to the one with the time.

```python
from datetime import date, datetime, timedelta

start = datetime.strptime("2026-12-30", "%Y-%m-%d").date()   # text -> date
print(start > date(2026, 12, 25))                             # compare
print(start + timedelta(days=5))                              # add days
print(start.strftime("%d %b %Y"))                             # date -> "30 Dec 2026"
```
Memory hook: str**p**time **p**arses text, str**f**time **f**ormats to text.
F: Why not compare the text directly? ("2026-12-30" style text happens to sort correctly, but most formats don't, and you can't add days to text.)

### 82
How do you handle errors in Python?
> Some lines can fail through no fault of your own, for example when a user types letters where a number is needed. You put such a line into `try` and say in except what to do then. Catch only the error that you expect. If you catch everything, real mistakes disappear without a trace.

**In simple words:** a try block is a safety net under one difficult jump, not under the whole circus.

**The four parts:**

- `try`: the line that may fail.
- `except ValueError`: what to do for that exact problem.
- `else`: runs only if nothing went wrong.
- `finally`: runs in every case, for closing or cleaning up.

**Where it helps in your project:** converting text to a number or a date, and committing to the database. In the second case, the `except` part must call `db.session.rollback()`.

**Where it doesn't help:** around code that fails because of your own bug. Hiding the message makes the bug harder to find.

```python
def to_int(text):
    try:
        return int(text)
    except ValueError:
        return None

print(to_int("12"), to_int("abc"))   # 12 None
```
W: A bare `except:` hides real bugs, including your own spelling mistakes. Always name the exception.

### 325
Why use getpass() instead of input() for a password?
> When you type a password in the terminal, somebody may stand behind you, and the text stays on the screen. getpass reads it without showing anything. That protects only the typing. The password still has to be hashed before it is stored.

**In simple words:** `input()` is saying your PIN aloud at a cash machine. `getpass()` is covering the keypad with your hand. In both cases the machine still receives the same PIN.

**So what must happen next?** The program holds the password as normal text for a moment. It must be hashed before it is stored, and never printed or written to a log.

It is for terminal programs, such as a script that creates the admin. On a web page the equivalent is `<input type="password">`. Neither one encrypts anything.

### 421
How does try and except work?
> Without protection, the first error stops the whole program. `try` says "attempt this", and `except` says "if this kind of error happens, do that instead". The program then continues. `else` is for the case that all went well, and `finally` for work that must be done either way.

```python
def to_number(text):
    try:
        number = int(text)
    except ValueError:
        return "Please enter a number"
    else:
        return number
print(to_number("12"), "|", to_number("abc"))        # 12 | Please enter a number
```

**In simple words:** a safety net under the acrobat. The show goes on, even if somebody falls.

**Why not simply `except:`?** It hides every mistake, also a typing error in your own code. You then search for hours.

**In a Flask app,** a typical place is saving: `try: db.session.commit()`, `except IntegrityError: db.session.rollback()`, and then a friendly message.

F: How do you raise an error yourself? (`raise ValueError("The price can't be negative")`.)

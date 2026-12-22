# Live coding: JavaScript and Vue | Small tasks, written from an empty file. | Demo and live coding
@lesson
**Almost every live Vue task is the same skeleton with a different middle.** Learn it until you can type it without thinking:

```vue
<template>
  <div>
    <input v-model="text">
    <button @click="run">Go</button>
    <p>{{ result }}</p>
  </div>
</template>

<script>
export default {
  data() {
    return { text: "", result: "" };
  },
  methods: {
    run() { this.result = this.text; },
  },
};
</script>
```

**When the examiner gives you a task, ask yourself three questions:**

1. What does the page need to remember? → `data`
2. What does the user do? → an event and a method
3. What changes on the page? → `{{ }}`, `v-if` or `v-for`

**Say these answers aloud before you type.** Many students passed with small typing mistakes, because their plan was clear.

**Common slips:** forgetting `this.`, forgetting `return` in `data`, a missing comma between methods, and a missing `:key`.
@end

## JavaScript
### 232 233
Write a function that takes a number and returns four times its value. ~code
> A function is a small machine: something goes in, something is done with it, something comes out. `return` is what comes out. `console.log` only shows something on the screen, and the caller gets nothing. This is the most common mix-up in such small tasks.

**In simple words:** a function is a machine. A number goes in, a number comes out.

**The same task with other words** appears all the time: "multiply two numbers", "return the cube", "add two numbers". Learn one pattern and change one line:

```javascript
function multiply(a, b) {
  return a * b;
}
console.log(multiply(6, 7));   // 42
```

**The short form with an arrow:** `const cube = n => n ** 3;`. With one expression, you need no braces and no `return`.

**A mistake that costs marks:** forgetting `return`. The function then gives `undefined`, although the calculation inside is right.

```javascript
function timesFour(n) {
  return n * 4;
}

const answer = timesFour(-3);
console.log(answer);        // -12
```

### 193
Create a list of integers and print the ones asked for. ~code
> There are two questions hidden here: how do I go through a list, and how do I choose from it? for...of takes one element after the other. filter goes through as well, but keeps only those for which your condition is true, and gives you a new list.

**In simple words:** go along a shelf and pick out only the boxes with a red label.

**"Print the numbers from 1 to 10"** is the simplest version:

```javascript
for (let i = 1; i <= 10; i += 1) {
  console.log(i);
}
```

Read it aloud: start at 1, continue while it is at most 10, add one after each round.

**Three useful list functions:** `filter` keeps some items, `map` changes every item, and `find` returns the first match.

**`for...of` or `for...in`?** `of` gives the values. `in` gives the positions as text, which is rarely what you want in a list.

```javascript
const numbers = [4, 7, 10, 15, 22];

for (const n of numbers) {
  if (n % 2 === 0) console.log(n);       // 4 10 22
}
console.log(numbers.filter(n => n > 9)); // [ 10, 15, 22 ]
```
W: `for...of` gives the values. `for...in` gives the positions, as text.

### 195
Write an if–else ladder. Which branch runs if two conditions are true? ~code
> A ladder is checked from top to bottom, and the first step that fits wins. The others are not even looked at. So the order is part of the logic: if "above 40" stands before "above 90", nobody ever gets the best grade.

**In simple words:** sorting letters into boxes. You check the boxes from left to right and drop the letter into the first one that fits.

**What goes wrong with the wrong order:** if `marks >= 40` stood first, somebody with 95 would get "Pass", because the first true condition wins.

**`if`, `else if`, `else`:** there is one `if`, as many `else if` as you like, and at most one `else`, which catches everything that is left.

**The short form for two cases** is the ternary: `const text = open ? "Open" : "Closed";`. You use it often in Vue templates.

```javascript
function grade(marks) {
  if (marks >= 90) return "S";
  else if (marks >= 80) return "A";
  else if (marks >= 40) return "Pass";
  else return "Fail";
}
console.log(grade(95));     // S, though 95 >= 80 is also true
```

### 207 241
Write functions for the power and the cube root of a number. ~code
> A power is repeated multiplication, so a loop is enough: start with 1 and multiply as often as the exponent says. JavaScript has ** for it. The cube root is the reverse. `Math.cbrt` also works with negative numbers, and that is the trap in the obvious solution with 1/3.

**In simple words:** 2 to the power of 5 means that you multiply five twos together. The cube root asks the opposite: which number, multiplied three times, gives 27?

**Follow the loop on paper:** result is 1, then 2, 4, 8, 16, 32. Doing this aloud shows that you understand it, and you find mistakes at once.

**Why start with 1 and not 0?** Anything multiplied by 0 stays 0. Start sums with 0 and products with 1.

```javascript
function power(base, exponent) {
  let result = 1;
  for (let i = 0; i < exponent; i += 1) result *= base;
  return result;
}
console.log(power(2, 5), 2 ** 5);              // 32 32
console.log(Math.cbrt(27), Math.cbrt(-8));     // 3 -2
console.log((-8) ** (1 / 3));                  // NaN
```
The loop version works for whole exponents from 0 upwards.

### 219 247
Write functions that join two names and check for a word inside text. ~code
> Joining texts is simple, but there are details: a space in between and none at the ends. A text with backticks makes that readable. If you search for a word, there are two possible questions: is it in there (includes), or where does it begin (indexOf, which gives -1 if it isn't there)?

**In simple words:** gluing two pieces of text together, and looking for a word on a page.

**Template strings** use backticks, not normal quotation marks, and `${...}` inserts a value. If you see the text `${first}` on the page, you used the wrong quotation marks.

**Why turn both into small letters?** Because `"Music".includes("music")` is false. Computers compare letter by letter, and M isn't m.

```javascript
const fullName = (first, last) => `${first} ${last}`.trim();
const hasWord = (text, word) => text.toLowerCase().includes(word.toLowerCase());

console.log(fullName("Asha", "Rao"));          // Asha Rao
console.log(hasWord("Music Night", "night"));  // true
console.log("Music".indexOf("x"));             // -1
```
In a template: `<p>{{ fullName(first, last) }}</p>`, with `fullName` as a method or a computed value.

### 391
Write a page in plain HTML and JavaScript that adds two numbers. ~code
> Without Vue you have to do everything yourself: find the input, take its value, calculate, find the place for the result and write it there. The trap is the plus sign. Inputs deliver text, and "2" + "3" is "23". So turn both into numbers first.

```html
<input id="a" type="number">
<input id="b" type="number">
<button id="add">Add</button>
<p id="result"></p>

<script>
  document.querySelector("#add").addEventListener("click", () => {
    const a = document.querySelector("#a").value;
    const b = document.querySelector("#b").value;
    const result = document.querySelector("#result");
    if (a === "" || b === "") {
      result.textContent = "Please enter both numbers";
      return;
    }
    result.textContent = Number(a) + Number(b);
  });
</script>
```

**In simple words:** this is what Vue does for you behind the scenes: find the box, read it, find the paragraph, write into it.

**Why is the script at the end?** The browser reads from top to bottom. If the script ran first, the button wouldn't exist yet, and `querySelector` would return `null`.

**Why ask this in a Vue project?** Some examiners want to see that you know the language under the framework. The same page in Vue needs no `querySelector` at all, and you can say that at the end.

### 418
Use map, filter, reduce and find on an array. ~code
> All four go through an array, but they give back something different. `map`: as many elements as before, each one changed. `filter`: the same elements, but fewer. `find`: a single one, the first that fits. `reduce`: one value made from all of them, such as a sum. So first ask which form your result should have.

```drawing
array-methods
```

```javascript
const items = [{ name: "Dance", price: 200 }, { name: "Music", price: 500 }, { name: "Art", price: 300 }];
console.log(items.map(i => i.name));                       // [ 'Dance', 'Music', 'Art' ]
console.log(items.filter(i => i.price > 250).length);      // 2
console.log(items.reduce((sum, i) => sum + i.price, 0));   // 1000
console.log(items.find(i => i.name === "Art").price);      // 300
```

**In simple words:** map paints every apple, filter sorts out the bad ones, reduce makes juice from all, and find takes the first red one.

**The 0 at the end of reduce** is the start value. Without it, an empty array gives an error.

**None of them changes the original.** `sort` does! Write `[...items].sort((a, b) => a.price - b.price)`.

**In Vue** they belong in a `computed`, for example for a filtered list.

## Vue components
### 203 205 199
Write a component that shows a greeting when it loads, and another on a click. ~code
> Here you see the basic idea of Vue in a few lines. The text stands in data, and the template shows it. When the component appears, `mounted` changes the text, and at a click, a method changes it. Nobody touches the page itself, and still it changes.

**In simple words:** the page greets you when you come in, and again when you ring the bell.

**A variation:** "Click on the heading, and show a welcome message next to it, without a button." Any element can listen to a click:

```vue
<template>
  <h1 @click="show = true">Dashboard <small v-if="show">Welcome!</small></h1>
</template>
<script>
export default {
  data() { return { show: false }; },
};
</script>
```

**What to say while typing:** "I need one value that remembers whether it was clicked. The click changes it, and `v-if` reacts to it." That sentence is the core of Vue.

```vue
<template>
  <h2>{{ greeting }}</h2>
  <button @click="sayName">Say my name</button>
</template>

<script>
export default {
  data() {
    return { greeting: "", name: "Asha" };
  },
  mounted() {
    this.greeting = "Welcome!";
  },
  methods: {
    sayName() { this.greeting = `Hello, ${this.name}`; },
  },
};
</script>
```

### 184
Show a list with v-for, and handle an empty list. ~code
> A list on the page is a list in the data plus a `v-for`. But a list can also be empty, and then `v-for` shows nothing at all. For the user, that looks like a mistake. So a second element belongs to it that appears only when the length is zero.

**In simple words:** the shelf either shows its products or a small sign, "sold out".

**If you must write it in Notepad,** start with the skeleton: `template`, `script`, `export default`, `data`. Then fill it in. Even if you don't finish, the structure is visible.

**The three things that are checked:** the `v-for` with `item in items`, the `:key`, and `{{ item.name }}` with the field's right name.

**If the list comes from the API,** begin with an empty list in `data` and fill it in `mounted`. Don't leave it undefined, or `items.length` causes an error before the answer arrives.

```vue
<template>
  <p v-if="items.length === 0">No items yet.</p>
  <ul v-else>
    <li v-for="item in items" :key="item.id">{{ item.name }} ({{ item.location }})</li>
  </ul>
</template>

<script>
export default {
  data() {
    return { items: [{ id: 1, name: "Art", location: "Delhi" }] };
  },
};
</script>
```

### 209 238
Make a button that changes data, and show or hide an element with it. ~code
> A single value can be true or false. Everything else is read from it: whether the box is visible, and what the button says. The click only turns the value around. This is typical for Vue: you change one thing, and all the places that depend on it follow.

**In simple words:** a light switch. One press on, one press off.

**`open = !open`** means "become the opposite of what you are". It is the shortest way to write a switch.

**A variation:** "A component with one value and a method that changes it." That is the counter: `data() { return { count: 0 }; }` and a button with `@click="count += 1"`. If you know the switch and the counter, you can solve most of the small Vue tasks.

```vue
<template>
  <button @click="open = !open">{{ open ? "Hide" : "Show" }} details</button>
  <p v-if="open">Here are the details.</p>
</template>

<script>
export default {
  data() { return { open: false }; },
};
</script>
```

### 225
Build an input whose submit button is disabled when the value is above 15. ~code
> The button should know by itself whether it may be used. So you don't write "lock the button" anywhere. You describe the condition: is the value above 15? The binding does the rest at each key press. Try 15 and 16, because the border is where mistakes hide. The same check belongs in the API.

**In simple words:** a turnstile that opens only with a valid ticket.

**Why a computed value and not a long condition in the template?** `:disabled="!allowed"` reads like a sentence. The rule has a name and stands in one place, so it is easy to change when the examiner says "now make it 20".

**Always test the border:** 15 is allowed and 16 isn't. Say it before you are asked.

```vue
<template>
  <input v-model.number="amount" type="number" min="1">
  <button :disabled="!allowed" @click="sent = amount">Submit</button>
  <p v-if="amount > 15">The most you can enter is 15.</p>
  <p v-if="sent">Sent {{ sent }}</p>
</template>

<script>
export default {
  data() { return { amount: 1, sent: null }; },
  computed: {
    allowed() { return typeof this.amount === "number" && this.amount >= 1 && this.amount <= 15; },
  },
};
</script>
```
An empty box gives `""`, not a number, and the `typeof` check handles that.

### 242
Create a route that takes a date of birth and shows it. ~code
> The address can carry a value, and the component can read it. For that you mark a part of the path as variable: /birthday/:dob. A date fits only if it has no slashes, because slashes divide the path. So 2004-05-17 works, and 17/05/2004 doesn't.

**In simple words:** the address has a blank line in it. Whatever stands there is given to the page.

**Three steps, whatever the task is:** add the route with `:name`, create the component, read `$route.params.name`. In a live task, many people forget the first step, and the page stays empty.

**"Add a button that leads to My profile"** is the easier version: `<router-link class="btn btn-primary" to="/profile">My profile</router-link>`. The route `/profile` must exist.

```javascript
const birthdayRoute = { path: "/birthday/:dob", component: Birthday };
```
```vue
<template>
  <p v-if="valid">Date of birth: {{ $route.params.dob }}</p>
  <p v-else>Please use YYYY-MM-DD.</p>
</template>

<script>
export default {
  computed: {
    valid() { return !Number.isNaN(Date.parse(this.$route.params.dob)); },
  },
};
</script>
```
Open `/birthday/2004-05-17`. A real date of birth is private, so in a real app you would not put it in a URL.

## Calling the API
### 187 213
Build a form that sends a name to Flask and shows the reply. ~code
> Four things work together here. `v-model` keeps the typed text in the data. .prevent stops the browser from doing its old habit, which is to reload the page when a form is sent. The method sends the text as JSON. The reply is stored in data and appears by itself.

**In simple words:** you write your name on a card, send it through a slot, and a card with "Hello, Asha!" comes back.

**Connecting frontend and backend is the most typical Level 2 task.** The order that works:

1. Write the Flask route and test it alone.
2. Write the Vue method that calls it.
3. Put the answer into `data`.
4. Show it in the template.

If something doesn't work, you know from step 1 that the backend is fine.

**The two lines that get forgotten:** the header `Content-Type: application/json`, and the second `await` in `await response.json()`.

```vue
<template>
  <form @submit.prevent="send">
    <input v-model.trim="name" required>
    <button>Send</button>
  </form>
  <p>{{ reply }}</p>
</template>

<script>
export default {
  data() { return { name: "", reply: "" }; },
  methods: {
    async send() {
      const response = await fetch("/api/greet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: this.name }),
      });
      const data = await response.json();
      this.reply = data.message;
    },
  },
};
</script>
```
```python
@app.route("/api/greet", methods=["POST"])
def greet():
    name = (request.get_json(silent=True) or {}).get("name", "").strip()
    if not name:
        return jsonify(message="Please enter a name"), 400
    return jsonify(message=f"Hello, {name}!")
```

### 202 224 229
Fetch users and show their names, with loading and error states. ~code
> Loading data has three possible states and not just one: it is still running, it failed, or it is there. If you think only of the last one, the page is empty in the two others, and nobody knows why. So keep three values. And remember that fetch doesn't consider a 404 an error, so you have to look yourself.

**In simple words:** while you wait for the food, there is a sign "please wait". If the kitchen has a problem, somebody tells you. If all is well, you get the plate.

**The short version for Notepad,** if time is short:

```javascript
async function loadUsers() {
  const response = await fetch("/api/admin/users");
  return response.json();
}
```

Write this first, then add the token, the error and the loading state, and say why each is needed.

**If the list stays empty,** look at the Network tab. A 401 means that the token is missing. A 200 with data means that the problem is in the template, for example a wrong field name.

```vue
<template>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error">{{ error }}</p>
  <p v-else-if="users.length === 0">No users.</p>
  <ul v-else>
    <li v-for="user in users" :key="user.id">{{ user.name }}</li>
  </ul>
</template>

<script>
export default {
  data() { return { users: [], loading: true, error: "" }; },
  async mounted() {
    try {
      const response = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (!response.ok) throw new Error(`Error ${response.status}`);
      this.users = await response.json();
    } catch (error) {
      this.error = error.message;
    } finally {
      this.loading = false;
    }
  },
};
</script>
```
| Problem | Where it is caught |
|---|---|
| Flask is not running | `fetch` itself fails |
| 401, 404, 500 | `response.ok` is false |

### 246 179
Delete a record from the page, and update the list only if it worked. ~code
> The row on the page is only a picture of the row in the database. If you remove the picture first and the server then refuses, the page lies. So wait for the answer, and only then take the row out of the list. In the other case, show a message.

**In simple words:** first ask the office to delete the file. Only when they say "done" do you cross it off your own list.

**Why not remove the row first?** If the server refuses, the row would be gone from the page but still be in the database. After a refresh it would come back, and the user would be confused.

**What the 204 means:** done, and there is no content. Don't call `response.json()` on it. There is nothing to read, and you get an error.

**Why does the route refuse users with bookings?** Because their history would lose its owner. That is a design decision, and you should be able to defend yours.

```vue
<template>
  <p>{{ error }}</p>
  <ul>
    <li v-for="user in users" :key="user.id">
      {{ user.name }} <button @click="remove(user.id)">Delete</button>
    </li>
  </ul>
</template>

<script>
export default {
  data() { return { users: [{ id: 4, name: "Ravi" }], error: "" }; },
  methods: {
    async remove(id) {
      if (!confirm("Delete this user?")) return;
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.ok) this.users = this.users.filter(u => u.id !== id);
      else this.error = "Could not delete this user";
    },
  },
};
</script>
```
```python
@app.route("/api/admin/users/<int:user_id>", methods=["DELETE"])
@role_required("admin")
def delete_user(user_id):
    user = db.get_or_404(User, user_id)
    if user.bookings:
        return jsonify(message="This user has bookings. Block them instead."), 409
    db.session.delete(user)
    db.session.commit()
    return "", 204
```

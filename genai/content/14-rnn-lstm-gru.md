# RNN, LSTM and GRU | Reading one step at a time, with a memory. | Models
@lesson
**You understand this sentence because you remember its beginning.** A recurrent network reads the same way: one word at a time, and after each word it updates a small memory, the **hidden state**.

**A plain RNN forgets quickly.** Its memory is rewritten at every step, so after 30 words little is left of the first one.

**An LSTM adds a notebook, the cell state,** and three gates that decide what happens to it:

| Gate | Question |
|---|---|
| Forget gate | What can you erase? |
| Input gate | What is worth writing down? |
| Output gate | What do you need right now? |

**A GRU is a shorter version** with two gates and no separate notebook.

**Bidirectional** means one network reads from left to right and another from right to left. The two results are joined.

```python
lstm = nn.LSTM(input_size=64, hidden_size=32, batch_first=True, bidirectional=True)
words = torch.randn(8, 20, 64)              # 8 texts, 20 tokens, 64 numbers each
output, (hidden, cell) = lstm(words)
print(output.shape)                         # torch.Size([8, 20, 64])
print(hidden.shape)                         # torch.Size([2, 8, 32])
```

The output has 64 numbers per token: 32 from each direction.
@end

## Recurrent networks
### 54
What is an RNN? What is its problem?
> You read a sentence word by word and keep in your head what it is about. An RNN does this: at every step there is a new word and a small memory that is passed on. But the memory is overwritten each time. After thirty words, hardly anything is left of the first, and the learning signal dies out in the same way.

```drawing
rnn
```

**In simple words:** you read a story word by word and keep only a short note in your head. At the end of a long book, you have forgotten how it began.

**The formula:** `h_new = tanh(W × x + U × h_old + b)`. The same W and U in every step.

**Unrolling** means drawing the network once for each step. Then you see a very deep network with the same weights in every layer, and you understand why the gradients vanish.

**Which tasks?** One output at the end (feelings of a text), one per step (word types), or a sequence into a sequence (translation).

F: How is it different from a CNN? (An RNN keeps a memory through time. A CNN looks at a fixed window of neighbours.)

### 55
What is an LSTM? Explain its gates.
> An RNN has only one memory that is constantly overwritten. The LSTM gets a notebook as well, and three gatekeepers. One decides what is crossed out, one what is newly written, one what is read out now. Each is a number between 0 (closed) and 1 (open). So something important can stay in the notebook for a long time.

```drawing
lstm
```

**In simple words:** a notebook with three rules. What may you erase (forget gate)? What do you write down (input gate)? What do you say aloud now (output gate)?

**An example:** "The girl who lives next to my brothers **is** nice." The network must remember "girl" (singular) over several words, although "brothers" (plural) came in between.

**Why sigmoid for the gates and tanh for the content?** A gate needs values from 0 to 1, like a tap. The content may be positive or negative.

**How many weights?** Four times those of a simple RNN, because there are four small networks: 4 × ((inputs + hidden) × hidden + hidden).

**The order to remember:** forget, add, show.

| Step | Formula |
|---|---|
| Forget | `f = sigmoid(W_f [h, x] + b_f)` |
| Input | `i = sigmoid(W_i [h, x] + b_i)` |
| New content | `c_new = tanh(W_c [h, x] + b_c)` |
| Cell state | `c = f * c_old + i * c_new` |
| Output | `o = sigmoid(W_o [h, x] + b_o)` |
| Hidden state | `h = o * tanh(c)` |

### 253
What problem does the LSTM solve, and how?
> In an RNN, the memory is multiplied at each step, and what is multiplied by 0.9 fifty times is nearly gone. In an LSTM, something is added to the notebook instead. If the forget gate stays open, the content goes through unchanged, like on a conveyor belt. The learning signal can travel back on the same belt.

```drawing
lstm
```

**In simple words:** a plain RNN passes a message on by whispering. The LSTM has a conveyor belt on which the message travels unchanged, unless somebody changes it on purpose.

**With numbers:** in an RNN, the gradient is multiplied by 0.9 fifty times, for example: 0.005 is left. In an LSTM with a forget gate of 0.99: 0.6.

**The trick for the start:** many set the bias of the forget gate to 1, so that the network remembers by default.

F: Does it solve exploding gradients too? (No. For that you use gradient clipping.)

### 254
What is the difference between the hidden state and the cell state?
> The cell state is the notebook in your bag: long-term, not visible to others. The hidden state is what you are saying at the moment: it goes to the next step and to the next layer. An LSTM has both. A GRU has only what is said and has to remember everything with it.
**In simple words:** the cell state is what you know. The hidden state is what you are saying at the moment.

**In code:** `output, (h, c) = lstm(x)`. h is the hidden state and c the cell state, both from the last step.

**What does the classifier get?** h, or an average of all outputs. Nobody uses c directly.

### 56
What is a GRU? How is it different from an LSTM?
> A GRU is a simplified LSTM: no separate notebook and two gates instead of three. One decides how much of the old stays, the other how much of the old is used for the new. Fewer weights, faster training, and often the same result. With little data, it is a good first choice.
**In simple words:** the LSTM has a notebook and a mouth. The GRU has only one of them, and that is enough for most conversations.

| | LSTM | GRU |
|---|---|---|
| Gates | 3 | 2 |
| Memories | 2 | 1 |
| Weights | 4 parts | 3 parts |

**"Why did you use a BiGRU?"** is a typical question. "It has fewer weights than a BiLSTM, trains faster, and in my validation both were nearly equal." If you didn't compare them, leave out the last part.

F: How many gates does each have? (GRU 2, LSTM 3.) | How many weights? (A GRU has about three quarters of the weights of an LSTM of the same size.)

### 255
How would you code an LSTM without nn.LSTM? ~code
> If you build it yourself once, the magic disappears. A cell is four small calculations: three gates and the new content, each a weighted sum with a sigmoid or tanh. Then both memories are renewed. Everything else is a loop that calls this cell once per word.
**In simple words:** write the six lines of the table from the LSTM card as code, and put a loop around them.

**How `chunk(4)` works:** one large linear layer calculates all four parts at once, and the result is cut into four equal pieces. That is quicker than four layers.

**If you forget the formulas under pressure,** write the simple RNN cell first: `h = torch.tanh(self.linear(torch.cat([x[:, t], h], dim=1)))`. Then add the gates one by one. The examiner sees that you know the structure.

```python
class LSTMFromScratch(nn.Module):
    def __init__(self, inputs, hidden):
        super().__init__()
        self.hidden = hidden
        self.gates = nn.Linear(inputs + hidden, 4 * hidden)      # all four parts at once

    def forward(self, x):                                        # x: batch, time, inputs
        h = c = torch.zeros(x.size(0), self.hidden)
        for t in range(x.size(1)):
            f, i, o, new = self.gates(torch.cat([x[:, t], h], dim=1)).chunk(4, dim=1)
            c = torch.sigmoid(f) * c + torch.sigmoid(i) * torch.tanh(new)
            h = torch.sigmoid(o) * torch.tanh(c)
        return h

print(LSTMFromScratch(8, 16)(torch.randn(4, 10, 8)).shape)       # torch.Size([4, 16])
```

### 350
What is a sequence-to-sequence model?
> A translation doesn't have the same number of words as the original. So you can't simply replace word by word. A sequence-to-sequence model has two parts: one reads the whole sentence, and the other then writes a new one, word by word, until it says "end".

```drawing
seq2seq
```

**In simple words:** an interpreter who first listens and then speaks.

**The weakness of the old version:** the whole sentence had to fit into a single vector. Attention removed this bottleneck, because the decoder can look back at every word.

**What is teacher forcing?** In training, the decoder gets the *correct* previous word, even if it guessed wrong. So it learns faster.

## Two directions and shapes
### 57
What is a BiLSTM? Why use it instead of an LSTM?
> In "The bank was steep", you only know what "bank" means after the last word. A normal LSTM hasn't got there yet. A BiLSTM reads the sentence twice, once from the front and once from the back, and puts both impressions together. That works only if the whole text is already there.

```drawing
bilstm
```

**In simple words:** you read a detective story from the front, and a friend reads it from the back. Together you know at every page what came before and what comes after.

**The doubling is the trap:** hidden 128 becomes 256 in the output. If the linear layer expects 128, there is an error.

**Costs:** twice the weights, and about twice the time.

T: In "The bank of the river", the word that explains "bank" comes later.
F: What changes in the code? (`bidirectional=True`, and the next layer gets `2 × hidden_size` inputs.)

### 58
What are the shapes of the inputs and outputs of an LSTM?
> The input is a box with three edges: how many texts, how many words, how many numbers per word. The output has the same first two edges, because there is a result for each word. If it reads in both directions, each result is twice as long. The last hidden state is additionally sorted by layers.
**In simple words:** write the shapes as comments behind every line. That is the best protection against errors.

**An example with numbers:** 4 texts, 20 words, 64 numbers each, hidden 32, two directions. Input (4, 20, 64) → output (4, 20, 64) → last hidden state (2, 4, 32).

**With several layers and two directions,** `h` has the rows: layer 1 forward, layer 1 backward, layer 2 forward, layer 2 backward. So `h[-2]` and `h[-1]` are the last layer.

F: How do you join both directions for a classifier? (`torch.cat([hidden[-2], hidden[-1]], dim=1)`.)

### 256
What does batch_first=True do?
> Which edge of the box comes first: the texts or the words? PyTorch's old habit is the words. But everywhere else the batch is at the front. With `batch_first=True` you put the box down as you are used to. The calculation is the same, only the order is different.
**In simple words:** do you sort the exam papers by student or by question? The content is the same.

**The mistake that nobody notices:** you forget it and pass (batch, length, features). The LSTM believes that the batch is the time. There is no error, only a bad model.

**The hidden state doesn't follow this setting.** It is always (layers × directions, batch, hidden).

W: A wrong setting often gives no error, only bad results.

### 257
Why do you need pooling after a BiLSTM?
> The LSTM says something at every word, but in the end you want one judgement about the whole text. So the many vectors have to become one. You can take the last, the average, the strongest value, or let the model learn which words count. The filled-up places mustn't join in.
**In simple words:** a jury of 100 people must give one verdict in the end.

| Way | Good when |
|---|---|
| Last state | Short texts |
| Average | The whole text matters |
| Maximum | One strong word decides |
| Attention | You want the model to choose |

**For the last state with padded texts,** be careful: the last step is only padding. `pack_padded_sequence` avoids that.

### 258
What are the limits of an LSTM compared with a transformer?
> An LSTM reads like you: word by word. That can't be sped up, because the third word needs the second. A transformer sees everything at once, and the first word can look directly at the last. In return it is larger and hungrier for data. For short texts with little data, an LSTM can still be the better choice.
**In simple words:** a queue at one counter, or a hall with a hundred counters.

**When is the LSTM still the better choice?** On small devices, for data that arrives step by step (sensors), and for small datasets without a pretrained model.

**An honest sentence about your project:** "My LSTM reached 0.61 and DistilBERT 0.78. But DistilBERT has knowledge from pretraining. So this doesn't only compare the architectures."

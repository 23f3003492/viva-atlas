# Audio models | From a sound wave to a picture, and then to a class. | Models
@lesson
**This chapter is for sound projects.** Skip it if yours uses only text or images.

**A recording is a long list of numbers:** how far the air moved at each moment. With a sampling rate of 16,000 there are 16,000 numbers for each second.

**A list that long is hard to learn from, so we turn it into a picture,** the spectrogram:

- From left to right: time
- From bottom to top: pitch, from low to high
- Brightness: how loud this pitch is at this moment

**"Mel"** means that the pitch axis is stretched as we hear it. We hear small differences between low tones, but hardly any between very high ones.

Now a CNN or a transformer can read the picture.

```python
rate = 16000
time = torch.arange(rate) / rate
sound = torch.sin(2 * torch.pi * 440 * time)          # one second of the note A

spectrum = torch.stft(sound, n_fft=1024, hop_length=256, window=torch.hann_window(1024), return_complex=True).abs()
print(spectrum.shape)                                 # torch.Size([513, 63])
loudest = spectrum.mean(dim=1).argmax().item()
print(loudest * rate / 1024)                          # 437.5, the row closest to 440
```
@end

## From wave to picture
### 117
How do you load and prepare audio?
> Recordings are never alike: loud, quiet, long, short, mono, stereo. Before a model can compare them, they have to be brought into the same form. The same number of measurements per second, one channel, the same length, a similar loudness. Then a picture of the sound is made. If the model was pretrained, all of this must match its training.
**In simple words:** all the musicians must play at the same speed before you compare them.

**Why cut to one length?** A batch needs one shape. For long recordings, take several pieces and average the predictions.

**The most common mistake:** the file has 44.1 kHz, the model expects 16 kHz, and nobody converts it. For the model, everything then sounds too slow and too low.

F: What is resampling? (Calculating the values for another sampling rate.) | What is gain? (Making a sound louder or quieter. As augmentation it teaches the model that volume doesn't change the class.)

### 281
What is the sampling rate?
> A film consists of single pictures, a recording of single measurements. How many per second is the sampling rate. There is a simple rule: to capture a tone, you need at least two measurements per vibration. So 16,000 measurements can show tones up to 8,000, and that is enough for speech.

```drawing
sampling
```

**In simple words:** a film with 25 pictures per second. If there are too few, a turning wheel seems to run backwards. The same happens with sounds that are too high. This is called aliasing.

**The calculation:** 5 seconds at 16 kHz are 80,000 numbers.

**From 44.1 to 16 kHz** you lose everything above 8 kHz: the brightness of cymbals, hardly anything of a voice.

### 118
What is a mel spectrogram? How is it made?
> You can't see a sound, but you can draw it: time to the right, pitch upwards, loudness as brightness. For that you cut it into tiny pieces and ask of each one which tones are in it. The mel scale groups the high tones together, because our ear can't distinguish them so well either.

```drawing
spectrogram
```

**In simple words:** sheet music that a machine writes. From left to right the time, from bottom to top the pitch, and dark means loud.

**Why mel?** We hear the difference between 100 and 200 Hz clearly, and the one between 7,100 and 7,200 Hz hardly at all. The mel scale gives more room to the low sounds.

**The size of the picture:** 5 seconds at 16 kHz with a hop of 512 → 80,000 / 512, about 157 columns. With 128 bands, the picture is 128 × 157.

F: What do n_fft and hop_length mean? (The length of the window, and how far it moves. A longer window shows pitch more exactly but time less exactly.) | What is a bright spot? (This pitch is loud at this moment.)

### 282
What are MFCCs?
> A mel spectrogram is detailed, MFCCs are its summary. Of each moment only 13 to 40 numbers remain, and they describe the colour of the sound rather than its details. Classical models liked that, because they could deal with only a few numbers. Neural networks prefer the whole picture.
**In simple words:** a description of the voice in a few numbers, like height, weight and hair colour for a person.

**Why is the cosine transform used?** Neighbouring mel bands say nearly the same. The transform separates them, so that few numbers are enough.

**Which one for deep learning?** The mel spectrogram, because the network can find out for itself what matters.

### 119
What is RMS? Why do we use decibels?
> How loud is a sound? The wave swings up and down, so the average would be zero. So you square, average and take the root: RMS. Our ear doesn't hear in proportion, though: ten times the energy sounds only about twice as loud. Decibels take this into account.
**In simple words:** RMS is the average strength of the wave, without plus and minus cancelling each other.

**By hand:** the values 3, −4, 3, −4: squares 9, 16, 9, 16, average 12.5, root 3.54.

**Decibels in everyday life:** +10 dB is ten times the power, and we hear it as about twice as loud.

F: What is the difference between amplitude_to_db and power_to_db? (Power is the amplitude squared, so the factor is 20 for amplitude and 10 for power. Both give the same decibels for the same sound.) | What about silence? (A small minimum value avoids the logarithm of 0.)

### 120
What are temporal and spectral features?
> You can look at a piece of music in two ways. How does it develop over time: loud, quiet, rhythmic? Those are temporal features. Which tones are in it: dark, bright, sharp? Those are spectral ones. A drum differs from a flute in both.
**In simple words:** temporal: how does the wave move? Spectral: which notes are in it?

**Two examples to explain:** the zero crossing rate is high for "s" and for drums, and low for a flute. The spectral centroid is the "middle" of the sound: high for bright instruments, low for a bass.

### 122
What are delta and delta-delta features?
> A photo of a car doesn't tell you whether it is standing or driving. For that you need the change. Delta says how much a value changes from one moment to the next, and delta-delta how much this change itself changes. Position, speed, acceleration: the same three for sounds.
**In simple words:** the speedometer (delta) and the pressure on the gas pedal (delta-delta).

**Why do they help?** A held note and a rising one can look the same at one moment. The change tells them apart.

**Do CNNs need them?** Hardly. A convolution over time can calculate differences by itself.

T: Values 2, 5, 9 have the deltas 3, 4 and the delta-delta 1. Libraries usually smooth over several moments.

### 121
Where did you add noise, and how did you control it?
> In reality, there is always something humming in the background. If the model has only heard clean recordings, it is confused. So you mix in noise during training, each time a bit different. How much is given by the signal-to-noise ratio: at 20 dB you hardly hear it, at 0 dB it is as loud as the sound itself.
**In simple words:** you practise the conversation in a quiet room, and then in a café, so that you understand it there too.

**The calculation:** the noise is scaled so that signal power / noise power = 10^(SNR / 10). At 20 dB, the signal is 100 times as strong.

**What kinds?** White noise, recordings of streets or rooms, or quiet pieces of other clips.

W: Validation stays clean, unless the real recordings are noisy too. Then it should contain real noise.

## Models
### 123
What is the Audio Spectrogram Transformer (AST)?
> If a sound can be drawn as a picture, and a transformer can read pictures, then it can also read sounds. AST does exactly this: cut the spectrogram into tiles, treat each as a word, let all of them look at each other. It didn't even begin with sounds, but with a model that had learned from photos.
**In simple words:** the sound picture is cut like a puzzle, and all the pieces talk to each other.

**With numbers:** a picture of 128 × 1,024, patches of 16 × 16 with a step of 10, gives 12 × 101 = 1,212 patches.

**Why does knowledge from photos help?** Edges and textures look similar in a spectrogram. So the model doesn't start from zero.

F: How is it different from a CNN? (A CNN looks at small neighbourhoods first. AST connects all parts of the sound from the first layer, but needs more data or pretraining.) | How do you stop it from relying on a few patches? (Hide random bands of time and pitch during training, called SpecAugment, and use dropout.)

### 283
What are HuBERT and Wav2Vec2? How do they differ from BERT?
> BERT learned with gaps in texts. These models learn with gaps in recordings: a part is hidden, and they have to guess what was there. But sounds have no words that you could guess. HuBERT therefore first sorts similar sounds into groups and guesses the number of the group. So they learn without anybody writing down what was said.
**In simple words:** BERT learns from books with gaps. Wav2Vec2 learns from recordings with gaps.

**Why are they so useful?** Recordings without text are easy to get. After that, a few hours with text are enough to build speech recognition.

**Input:** 16 kHz mono, as raw numbers. No mel spectrogram is needed.

### 124
What is YAMNet?
> YAMNet has already heard two million clips and knows 521 kinds of sounds. You don't have to use its answers. It is more interesting what it notices: 1,024 numbers per second that describe a sound. On these you can train a small classifier for your own sounds, and few examples are enough.
**In simple words:** a small, quick listener who knows 521 everyday sounds, from a dog to a doorbell.

**How to use it:** sound → YAMNet → 1,024 numbers per window → average → your own small classifier. The large part isn't trained, so it works with little data.

**Why "MobileNet"?** Because it was built for phones and uses the cheap, separated convolutions.

### 284
What happens if the columns of a spectrogram are shuffled? Do the predictions change?
> If you mix up the words of a sentence, the sense is gone. The columns of a spectrogram are moments, so it is the same there. A model that pays attention to the order (LSTM) or to neighbours (CNN) then says something else. Only a model that looks at each moment separately and averages wouldn't notice.
**In simple words:** you shuffle the bars of a song. The notes are the same, but the melody is gone.

**A nice experiment for the viva:** if your model's score hardly falls after shuffling, it uses only the sound colour and not the rhythm. That tells you what it has learned.

### 285
Why use an image model such as ResNet for sound?
> It sounds strange to use a photo model for sounds. But a spectrogram is a picture, and it has lines, edges and textures, just like a photo. A flute draws a horizontal line, a drum beat a vertical one. The model already knows such shapes. You only have to repeat the one channel three times.

```drawing
spectrogram
```

**In simple words:** a doctor who can read X-rays quickly learns to read ultrasound images.

**What to be careful with:** a photo of a cat may be mirrored, but a spectrogram may not be turned upside down, because high and low would change places. Choose the augmentation for sound: hide strips of time or pitch.

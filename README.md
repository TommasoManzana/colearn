# CoLearn

> I stumbled upon the files of this old university project on my PC and decided to make the code and the project public. The original dates from November 2024. For this release I merged its two parts into one repo, rebuilt the interface, and cleaned up the pipeline.

Lecture videos with study notes that an AI drafts and a professor approves.

CoLearn takes a lecture recording, transcribes it, and proposes the key concepts with explanations at three levels and a quiz question. A professor reviews the proposals. Students watch the lecture next to the approved notes, which follow the video.

This is a demo. There are no accounts and no backend: both views run in the browser and share its local storage.

![Student view: lecture video with a concept timeline and notes](docs/student.jpg)

## Run it

You need Node.js 20.9 or later, and an internet connection for the lecture video, which plays from YouTube.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The switch at the top right changes between the student and professor views.

## Try this

1. In the student view, open class 2 and press play. The notes change when the lecture reaches a new concept.
2. Answer a quiz question, then send a question to the professor.
3. Switch to the professor view. Your question is there, next to five AI drafts waiting for review.
4. Open **Cross Validation**. Its quiz marks the wrong answer: with 5 folds, each run trains on 80% of the data, not 20%. Correct it and publish.
5. Back in the student view, the concept is on the timeline.

**Reset demo** in the professor view restores the starting state.

![Professor view: AI drafts waiting for review](docs/professor.png)

## Why the review step matters

The drafts in the review queue are real, unedited output from the first version of the pipeline (Whisper `base` and Llama 3.2):

| Draft | What happened |
| --- | --- |
| Normal Networks | Whisper misheard "neural networks". The model then explained computer networks. |
| Precision Forests | Probably "decision forests". The model wrote about forestry drones. |
| Regularization | A reasonable topic, but the term itself is never said in this lecture. |
| Cross Validation | Correct idea, wrong quiz answer. |

It also missed most of what the lecture teaches, including nearest neighbours, maximum likelihood and logistic regression, and favoured topics from the last few minutes. The likely cause is that the whole transcript went into one prompt, and Ollama cuts prompts that exceed its context window without an error.

The current pipeline sends the transcript in 10-minute parts, sets the context size, asks for structured output, and flags suspicious drafts for the professor.

## Pipeline

```bash
cd pipeline
pip install -r requirements.txt    # also needs ffmpeg, Ollama and `ollama pull llama3.2`

python colearn.py transcribe lecture.mp4
python colearn.py extract
python colearn.py draft
python colearn.py check            # writes ../data/ai-drafts.json
```

The tests use a stub in place of the model, so they need neither Whisper nor Ollama:

```bash
python -m unittest discover pipeline
```

## What I would change in 2026

The first version dates from November 2024 and used Whisper `base` and Llama 3.2. The script still uses both models. These are the changes I would make today, most useful first. None of them is built yet.

| Step | 2024 repo code | In 2026 |
| --- | --- | --- |
| Transcription | Whisper `base` | [Parakeet TDT 0.6B v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) |
| Concepts, notes and quizzes | Llama 3.2, text only | [Qwen3.5 9B](https://ollama.com/library/qwen3.5) or [Gemma 4](https://ollama.com/library/gemma4), reading transcript and slides |
| Checks | None, apart from word matching to find timestamps | Quotes checked in code, quizzes checked by a second model |
| Quality | Judged by eye | Measured on a small labelled set |

**1. A faster, more accurate transcription model.** Parakeet is built for high-throughput transcription, gives word-level timestamps, and handles recordings of up to 3 hours with local attention, so a whole lecture fits in one pass. [Qwen3-ASR 1.7B](https://huggingface.co/Qwen/Qwen3-ASR-1.7B) with its separate aligner is the alternative I would compare it with. Better transcription matters most because every later step inherits its mistakes: "Normal Networks" started here.

**2. Let the model see the slides.** The current pipeline only listens, yet the lecturer's slides have the correct terms written on them. Recent local models accept images, so I would take one frame per slide change and send it with the matching part of the transcript. That should fix misheard terms and give more exact start times for each concept.

**3. A stronger local model.** Qwen3.5 9B is a 6.6 GB download, so it is a tight fit on an 8 GB graphics card, and the 4B version is the fallback. Both have a 256K context window, but a longer context also needs more memory, and Ollama defaults to 4K on cards under 24 GB. I would therefore keep splitting the lecture into parts, then add a final pass over the whole list to merge duplicates and drop side topics. Running locally also keeps unpublished lectures on the university's own machines.

**4. Evidence for every concept.** The model would have to return a word-for-word quote with each concept, and code would check that the quote is in the transcript. Explanations would be written from those passages instead of from the model's general knowledge. That would have stopped the forestry drones.

**5. A second opinion on quizzes.** Another model would answer each question without seeing the marked answer. If the two disagree, the draft gets a warning. This targets errors like the one in the Cross Validation quiz.

**6. Real evaluation.** I would list the concepts of a few lectures by hand and measure how many the pipeline finds, how many it invents, and how far off the timestamps are. Without that, a newer model is only a guess at an improvement.

**7. Answers with sources for students.** Student questions could get a first answer drawn only from the lecture, with links to the moments it relies on, and go to the professor when the lecture does not cover them.

I would keep the review step. Better models make fewer mistakes, but the ones that remain are harder to spot.

## Structure

```
app/          Pages: course home, lesson (learn), professor view (teach)
components/   Video timeline, concept notes, interactive figures, quiz
data/         Course, published concepts and raw AI drafts
lib/          Shared state, types and helpers
pipeline/     Recording to concept drafts, in Python
```

Built with Next.js, React, Tailwind CSS and KaTeX.

## What is real and what is not

- The ten published concepts were written or rewritten with AI help (Claude) for this demo. They are not the pipeline's raw output.
- Quiz accuracy, rewatch numbers and the first two student questions are invented sample data.
- Only class 2 is open. The other classes are locked.

## Credits

The lecture is [Introduction to Deep Learning, 2: ML Basics](https://www.youtube.com/watch?v=78mH_SjVXa4) by Matthias Niessner, Technical University of Munich. It is embedded from YouTube and belongs to its authors. This project is not affiliated with them.

## License

The code is released under the [MIT License](LICENSE). It does not cover the lecture video or its slides, including where they appear in the screenshots.

import type { Chapter, Lecture, Question } from "@/lib/types";

export const course = {
  title: "Introduction to Deep Learning",
  lecturer: "Matthias Niessner",
  institution: "Technical University of Munich",
};

/** The only class with study notes. Every other one is locked. */
export const OPEN_LECTURE = 2;

const hms = (h: number, m: number, s: number) => h * 3600 + m * 60 + s;

export const lectures: Lecture[] = [
  { number: 1, title: "Introduction", duration: hms(1, 34, 12), youtubeId: "piSpPhPmPBU" },
  { number: 2, title: "Machine Learning Basics", duration: hms(1, 43, 42), youtubeId: "78mH_SjVXa4" },
  { number: 3, title: "Introduction to Neural Networks", duration: hms(1, 16, 47), youtubeId: "eBeNzS1tAO4" },
  { number: 4, title: "Optimization and Backpropagation", duration: hms(1, 22, 58), youtubeId: "8mO_h9TZf0E" },
  { number: 5, title: "Scaling Optimization", duration: hms(1, 32, 38), youtubeId: "-Sn1BCUYqTs" },
  { number: 6, title: "Training Neural Networks", duration: hms(1, 7, 55), youtubeId: "x3W5azRbTlw" },
  { number: 7, title: "Losses and Activations", duration: hms(1, 25, 52), youtubeId: "ZdBWPbC5FqY" },
  { number: 8, title: "Augmentation and Regularization", duration: hms(1, 4, 48), youtubeId: "4peU85-D5yo" },
  { number: 9, title: "Convolutional Neural Networks", duration: hms(1, 7, 56), youtubeId: "BtlSW8TEGUw" },
  { number: 10, title: "Architectures", duration: hms(1, 33, 34), youtubeId: "IJYhqTesEA8" },
  { number: 11, title: "RNNs and Transformers", duration: hms(1, 9, 41), youtubeId: "cAbLwgt5feY" },
  { number: 12, title: "Advanced Topics", duration: hms(1, 56, 32), youtubeId: "DlHU4Ak-zjA" },
];

export const lecture = lectures[OPEN_LECTURE - 1];

export const chapters: Chapter[] = [
  { title: "The image classification task", start: 0 },
  { title: "Nearest neighbours", start: 596 },
  { title: "Learning from data", start: 1350 },
  { title: "Supervised or unsupervised", start: 2221 },
  { title: "Linear regression", start: 2551 },
  { title: "Loss and optimization", start: 3603 },
  { title: "Maximum likelihood", start: 4201 },
  { title: "Logistic regression", start: 5040 },
  { title: "Outlook", start: 5991 },
];

/* Everything below is invented so the professor view has something to show. */

/** Share of students who answered each quiz correctly at the first attempt. */
export const sampleAccuracy: Record<string, number> = {
  "nearest-neighbour": 0.91,
  hyperparameters: 0.84,
  "data-splits": 0.62,
  "supervised-learning": 0.95,
  "linear-regression": 0.79,
  "loss-function": 0.73,
  "maximum-likelihood": 0.41,
  "logistic-regression": 0.66,
  "cross-entropy": 0.48,
  "gradient-descent": 0.88,
};

/** Rewatches per 100 students, one value per 4-minute slice of the lecture. */
export const sampleReplays = [
  4, 3, 5, 11, 14, 9, 12, 24, 28, 13, 8, 15, 19, 14, 22, 31, 27, 45, 62, 58, 49, 33, 41, 52, 37, 9,
];

export const sampleQuestions: Question[] = [
  {
    id: "sample-1",
    conceptId: "maximum-likelihood",
    time: 4600,
    text: "Why are we allowed to take the logarithm here? Doesn't that change where the maximum is?",
    author: "Sample student A",
    resolved: false,
  },
  {
    id: "sample-2",
    conceptId: "data-splits",
    time: 1983,
    text: "If I tune on the validation set many times, don't I end up overfitting to it as well?",
    author: "Sample student B",
    resolved: false,
  },
];

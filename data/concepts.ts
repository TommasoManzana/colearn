import type { Concept, Flag } from "@/lib/types";
import drafts from "./ai-drafts.json";

const T = String.raw;

/** Concepts students see. "ai" ones began as a pipeline draft and were rewritten. */
const published: Omit<Concept, "status" | "flags">[] = [
  {
    id: "nearest-neighbour",
    term: "Nearest neighbours",
    time: 596,
    mentions: [596, 661, 738, 792, 875, 919, 975, 1038, 1315, 1360],
    origin: "staff",
    explanations: {
      simple:
        "To label a new image, find the most similar image you already have a label for and copy its label. Asking several neighbours and taking a vote makes the answer less sensitive to one odd example.",
      standard: T`A nearest neighbour classifier stores the labelled training images and does no learning at all. For a new image it measures the distance to every stored one and returns the label of the closest.

With $k$ nearest neighbours, the $k$ closest images vote and the majority wins. A small $k$ gives jagged decision boundaries that follow every outlier. A larger $k$ smooths them, but if $k$ is the size of the training set, every image gets the most common label.

The cost sits in the wrong place: training is free, while each prediction compares against the whole data set.`,
      advanced: T`Given training pairs $(x_i, y_i)$ and a distance $d$, let $N_k(x)$ be the $k$ training points closest to $x$. The prediction is

$$\hat{y}(x) = \arg\max_c \sum_{i \in N_k(x)} \mathbf{1}[y_i = c]$$

Two common distances between images are

$$d_1(x, x') = \sum_j |x_j - x'_j| \qquad d_2(x, x') = \sqrt{\sum_j (x_j - x'_j)^2}$$

Both compare raw pixels, so shifting an image slightly can move it far away even though its content is the same. This is one reason to learn a representation instead.

The method has no trained parameters. Both $k$ and $d$ are hyperparameters.`,
    },
    quiz: {
      question: "What happens if k equals the size of the whole training set?",
      options: [
        "Every training image is classified correctly",
        "Every image gets the most common label in the training set",
        "Predictions become faster",
        "The decision boundary follows every outlier",
      ],
      correctAnswer: 1,
      why: "With every training point voting, the query no longer matters: the largest class always wins.",
    },
  },
  {
    id: "hyperparameters",
    term: "Hyperparameters",
    time: 1238,
    mentions: [1238, 1242, 1260, 1900, 1909, 1923, 6192],
    origin: "ai",
    explanations: {
      simple:
        "Hyperparameters are the settings you choose before training starts, like how many neighbours get a vote. The model does not learn them from the data; you pick them by trying options.",
      standard: T`Model parameters are found by training. Hyperparameters are choices about the algorithm itself, made from outside.

For nearest neighbours they are the number of neighbours $k$ and the distance function. For a neural network they include the learning rate, the number of layers and the strength of regularization.

You choose them by training with several settings and comparing the results on a validation set. Choosing on the training set would favour whatever memorizes best, and choosing on the test set would spoil your final measurement.`,
      advanced: T`Write the trained parameters for a hyperparameter setting $\lambda$ as

$$\theta^*(\lambda) = \arg\min_\theta L_{\text{train}}(\theta; \lambda)$$

Tuning is then an outer search over $\lambda$:

$$\lambda^* = \arg\min_\lambda L_{\text{val}}(\theta^*(\lambda))$$

Each evaluation of the outer objective needs a full training run, and usually no gradient with respect to $\lambda$ is available. That is why grid search and random search are common. Random search tends to be more efficient when only a few hyperparameters matter, because it tries more distinct values of each.`,
    },
    quiz: {
      question: "Which of these is a hyperparameter?",
      options: [
        "The weights of a linear model",
        "The bias of a linear model",
        "The number of neighbours k",
        "The label of a training image",
      ],
      correctAnswer: 2,
      why: "You set k before running the algorithm. Weights and biases are found by training, and labels are part of the data.",
    },
  },
  {
    id: "data-splits",
    term: "Train, validation and test sets",
    time: 1805,
    mentions: [1674, 1805, 1860, 1926, 1981, 1999, 2053, 2066, 2164],
    origin: "staff",
    explanations: {
      simple:
        "Split your data in three. Learn from the first part, compare options on the second, and touch the third only once at the end to see how good you really are.",
      standard: T`The point of a model is to work on data it has not seen. Holding data back is how you check that.

The **training set** fits the parameters. The **validation set** is for decisions: you look at it, change hyperparameters and try again. The **test set** is used once, after all decisions are made. The lecture uses a 60/20/20 split as an example.

Every time you react to a result, information about that data leaks into your model. That is acceptable for validation, but it makes a test score worthless.`,
      advanced: T`We care about the expected loss on the true distribution $p(x, y)$:

$$R(\theta) = \mathbb{E}_{(x,y) \sim p}\,[\ell(f_\theta(x), y)]$$

The training loss underestimates it, because $\theta$ was chosen to make that loss small. The average loss on an independent test set is an unbiased estimate, as long as no choice depended on that set.

If you pick the best of $m$ models on a validation set, the winner's validation score is itself optimistic, and more so as $m$ grows. The untouched test set corrects for this. With little data, cross-validation reuses the training portion by rotating which part is held out.`,
    },
    quiz: {
      question: "You changed the learning rate after seeing the test score. What is the problem?",
      options: [
        "The test score no longer estimates performance on unseen data",
        "The training set is now too small",
        "The learning rate must never change",
        "There is no problem if the score went up",
      ],
      correctAnswer: 0,
      why: "Once a test result influences a decision, that data has helped to shape the model. Use the validation set for choices like this.",
    },
  },
  {
    id: "supervised-learning",
    term: "Supervised and unsupervised learning",
    time: 2221,
    mentions: [2221, 2243, 2271, 2292, 2388, 2432, 2475, 2544, 2560],
    origin: "staff",
    explanations: {
      simple:
        "Supervised learning studies examples that come with the right answer. Unsupervised learning gets no answers and looks for structure, such as groups of similar items.",
      standard: T`In **supervised learning** each training example has a target: a class label such as "cat", or a number such as a temperature. The model learns to map input to target.

In **unsupervised learning** there are only inputs. The goal is to find structure, for example by clustering similar images. The resulting groups have no names unless somebody assigns them.

**Reinforcement learning** sits apart from both: an agent acts in an environment and learns from rewards. Most of this course is supervised.`,
      advanced: T`Supervised learning is given pairs $(x_i, y_i)$ and models $p(y \mid x)$, or a function $f_\theta(x) \approx y$. A discrete $y$ makes it classification, a continuous $y$ makes it regression.

Unsupervised learning is given only $x_i$ and models $p(x)$ or some structure in it. K-means clustering, for example, minimizes

$$\sum_i \min_k \lVert x_i - \mu_k \rVert^2$$

Self-supervised learning blurs the line by deriving targets from the input itself, such as predicting a hidden part of an image.`,
    },
    quiz: {
      question: "You group customer photos by similarity without any labels. What is this?",
      options: ["Supervised learning", "Unsupervised learning", "Reinforcement learning", "Linear regression"],
      correctAnswer: 1,
      why: "There are no target labels, only structure to discover. Grouping by similarity is clustering.",
    },
  },
  {
    id: "linear-regression",
    term: "Linear regression",
    time: 2755,
    mentions: [2755, 3684, 4207, 4595, 4882, 5024, 5073, 5991],
    origin: "ai",
    explanations: {
      simple:
        "Linear regression draws the straight line that best fits your points, then reads predictions off that line. With several inputs, each one gets a weight that says how much it matters.",
      standard: T`Linear regression predicts a number as a weighted sum of the inputs plus a constant, the bias.

The lecture's example predicts the temperature in a building from the outdoor temperature, humidity, number of people and sun exposure. Each input gets one weight, so with the bias there are five parameters to find. A weight of zero means that input has no effect.

Training means choosing the weights so that predictions lie as close as possible to the measured values. The model is simple, fast and a good baseline to try before anything more complex.`,
      advanced: T`For $d$ input features the model is

$$\hat{y}_i = \theta_0 + \sum_{j=1}^{d} x_{ij}\,\theta_j$$

Adding a column of ones to the data absorbs the bias, giving $\hat{y} = X\theta$. The least squares objective

$$J(\theta) = \lVert X\theta - y \rVert^2$$

is convex. Setting its gradient $2X^\top(X\theta - y)$ to zero gives the normal equations, and if $X^\top X$ is invertible

$$\theta = (X^\top X)^{-1} X^\top y$$

In practice you solve the linear system, for example with a QR decomposition, and avoid forming the inverse.`,
    },
    quiz: {
      question: "A model uses 4 input features and a bias. How many parameters does training have to find?",
      options: ["1", "4", "5", "16"],
      correctAnswer: 2,
      why: "Each of the 4 features has one weight, and the bias adds a fifth parameter.",
    },
  },
  {
    id: "loss-function",
    term: "Loss functions",
    time: 3603,
    mentions: [3131, 3603, 3625, 3657, 3723, 4452, 4939, 5463, 5581, 5734, 5800],
    origin: "staff",
    explanations: {
      simple:
        "A loss function gives one number for how wrong the model is. Training is the search for settings that make that number as small as possible.",
      standard: T`A loss function compares predictions with the true values and returns a single number. Optimization then changes the parameters to lower it. These two steps, measure and improve, come back in every model of the course.

For regression, a common choice is the mean squared error. Squaring makes large mistakes count much more, so a single outlier can pull the whole line towards it. Using absolute differences instead is more robust, but harder to optimize.

You may also hear the names objective, cost or energy function.`,
      advanced: T`Mean squared error averages the squared residuals:

$$J(\theta) = \frac{1}{n}\sum_{i=1}^{n} (\hat{y}_i - y_i)^2$$

The choice of loss decides which summary of the data the model predicts. For a constant prediction $c$, the $L_2$ loss $\sum_i (y_i - c)^2$ is minimized by the mean and the $L_1$ loss $\sum_i |y_i - c|$ by the median. The median barely moves when one value is extreme, which explains the robustness of $L_1$.

The $L_2$ loss is smooth and has a closed-form solution for linear models. The $L_1$ loss is not differentiable at zero and needs an iterative solver.`,
    },
    quiz: {
      question: "Why is an L1 loss less sensitive to outliers than an L2 loss?",
      options: [
        "It ignores every outlier completely",
        "It does not square the error, so large errors dominate less",
        "It uses fewer training samples",
        "It has a closed-form solution",
      ],
      correctAnswer: 1,
      why: "An error of 10 costs 100 under L2 but only 10 under L1, so one bad point pulls much less.",
    },
  },
  {
    id: "maximum-likelihood",
    term: "Maximum likelihood",
    time: 4201,
    mentions: [4201, 4213, 4301, 4382, 4459, 4867, 4906, 4935, 5268, 5447, 5497, 5574, 5670],
    origin: "staff",
    explanations: {
      simple:
        "Of all possible models, pick the one that makes the data you actually observed most probable.",
      standard: T`Maximum likelihood turns training into a probability question: under which parameters was our data most likely to occur?

Assuming the samples are independent and come from the same distribution, the probability of the whole data set is a product with one factor per sample. Products of many small numbers are awkward, so we take the logarithm and get a sum. The logarithm always increases, so the best parameters stay the same.

If you also assume Gaussian noise around a linear model, maximizing the likelihood gives exactly the least squares solution.`,
      advanced: T`For independent, identically distributed samples,

$$\theta_{ML} = \arg\max_\theta \prod_{i=1}^{n} p(y_i \mid x_i, \theta) = \arg\max_\theta \sum_{i=1}^{n} \log p(y_i \mid x_i, \theta)$$

Assume $y_i = x_i\theta + \varepsilon$ with $\varepsilon \sim \mathcal{N}(0, \sigma^2)$. Substituting the Gaussian density,

$$\sum_i \log p(y_i \mid x_i, \theta) = -\frac{n}{2}\log(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_i (y_i - x_i\theta)^2$$

Only the last term depends on $\theta$, so maximizing the likelihood means minimizing the squared error. A different noise assumption gives a different loss: Laplace noise leads to $L_1$.`,
    },
    quiz: {
      question: "Why can we maximize the log-likelihood instead of the likelihood?",
      options: [
        "The logarithm makes every probability positive",
        "The logarithm is increasing, so the maximum is at the same parameters",
        "The logarithm removes the need for independent samples",
        "Both always have the same value",
      ],
      correctAnswer: 1,
      why: "If one likelihood is larger than another, so is its logarithm. The values change, but the best parameters do not.",
    },
  },
  {
    id: "logistic-regression",
    term: "Logistic regression",
    time: 5040,
    mentions: [5040, 5051, 5134, 5233, 5249, 5318, 5410],
    origin: "staff",
    explanations: {
      simple:
        "Take a linear model and squash its output to a number between 0 and 1. You can then read it as the probability that the answer is yes.",
      standard: T`Linear regression can output any number, which is a poor fit for a yes-or-no question. Logistic regression passes the linear output through the **sigmoid**, an S-shaped curve that maps every number into the range 0 to 1.

Very large values end up near 1 and very small ones near 0, so extreme outputs no longer cause trouble. The result is treated as the probability of class 1, and 0.5 is the usual threshold.

Despite its name, it is used for classification. It is also a neural network with one layer, which makes it the bridge to the next lecture.`,
      advanced: T`The model is

$$\hat{y}_i = p(y_i = 1 \mid x_i, \theta) = \sigma(x_i\theta), \qquad \sigma(z) = \frac{1}{1 + e^{-z}}$$

Each label follows a Bernoulli distribution:

$$p(y_i \mid x_i, \theta) = \hat{y}_i^{\,y_i}\,(1 - \hat{y}_i)^{1 - y_i}$$

The decision boundary $\hat{y} = 0.5$ is where $x\theta = 0$, a hyperplane, so the classifier is still linear. The sigmoid's derivative is $\sigma'(z) = \sigma(z)(1 - \sigma(z))$.

Fitting by maximum likelihood gives the binary cross-entropy loss. It is convex in $\theta$ but has no closed-form solution.`,
    },
    quiz: {
      question: "What does the sigmoid do in logistic regression?",
      options: [
        "It removes outliers from the training set",
        "It maps the linear output to a value between 0 and 1",
        "It makes the decision boundary curved",
        "It computes the gradient",
      ],
      correctAnswer: 1,
      why: "The squashed value can be read as a probability. The boundary itself stays a straight line or plane.",
    },
  },
  {
    id: "cross-entropy",
    term: "Binary cross-entropy",
    time: 5457,
    mentions: [5457, 5550, 5613, 5749, 5753],
    origin: "staff",
    explanations: {
      simple:
        "This loss rewards confident right answers and punishes confident wrong ones very heavily. Being unsure costs a little; being sure and wrong costs a lot.",
      standard: T`Binary cross-entropy is the usual loss for yes-or-no predictions. It follows directly from applying maximum likelihood to logistic regression.

If the true label is 1, the loss is $-\log \hat{y}$: close to zero when the model says 1, and growing without limit as it approaches 0. If the label is 0, the same happens in reverse.

Only one of its two terms is active for any sample, because the label switches the other one off. The total loss is the average over all samples.`,
      advanced: T`Taking the negative log of the Bernoulli likelihood and averaging gives

$$J(\theta) = -\frac{1}{n}\sum_{i=1}^{n}\big[\,y_i \log \hat{y}_i + (1 - y_i)\log(1 - \hat{y}_i)\,\big]$$

With $\hat{y}_i = \sigma(x_i\theta)$ the sigmoid's derivative cancels and the gradient is

$$\nabla_\theta J = \frac{1}{n} X^\top(\hat{y} - y)$$

This has the same form as for linear regression. With a squared error, a factor $\sigma'(z)$ would remain and vanish for confident wrong predictions, so learning would stall exactly where it is needed most.`,
    },
    quiz: {
      question: "The true label is 1 and the model predicts 0.01. What is the loss?",
      options: ["Close to 0", "Exactly 1", "Large", "Negative"],
      correctAnswer: 2,
      why: "The loss is −log(0.01) ≈ 4.6. A confident correct prediction such as 0.99 would cost only about 0.01.",
    },
  },
  {
    id: "gradient-descent",
    term: "Gradient descent",
    time: 5869,
    mentions: [5869, 5873, 5881, 5898],
    origin: "ai",
    explanations: {
      simple:
        "Imagine walking downhill in fog: feel which way the ground slopes, take a small step down, and repeat. Gradient descent lowers the loss in the same way.",
      standard: T`Some losses have no formula for the best parameters. Logistic regression is the first example in this course. Gradient descent finds them step by step.

The gradient points in the direction in which the loss increases fastest, so we move the opposite way. The **learning rate** sets the step size: too small and training takes very long, too large and it jumps over the minimum.

Neural networks are trained with variants of this method, which makes it one of the most important ideas of the course.`,
      advanced: T`Starting from an initial $\theta^{(0)}$, repeat

$$\theta^{(t+1)} = \theta^{(t)} - \alpha\,\nabla_\theta J(\theta^{(t)})$$

If $J$ is convex and its gradient is Lipschitz continuous with constant $L$, any fixed step $0 < \alpha \le 1/L$ converges to the minimum value. For a non-convex $J$, such as a neural network's loss, the usual guarantee is only that gradients approach zero.

A full gradient visits every sample. Stochastic gradient descent estimates it from a small batch, which makes each step far cheaper at the price of some noise.`,
    },
    quiz: {
      question: "What does the learning rate control?",
      options: [
        "The direction of each step",
        "The size of each step",
        "The number of parameters",
        "The starting point",
      ],
      correctAnswer: 1,
      why: "The gradient gives the direction. The learning rate scales how far you move along it.",
    },
  },
];

/** Drafts replaced above, or dropped because this lecture does not teach them. */
const REWRITTEN = ["linear-regression", "hyperparameters"];
const DISMISSED = ["machine-learning", "neural-networks", "computational-graphs", "support-vector-machines"];

export const aiDrafts: Concept[] = drafts.map((d) => ({
  ...d,
  origin: "ai",
  flags: d.flags as Flag[],
  status: DISMISSED.includes(d.id) ? "dismissed" : "review",
}));

export const seedConcepts: Concept[] = [
  ...published.map((c): Concept => ({ ...c, status: "published", flags: [] })),
  ...aiDrafts.filter((d) => !REWRITTEN.includes(d.id)),
];

"use client";

import { useId, useState, type ReactNode } from "react";

/* Small hands-on figures, one per published concept. All draw in a 320×170 box. */

const PINE = "var(--color-pine)";
const SOFT = "var(--color-soft)";
const LINE = "var(--color-line)";
const BAD = "var(--color-bad)";
const MARKER = "var(--color-marker)";

function Frame({ label, caption, controls, children, onClick }: {
  label: string;
  caption: ReactNode;
  controls?: ReactNode;
  children: ReactNode;
  onClick?: (x: number, y: number) => void;
}) {
  return (
    <figure className="rounded-xl border border-line bg-page p-3">
      <svg
        viewBox="0 0 320 170"
        role="img"
        aria-label={label}
        className={`w-full ${onClick ? "cursor-crosshair" : ""}`}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          onClick?.(((e.clientX - box.left) / box.width) * 320, ((e.clientY - box.top) / box.height) * 170);
        }}
      >
        {children}
      </svg>
      {controls && <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">{controls}</div>}
      <figcaption className="mt-2 text-sm text-soft" aria-live="polite">{caption}</figcaption>
    </figure>
  );
}

function Range({ label, value, set, min, max, step }: {
  label: string; value: number; set: (v: number) => void; min: number; max: number; step: number;
}) {
  const id = useId();
  return (
    <span className="flex min-w-40 flex-1 items-center gap-2 text-sm">
      <label htmlFor={id} className="shrink-0">{label}</label>
      <input id={id} type="range" className="w-full accent-pine" {...{ value, min, max, step }}
        onChange={(e) => set(Number(e.target.value))} />
    </span>
  );
}

function Toggle({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={() => set(!on)}
      className={`rounded-md border px-2.5 py-1 text-sm ${on ? "border-pine bg-pine text-white" : "border-line bg-surface"}`}>
      {children}
    </button>
  );
}

function curve(f: (x: number) => number, from: number, to: number, px: (x: number) => number, py: (y: number) => number) {
  return Array.from({ length: 101 }, (_, i) => {
    const x = from + ((to - from) * i) / 100;
    return `${i ? "L" : "M"}${px(x).toFixed(1)},${py(f(x)).toFixed(1)}`;
  }).join("");
}

/* Class 0 is drawn as circles and class 1 as squares, so colour is not needed. */
const CLOUD: [number, number, 0 | 1][] = [
  [48, 48, 0], [76, 92, 0], [92, 40, 0], [112, 74, 0], [62, 128, 0], [130, 118, 0], [205, 70, 0],
  [178, 40, 1], [222, 46, 1], [238, 92, 1], [262, 60, 1], [190, 108, 1], [226, 132, 1], [276, 118, 1],
];

function Sample({ x, y, kind, faded, neutral }: { x: number; y: number; kind: 0 | 1; faded?: boolean; neutral?: boolean }) {
  const opacity = faded ? 0.3 : 1;
  if (neutral) return <circle cx={x} cy={y} r={6} fill={SOFT} />;
  return kind === 0
    ? <circle cx={x} cy={y} r={6} fill={PINE} opacity={opacity} />
    : <rect x={x - 5.5} y={y - 5.5} width={11} height={11} fill={BAD} opacity={opacity} />;
}

function NearestNeighbour() {
  const [k, setK] = useState(1);
  const [q, setQ] = useState({ x: 196, y: 82 });
  const near = CLOUD.map((p, i) => ({ i, p, d: Math.hypot(p[0] - q.x, p[1] - q.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k);
  const squares = near.filter((n) => n.p[2] === 1).length;
  return (
    <Frame
      label="Scatter plot of circles and squares with a query point joined to its nearest neighbours"
      onClick={(x, y) => setQ({ x, y })}
      controls={[1, 3, 5].map((n) => <Toggle key={n} on={k === n} set={() => setK(n)}>k = {n}</Toggle>)}
      caption={<>Click the plot to move the star. With k = {k}, {k - squares} circle and {squares} square votes make it a <b className="text-ink">{squares * 2 > k ? "square" : "circle"}</b>.</>}
    >
      {near.map(({ i, p }) => <line key={i} x1={q.x} y1={q.y} x2={p[0]} y2={p[1]} stroke={SOFT} strokeWidth={1.5} />)}
      {CLOUD.map(([x, y, kind], i) => <Sample key={i} x={x} y={y} kind={kind} faded={!near.some((n) => n.i === i)} />)}
      <text x={q.x} y={q.y + 8} textAnchor="middle" fontSize={24} fill={MARKER} stroke="var(--color-ink)" strokeWidth={1}>★</text>
    </Frame>
  );
}

function Hyperparameters() {
  const [k, setK] = useState(2);
  const train = (x: number) => 0.42 * (1 - Math.exp(-(x - 1) / 9));
  const val = (x: number) => 0.2 + 0.0009 * (x - 9) ** 2 + 0.16 * Math.exp(-x / 2);
  const px = (x: number) => 30 + (x / 21) * 280;
  const py = (y: number) => 145 - y * 260;
  return (
    <Frame
      label="Training and validation error for different values of k"
      controls={<Range label={`k = ${k}`} value={k} set={setK} min={1} max={21} step={2} />}
      caption={<>Validation error {(val(k) * 100).toFixed(0)}%, training error {(train(k) * 100).toFixed(0)}%. Training error always favours the smallest k, so it cannot guide the choice. Illustrative curves.</>}
    >
      <path d="M30,10V145H312" fill="none" stroke={LINE} />
      <path d={curve(train, 1, 21, px, py)} fill="none" stroke={SOFT} strokeWidth={2} strokeDasharray="5 4" />
      <path d={curve(val, 1, 21, px, py)} fill="none" stroke={PINE} strokeWidth={2.5} />
      <line x1={px(k)} x2={px(k)} y1={10} y2={145} stroke={MARKER} strokeWidth={3} />
      <circle cx={px(k)} cy={py(val(k))} r={5} fill={PINE} />
      <circle cx={px(k)} cy={py(train(k))} r={4} fill={SOFT} />
      <text x={36} y={24} fontSize={11} fill={PINE}>validation error</text>
      <text x={64} y={138} fontSize={11} fill={SOFT}>training error</text>
      <text x={306} y={161} fontSize={11} fill={SOFT} textAnchor="end">k</text>
    </Frame>
  );
}

function DataSplits() {
  const [stage, setStage] = useState(0);
  const parts = [
    { name: "Train", share: 60, note: "Fit the parameters. Used in every training step." },
    { name: "Validation", share: 20, note: "Compare hyperparameters. Come back as often as you need." },
    { name: "Test", share: 20, note: "Measure once, after every decision has been made." },
  ];
  return (
    <Frame
      label="A data set split into 60 percent training, 20 percent validation and 20 percent test data"
      controls={parts.map((p, i) => <Toggle key={p.name} on={stage === i} set={() => setStage(i)}>{p.name}</Toggle>)}
      caption={parts[stage].note}
    >
      {Array.from({ length: 50 }, (_, i) => {
        const col = i % 10;
        const part = col < 6 ? 0 : col < 8 ? 1 : 2;
        return <rect key={i} x={17 + col * 29 + part * 4} y={14 + Math.floor(i / 10) * 27} width={24} height={22} rx={4}
          fill={part === stage ? PINE : LINE} />;
      })}
      {parts.map((p, i) => <text key={p.name} x={[102, 222, 284][i]} y={163} textAnchor="middle" fontSize={12} fill="var(--color-ink)">{p.share}%</text>)}
    </Frame>
  );
}

function Supervised() {
  const [labels, setLabels] = useState(true);
  return (
    <Frame
      label={labels ? "Points with class labels and a boundary between them" : "The same points without labels, in two groups"}
      controls={<><Toggle on={labels} set={() => setLabels(true)}>With labels</Toggle><Toggle on={!labels} set={() => setLabels(false)}>Without labels</Toggle></>}
      caption={labels ? "Supervised: the shapes are given, and the model learns to separate them." : "Unsupervised: the same points, but only their positions are known. Groups can be found, not named."}
    >
      {labels
        ? <line x1={150} y1={8} x2={166} y2={162} stroke="var(--color-ink)" strokeWidth={2} strokeDasharray="6 4" />
        : <><ellipse cx={90} cy={84} rx={64} ry={66} fill="none" stroke={SOFT} strokeDasharray="4 4" /><ellipse cx={228} cy={86} rx={70} ry={68} fill="none" stroke={SOFT} strokeDasharray="4 4" /></>}
      {CLOUD.filter((p) => p[0] !== 205).map(([x, y, kind], i) => <Sample key={i} x={x} y={y} kind={kind} neutral={!labels} />)}
    </Frame>
  );
}

const PAIRS = [[1, 2.1], [2, 2.6], [3, 4.2], [4, 4.1], [5, 5.6], [6, 5.9], [7, 7.4]];
const lx = (x: number) => 20 + x * 36;
const ly = (y: number) => 158 - y * 16;

function LinearRegression() {
  const [slope, setSlope] = useState(0.2);
  const [bias, setBias] = useState(3);
  const f = (x: number) => bias + slope * x;
  const mse = PAIRS.reduce((sum, [x, y]) => sum + (f(x) - y) ** 2, 0) / PAIRS.length;
  return (
    <Frame
      label="Data points with an adjustable line and the error of each point"
      controls={<><Range label="Slope" value={slope} set={setSlope} min={-0.5} max={1.5} step={0.05} /><Range label="Bias" value={bias} set={setBias} min={0} max={5} step={0.1} /></>}
      caption={<>Mean squared error: <b className="text-ink">{mse.toFixed(2)}</b>. {mse < 0.13 ? "That is about as good as a line gets here." : "Move the sliders to shorten the red lines."}</>}
    >
      <path d="M20,8V158H312" fill="none" stroke={LINE} />
      {PAIRS.map(([x, y]) => <line key={x} x1={lx(x)} x2={lx(x)} y1={ly(y)} y2={ly(f(x))} stroke={BAD} strokeWidth={2} />)}
      <line x1={lx(0)} y1={ly(f(0))} x2={lx(8)} y2={ly(f(8))} stroke={PINE} strokeWidth={3} />
      {PAIRS.map(([x, y]) => <circle key={x} cx={lx(x)} cy={ly(y)} r={5} fill="var(--color-ink)" />)}
    </Frame>
  );
}

function LossFunction() {
  const [outlier, setOutlier] = useState(5);
  const base = [2, 2.5, 3, 3.5];
  const all = [...base, outlier];
  const mean = all.reduce((a, b) => a + b, 0) / all.length;
  const median = [...all].sort((a, b) => a - b)[2];
  const px = (v: number) => 20 + v * 28;
  return (
    <Frame
      label="Five values on a line with their mean and median"
      controls={<Range label="Move the outlier" value={outlier} set={setOutlier} min={4} max={10} step={0.1} />}
      caption={<>The L2 optimum is the mean, now {mean.toFixed(2)}, and follows the outlier. The L1 optimum is the median and stays at {median.toFixed(1)}.</>}
    >
      <line x1={14} x2={310} y1={92} y2={92} stroke={SOFT} />
      {base.map((v) => <circle key={v} cx={px(v)} cy={92} r={6} fill="var(--color-ink)" />)}
      <circle cx={px(outlier)} cy={92} r={8} fill={BAD} />
      <path d={`M${px(mean)},86V40`} stroke={PINE} strokeWidth={3} />
      <text x={px(mean)} y={32} fontSize={12} textAnchor="middle" fill={PINE}>L2: mean</text>
      <path d={`M${px(median)},98V132`} stroke={SOFT} strokeWidth={3} />
      <text x={px(median)} y={148} fontSize={12} textAnchor="middle" fill={SOFT}>L1: median</text>
    </Frame>
  );
}

function MaximumLikelihood() {
  const [mu, setMu] = useState(2);
  const data = [4.2, 4.8, 5.1, 5.7, 6.2];
  const pdf = (x: number) => Math.exp(-((x - mu) ** 2) / 2) / Math.sqrt(2 * Math.PI);
  const ll = data.reduce((sum, x) => sum + Math.log(pdf(x)), 0);
  const px = (x: number) => 10 + x * 30;
  const py = (y: number) => 145 - y * 300;
  return (
    <Frame
      label="A bell curve that can be moved over five observations"
      controls={<Range label="Mean" value={mu} set={setMu} min={1} max={9} step={0.1} />}
      caption={<>Log-likelihood: <b className="text-ink">{ll.toFixed(1)}</b>. {Math.abs(mu - 5.2) < 0.11 ? "The highest possible value. This mean is the average of the data." : "Slide the curve to where the data is most probable."}</>}
    >
      <line x1={10} x2={310} y1={145} y2={145} stroke={SOFT} />
      <path d={curve(pdf, 0, 10, px, py)} fill="none" stroke={PINE} strokeWidth={3} />
      {data.map((x) => <g key={x}><line x1={px(x)} x2={px(x)} y1={145} y2={py(pdf(x))} stroke={MARKER} strokeWidth={3} /><circle cx={px(x)} cy={145} r={5} fill="var(--color-ink)" /></g>)}
    </Frame>
  );
}

function LogisticRegression() {
  const [z, setZ] = useState(1.5);
  const s = (v: number) => 1 / (1 + Math.exp(-v));
  const px = (v: number) => 160 + v * 24;
  const py = (y: number) => 145 - y * 125;
  return (
    <Frame
      label="The S-shaped sigmoid curve with an adjustable input"
      controls={<Range label="Linear output" value={z} set={setZ} min={-6} max={6} step={0.1} />}
      caption={<>An output of {z.toFixed(1)} becomes a probability of <b className="text-ink">{s(z).toFixed(2)}</b>, so the answer is {s(z) >= 0.5 ? "class 1" : "class 0"}.</>}
    >
      <line x1={16} x2={304} y1={145} y2={145} stroke={LINE} />
      <line x1={16} x2={304} y1={20} y2={20} stroke={LINE} />
      <line x1={16} x2={304} y1={py(0.5)} y2={py(0.5)} stroke={LINE} strokeDasharray="4 4" />
      <text x={16} y={15} fontSize={11} fill={SOFT}>1</text><text x={16} y={160} fontSize={11} fill={SOFT}>0</text>
      <path d={curve(s, -6, 6, px, py)} fill="none" stroke={PINE} strokeWidth={3} />
      <line x1={px(z)} x2={px(z)} y1={145} y2={py(s(z))} stroke={MARKER} strokeWidth={3} />
      <circle cx={px(z)} cy={py(s(z))} r={6} fill="var(--color-ink)" />
    </Frame>
  );
}

function CrossEntropy() {
  const [p, setP] = useState(0.3);
  const [one, setOne] = useState(true);
  const loss = (v: number) => -Math.log(one ? v : 1 - v);
  const px = (v: number) => 20 + v * 285;
  const py = (y: number) => 145 - Math.min(y, 4.7) * 28;
  return (
    <Frame
      label="Cross-entropy loss as a function of the predicted probability"
      controls={<><Toggle on={one} set={() => setOne(true)}>Label 1</Toggle><Toggle on={!one} set={() => setOne(false)}>Label 0</Toggle><Range label="Prediction" value={p} set={setP} min={0.01} max={0.99} step={0.01} /></>}
      caption={<>Predicting {p.toFixed(2)} when the label is {one ? 1 : 0} costs <b className="text-ink">{loss(p).toFixed(2)}</b>.</>}
    >
      <path d="M20,10V145H306" fill="none" stroke={LINE} />
      <path d={curve(loss, 0.01, 0.99, px, py)} fill="none" stroke={PINE} strokeWidth={3} />
      <line x1={px(p)} x2={px(p)} y1={145} y2={py(loss(p))} stroke={MARKER} strokeWidth={3} />
      <circle cx={px(p)} cy={py(loss(p))} r={6} fill="var(--color-ink)" />
      <text x={20} y={161} fontSize={11} fill={SOFT}>0</text><text x={300} y={161} fontSize={11} fill={SOFT}>1</text>
    </Frame>
  );
}

function GradientDescent() {
  const [rate, setRate] = useState(0.2);
  const [path, setPath] = useState([-3.4]);
  const f = (x: number) => x * x;
  const px = (x: number) => 160 + x * 36;
  const py = (y: number) => 150 - y * 8.5;
  const x = path[path.length - 1];
  const diverged = Math.abs(x) > 4;
  return (
    <Frame
      label="Steps of gradient descent on a parabola"
      controls={<>
        <Range label={`Learning rate ${rate.toFixed(2)}`} value={rate} set={(v) => { setRate(v); setPath([-3.4]); }} min={0.02} max={1.1} step={0.02} />
        <button type="button" className="rounded-md bg-pine px-2.5 py-1 text-sm text-white disabled:opacity-50" disabled={diverged || path.length > 30}
          onClick={() => setPath([...path, x - rate * 2 * x])}>Take a step</button>
        <button type="button" className="rounded-md border border-line bg-surface px-2.5 py-1 text-sm" onClick={() => setPath([-3.4])}>Restart</button>
      </>}
      caption={diverged ? "It diverged: every step overshoots further than the last." : <>Step {path.length - 1}, loss <b className="text-ink">{f(x).toFixed(3)}</b>. Try a rate below 0.1, then one above 1.</>}
    >
      <path d={curve(f, -4, 4, px, py)} fill="none" stroke={LINE} strokeWidth={3} />
      <polyline points={path.map((v) => `${px(v)},${py(f(v))}`).join(" ")} fill="none" stroke={PINE} strokeWidth={1.5} />
      {path.map((v, i) => <circle key={i} cx={px(v)} cy={py(f(v))} r={i === path.length - 1 ? 7 : 4} fill={i === path.length - 1 ? MARKER : PINE} stroke="var(--color-ink)" strokeWidth={i === path.length - 1 ? 1.5 : 0} />)}
    </Frame>
  );
}

const FIGURES: Record<string, () => ReactNode> = {
  "nearest-neighbour": NearestNeighbour,
  hyperparameters: Hyperparameters,
  "data-splits": DataSplits,
  "supervised-learning": Supervised,
  "linear-regression": LinearRegression,
  "loss-function": LossFunction,
  "maximum-likelihood": MaximumLikelihood,
  "logistic-regression": LogisticRegression,
  "cross-entropy": CrossEntropy,
  "gradient-descent": GradientDescent,
};

export function ConceptFigure({ id }: { id: string }) {
  const Figure = FIGURES[id];
  return Figure ? <Figure /> : null;
}

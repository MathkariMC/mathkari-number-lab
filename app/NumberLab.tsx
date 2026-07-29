"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Skill = "squares" | "cubes" | "powers" | "primes" | "divisibility";
type Choice = Skill | "mixed";
type Question = {
  id: string;
  skill: Skill;
  kicker: string;
  prompt: string;
  answer: string;
  options?: string[];
  explanation: string;
};

const skills: Array<{
  id: Skill;
  name: string;
  range: string;
  example: string;
  mark: string;
}> = [
  { id: "squares", name: "Squares", range: "1² to 20²", example: "14² = 196", mark: "x²" },
  { id: "cubes", name: "Cubes", range: "1³ to 10³", example: "6³ = 216", mark: "x³" },
  { id: "powers", name: "Powers of 2", range: "2¹ to 2¹²", example: "2⁸ = 256", mark: "2ⁿ" },
  { id: "primes", name: "Primes", range: "Up to 100", example: "97 is prime", mark: "P" },
  { id: "divisibility", name: "Divisibility", range: "Tests 1 to 10", example: "Fast number checks", mark: "÷" },
];

const names: Record<Skill, string> = {
  squares: "Square numbers",
  cubes: "Cube numbers",
  powers: "Powers of 2",
  primes: "Prime numbers",
  divisibility: "Divisibility",
};

const rules: Record<number, string> = {
  1: "Every whole number passes.",
  2: "The last digit is even.",
  3: "The digits add to a multiple of 3.",
  4: "The last two digits are divisible by 4.",
  5: "The last digit is 0 or 5.",
  6: "It passes both the 2 and 3 tests.",
  7: "Double the last digit and subtract it from the rest.",
  8: "The last three digits are divisible by 8.",
  9: "The digits add to a multiple of 9.",
  10: "The last digit is 0.",
};

function isPrime(value: number) {
  if (value < 2 || !Number.isInteger(value)) return false;
  for (let factor = 2; factor <= Math.sqrt(value); factor += 1) {
    if (value % factor === 0) return false;
  }
  return true;
}

function random(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function superscript(value: number) {
  const digits: Record<string, string> = {
    "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
    "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  };
  return String(value).split("").map((digit) => digits[digit]).join("");
}

function makeQuestion(skill: Skill): Question {
  const id = `${skill}-${Date.now()}-${Math.random()}`;

  if (skill === "squares") {
    const base = random(1, 20);
    return {
      id, skill, kicker: "Square it", prompt: `What is ${base}²?`,
      answer: String(base ** 2),
      explanation: `${base} × ${base} = ${base ** 2}.`,
    };
  }

  if (skill === "cubes") {
    const base = random(1, 10);
    return {
      id, skill, kicker: "Cube it", prompt: `What is ${base}³?`,
      answer: String(base ** 3),
      explanation: `${base} × ${base} × ${base} = ${base ** 3}.`,
    };
  }

  if (skill === "powers") {
    const exponent = random(1, 12);
    return {
      id, skill, kicker: "Double up", prompt: `What is 2${superscript(exponent)}?`,
      answer: String(2 ** exponent),
      explanation: `Start at 1 and double ${exponent} time${exponent === 1 ? "" : "s"} to get ${2 ** exponent}.`,
    };
  }

  if (skill === "primes") {
    const value = random(2, 100);
    const prime = isPrime(value);
    return {
      id, skill, kicker: "Prime or composite?", prompt: `Is ${value} a prime number?`,
      answer: prime ? "Prime" : "Not prime",
      options: ["Prime", "Not prime"],
      explanation: prime
        ? `${value} has exactly two factors: 1 and ${value}.`
        : `${value} has more than two factors, so it is composite.`,
    };
  }

  const divisor = random(1, 10);
  const divisible = divisor === 1 || Math.random() > 0.5;
  let value = divisor * random(4, 99);
  if (!divisible) {
    do value += 1;
    while (value % divisor === 0);
  }
  return {
    id, skill, kicker: `Divisibility test for ${divisor}`,
    prompt: `Is ${value} divisible by ${divisor}?`,
    answer: value % divisor === 0 ? "Yes" : "No",
    options: ["Yes", "No"],
    explanation: `${rules[divisor]} ${value} is ${value % divisor === 0 ? "" : "not "}divisible by ${divisor}.`,
  };
}

function makeRound(choice: Choice) {
  if (choice !== "mixed") return Array.from({ length: 10 }, () => makeQuestion(choice));
  const order: Skill[] = [
    "squares", "cubes", "powers", "primes", "divisibility",
    "squares", "cubes", "powers", "primes", "divisibility",
  ];
  return order.map(makeQuestion);
}

const primes = Array.from({ length: 99 }, (_, index) => index + 2).filter(isPrime);

export default function NumberLab() {
  const [choice, setChoice] = useState<Choice>("mixed");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const question = questions[index];
  const finished = questions.length > 0 && index >= questions.length;
  const progress = questions.length ? Math.min(100, ((index + (checked ? 1 : 0)) / 10) * 100) : 0;
  const choiceName = choice === "mixed" ? "Mixed challenge" : names[choice];

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("number-lab-best") || 0);
    setBest(saved);
  }, []);

  useEffect(() => {
    if (question && !checked && !question.options) input.current?.focus();
  }, [question, checked]);

  const sessionMessage = useMemo(() => {
    if (score >= 9) return "Number master!";
    if (score >= 7) return "Strong work!";
    if (score >= 5) return "Good progress!";
    return "Keep building!";
  }, [score]);

  function selectSkill(next: Choice) {
    setChoice(next);
    setQuestions([]);
    setIndex(0);
    requestAnimationFrame(() => {
      document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  function start() {
    setQuestions(makeRound(choice));
    setIndex(0);
    setAnswer("");
    setChecked(false);
    setCorrect(false);
    setScore(0);
    setStreak(0);
  }

  function mark(value: string) {
    if (checked || !question || !value.trim()) return;
    const isCorrect = value.trim().toLowerCase().replaceAll(",", "") ===
      question.answer.toLowerCase().replaceAll(",", "");
    setAnswer(value);
    setCorrect(isCorrect);
    setChecked(true);
    setScore((current) => current + (isCorrect ? 1 : 0));
    setStreak((current) => isCorrect ? current + 1 : 0);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    mark(answer);
  }

  function next() {
    const nextIndex = index + 1;
    if (nextIndex === 10) {
      const nextBest = Math.max(best, score);
      setBest(nextBest);
      window.localStorage.setItem("number-lab-best", String(nextBest));
    }
    setIndex(nextIndex);
    setAnswer("");
    setChecked(false);
    setCorrect(false);
  }

  return (
    <main>
      <section className="hero">
        <div className="grid-wash" aria-hidden="true" />
        <span className="shape shape-one" aria-hidden="true" />
        <span className="shape shape-two" aria-hidden="true" />
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <div className="eyebrow"><span>✦</span> Five number skills. One sharp mind.</div>
            <h1>Build your <em>number power.</em></h1>
            <p>Learn the patterns, practise one skill at a time, or take a ten-question mixed challenge with instant feedback.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => selectSkill("mixed")}>Start mixed challenge <span>→</span></button>
              <a className="secondary" href="#facts">Open the fact bank</a>
            </div>
          </div>
          <aside className="mission">
            <span className="mission-mark">10</span>
            <p className="label">Today&apos;s mission</p>
            <h2>Ten questions. Ready?</h2>
            <div className="mission-stats">
              <div><strong>5</strong><span>Skills</span></div>
              <div><strong>10</strong><span>Questions</span></div>
              <div><strong>{best}/10</strong><span>Best</span></div>
            </div>
            <p className="mission-note"><span>⚡</span> No timer. Think carefully, then try to beat your best.</p>
          </aside>
        </div>
      </section>

      <section className="wrap topics-section">
        <div className="section-heading">
          <div><p className="label gold">Choose a focus</p><h2>What do you want to sharpen?</h2></div>
          <p>Pick one topic for focused recall, or combine all five in the mixed challenge.</p>
        </div>
        <div className="topic-grid">
          {skills.map((skill, skillIndex) => (
            <button
              key={skill.id}
              className={`topic topic-${skillIndex + 1} ${choice === skill.id ? "active" : ""}`}
              onClick={() => selectSkill(skill.id)}
              aria-pressed={choice === skill.id}
            >
              <span className="topic-index">0{skillIndex + 1}</span>
              <span className="topic-mark">{skill.mark}</span>
              <strong>{skill.name}</strong>
              <small>{skill.range}</small>
              <span className="topic-example">{skill.example} <b>›</b></span>
            </button>
          ))}
        </div>

        <section id="practice" className="practice">
          {!question && !finished && (
            <div className="ready">
              <div className="ready-main">
                <p className="label gold">Practice zone</p>
                <h2>{choiceName}</h2>
                <p>{choice === "mixed"
                  ? "Two questions from every skill. A clear way to see what is secure and what needs another look."
                  : `Ten focused ${names[choice].toLowerCase()} questions, with an explanation after every answer.`}</p>
                <button className="primary" onClick={start}>Start 10 questions <span>→</span></button>
              </div>
              <aside className="ready-side">
                <span className="bolt">⚡</span>
                <p className="label">Session format</p>
                <ul>
                  {["10 questions", "Instant explanations", "No time pressure", "Best score saved"].map((item) =>
                    <li key={item}><span>✓</span>{item}</li>
                  )}
                </ul>
              </aside>
            </div>
          )}

          {question && (
            <>
              <div className="progress"><span style={{ width: `${progress}%` }} /></div>
              <div className="quiz">
                <div className="quiz-main">
                  <div className="quiz-meta">
                    <div><p className="label gold">Question {index + 1} of 10</p><strong>{names[question.skill]}</strong></div>
                    <div className="score-line"><span>✓ {score}</span><span>🔥 {streak}</span></div>
                  </div>
                  <div className="question">
                    <p className="label">{question.kicker}</p>
                    <h2>{question.prompt}</h2>
                    {question.options ? (
                      <div className="options">
                        {question.options.map((option) => (
                          <button
                            key={option}
                            onClick={() => mark(option)}
                            disabled={checked}
                            className={
                              checked && option === question.answer ? "right" :
                              checked && option === answer ? "wrong" : ""
                            }
                          >{option}</button>
                        ))}
                      </div>
                    ) : (
                      <form onSubmit={submit} className="answer-form">
                        <label htmlFor="answer">Your answer</label>
                        <input
                          ref={input}
                          id="answer"
                          inputMode="numeric"
                          placeholder="Type your answer"
                          value={answer}
                          onChange={(event) => setAnswer(event.target.value)}
                          disabled={checked}
                        />
                        {!checked && <button className="primary" disabled={!answer.trim()}>Check</button>}
                      </form>
                    )}
                    {checked && (
                      <div className={`feedback ${correct ? "correct" : "incorrect"}`} role="status" aria-live="polite">
                        <strong>{correct ? "✓ Spot on!" : `× The answer is ${question.answer}.`}</strong>
                        <p>{question.explanation}</p>
                        <button className="primary" onClick={next}>{index === 9 ? "See my score" : "Next question"} →</button>
                      </div>
                    )}
                  </div>
                </div>
                <aside className="round-map">
                  <p className="label">Round map</p>
                  <div>{questions.map((item, itemIndex) => (
                    <span key={item.id} className={itemIndex < index || (itemIndex === index && checked) ? "done" : itemIndex === index ? "current" : ""}>
                      {itemIndex + 1}
                    </span>
                  ))}</div>
                  <p className="tip"><b>Take your time.</b> Recall the pattern before you calculate. Speed comes after accuracy.</p>
                </aside>
              </div>
            </>
          )}

          {finished && (
            <div className="results">
              <div className="result-score"><span>★</span><p className="label">Round complete</p><h2>{sessionMessage}</h2><strong>{score}<small>/10</small></strong></div>
              <div className="result-actions">
                <p className="label gold">Your result</p>
                <h2>{score >= 8 ? "Brilliant recall." : "Every round builds fluency."}</h2>
                <p>{score >= 8 ? "Your number facts are looking secure. Try another mixed round to keep them sharp." : "Use the fact bank below, then come back for another go."}</p>
                <div><button className="primary" onClick={start}>↻ Try again</button><button className="secondary" onClick={() => { setQuestions([]); setIndex(0); }}>Choose a skill</button></div>
              </div>
            </div>
          )}
        </section>

        <section id="facts" className="facts">
          <div className="section-heading">
            <div><p className="label gold">Fact bank</p><h2>Learn the patterns before you test them.</h2></div>
            <p>Cover an answer, say it aloud, then check. Active recall makes number facts stick.</p>
          </div>
          <div className="fact-grid">
            <Fact title="Square numbers" subtitle="A number multiplied by itself." number="01">
              <FactList items={Array.from({ length: 20 }, (_, i) => `${i + 1}² = ${(i + 1) ** 2}`)} />
            </Fact>
            <Fact title="Cube numbers" subtitle="A number multiplied by itself twice." number="02">
              <FactList items={Array.from({ length: 10 }, (_, i) => `${i + 1}³ = ${(i + 1) ** 3}`)} />
            </Fact>
            <Fact title="Powers of 2" subtitle="Each answer is double the one before." number="03">
              <FactList items={Array.from({ length: 12 }, (_, i) => `2${superscript(i + 1)} = ${2 ** (i + 1)}`)} />
            </Fact>
            <Fact title="Prime numbers to 100" subtitle="Exactly two factors: 1 and itself." number="04">
              <div className="prime-list">{primes.map((prime) => <span key={prime}>{prime}</span>)}</div>
            </Fact>
            <div className="wide-fact">
              <Fact title="Divisibility tests" subtitle="Fast checks without doing the full division." number="05">
                <div className="rules">{Object.entries(rules).map(([divisor, rule]) => <div key={divisor}><span>{divisor}</span><p>{rule}</p></div>)}</div>
              </Fact>
            </div>
          </div>
        </section>
      </section>
      <footer><div className="wrap"><strong>Number Lab</strong><span>Maths practice that makes patterns stick.</span></div></footer>
    </main>
  );
}

function Fact({ title, subtitle, number, children }: { title: string; subtitle: string; number: string; children: React.ReactNode }) {
  return <article className="fact"><header><span>{number}</span><div><h3>{title}</h3><p>{subtitle}</p></div></header>{children}</article>;
}

function FactList({ items }: { items: string[] }) {
  return <div className="fact-list">{items.map((item) => <span key={item}>{item}</span>)}</div>;
}

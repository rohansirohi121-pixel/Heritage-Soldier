import React, { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  function loadQuiz() {
    setLoading(true);
    setCurrent(0);
    setScore(0);
    setFinished(false);
    setSelected(null);
    api.quiz()
      .then((d) => setQuestions(d.questions))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadQuiz(); }, []);

  function handleAnswer(opt) {
    if (selected) return;
    setSelected(opt);
    if (opt === questions[current].answer) setScore((s) => s + 1);
  }

  function next() {
    if (current + 1 < questions.length) {
      setCurrent((c) => c + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  if (loading) return <div className="container page"><div className="emptyState">Preparing your quiz…</div></div>;
  if (!questions.length) return <div className="container page"><div className="emptyState">No quiz available right now.</div></div>;

  if (finished) {
    return (
      <div className="container page quizPage">
        <div className="quizResult">
          <div className="eyebrow">Quiz Complete</div>
          <h1>{score} / {questions.length}</h1>
          <p>{scoreMessage(score, questions.length)}</p>
          <button className="btn btn--primary" onClick={loadQuiz}>Try Again →</button>
        </div>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="container page quizPage">
      <div className="pageHead">
        <div className="eyebrow">Test Your Knowledge</div>
        <h1>National Knowledge Quiz</h1>
      </div>

      <div className="quizCard">
        <div className="quizCard__progress">
          Question {current + 1} of {questions.length}
        </div>
        <h2 className="quizCard__question">{q.question}</h2>

        <div className="quizOptions">
          {q.options.map((opt) => {
            let cls = "quizOption";
            if (selected) {
              if (opt === q.answer) cls += " is-correct";
              else if (opt === selected) cls += " is-wrong";
            }
            return (
              <button key={opt} className={cls} onClick={() => handleAnswer(opt)}>
                {opt}
              </button>
            );
          })}
        </div>

        {selected && (
          <button className="btn btn--primary" onClick={next} style={{ marginTop: 20 }}>
            {current + 1 < questions.length ? "Next Question →" : "See Results →"}
          </button>
        )}
      </div>
    </div>
  );
}

function scoreMessage(score, total) {
  const pct = score / total;
  if (pct === 1) return "Perfect score. The nation salutes your memory.";
  if (pct >= 0.7) return "Strong showing — you know your history well.";
  if (pct >= 0.4) return "A good start. The archive has more to teach you.";
  return "Every great scholar starts somewhere. Try again.";
}

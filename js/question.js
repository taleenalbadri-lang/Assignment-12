export default class Question {
  constructor(quiz, container, onQuizEnd) {
    Object.assign(this, { quiz, container, onQuizEnd });
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    this.answered = false;
    this.timeRemaining = 15;

    this.question = this.decode(this.questionData.question);
    this.correctAnswer = this.decode(this.questionData.correct_answer);
    this.allAnswers = this.shuffle([
      ...this.questionData.incorrect_answers.map((a) => this.decode(a)),
      this.correctAnswer,
    ]);

    this.display();
  }

  decode(html) {
    return new DOMParser().parseFromString(html, "text/html").documentElement
      .textContent;
  }

  shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
  }

  playSound(type) {
    const audio = new Audio(
      `sounds/${
        type === "correct"
          ? "success_bell-6776.mp3"
          : type === "wrong"
          ? "wronganswer-37702.mp3"
          : "wp0q7fczqzt-tick-sfx-4.mp3"
      }`
    );
    audio.volume = 0.5;
    audio.play().catch(() => {});
  }

  display() {
    const progress = Math.round(
      ((this.index + 1) / this.quiz.numberOfQuestions) * 100
    );
    this.container.innerHTML = `
      <div class="game-card question-card animate__animated animate__fadeInRight">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span><i class="fa-solid fa-bolt"></i> Progress</span>
            <span>Question ${this.index + 1}/${
      this.quiz.numberOfQuestions
    }</span>
          </div>
          <div class="xp-bar"><div class="xp-bar-fill" style="width: ${progress}%"></div></div>
        </div>
        <div class="stats-row">
          ${this.createBadge(
            "bookmark",
            this.decode(this.questionData.category),
            "category"
          )}
          ${this.createBadge(
            "face-smile",
            this.questionData.difficulty,
            `difficulty ${this.questionData.difficulty.toLowerCase()}`
          )}
          <div class="stat-badge timer" id="timerBadge"><i class="fa-solid fa-stopwatch"></i> <span id="timeDisplay">15</span>s</div>
          ${this.createBadge(
            "gamepad",
            `${this.index + 1}/${this.quiz.numberOfQuestions}`,
            "counter"
          )}
        </div>
        <h2 class="question-text">${this.question}</h2>
        <div class="answers-grid">
          ${this.allAnswers
            .map(
              (ans, i) => `
            <button class="answer-btn" data-answer="${ans}">
              <span class="answer-key">${
                i + 1
              }</span><span class="answer-text">${ans}</span>
            </button>`
            )
            .join("")}
        </div>
        <p class="keyboard-hint"><i class="fa-regular fa-keyboard"></i> Press 1-${
          this.allAnswers.length
        } to select</p>

        <div class="score-panel">
           <div class="score-item">
           <div class="score-item-label">Score</div>
           <div class="score-item-value" id="currentScoreDisplay">${
             this.quiz.score
           }</div>
          </div>
        </div>
     
      </div>`;
    this.setupEvents();
    this.startTimer();
  }

  createBadge(icon, text, cls) {
    return `<div class="stat-badge ${cls}"><i class="fa-solid fa-${icon}"></i> <span>${text}</span></div>`;
  }

  setupEvents() {
    const btns = document.querySelectorAll(".answer-btn");
    btns.forEach((btn) => (btn.onclick = () => this.handleAnswer(btn)));

    this._handler = (e) => {
      const idx = parseInt(e.key) - 1;
      if (idx >= 0 && idx < this.allAnswers.length)
        this.handleAnswer(btns[idx]);
    };
    document.addEventListener("keyup", this._handler);
  }

  startTimer() {
    const display = document.getElementById("timeDisplay");
    const badge = document.getElementById("timerBadge");
    this.timerInterval = setInterval(() => {
      if (--this.timeRemaining <= 0) return this.end(null, true);
      if (display) display.innerText = this.timeRemaining;
      if (this.timeRemaining <= 5) {
        badge?.classList.add("warning");
        this.playSound("tick");
      }
    }, 1000);
  }

  handleAnswer(btn) {
    if (this.answered) return;
    this.answered = true;
    clearInterval(this.timerInterval);
    document.removeEventListener("keyup", this._handler);

    const isCorrect = btn?.getAttribute("data-answer") === this.correctAnswer;
    if (isCorrect) {
      btn.classList.add("correct");
      this.quiz.incrementScore();
      document.getElementById("currentScoreDisplay").innerText =
        this.quiz.score;
    } else if (btn) {
      btn.classList.add("wrong");
    }

    this.playSound(isCorrect ? "correct" : "wrong");
    this.revealCorrect();
    if (!isCorrect)
      this.container
        .querySelector(".question-card")
        .classList.add("animate__shakeX");

    setTimeout(() => this.next(), 2000);
  }

  end(btn, isTimeUp) {
    if (isTimeUp) {
      this.handleAnswer(null);
      const msg = document.createElement("div");
      msg.className = "time-up-message animate__animated animate__shakeX";
      msg.innerHTML = `<i class="fa-solid fa-clock"></i> TIME'S UP!`;
      this.container
        .querySelector(".question-card")
        .insertBefore(msg, this.container.querySelector(".score-panel"));
    }
  }

  revealCorrect() {
    document.querySelectorAll(".answer-btn").forEach((b) => {
      if (b.getAttribute("data-answer") === this.correctAnswer)
        b.classList.add("correct-reveal");
      b.classList.add("disabled");
    });
  }

  next() {
    const card = this.container.querySelector(".question-card");
    card?.classList.add("animate__fadeOutLeft");
    setTimeout(() => {
      if (this.quiz.nextQuestion())
        new Question(this.quiz, this.container, this.onQuizEnd);
      else this.container.innerHTML = this.quiz.endQuiz();
    }, 500);
  }
}

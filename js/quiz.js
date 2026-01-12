export default class Quiz {
  constructor(category, difficulty, num, playerName) {
    Object.assign(this, {
      category,
      difficulty,
      playerName: playerName || "Player",
      numberOfQuestions: parseInt(num),
      score: 0,
      currentQuestionIndex: 0,
      questions: [],
    });
  }

  async getQuestions() {
    const params = new URLSearchParams({
      amount: this.numberOfQuestions,
      difficulty: this.difficulty,
    });
    if (this.category) params.append("category", this.category);

    const res = await fetch(`https://opentdb.com/api.php?${params}`);
    const data = await res.json();

    if (data.response_code !== 0) throw new Error("No questions found.");
    return (this.questions = data.results);
  }

  incrementScore() {
    this.score++;
  }

  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex];
  }

  nextQuestion() {
    return ++this.currentQuestionIndex < this.questions.length;
  }

  getScorePercentage() {
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }

  manageHighScores() {
    const scores = JSON.parse(localStorage.getItem("quizHighScores") || "[]");
    const percentage = this.getScorePercentage();
    const isNewHigh =
      scores.length < 10 || percentage > scores[scores.length - 1]?.percentage;

    if (isNewHigh) {
      scores.push({
        name: this.playerName,
        percentage,
        date: new Date().toLocaleDateString(),
      });
      const topScores = scores
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 10);
      localStorage.setItem("quizHighScores", JSON.stringify(topScores));
    }
    return {
      isNewHigh,
      topScores: JSON.parse(localStorage.getItem("quizHighScores")),
    };
  }

  endQuiz() {
    const { isNewHigh, topScores } = this.manageHighScores();
    const medals = ["gold", "silver", "bronze"];

    return `
      <div class="game-card results-card animate__animated animate__zoomIn">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${
      this.numberOfQuestions
    }</p>
        <p class="results-percentage">${this.getScorePercentage()}% Accuracy</p>
        
        ${
          isNewHigh
            ? `<div class="new-record-badge"><i class="fa-solid fa-star"></i> New High Score!</div>`
            : ""
        }
        
        <div class="leaderboard">
          <h4 class="leaderboard-title"><i class="fa-solid fa-trophy"></i> Leaderboard</h4>
          <ul class="leaderboard-list">
            ${topScores
              .map(
                (s, i) => `
              <li class="leaderboard-item ${medals[i] || ""}">
                <span class="leaderboard-rank">#${i + 1}</span>
                <span class="leaderboard-name">${s.name}</span>
                <span class="leaderboard-score">${s.percentage}%</span>
              </li>`
              )
              .join("")}
          </ul>
        </div>
        <div class="action-buttons">
          <button class="btn-restart" onclick="location.reload()"><i class="fa-solid fa-rotate-right"></i> Play Again</button>
        </div>
      </div>`;
  }
}

import Quiz from "./quiz.js";
import Question from "./question.js";

const quizOptionsForm = document.getElementById("quizOptions");
const playerNameInput = document.getElementById("playerName");
const categoryInput = document.getElementById("categoryMenu");
const difficultyOptions = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const startQuizBtn = document.getElementById("startQuiz");
const questionsContainer = document.getElementById("questionsContainer");

let currentQuiz = null;

function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

function hideLoading() {
  const loader = document.querySelector(".loading-overlay");
  if (loader) loader.remove();
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn" id="retryBtn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;
  document.getElementById("retryBtn").addEventListener("click", resetToStart);
}

function validateForm() {
  const num = parseInt(questionsNumber.value);
  if (!num) {
    return { isValid: false, error: "Please enter the number of questions." };
  }
  if (num < 1 || num > 50) {
    return { isValid: false, error: "Please enter a number between 1 and 50." };
  }
  return { isValid: true, error: null };
}

function showFormError(message) {
  const existingError = document.querySelector(".form-error");
  if (existingError) existingError.remove();

  const errorDiv = document.createElement("div");
  errorDiv.className = "form-error animate__animated animate__fadeIn";
  errorDiv.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;

  startQuizBtn.before(errorDiv);

  setTimeout(() => {
    errorDiv.classList.replace("animate__fadeIn", "animate__fadeOut");
    setTimeout(() => errorDiv.remove(), 500);
  }, 3000);
}

function resetToStart() {
  questionsContainer.innerHTML = "";
  quizOptionsForm.reset();
  quizOptionsForm.style.display = "block";
  currentQuiz = null;
}

async function startQuiz() {
  const validation = validateForm();
  if (!validation.isValid) {
    showFormError(validation.error);
    return;
  }

  const playerName = playerNameInput.value || "Player";
  const category = categoryInput.value;
  const difficulty = difficultyOptions.value;
  const numberOfQuestions = questionsNumber.value;

  currentQuiz = new Quiz(category, difficulty, numberOfQuestions, playerName);

  quizOptionsForm.style.display = "none";
  showLoading();

  try {
    const questions = await currentQuiz.getQuestions();
    hideLoading();

    if (!questions || questions.length === 0) {
      showError("No questions found for these settings. Please try again.");
      return;
    }

    new Question(currentQuiz, questionsContainer);
  } catch (error) {
    hideLoading();
    showError("Failed to connect to the server. Check your internet.");
    console.error(error);
  }
}

startQuizBtn.addEventListener("click", startQuiz);

questionsNumber.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    startQuiz();
  }
});

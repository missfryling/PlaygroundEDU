
// ==========================================
// PLAYGROUND EDU — HOMEPAGE JAVASCRIPT
// ==========================================

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) =>
  Array.from(parent.querySelectorAll(selector));

// ==========================================
// GENERAL HELPERS
// ==========================================

function toast(message) {
  const toastElement = $("#toast");
  if (!toastElement) return;

  toastElement.textContent = message;
  toastElement.classList.add("show");

  clearTimeout(toastElement.hideTimeout);
  toastElement.hideTimeout = setTimeout(() => {
    toastElement.classList.remove("show");
  }, 2500);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Automatically update the footer year.
const yearElement = $("#year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ==========================================
// MOBILE NAVIGATION
// ==========================================

const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  $$("#mainNav a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ==========================================
// PIXEL GREETING
// ==========================================

const pixelHello = $("#pixelHello");

if (pixelHello) {
  pixelHello.addEventListener("click", () => {
    toast("Hi, friend! I'm Pixel. Let's make something amazing! ✨");
  });
}

// ==========================================
// CLASSROOM TOOLBOX MODAL
// ==========================================

const toolModal = $("#toolModal");
const modalTitle = $("#modalTitle");
const modalBody = $("#modalBody");

let lastFocusedElement = null;
let timerInterval = null;
let timerSeconds = 120;
let timerRunning = false;

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  timerRunning = false;
}

function closeToolModal() {
  if (!toolModal) return;

  stopTimer();
  toolModal.classList.remove("open");
  toolModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

function openToolModal(title, content) {
  if (!toolModal || !modalTitle || !modalBody) return;

  lastFocusedElement = document.activeElement;
  stopTimer();

  modalTitle.textContent = title;
  modalBody.innerHTML = content;

  toolModal.classList.add("open");
  toolModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  const closeButton = $('[data-close]', toolModal);
  if (closeButton) closeButton.focus();
}

// Close when clicking the backdrop or close button.
if (toolModal) {
  $$("[data-close]", toolModal).forEach(element => {
    element.addEventListener("click", closeToolModal);
  });
}

// Close with Escape.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && toolModal?.classList.contains("open")) {
    closeToolModal();
  }
});

// ==========================================
// TIMER TOOL
// ==========================================

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function renderTimer() {
  const display = $("#timerDisplay", modalBody);
  if (display) display.textContent = formatTime(timerSeconds);
}

function startTimer() {
  if (timerRunning) return;

  if (timerSeconds <= 0) {
    toast("Choose a timer length first!");
    return;
  }

  timerRunning = true;

  timerInterval = setInterval(() => {
    timerSeconds--;
    renderTimer();

    if (timerSeconds <= 0) {
      stopTimer();
      toast("Time is up! ⏰");
    }
  }, 1000);
}

function showTimer() {
  timerSeconds = 120;

  openToolModal("Classroom Timer", `
    <div class="tool-content">
      <p>Choose a time and let the countdown begin!</p>

      <div class="timer-display" id="timerDisplay">02:00</div>

      <div class="tool-actions">
        <button class="modal-action" data-minutes="1">1 Minute</button>
        <button class="modal-action" data-minutes="2">2 Minutes</button>
        <button class="modal-action" data-minutes="5">5 Minutes</button>
      </div>

      <div class="tool-actions">
        <button class="modal-action" id="timerStart">Start</button>
        <button class="modal-action" id="timerPause">Pause</button>
        <button class="modal-action" id="timerReset">Reset</button>
      </div>
    </div>
  `);

  $$("[data-minutes]", modalBody).forEach(button => {
    button.addEventListener("click", () => {
      stopTimer();
      timerSeconds = Number(button.dataset.minutes) * 60;
      renderTimer();
    });
  });

  $("#timerStart", modalBody)?.addEventListener("click", startTimer);

  $("#timerPause", modalBody)?.addEventListener("click", () => {
    stopTimer();
  });

  $("#timerReset", modalBody)?.addEventListener("click", () => {
    stopTimer();
    timerSeconds = 120;
    renderTimer();
  });
}

// ==========================================
// RANDOM GROUP GENERATOR
// ==========================================

function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function showGroups() {
  openToolModal("Random Group Generator", `
    <div class="tool-content">
      <p>Enter student names, one per line, and choose how many groups you'd like.</p>

      <textarea id="studentNames" rows="6"
        placeholder="Enter student names here..."></textarea>

      <label for="groupCount">Number of groups</label>
      <input id="groupCount" type="number" min="1" value="4">

      <button class="modal-action" id="makeGroups">Make My Groups!</button>

      <div class="modal-output" id="groupResults" aria-live="polite"></div>
    </div>
  `);

  $("#makeGroups", modalBody)?.addEventListener("click", () => {
    const names = $("#studentNames", modalBody).value
      .split("\n")
      .map(name => name.trim())
      .filter(Boolean);

    const groupCount = Number($("#groupCount", modalBody).value);
    const results = $("#groupResults", modalBody);

    if (names.length < 2) {
      results.textContent = "Please enter at least two student names.";
      return;
    }

    if (!Number.isInteger(groupCount) || groupCount < 1) {
      results.textContent = "Please enter a valid number of groups.";
      return;
    }

    const groups = Array.from(
      { length: Math.min(groupCount, names.length) },
      () => []
    );

    shuffleArray(names).forEach((name, index) => {
      groups[index % groups.length].push(name);
    });

    results.innerHTML = groups.map((group, index) => `
      <div class="group-result">
        <strong>Group ${index + 1}</strong>
        <p>${group.map(escapeHtml).join(", ")}</p>
      </div>
    `).join("");
  });
}

// ==========================================
// CHOICE SPINNER
// ==========================================

function showSpinner() {
  openToolModal("Choice Spinner", `
    <div class="tool-content">
      <p>Enter choices separated by commas.</p>

      <textarea id="spinnerChoices" rows="4"
        placeholder="Example: Red, Blue, Green, Yellow"></textarea>

      <button class="modal-action" id="spinButton">Spin!</button>

      <div class="modal-output" id="spinnerResult" aria-live="polite">
        Your choice will appear here!
      </div>
    </div>
  `);

  $("#spinButton", modalBody)?.addEventListener("click", () => {
    const choices = $("#spinnerChoices", modalBody).value
      .split(",")
      .map(choice => choice.trim())
      .filter(Boolean);

    const result = $("#spinnerResult", modalBody);

    if (choices.length < 2) {
      result.textContent = "Add at least two choices to spin!";
      return;
    }

    result.textContent =
      choices[Math.floor(Math.random() * choices.length)];
  });
}

// ==========================================
// DIGITAL DICE
// ==========================================

function showDice() {
  openToolModal("Digital Dice", `
    <div class="tool-content">
      <p>Roll the dice and see what number you get!</p>

      <div class="dice-display" id="diceDisplay">🎲</div>

      <button class="modal-action" id="rollDice">Roll Dice!</button>
    </div>
  `);

  $("#rollDice", modalBody)?.addEventListener("click", () => {
    const number = Math.floor(Math.random() * 6) + 1;
    const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    const display = $("#diceDisplay", modalBody);

    if (display) display.textContent = diceFaces[number - 1];
  });
}

// ==========================================
// CONNECT TOOLBOX BUTTONS
// ==========================================

const toolboxTools = {
  timer: showTimer,
  groups: showGroups,
  spinner: showSpinner,
  dice: showDice
};

$$(".tool-card[data-tool]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();

    const toolName = button.dataset.tool;
    const openTool = toolboxTools[toolName];

    if (openTool) {
      openTool();
    }
  });
});

// ==========================================
// STEM IDEA ENHANCER
// ==========================================

const ideaForm = $("#ideaForm");
const lessonTopic = $("#lessonTopic");
const ideaResult = $("#ideaResult");

const ideaStarters = [
  {
    title: "The Design Challenge",
    description: "Challenge students to design, build, and test a solution related to"
  },
  {
    title: "The Creative Connection",
    description: "Invite students to explore, experiment, and make connections with"
  },
  {
    title: "The Problem Solver",
    description: "Present students with a real-world problem connected to"
  },
  {
    title: "The Curious Creator",
    description: "Encourage students to ask questions, investigate, and create something inspired by"
  }
];

if (ideaForm && lessonTopic && ideaResult) {
  ideaForm.addEventListener("submit", event => {
    event.preventDefault();

    const topic = lessonTopic.value.trim();

    if (!topic) {
      ideaResult.textContent = "Enter a topic to get started!";
      return;
    }

    const idea = ideaStarters[
      Math.floor(Math.random() * ideaStarters.length)
    ];

    ideaResult.innerHTML = `
      <h3>${escapeHtml(idea.title)}</h3>
      <p>${escapeHtml(idea.description)} <strong>${escapeHtml(topic)}</strong>.</p>
      <p><strong>Try this:</strong> Have students brainstorm ideas, sketch a plan,
      create a prototype, test it, and improve their design.</p>
    `;
  });
}

// ==========================================
// HOMEPAGE SEARCH
// ==========================================

const siteSearchForm = $("#siteSearchForm");
const siteSearch = $("#siteSearch");

const searchTargets = [
  { words: ["teacher", "teachers", "resources", "toolbox"], selector: "#teacher" },
  { words: ["stem", "science", "technology", "engineering", "math"], selector: "#stem" },
  { words: ["student", "students", "games", "activities"], selector: "#students" },
  { words: ["pixel", "robot", "mascot"], selector: "#pixel" }
];

if (siteSearchForm && siteSearch) {
  siteSearchForm.addEventListener("submit", event => {
    event.preventDefault();

    const query = siteSearch.value.trim().toLowerCase();

    if (!query) {
      toast("What would you like to explore?");
      return;
    }

    const match = searchTargets.find(target =>
      target.words.some(word => query.includes(word))
    );

    if (match) {
      const section = $(match.selector);

      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }

    toast("Try searching for Teacher, STEM, or Student!");
  });
}



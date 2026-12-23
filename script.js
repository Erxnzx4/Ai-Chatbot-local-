// 1. YOUR KNOWLEDGE BASE (Edit or add more directly here)
const knowledgeBase = [
  {
    topic: "what is computer definition meaning explain",
    answer:
      "A computer is an electronic device that takes raw data as input, processes it according to instructions, and produces meaningful information as output."
  },
  {
    topic: "parts of computer hardware components cpu monitor keyboard mouse ram storage",
    answer:
      "Main parts of a computer:\n• CPU (Central Processing Unit): The brain of the computer that processes instructions.\n• Monitor: Displays visual output.\n• Keyboard & Mouse: Input devices for typing and pointing.\n• RAM: Temporary fast memory for running programs.\n• Storage (HDD/SSD): Permanent storage for files and software."
  },
  {
    topic: "advantages of computer pros benefits fast accurate",
    answer:
      "Advantages of a computer:\n• High speed: Performs millions of calculations per second.\n• Accuracy: Gives reliable results with minimal error.\n• Multitasking: Runs multiple programs at the same time.\n• Storage: Stores massive amounts of data in a small space."
  },
  {
    topic: "disadvantages of computer cons drawbacks health security",
    answer:
      "Disadvantages of a computer:\n• Health issues: Long use can cause eye strain and poor posture.\n• Security risks: Vulnerable to viruses, malware, and hacking.\n• Dependency: Over-reliance reduces manual problem-solving.\n• Cost & E-waste: Good hardware is expensive and upgrades create electronic waste."
  }
];

// Common filler words to ignore during matching
const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "what", "tell", "me",
  "about", "of", "in", "on", "to", "for", "and", "or", "can", "you", "its", "it"
]);

// Convert text into clean lowercase tokens
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => w.replace(/(ing|ed|s)$/, "")); // lightweight stemming
}

// Compute TF-IDF similarity against every note
function findBestAnswer(query) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return "Please ask a question using a few keywords.";
  }

  const docs = knowledgeBase.map((item) => tokenize(item.topic + " " + item.answer));
  const totalDocs = docs.length;

  // Document Frequency (DF)
  const df = {};
  docs.forEach((tokens) => {
    const unique = new Set(tokens);
    unique.forEach((word) => {
      df[word] = (df[word] || 0) + 1;
    });
  });

  // Inverse Document Frequency (IDF)
  const idf = (word) => Math.log((totalDocs + 1) / ((df[word] || 0) + 1)) + 1;

  // Build TF-IDF vector
  function buildVector(tokens) {
    const tf = {};
    tokens.forEach((w) => (tf[w] = (tf[w] || 0) + 1));
    const vec = {};
    for (const w in tf) {
      vec[w] = (tf[w] / tokens.length) * idf(w);
    }
    return vec;
  }

  // Cosine similarity between two vectors
  function cosineSim(vecA, vecB) {
    let dot = 0, magA = 0, magB = 0;
    for (const w in vecA) {
      magA += vecA[w] * vecA[w];
      if (vecB[w]) dot += vecA[w] * vecB[w];
    }
    for (const w in vecB) {
      magB += vecB[w] * vecB[w];
    }
    if (magA === 0 || magB === 0) return 0;
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  const queryVec = buildVector(queryTokens);
  let bestScore = 0;
  let bestAnswer = null;

  docs.forEach((docTokens, i) => {
    const score = cosineSim(queryVec, buildVector(docTokens));
    if (score > bestScore) {
      bestScore = score;
      bestAnswer = knowledgeBase[i].answer;
    }
  });

  // Strict threshold: if score is too low, refuse to guess
  const MIN_CONFIDENCE = 0.12;
  if (bestScore >= MIN_CONFIDENCE && bestAnswer) {
    return bestAnswer;
  }

  return "I haven't been taught that yet. Tap '+ Teach' at the top to add it to my memory!";
}

// --- UI Wiring ---
const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");

const teachPanel = document.getElementById("teachPanel");
const toggleTeachBtn = document.getElementById("toggleTeachBtn");
const closeTeachBtn = document.getElementById("closeTeachBtn");
const saveKnowledgeBtn = document.getElementById("saveKnowledgeBtn");
const topicInput = document.getElementById("topicInput");
const answerInput = document.getElementById("answerInput");
const teachStatus = document.getElementById("teachStatus");

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `msg ${sender}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const question = userInput.value.trim();
  if (!question) return;

  addMessage(question, "user");
  userInput.value = "";

  const reply = findBestAnswer(question);
  setTimeout(() => addMessage(reply, "bot"), 150);
});

toggleTeachBtn.addEventListener("click", () => {
  teachPanel.classList.toggle("hidden");
  teachStatus.textContent = "";
});

closeTeachBtn.addEventListener("click", () => {
  teachPanel.classList.add("hidden");
});

saveKnowledgeBtn.addEventListener("click", () => {
  const topic = topicInput.value.trim();
  const answer = answerInput.value.trim();

  if (!topic || !answer) {
    teachStatus.textContent = "Please fill in both topic keywords and the answer.";
    return;
  }

  knowledgeBase.push({ topic, answer });
  topicInput.value = "";
  answerInput.value = "";
  teachStatus.textContent = "Learned! You can ask me about this now.";
});

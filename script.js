const STORAGE_KEY = "novelle-state-v1";

const initialBooks = [
  {
    id: "atomic-habits",
    title: "Atomic Habits",
    author: "James Clear",
    category: "Productivity",
    premium: false,
    progress: 24,
    currentParagraph: 0,
    completed: false,
    content: [
      "Small habits compound into extraordinary results. When you improve by one percent each day, the impact over time becomes transformational.",
      "The key is not to chase intensity, but to design systems that make the right action easy to repeat. Consistency beats motivation.",
      "Identity-based habits help you become the kind of person who already does the thing you want to do."
    ]
  },
  {
    id: "deep-learning",
    title: "Deep Learning",
    author: "Andrew Ng",
    category: "Technology",
    premium: true,
    progress: 8,
    currentParagraph: 0,
    completed: false,
    content: [
      "Deep learning builds patterns through layers of computation, allowing systems to understand features without being explicitly programmed.",
      "The real power of neural networks lies in their ability to generalize from data and discover structure in complex problems.",
      "Modern AI tools are built on this principle and continue to accelerate learning for developers and learners alike."
    ]
  },
  {
    id: "psychology-money",
    title: "The Psychology of Money",
    author: "Morgan Housel",
    category: "Finance",
    premium: false,
    progress: 67,
    currentParagraph: 0,
    completed: false,
    content: [
      "We often think money is about math, but it is really about behavior. The way we think about risk, comfort, and future uncertainty matters more than numbers alone.",
      "Good financial decisions come from patience, humility, and a willingness to accept that life is unpredictable.",
      "The most powerful wealth building habit is learning to stay calm when markets are noisy."
    ]
  },
  {
    id: "designing-joy",
    title: "Designing for Joy",
    author: "Mina Sol",
    category: "Creativity",
    premium: true,
    progress: 41,
    currentParagraph: 0,
    completed: false,
    content: [
      "Design is not just about visuals. It is about shaping emotion, clarity, and trust through every interaction.",
      "The most memorable products feel effortless because the experience is carefully orchestrated beneath the surface.",
      "Joy is created when complexity disappears and meaning becomes immediate."
    ]
  }
];

let state = loadState();
let books = state.books || initialBooks.map((book) => ({ ...book }));
let currentBookId = state.currentBookId || books[0].id;
let language = state.language || "en";
let theme = state.theme || "dark";
let plan = state.plan || "free";

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (error) {
    console.warn("Unable to load local state", error);
    return {};
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    books,
    currentBookId,
    language,
    theme,
    plan,
    streak: state.streak,
    pagesReadToday: state.pagesReadToday,
    completedBooks: state.completedBooks,
    lastReadDate: state.lastReadDate
  }));
}

function init() {
  bindEvents();
  applyTheme();
  applyLanguage();
  renderLibrary();
  renderStats();
  renderActiveBook();
  renderSubscription();
  renderContinueCard();
}

function bindEvents() {
  document.getElementById("searchInput").addEventListener("input", (event) => {
    renderLibrary(event.target.value);
  });

  document.getElementById("startReadingBtn").addEventListener("click", () => {
    document.getElementById("readerPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("exploreLibraryBtn").addEventListener("click", () => {
    document.getElementById("library").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("continueReadingBtn").addEventListener("click", () => {
    document.getElementById("readerPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    renderActiveBook();
  });

  document.getElementById("langToggle").addEventListener("click", () => {
    language = language === "en" ? "ar" : "en";
    saveState();
    applyLanguage();
  });

  document.getElementById("loginBtn").addEventListener("click", () => {
    openLoginModal();
  });

  document.getElementById("closeLoginModal").addEventListener("click", () => {
    closeLoginModal();
  });

  document.getElementById("loginModal").addEventListener("click", (event) => {
    if (event.target.id === "loginModal") {
      closeLoginModal();
    }
  });

  document.getElementById("showLoginForm").addEventListener("click", () => {
    switchAuthView("login");
  });

  document.getElementById("showSignupForm").addEventListener("click", () => {
    switchAuthView("signup");
  });

  document.getElementById("loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    showToast(language === "ar" ? "تم تسجيل الدخول بنجاح." : "Login successful.");
    closeLoginModal();
  });

  document.getElementById("signupForm").addEventListener("submit", (event) => {
    event.preventDefault();
    showToast(language === "ar" ? "تم إنشاء الحساب بنجاح." : "Account created successfully.");
    closeLoginModal();
  });

  document.getElementById("themeToggle").addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.getElementById("planToggle").addEventListener("click", () => {
    plan = plan === "free" ? "premium" : "free";
    saveState();
    renderSubscription();
    renderLibrary();
    renderActiveBook();
  });

  document.getElementById("prevChapterBtn").addEventListener("click", () => {
    moveReader(-1);
  });

  document.getElementById("nextChapterBtn").addEventListener("click", () => {
    moveReader(1);
  });

  document.getElementById("ttsBtn").addEventListener("click", () => {
    showToast(language === "en" ? "Text-to-speech preview ready." : "القراءة بصوت جاهزة.");
  });

  document.getElementById("markCompleteBtn").addEventListener("click", () => {
    markBookComplete();
  });

  document.querySelectorAll(".plan-pill").forEach((button) => {
    button.addEventListener("click", () => {
      plan = button.dataset.plan;
      saveState();
      renderSubscription();
      renderLibrary();
      renderActiveBook();
    });
  });

  document.querySelectorAll(".ai-btn").forEach((button) => {
    button.addEventListener("click", () => {
      handleAiAction(button.dataset.action);
    });
  });

  document.getElementById("bookList").addEventListener("click", (event) => {
    const card = event.target.closest(".book-card");
    if (!card) return;
    const bookId = card.dataset.id;
    selectBook(bookId);
  });
}

function applyTheme() {
  document.body.dataset.theme = theme;
  document.getElementById("themeToggle").textContent = theme === "dark" ? "☀️" : "🌙";
}

function applyLanguage() {
  const elements = document.querySelectorAll("[data-en]");
  elements.forEach((element) => {
    const text = language === "ar" ? element.getAttribute("data-ar") : element.getAttribute("data-en");
    if (element.tagName === "INPUT") {
      element.placeholder = text || element.placeholder;
    } else {
      element.textContent = text || element.textContent;
    }
  });

  document.documentElement.lang = language;
  document.body.dir = language === "ar" ? "rtl" : "ltr";
  document.getElementById("langToggle").textContent = language === "ar" ? "English" : "العربية";
  document.getElementById("searchInput").placeholder = language === "ar" ? "ابحث عن العنوان أو المؤلف" : "Search by title or author";
  renderLibrary(document.getElementById("searchInput").value);
  renderActiveBook();
  renderSubscription();
}

function renderLibrary(searchTerm = "") {
  const term = searchTerm.toLowerCase();
  const filtered = books.filter((book) => {
    return !term || book.title.toLowerCase().includes(term) || book.author.toLowerCase().includes(term);
  });

  const list = document.getElementById("bookList");
  list.innerHTML = filtered.map((book) => {
    const locked = book.premium && plan === "free";
    const buttonLabel = language === "ar" ? "اقرأ" : "Read";
    return `
      <article class="book-card ${book.premium ? "premium" : ""}" data-id="${book.id}">
        <div class="book-cover"></div>
        <h3>${book.title}</h3>
        <p class="book-meta">${book.author} • ${book.category}</p>
        <div class="book-actions">
          <button type="button" class="primary-btn" data-en="Read" data-ar="اقرأ">${buttonLabel}</button>
          ${locked ? `<span class="badge">${language === "ar" ? "مقفل" : "Locked"}</span>` : ""}
        </div>
      </article>
    `;
  }).join("");
}

function renderActiveBook() {
  const book = getCurrentBook();
  if (!book) return;

  document.getElementById("activeBookTitle").textContent = book.title;
  document.getElementById("activeBookAuthor").textContent = book.author;
  document.getElementById("activeBookCategory").textContent = book.category;
  document.getElementById("progressPercent").textContent = `${book.progress}%`;
  document.getElementById("readerProgressBar").style.width = `${book.progress}%`;
  document.getElementById("activeBookBadge").textContent = book.premium && plan === "free" ? (language === "ar" ? "مقفل" : "Locked") : (book.premium ? (language === "ar" ? "مميز" : "Premium") : (language === "ar" ? "مجاني" : "Free"));
  document.getElementById("readerContent").innerHTML = `<p>${book.content[book.currentParagraph] || book.content[0]}</p>`;
  document.getElementById("readerStatus").textContent = language === "ar"
    ? `التقدم الحالي: ${book.progress}% · الفقرة ${book.currentParagraph + 1}`
    : `Current progress: ${book.progress}% · Paragraph ${book.currentParagraph + 1}`;
}

function renderStats() {
  document.getElementById("streakValue").textContent = state.streak || 0;
  document.getElementById("pagesValue").textContent = state.pagesReadToday || 0;
  document.getElementById("booksValue").textContent = state.completedBooks || 0;
  document.getElementById("insightPages").textContent = state.pagesReadToday || 0;
  document.getElementById("insightStreak").textContent = state.streak || 0;
  document.getElementById("insightBooks").textContent = state.completedBooks || 0;
  document.getElementById("insightPlan").textContent = plan === "premium" ? (language === "ar" ? "مميز" : "Premium") : (language === "ar" ? "مجاني" : "Free");
}

function renderContinueCard() {
  const book = getCurrentBook();
  if (!book) return;
  document.getElementById("continueBookTitle").textContent = book.title;
  document.getElementById("continueBookMeta").textContent = `${book.author} • ${book.category}`;
  document.getElementById("continueProgressBar").style.width = `${book.progress}%`;
  document.getElementById("continueProgressText").textContent = `${book.progress}% ${language === "ar" ? "مكتمل" : "complete"}`;
}

function renderSubscription() {
  const planPills = document.querySelectorAll(".plan-pill");
  planPills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.plan === plan);
  });

  const planTitle = document.getElementById("planTitle");
  const planDescription = document.getElementById("planDescription");
  const planFeatures = document.getElementById("planFeatures");
  const planToggle = document.getElementById("planToggle");

  if (plan === "premium") {
    planTitle.textContent = language === "ar" ? "الخطة المميزة" : "Premium Plan";
    planDescription.textContent = language === "ar"
      ? "افتح جميع الكتب المميزة وابدأ باستخدام المساعد الذكي والقراءة دون اتصال."
      : "Unlock premium books and use AI assistance, offline reading, and richer insights.";
    planFeatures.innerHTML = `
      <li>${language === "ar" ? "وصول كامل إلى الكتب المميزة" : "Full premium library access"}</li>
      <li>${language === "ar" ? "مساعد ذكي متقدم" : "Advanced AI assistant"}</li>
      <li>${language === "ar" ? "قراءة دون اتصال" : "Offline reading"}</li>
    `;
    planToggle.textContent = language === "ar" ? "الخطة المجانية" : "Free Plan";
  } else {
    planTitle.textContent = language === "ar" ? "الخطة المجانية" : "Free Plan";
    planDescription.textContent = language === "ar"
      ? "ابدأ بحزمة أساسية من الكتب والقراءة والتحليلات." 
      : "Start with a lightweight library, reading insights, and essential progress tools.";
    planFeatures.innerHTML = `
      <li>${language === "ar" ? "تصفح الكتب الأساسية" : "Browse essential books"}</li>
      <li>${language === "ar" ? "تتبع التقدم" : "Track reading progress"}</li>
      <li>${language === "ar" ? "تحليلات يومية" : "Daily reading insights"}</li>
    `;
    planToggle.textContent = language === "ar" ? "الخطة المميزة" : "Premium Plan";
  }
}

function selectBook(bookId) {
  const book = books.find((item) => item.id === bookId);
  if (!book) return;

  if (book.premium && plan === "free") {
    showToast(language === "ar" ? "ترقية إلى الخطة المميزة لفتح هذا الكتاب." : "Upgrade to premium to unlock this book.");
    return;
  }

  currentBookId = bookId;
  saveState();
  renderActiveBook();
  renderContinueCard();
  document.getElementById("readerPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}

function moveReader(direction) {
  const book = getCurrentBook();
  if (!book) return;

  const newIndex = Math.max(0, Math.min(book.content.length - 1, book.currentParagraph + direction));
  book.currentParagraph = newIndex;
  book.progress = Math.min(100, Math.max(0, book.progress + direction * 10));
  updateReadingStats();
  renderActiveBook();
  renderContinueCard();
}

function markBookComplete() {
  const book = getCurrentBook();
  if (!book) return;
  book.progress = 100;
  book.completed = true;
  state.completedBooks = (state.completedBooks || 0) + 1;
  updateReadingStats();
  renderStats();
  renderActiveBook();
  renderContinueCard();
  showToast(language === "ar" ? "تم إكمال الكتاب بنجاح." : "Book completed successfully.");
}

function updateReadingStats() {
  const today = new Date().toDateString();
  if (state.lastReadDate !== today) {
    state.streak = (state.streak || 0) + 1;
    state.lastReadDate = today;
  }
  state.pagesReadToday = (state.pagesReadToday || 0) + 1;
  saveState();
  renderStats();
}

function handleAiAction(action) {
  const book = getCurrentBook();
  const output = document.getElementById("aiOutput");
  if (!book) return;

  if (action === "summarize") {
    output.textContent = language === "ar"
      ? `ملخص سريع: ${book.title} يركز على بناء عادات متكررة وتطوير أنماط ذهنية قوية.`
      : `Quick summary: ${book.title} focuses on building repeatable habits and strong mental patterns.`;
  } else if (action === "explain") {
    output.textContent = language === "ar"
      ? `شرح: هذا القسم يوضح كيف أن العادات الصغيرة تؤثر بقوة على نتائج الحياة طويلة الأمد.`
      : `Explanation: this section shows how small habits influence long-term life outcomes.`;
  } else {
    output.textContent = language === "ar"
      ? `ترجمة: ${book.title} يمكن أن يُترجم إلى مفهوم بسيط: التكرار والانتظام يغيران النتائج.`
      : `Translation: ${book.title} can be translated into a simple idea: consistency changes outcomes.`;
  }
}

function openLoginModal() {
  document.getElementById("loginModal").classList.remove("hidden");
  document.getElementById("loginModal").setAttribute("aria-hidden", "false");
  switchAuthView("login");
}

function closeLoginModal() {
  document.getElementById("loginModal").classList.add("hidden");
  document.getElementById("loginModal").setAttribute("aria-hidden", "true");
}

function switchAuthView(view) {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const loginTab = document.getElementById("showLoginForm");
  const signupTab = document.getElementById("showSignupForm");
  const title = document.getElementById("authTitle");

  if (view === "signup") {
    loginForm.classList.remove("active-form");
    signupForm.classList.add("active-form");
    loginTab.classList.remove("active");
    signupTab.classList.add("active");
    title.textContent = language === "ar" ? "إنشاء حساب" : "Create account";
  } else {
    signupForm.classList.remove("active-form");
    loginForm.classList.add("active-form");
    signupTab.classList.remove("active");
    loginTab.classList.add("active");
    title.textContent = language === "ar" ? "مرحبًا بعودتك" : "Welcome back";
  }
}

function showToast(message) {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 1800);
}

function getCurrentBook() {
  return books.find((book) => book.id === currentBookId) || books[0];
}

init();

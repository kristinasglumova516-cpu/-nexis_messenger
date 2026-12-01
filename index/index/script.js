// =====================================
// NEXIS — AUTHENTICATION & MAIN APP
// =====================================

document.addEventListener("DOMContentLoaded", async () => {
  const app = document.getElementById("app");

  // Check Supabase configuration
  if (
    typeof SUPABASE_URL === "undefined" ||
    typeof SUPABASE_ANON_KEY === "undefined" ||
    !window.supabase
  ) {
    alert("Ошибка подключения Supabase. Проверь config.js.");
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  // Elements
  const authForm = document.getElementById("authForm");
  const authTitle = document.getElementById("authTitle");
  const authDescription = document.getElementById("authDescription");
  const authSubmit = document.getElementById("authSubmit");
  const authSwitch = document.getElementById("authSwitch");
  const authSwitchText = document.getElementById("authSwitchText");
  const authMessage = document.getElementById("authMessage");
  const registerNameField = document.getElementById("registerNameField");

  const emailInput = document.getElementById("authEmail");
  const passwordInput = document.getElementById("authPassword");
  const registerName = document.getElementById("registerName");

  const profileName = document.getElementById("profileName");
  const profileNexisId = document.getElementById("profileNexisId");
  const nicknameInput = document.getElementById("nickname");
  const saveNickname = document.getElementById("saveNickname");
  const profileButton = document.getElementById("profileButton");
  const logoutButton = document.getElementById("logoutButton");

  let isRegistering = false;
  let currentUser = null;

  // Helpers
  function showAuthMessage(message) {
    authMessage.textContent = message;
  }

  function showNotice(message) {
    let notice = document.querySelector(".nexis-notice");

    if (!notice) {
      notice = document.createElement("div");
      notice.className = "nexis-notice";
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    notice.classList.add("visible");

    clearTimeout(notice.timer);

    notice.timer = setTimeout(() => {
      notice.classList.remove("visible");
    }, 2500);
  }

  function updateAvatar(name) {
    const letter = (name || "N").charAt(0).toUpperCase();

    profileButton.textContent = letter;

    const avatar = document.querySelector(
      ".profile-preview .chat-avatar"
    );

    if (avatar) avatar.textContent = letter;
  }

  // Authentication screen
  function setAuthMode(registering) {
    isRegistering = registering;

    authTitle.textContent = registering
      ? "Create account"
      : "Welcome back";

    authDescription.textContent = registering
      ? "Создай свой аккаунт NEXIS"
      : "Войди в свой аккаунт NEXIS";

    authSubmit.textContent = registering
      ? "Создать аккаунт"
      : "Войти";

    authSwitchText.textContent = registering
      ? "Уже есть аккаунт?"
      : "Нет аккаунта?";

    authSwitch.textContent = registering
      ? "Войти"
      : "Создать аккаунт";

    registerNameField.hidden = !registering;
    registerName.required = registering;

    showAuthMessage("");
  }

  authSwitch.addEventListener("click", () => {
    setAuthMode(!isRegistering);
  });

  // Load profile
  async function loadProfile(user) {
    currentUser = user;

    const { data, error } = await db
      .from("profiles")
      .select("nexis_id, display_name")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      showNotice("Не удалось загрузить профиль.");
      console.error(error);
      return;
    }

    if (!data) {
      showNotice("Профиль ещё создаётся. Попробуй обновить страницу.");
      return;
    }

    const name = data.display_name || "New user";

    profileName.textContent = name;
    nicknameInput.value = name;
    profileNexisId.textContent = data.nexis_id;
    updateAvatar(name);
  }

  // Login / Registration
  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const name = registerName.value.trim();

    authSubmit.disabled = true;
    showAuthMessage("Подключаемся...");

    try {
      if (isRegistering) {
        if (!name) {
          showAuthMessage("Введи своё имя.");
          return;
        }

        const { data, error } = await db.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name
            }
          }
        });

        if (error) throw error;

        if (data.session) {
          showAuthMessage("Аккаунт создан!");
        } else {
          showAuthMessage(
            "Аккаунт создан. Проверь почту и подтверди email, чтобы войти."
          );
        }

      } else {
        const { error } = await db.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }

    } catch (error) {
      showAuthMessage(error.message || "Произошла ошибка.");
    } finally {
      authSubmit.disabled = false;
    }
  });

  // Nickname update
  saveNickname.addEventListener("click", async () => {
    if (!currentUser) return;

    const nickname = nicknameInput.value.trim();

    if (!nickname) {
      showNotice("Введите никнейм.");
      return;
    }

    const { error } = await db
      .from("profiles")
      .update({ display_name: nickname })
      .eq("id", currentUser.id);

    if (error) {
      showNotice("Не удалось сохранить никнейм.");
      console.error(error);
      return;
    }

    profileName.textContent = nickname;
    updateAvatar(nickname);

    showNotice("Никнейм сохранён!");
  });

  // Logout
  logoutButton.addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
      showNotice("Не удалось выйти.");
      return;
    }

    currentUser = null;
    showNotice("Ты вышел из аккаунта.");
  });

  // Navigation
  document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.screen;

      document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.toggle("active", screen.id === target);
      });

      document.querySelectorAll(".nav-button").forEach(item => {
        item.classList.toggle("active", item === button);
      });
    });
  });

  profileButton.addEventListener("click", () => {
    document.querySelector(
      '[data-screen="settingsScreen"]'
    ).click();
  });

  // Search
  const searchInput = document.querySelector(".search-box input");

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    document.querySelectorAll(".chat-item").forEach(chat => {
      chat.style.display = chat.textContent
        .toLowerCase()
        .includes(query) ? "flex" : "none";
    });
  });

  // New chat placeholder
  document.getElementById("newChatButton").addEventListener("click", () => {
    showNotice("Поиск пользователей скоро появится.");
  });

  // Session handling
  db.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      currentUser = null;
      app.classList.remove("authenticated");
      setAuthMode(false);
    }

    if (event === "SIGNED_IN" && session?.user) {
      app.classList.add("authenticated");
      loadProfile(session.user);
    }
  });

  // Restore previous session
  const { data, error } = await db.auth.getSession();

  if (error) {
    showAuthMessage("Не удалось проверить сессию.");
    return;
  }

  if (data.session) {
    app.classList.add("authenticated");
    await loadProfile(data.session.user);
  } else {
    app.classList.remove("authenticated");
    setAuthMode(false);
  }
});

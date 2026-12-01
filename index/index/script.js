// NEXIS — Main interface logic

document.addEventListener("DOMContentLoaded", () => {
  // Navigation
  const navButtons = document.querySelectorAll(".nav-button");
  const screens = document.querySelectorAll(".screen");

  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.screen;

      screens.forEach(screen => {
        screen.classList.toggle("active", screen.id === target);
      });

      navButtons.forEach(item => {
        item.classList.toggle("active", item === button);
      });
    });
  });

  // Nickname settings
  const nicknameInput = document.getElementById("nickname");
  const saveNicknameButton = document.getElementById("saveNickname");
  const profileName = document.getElementById("profileName");
  const profileButton = document.getElementById("profileButton");
  const profilePreviewAvatar = document.querySelector(".profile-preview .chat-avatar");

  const savedNickname = localStorage.getItem("nexis_nickname") || "Roman";

  profileName.textContent = savedNickname;
  nicknameInput.value = savedNickname;
  profileButton.textContent = savedNickname.charAt(0).toUpperCase();
  profilePreviewAvatar.textContent = savedNickname.charAt(0).toUpperCase();

  saveNicknameButton.addEventListener("click", () => {
    const nickname = nicknameInput.value.trim();

    if (!nickname) {
      showNotice("Введите никнейм.");
      return;
    }

    localStorage.setItem("nexis_nickname", nickname);

    profileName.textContent = nickname;
    profileButton.textContent = nickname.charAt(0).toUpperCase();
    profilePreviewAvatar.textContent = nickname.charAt(0).toUpperCase();

    showNotice("Изменения сохранены.");
  });

  // Chat search
  const searchInput = document.querySelector(".search-box input");
  const chatItems = document.querySelectorAll(".chat-item");

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    chatItems.forEach(chat => {
      const text = chat.textContent.toLowerCase();
      chat.style.display = text.includes(query) ? "flex" : "none";
    });
  });

  // Demo chat buttons
  chatItems.forEach(chat => {
    chat.addEventListener("click", () => {
      const name = chat.querySelector(".chat-top strong").textContent;
      showNotice(`Чат с ${name} пока демонстрационный.`);
    });
  });

  // New chat button
  document.getElementById("newChatButton").addEventListener("click", () => {
    showNotice("Поиск пользователей NEXIS скоро появится.");
  });

  // Profile button
  profileButton.addEventListener("click", () => {
    document.querySelector('[data-screen="settingsScreen"]').click();
  });

  // Notification helper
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
});

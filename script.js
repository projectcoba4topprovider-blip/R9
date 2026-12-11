document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const togglePasswordBtn = document.getElementById("togglePassword");
  const eyeOpenIcon = document.getElementById("eyeOpenIcon");
  const eyeClosedIcon = document.getElementById("eyeClosedIcon");
  const formMessage = document.getElementById("formMessage");
  const submitBtn = document.getElementById("submitBtn");
  const thaidBtn = document.getElementById("thaidBtn");

  // Toggle password visibility
  togglePasswordBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-pressed", String(isPassword));
    eyeOpenIcon.classList.toggle("hidden", isPassword);
    eyeClosedIcon.classList.toggle("hidden", !isPassword);
  });

  function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = `form-message ${type}`;
  }

  function clearMessage() {
    formMessage.textContent = "";
    formMessage.className = "form-message";
  }

  [usernameInput, passwordInput].forEach((input) => {
    input.addEventListener("input", clearMessage);
  });

  // Handle standard login submission
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearMessage();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username) {
      showMessage("กรุณากรอกชื่อผู้ใช้", "error");
      usernameInput.focus();
      return;
    }

    if (!password) {
      showMessage("กรุณากรอกรหัสผ่าน", "error");
      passwordInput.focus();
      return;
    }

    submitBtn.disabled = true;
    const labelSpan = submitBtn.querySelector("span");
    const originalText = labelSpan.textContent;
    labelSpan.textContent = "กำลังเข้าสู่ระบบ...";

    // Simulated authentication request -> redirect to dashboard
    setTimeout(() => {
      submitBtn.disabled = false;
      labelSpan.textContent = originalText;
      showMessage(`เข้าสู่ระบบสำเร็จ (${username}) กำลังเข้าสู่หน้าหลัก...`, "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 400);
    }, 600);
  });

  // Handle ThaID login click
  thaidBtn.addEventListener("click", () => {
    clearMessage();
    showMessage("กำลังเชื่อมต่อไปยังระบบยืนยันตัวตน ThaID...", "success");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 700);
  });
});

// ===== 登录配置：在这里修改固定账号、两种密码和对应跳转地址 =====
const FIXED_USERNAME = "buwen"; // 固定登录账号
const LOGIN_ROUTES = [
  { password: "buwen1209", redirect: "page1.html" }, // 密码一 → 跳转地址一
  { password: "222222", redirect: "page2.html" },    // 密码二 → 跳转地址二
];

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const loginCard = document.getElementById("loginCard");
  const form = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const togglePwdBtn = document.getElementById("togglePwd");
  const submitBtn = document.getElementById("submitBtn");
  const msgEl = document.getElementById("msg");

  /* ===== 提示工具函数 ===== */
  function setMessage(text, type = "") {
    msgEl.textContent = text;
    msgEl.className = type ? `msg ${type}` : "msg";
  }

  function triggerShake() {
    loginCard.classList.remove("shake");
    void loginCard.offsetWidth;
    loginCard.classList.add("shake");
  }

  loginCard.addEventListener("animationend", (event) => {
    if (event.animationName === "shake") {
      loginCard.classList.remove("shake");
    }
  });

  /* ===== 密码显示 / 隐藏 ===== */
  togglePwdBtn.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    togglePwdBtn.setAttribute("aria-pressed", String(!showing));
    togglePwdBtn.setAttribute("aria-label", showing ? "显示密码" : "隐藏密码");
  });

  /* ===== 表单校验与分流跳转 ===== */
  let isSubmitting = false;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username) {
      setMessage("请输入账号", "error");
      triggerShake();
      usernameInput.focus();
      return;
    }

    if (!password) {
      setMessage("请输入密码", "error");
      triggerShake();
      passwordInput.focus();
      return;
    }

    if (username !== FIXED_USERNAME) {
      setMessage("账号错误，请重试", "error");
      triggerShake();
      usernameInput.focus();
      return;
    }

    const matchedRoute = LOGIN_ROUTES.find((item) => item.password === password);
    if (!matchedRoute) {
      setMessage("密码错误，请重试", "error");
      triggerShake();
      passwordInput.value = "";
      passwordInput.focus();
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.classList.add("loading");
    setMessage("登录成功，正在跳转…", "success");

    window.setTimeout(() => {
      window.location.href = matchedRoute.redirect;
    }, 800);
  });

  /* ===== 飘落樱花瓣 Canvas ===== */
  const canvas = document.getElementById("petals");
  if (!canvas || reducedMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let petals = [];

  const petalColors = [
    "rgba(255, 224, 234, ",
    "rgba(255, 204, 220, ",
    "rgba(255, 240, 245, ",
    "rgba(255, 190, 211, ",
  ];

  function createPetal(initial = false) {
    const size = 6 + Math.random() * 9;
    return {
      x: initial ? Math.random() * (width + 180) : width * 0.25 + Math.random() * (width * 0.95),
      y: initial ? Math.random() * height : -20 - Math.random() * 140,
      size,
      speedX: -(0.8 + Math.random() * 1.4), // 向左下方飘，契合画面风向
      speedY: 0.9 + Math.random() * 1.5,
      swayAmp: 0.6 + Math.random() * 1.2,
      swaySpeed: 0.012 + Math.random() * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.04,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.015 + Math.random() * 0.025,
      alpha: 0.55 + Math.random() * 0.4,
      colorPrefix: petalColors[Math.floor(Math.random() * petalColors.length)],
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width <= 768 ? 18 : 35;
    if (petals.length < targetCount) {
      while (petals.length < targetCount) {
        petals.push(createPetal(true));
      }
    } else if (petals.length > targetCount) {
      petals = petals.slice(0, targetCount);
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt));
    ctx.scale(1, scaleY);

    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.65, -s * 0.9, s * 0.95, s * 0.15, 0, s * 0.72);
    ctx.bezierCurveTo(-s * 0.95, s * 0.15, -s * 0.65, -s * 0.9, 0, -s * 0.5);
    ctx.closePath();

    ctx.fillStyle = `${p.colorPrefix}${p.alpha.toFixed(3)})`;
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.speedX + Math.sin(p.swayPhase) * p.swayAmp;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;
      p.tilt += p.tiltSpeed;

      if (p.y > height + 30 || p.x < -40) {
        petals[i] = createPetal(false);
        if (Math.random() < 0.35) {
          petals[i].x = width + 20;
          petals[i].y = Math.random() * (height * 0.65);
        }
      }

      drawPetal(petals[i]);
    }

    window.requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  window.requestAnimationFrame(tick);
})();

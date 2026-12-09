// 校园问答智能体 - 前端逻辑
// 包含：关键词检索问答引擎、复杂视差滚动、滚动揭示动画、吉祥物动效、可选的免费大模型接入
(function () {
  "use strict";

  var KB = window.KB || [];

  // ---------- 检索问答引擎 ----------
  function scoreEntry(entry, q) {
    var s = 0;
    var lower = q.toLowerCase();
    (entry.keywords || []).forEach(function (k) {
      if (lower.indexOf(k.toLowerCase()) !== -1) s += 3;
    });
    if (entry.question && lower.indexOf(entry.question.toLowerCase().slice(0, 4)) !== -1) s += 1;
    if (lower.indexOf(entry.category.toLowerCase()) !== -1) s += 1;
    return s;
  }

  function retrieve(query) {
    var ranked = KB.map(function (e) {
      return { entry: e, score: scoreEntry(e, query) };
    })
      .filter(function (x) {
        return x.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      });
    return ranked;
  }

  // ---------- DOM ----------
  var chat = document.getElementById("chat");
  var input = document.getElementById("input");
  var sendBtn = document.getElementById("send");
  var chips = document.getElementById("chips");

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function addMessage(text, role) {
    var wrap = document.createElement("div");
    wrap.className = "msg " + role;
    var bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = text;
    wrap.appendChild(bubble);
    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
    return wrap;
  }

  function sourceCard(src) {
    if (!src) return "";
    return (
      '<div class="source">📌 来源：<a href="' +
      escapeHtml(src.url) +
      '" target="_blank" rel="noopener">' +
      escapeHtml(src.title) +
      "</a>" +
      (src.note ? '<span class="src-note">（' + escapeHtml(src.note) + "）</span>" : "") +
      "</div>"
    );
  }

  function answerHTML(entry) {
    return "<p>" + escapeHtml(entry.answer) + "</p>" + sourceCard(entry.source);
  }

  function noMatch(query) {
    var cats = {};
    KB.forEach(function (e) {
      cats[e.category] = true;
    });
    var catList = Object.keys(cats)
      .map(function (c) {
        return '<span class="chip" data-q="' + escapeHtml(c) + '问什么">' + escapeHtml(c) + "</span>";
      })
      .join("");
    return (
      "<p>抱歉，我在当前知识库里没找到和“<b>" +
      escapeHtml(query) +
      "</b>”直接相关的答案。</p>" +
      "<p>你可以换种问法，或从下面的主题试试：</p>" +
      '<div class="chip-row">' +
      catList +
      "</div>" +
      '<p class="hint">提示：知识库基于上财 / 计院官方公开资料整理，你也可以在“高级：接入大模型”里补充资料获得更灵活回答。</p>'
    );
  }

  function handleQuery(raw) {
    var query = (raw || "").trim();
    if (!query) return;
    addMessage(escapeHtml(query), "user");
    var ranked = retrieve(query);

    if (ranked.length === 0) {
      addMessage(noMatch(query), "bot");
      return;
    }

    var top = ranked[0].entry;
    var html = answerHTML(top);

    // 推荐相关问题
    if (ranked.length > 1) {
      var others = ranked
        .slice(1, 3)
        .map(function (x) {
          return (
            '<span class="chip" data-q="' +
            escapeHtml(x.entry.question) +
            '">' +
            escapeHtml(x.entry.question) +
            "</span>"
          );
        })
        .join("");
      html += '<div class="chip-row rel"><span class="rel-label">你可能还想问：</span>' + others + "</div>";
    }
    addMessage(html, "bot");

    // 若开启大模型，则基于检索到的资料用 LLM 生成补充回答
    if (llmEnabled && ranked.length) {
      var ctx = ranked
        .slice(0, 3)
        .map(function (x, i) {
          return "【资料" + (i + 1) + "】" + x.entry.question + "\n" + x.entry.answer;
        })
        .join("\n\n");
      generateWithLLM(query, ctx);
    }
  }

  sendBtn.addEventListener("click", function () {
    handleQuery(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      handleQuery(input.value);
      input.value = "";
    }
  });

  // 快捷标签 / 推荐点击
  document.addEventListener("click", function (e) {
    var t = e.target.closest(".chip");
    if (t && t.getAttribute("data-q")) {
      input.value = t.getAttribute("data-q");
      handleQuery(input.value);
      input.value = "";
    }
  });

  // 初始欢迎语
  addMessage(
    "<p>你好，我是 <b>上财校园问答助手</b> 🤖</p>" +
      "<p>我可以帮你查 <b>评奖评优、奖助学金、推免升学、实习就业、学工事务</b> 等校园问题，答案都附官方来源。</p>" +
      "<p>试试直接问我，比如：“人民奖学金多少钱？”“计院推免要什么条件？”“国家励志奖学金怎么申请？”</p>",
    "bot"
  );

  // 分类快捷入口
  (function buildChips() {
    var cats = {};
    KB.forEach(function (e) {
      cats[e.category] = true;
    });
    Object.keys(cats).forEach(function (c) {
      var b = document.createElement("button");
      b.className = "chip-btn";
      b.textContent = c;
      b.addEventListener("click", function () {
        input.value = c + "相关";
        handleQuery(input.value);
        input.value = "";
      });
      chips.appendChild(b);
    });
  })();

  // 主题分类展示
  var catEmoji = {
    "评奖评优": "🏆",
    "奖助学金": "💰",
    "推免升学": "🚀",
    "实习就业": "💼",
    "学工事务": "🏫",
  };
  (function buildCategoryShowcase() {
    var grid = document.getElementById("category-grid");
    if (!grid) return;
    var cats = {};
    KB.forEach(function (e) {
      if (!cats[e.category]) cats[e.category] = 0;
      cats[e.category]++;
    });
    Object.keys(cats).forEach(function (c) {
      var cell = document.createElement("div");
      cell.className = "category-cell reveal";
      cell.innerHTML =
        '<div class="category-emoji">' + (catEmoji[c] || "📌") + '</div>' +
        '<div class="category-name">' + escapeHtml(c) + "</div>" +
        '<div class="hint" style="margin-top:4px;">' + cats[c] + " 条资料</div>";
      cell.addEventListener("click", function () {
        input.value = c + "相关";
        handleQuery(input.value);
        input.value = "";
        var chatCard = document.getElementById("chat-card");
        if (chatCard) chatCard.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      grid.appendChild(cell);
    });
  })();

  // ---------- 可选的免费大模型接入（默认关闭） ----------
  var llmEnabled = false;
  var llmPanel = document.getElementById("llm-panel");
  var llmToggle = document.getElementById("llm-toggle");
  var llmForm = document.getElementById("llm-form");
  var llmStatus = document.getElementById("llm-status");

  llmToggle.addEventListener("click", function () {
    llmPanel.classList.toggle("open");
  });

  llmForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var base = document.getElementById("llm-base").value.trim();
    var key = document.getElementById("llm-key").value.trim();
    var model = document.getElementById("llm-model").value.trim() || "gpt-3.5-turbo";
    if (!base || !key) {
      llmStatus.textContent = "请填写 Base URL 和 API Key（也可留空，纯检索模式已够用）。";
      return;
    }
    window.__llm = { base: base.replace(/\/$/, ""), key: key, model: model };
    llmEnabled = true;
    llmStatus.textContent = "✅ 已启用大模型增强（仍基于官方资料作答）。注意：Key 仅在本地浏览器使用，请勿在公共电脑填写。";
  });

  function generateWithLLM(question, context) {
    var cfg = window.__llm;
    if (!cfg) return;
    addMessage("<p>🧠 正在用大模型基于资料生成补充回答…</p>", "bot");
    var system =
      "你是上海财经大学校园问答助手。只能依据下面提供的【资料】回答用户问题，不得编造。回答要简洁、口语化，并在末尾注明资料来源。" +
      "如果资料不足以回答，请如实说明并建议用户到对应官方渠道查询。\n\n【资料】\n" +
      context;
    fetch(cfg.base + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + cfg.key },
      body: JSON.stringify({
        model: cfg.model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: question },
        ],
        temperature: 0.2,
      }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        var text = (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || "（模型未返回内容）";
        addMessage("<p>" + escapeHtml(text) + "</p>", "bot");
      })
      .catch(function (err) {
        addMessage('<p class="hint">大模型调用失败（可能是跨域限制或 Key 无效）：' + escapeHtml(String(err)) + "。已为你保留上面的检索结果。</p>", "bot");
      });
  }

  // ---------- 复杂视差滚动 ----------
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    var layers = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        layers.forEach(function (el) {
          var speed = parseFloat(el.getAttribute("data-parallax")) || 0.2;
          el.style.transform = "translate3d(0," + y * speed + "px,0)";
        });
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---------- 滚动进度条 ----------
  var progressEl = document.getElementById("scroll-progress");
  function updateProgress() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressEl) progressEl.style.width = pct + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // ---------- 滚动揭示动画 ----------
  function observeReveals() {
    var reveals = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      reveals.forEach(function (el) {
        el.classList.add("visible");
      });
      return;
    }
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      obs.observe(el);
    });
  }
  // 等分类卡片生成后再观察
  setTimeout(observeReveals, 0);

  // ---------- 吉祥物“头部跟随鼠标”3D 转动 ----------
  function initMascotTracking() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    var tilts = Array.prototype.slice.call(document.querySelectorAll(".mascot-tilt"));
    if (!tilts.length) return;

    var state = tilts.map(function () {
      return { rx: 0, ry: 0, tx: 0, ty: 0 };
    });
    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var updated = false;

    var animId = null;
    function scheduleRender() {
      if (animId == null) {
        animId = requestAnimationFrame(function loop() {
          animId = null;
          render();
        });
      }
    }

    document.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      updated = true;
      scheduleRender();
    }, { passive: true });

    function updateTargets() {
      tilts.forEach(function (el, i) {
        var rect = el.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = (mouseX - cx) / (rect.width / 2 + 80);
        var dy = (mouseY - cy) / (rect.height / 2 + 80);
        // 限制在 [-1,1]
        dx = Math.max(-1, Math.min(1, dx));
        dy = Math.max(-1, Math.min(1, dy));
        // 目标旋转角度：鼠标在右侧 -> 向右转头（rotateY 正）
        state[i].ty = dx * 18;   // rotateY
        state[i].tx = -dy * 14;  // rotateX（抬头/低头）
      });
    }

    function render() {
      var changed = false;
      tilts.forEach(function (el, i) {
        var s = state[i];
        // 平滑插值
        var k = 0.09;
        s.rx += (s.tx - s.rx) * k;
        s.ry += (s.ty - s.ry) * k;
        if (Math.abs(s.rx - s.tx) > 0.05 || Math.abs(s.ry - s.ty) > 0.05) changed = true;
        el.style.transform = "perspective(800px) rotateX(" + s.rx.toFixed(2) + "deg) rotateY(" + s.ry.toFixed(2) + "deg)";
      });
      if (updated) {
        updateTargets();
        updated = false;
        changed = true;
      }
      if (changed) requestAnimationFrame(render);
    }

    // 初始位置 + 启动动画循环
    updateTargets();
    render();
  }
  initMascotTracking();
})();

document.addEventListener("DOMContentLoaded", () => {
  // 1. Menu Mobile
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Progresso de leitura + Header scrolled + Menu Dock deslizante
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.querySelector(".site-header");
  const navIndicator = document.getElementById("navIndicator");
  const navLinks = Array.from(document.querySelectorAll(".main-nav a[data-nav]"));

  const moveIndicator = (el) => {
    if (!navIndicator || !el || window.innerWidth <= 760) return;
    navIndicator.style.opacity = "1";
    navIndicator.style.left = `${el.offsetLeft}px`;
    navIndicator.style.width = `${el.offsetWidth}px`;
  };

  let activeLink = navLinks[0] || null;
  if (activeLink) {
    activeLink.classList.add("is-active");
    moveIndicator(activeLink);
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveIndicator(link));
    link.addEventListener("click", () => {
      activeLink = link;
      navLinks.forEach((l) => l.classList.toggle("is-active", l === link));
      moveIndicator(link);
    });
  });

  if (mainNav) {
    mainNav.addEventListener("mouseleave", () => {
      if (activeLink) moveIndicator(activeLink);
    });
  }

  const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  const scrollHud = document.getElementById("scrollHud");
  const scrollPct = document.getElementById("scrollPct");

  window.addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.round((window.scrollY / h) * 100) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (scrollPct) scrollPct.textContent = `${pct}%`;
    if (scrollHud) scrollHud.classList.toggle("is-visible", window.scrollY > 360);
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    const pos = window.scrollY + 150;
    sections.forEach((sec, idx) => {
      if (sec.offsetTop <= pos && sec.offsetTop + sec.offsetHeight > pos) {
        activeLink = navLinks[idx];
        navLinks.forEach((l) => l.classList.toggle("is-active", l === activeLink));
        moveIndicator(activeLink);
      }
    });
  });

  if (scrollHud) {
    scrollHud.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // GitHub Activity Pulse Grid
  const heatmap = document.getElementById("ghHeatmap");
  if (heatmap) {
    const levels = ["", "l1", "l2", "l3", "l4"];
    const cells = [];
    for (let i = 0; i < 66; i++) {
      const cell = document.createElement("span");
      const lvl = levels[Math.floor(Math.random() * levels.length)];
      cell.className = `gh-cell ${lvl}`.trim();
      heatmap.appendChild(cell);
      cells.push(cell);
    }
    setInterval(() => {
      const target = cells[Math.floor(Math.random() * cells.length)];
      const lvl = levels[Math.floor(Math.random() * levels.length)];
      target.className = `gh-cell ${lvl}`.trim();
    }, 320);
  }
  window.addEventListener("resize", () => {
    if (activeLink) moveIndicator(activeLink);
  });

  // 3. Cursor Glow + Botões Magnéticos + 3D Tilt
  const cursorGlow = document.getElementById("cursorGlow");
  window.addEventListener("mousemove", (e) => {
    if (cursorGlow) {
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  });

  document.querySelectorAll(".btn-magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  document.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1000px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  // 4. Terminal Interativo com comandos reais
  const terminalOutput = document.getElementById("terminalOutput");
  const terminalForm = document.getElementById("terminalForm");
  const terminalInput = document.getElementById("terminalInput");

  const cmdOutputs = {
    sites: "$ tsls deploy --target=web --theme=github-dark\n✓ UI responsiva + alta velocidade configurada\n✓ SEO técnico & domínio .com.br prontos\n✓ Integração direta com WhatsApp & Instagram\n→ Status: Site pronto para converter clientes.",
    automacao: "$ python automate.py --source=pdf,ofx,excel\n✓ Extraindo dados e validando lançamentos...\n✓ Zero retrabalho manual na rotina\n✓ Relatórios gerados em segundos\n→ Status: Operação automatizada com segurança.",
    ia: "$ tsls agent start --core=genos-arc1\n✓ Modelo de IA conectado aos processos\n✓ Triagem inteligente por texto e voz ativa\n✓ Supervisão e logs auditáveis habilitados\n→ Status: Assistente pronto para sua equipe.",
    projetos: "$ ls ./portfolio\n• ML Contadora (mlcontadora.com.br)\n• Waleska Barbosa Lash (waleska-barbosa-lash.web.app)\n• ML Gestão Operacional (Sistema Interno)\n• FinanceAgent & Cronos (Python + SQLite)",
    stack: "$ cat stack.json\n{ lang: ['Python', 'JS', 'HTML/CSS'], db: ['SQLite WAL'], host: ['Firebase', 'GitHub Pages'] }",
    contato: "$ whoami --contact\nWhatsApp: (27) 99257-7542\nInstagram: @tslopesolutions\nGitHub: github.com/tslopes88",
    help: "Comandos disponíveis: sites, automacao, ia, projetos, stack, contato, clear"
  };

  let typingTimer = null;
  const runCommand = (cmd) => {
    if (!terminalOutput) return;
    const clean = (cmd || "").trim().toLowerCase();
    if (clean === "clear") {
      clearTimeout(typingTimer);
      terminalOutput.textContent = "";
      return;
    }
    const text = cmdOutputs[clean] || `Comando '${clean}' não encontrado.\n${cmdOutputs.help}`;
    clearTimeout(typingTimer);
    let idx = 0;
    terminalOutput.textContent = "";
    const step = () => {
      if (idx <= text.length) {
        terminalOutput.textContent = text.slice(0, idx);
        idx += 3;
        typingTimer = setTimeout(step, 14);
      }
    };
    step();
  };

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      runCommand(btn.dataset.cmd);
    });
  });

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runCommand(terminalInput.value);
      terminalInput.value = "";
    });
  }
  runCommand("sites");

  // 5. Filtro de Projetos
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const filter = btn.dataset.filter;
      document.querySelectorAll(".project-entry").forEach((item) => {
        item.hidden = !(filter === "all" || item.dataset.category === filter);
      });
    });
  });

  // 6. FAQ Accordion
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      if (btn.nextElementSibling) btn.nextElementSibling.hidden = expanded;
    });
  });

  // 7. Lightbox para Interfaces
  const imgModal = document.getElementById("imgModal");
  const modalImg = document.getElementById("modalImg");
  const closeModal = document.getElementById("closeModal");
  const modalBackdrop = document.getElementById("modalBackdrop");

  const hideImgModal = () => { if (imgModal) imgModal.hidden = true; };
  document.querySelectorAll("[data-lightbox]").forEach((img) => {
    img.addEventListener("click", () => {
      if (!imgModal || !modalImg) return;
      modalImg.src = img.getAttribute("src");
      modalImg.alt = img.getAttribute("alt") || "Interface";
      imgModal.hidden = false;
    });
  });
  if (closeModal) closeModal.addEventListener("click", hideImgModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", hideImgModal);

  // 8. Paleta de Comandos Ctrl+K
  const cmdModal = document.getElementById("cmdModal");
  const cmdTrigger = document.getElementById("cmdTrigger");
  const cmdBackdrop = document.getElementById("cmdBackdrop");
  const toggleCmd = (show) => { if (cmdModal) cmdModal.hidden = !show; };

  if (cmdTrigger) cmdTrigger.addEventListener("click", () => toggleCmd(true));
  if (cmdBackdrop) cmdBackdrop.addEventListener("click", () => toggleCmd(false));
  document.querySelectorAll("[data-cmd-link]").forEach((a) => {
    a.addEventListener("click", () => toggleCmd(false));
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      toggleCmd(cmdModal ? cmdModal.hidden : true);
    } else if (e.key === "Escape") {
      hideImgModal();
      toggleCmd(false);
    }
  });

  // 9. Copiar WhatsApp
  const copyBtn = document.getElementById("copyWhatsAppBtn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", async () => {
      const val = copyBtn.dataset.copy || "(27) 99257-7542";
      try {
        await navigator.clipboard.writeText(val);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "✓ Número copiado!";
        setTimeout(() => { copyBtn.textContent = orig; }, 2200);
      } catch (_) {}
    });
  }

  // 10. Simulador de Escopo / Orçamento para WhatsApp
  const simPreview = document.getElementById("simPreviewCode");
  const simSendBtn = document.getElementById("simSendBtn");
  const simClientInput = document.getElementById("simClientName");
  const simServiceBtns = document.querySelectorAll(".sim-chip");
  const simExtraBtns = document.querySelectorAll(".sim-extra");

  let selectedService = "Site Institucional";
  const selectedExtras = new Set();

  const updateSimulator = () => {
    if (!simPreview || !simSendBtn) return;
    const client = simClientInput && simClientInput.value.trim() ? simClientInput.value.trim() : "Não informado";
    const extrasList = Array.from(selectedExtras);

    const jsonObj = {
      servico: selectedService,
      adicionais: extrasList.length ? extrasList : ["Nenhum"],
      cliente: client,
      status: "Pronto para análise gratuita"
    };
    simPreview.textContent = JSON.stringify(jsonObj, null, 2);

    const extrasText = extrasList.length ? `\nAdicionais: ${extrasList.join(", ")}` : "";
    const clientText = client !== "Não informado" ? `\nNome/Empresa: ${client}` : "";
    const msg = `Olá Thiago! Vi o site da TSLopeSolutions e gostaria de um orçamento.\n\nServiço: ${selectedService}${extrasText}${clientText}`;
    simSendBtn.href = `https://wa.me/5527992577542?text=${encodeURIComponent(msg)}`;
  };

  simServiceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      simServiceBtns.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      selectedService = btn.dataset.service || "Site Institucional";
      updateSimulator();
    });
  });

  simExtraBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.extra;
      if (!val) return;
      if (selectedExtras.has(val)) {
        selectedExtras.delete(val);
        btn.classList.remove("is-selected");
      } else {
        selectedExtras.add(val);
        btn.classList.add("is-selected");
      }
      updateSimulator();
    });
  });

  if (simClientInput) {
    simClientInput.addEventListener("input", updateSimulator);
  }

  document.querySelectorAll("[data-prefill]").forEach((link) => {
    link.addEventListener("click", () => {
      const targetService = link.dataset.prefill;
      simServiceBtns.forEach((b) => {
        const match = b.dataset.service === targetService;
        b.classList.toggle("is-selected", match);
        if (match) selectedService = targetService;
      });
      updateSimulator();
    });
  });

  updateSimulator();

  // 11. Assistente IA TSLS Copilot (Genos Lite)
  const aiToggle = document.getElementById("aiToggle");
  const aiWidget = document.getElementById("aiWidget");
  const aiClose = document.getElementById("aiClose");
  const aiMessages = document.getElementById("aiMessages");
  const aiForm = document.getElementById("aiForm");
  const aiInput = document.getElementById("aiInput");
  const cmdOpenAi = document.getElementById("cmdOpenAi");

  let aiBooted = false;
  let triageStep = 0;
  const triageData = { objetivo: "", rotina: "", nome: "" };

  const appendMsg = (text, who, waText = null) => {
    if (!aiMessages) return;
    const div = document.createElement("div");
    div.className = `ai-msg ${who === "user" ? "ai-msg-user" : "ai-msg-bot"}`;
    div.textContent = text;
    if (waText) {
      const a = document.createElement("a");
      a.className = "ai-msg-cta";
      a.href = `https://wa.me/5527992577542?text=${encodeURIComponent(waText)}`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Enviar diagnóstico no WhatsApp →";
      div.appendChild(document.createElement("br"));
      div.appendChild(a);
    }
    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  };

  const openAiWidget = () => {
    if (!aiWidget || !aiToggle) return;
    if (genosBubble) genosBubble.hidden = true;
    aiWidget.hidden = false;
    aiToggle.setAttribute("aria-expanded", "true");
    if (!aiBooted) {
      aiBooted = true;
      appendMsg(
        "Olá! Eu sou o Genos, assistente da TSLopeSolutions.\nPosso te ajudar a escolher um site, automação ou sistema sob medida. Clique em uma opção abaixo ou me diga o que você precisa!",
        "bot"
      );
    }
    if (aiInput) aiInput.focus();
  };

  const closeAiWidget = () => {
    if (!aiWidget || !aiToggle) return;
    aiWidget.hidden = true;
    aiToggle.setAttribute("aria-expanded", "false");
  };

  let wasDragged = false;
  if (aiToggle) {
    aiToggle.addEventListener("click", () => {
      if (wasDragged) {
        wasDragged = false;
        return;
      }
      if (aiWidget.hidden) openAiWidget();
      else closeAiWidget();
    });
  }
  if (aiClose) aiClose.addEventListener("click", closeAiWidget);
  if (cmdOpenAi) {
    cmdOpenAi.addEventListener("click", () => {
      toggleCmd(false);
      openAiWidget();
    });
  }

  // Arrastar o Genos livremente pela tela (mouse e toque)
  const genosDock = document.getElementById("genosDock");
  if (genosDock && aiToggle) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    aiToggle.addEventListener("pointerdown", (e) => {
      dragging = true;
      wasDragged = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = genosDock.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
      aiToggle.classList.add("is-dragging");
      aiToggle.setPointerCapture(e.pointerId);
    });

    aiToggle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) wasDragged = true;
      if (!wasDragged) return;

      const maxLeft = window.innerWidth - genosDock.offsetWidth - 8;
      const maxTop = window.innerHeight - genosDock.offsetHeight - 8;
      const nextLeft = Math.max(8, Math.min(maxLeft, originLeft + dx));
      const nextTop = Math.max(8, Math.min(maxTop, originTop + dy));

      genosDock.style.left = `${nextLeft}px`;
      genosDock.style.top = `${nextTop}px`;
      genosDock.style.right = "auto";
      genosDock.style.bottom = "auto";
    });

    const stopDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      aiToggle.classList.remove("is-dragging");
      try { aiToggle.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    aiToggle.addEventListener("pointerup", stopDrag);
    aiToggle.addEventListener("pointercancel", stopDrag);
  }

  const getAiReply = (raw) => {
    const q = raw.toLowerCase();
    if (triageStep === 1) {
      triageData.objetivo = raw;
      triageStep = 2;
      return { text: "Perfeito! Etapa 2 de 3: qual é o seu ramo ou a tarefa que hoje te toma mais tempo?" };
    }
    if (triageStep === 2) {
      triageData.rotina = raw;
      triageStep = 3;
      return { text: "Entendido. Etapa 3 de 3: qual é o seu nome ou nome da empresa?" };
    }
    if (triageStep === 3) {
      triageData.nome = raw;
      triageStep = 0;
      const waSummary = `Olá Thiago! Fiz a triagem com o Genos no site.\n\nNome/Empresa: ${triageData.nome}\nObjetivo: ${triageData.objetivo}\nRamo/Rotina: ${triageData.rotina}`;
      return {
        text: `Diagnóstico pronto, ${triageData.nome}! Clique abaixo para enviar esse resumo direto para o Thiago no WhatsApp:`,
        wa: waSummary
      };
    }
    if (q.includes("triagem")) {
      triageStep = 1;
      return { text: "Vamos lá! Etapa 1 de 3: você busca um Site, uma Automação de rotinas, um Sistema sob medida ou Integração com IA?" };
    }
    if (q.includes("site") || q.includes("landing") || q.includes("domínio") || q.includes("hospedagem")) {
      return {
        text: "Criamos sites institucionais, landing pages e páginas para negócios locais (como ML Assessoria e Waleska Lash), responsivos, com SEO e prontos para domínio .com.br em hospedagem gratuita (Firebase ou GitHub Pages).",
        wa: "Olá Thiago! Conversei com o TSLS Copilot e quero saber sobre a criação de um site."
      };
    }
    if (q.includes("automat") || q.includes("planilha") || q.includes("pdf") || q.includes("ofx") || q.includes("xml")) {
      return {
        text: "Desenvolvemos automações em Python para ler extratos PDF/OFX/Excel, somar XMLs, gerar relatórios e enviar alertas no WhatsApp/Telegram sem trabalho manual.",
        wa: "Olá Thiago! Conversei com o TSLS Copilot e quero automatizar uma rotina na minha empresa."
      };
    }
    if (q.includes("sistema") || q.includes("financeagent") || q.includes("cronos") || q.includes("pronto")) {
      return {
        text: "Temos sistemas reais em operação: ML Gestão Operacional (rotinas contábeis), FinanceAgent (conciliação OFX/CSV local-first em SQLite WAL) e Cronos (gestão financeira). Também criamos sistemas web/desktop sob medida.",
        wa: "Olá Thiago! Conversei com o TSLS Copilot e tenho interesse em um sistema sob medida / pronto."
      };
    }
    if (q.includes("ia") || q.includes("genos") || q.includes("intelig")) {
      return {
        text: "Integramos assistentes de IA para triagem de clientes, atendimento por texto/voz e classificação automática de dados (como no projeto Genos IA), sempre com supervisão e segurança.",
        wa: "Olá Thiago! Conversei com o TSLS Copilot e quero saber sobre integração de IA."
      };
    }
    if (q.includes("preço") || q.includes("valor") || q.includes("quanto") || q.includes("orçamento")) {
      return {
        text: "Como cada projeto tem um escopo diferente, fazemos uma análise gratuita de 15 min (ou você pode usar o Simulador de Pedido aqui na página). Quer iniciar a triagem rápida?"
      };
    }
    return {
      text: "Posso te orientar sobre Sites, Automações Python/PDF/OFX, Sistemas (FinanceAgent, Cronos, Gestão Operacional) ou Integração de IA. Se preferir, clique em '✦ Triagem rápida' abaixo!",
      wa: `Olá Thiago! Deixei uma pergunta no TSLS Copilot: "${raw}"`
    };
  };

  const handleAiSend = (text) => {
    const clean = (text || "").trim();
    if (!clean) return;
    appendMsg(clean, "user");
    const typing = document.createElement("div");
    typing.className = "ai-msg ai-msg-bot";
    typing.style.opacity = "0.7";
    typing.textContent = "Genos está analisando...";
    if (aiMessages) {
      aiMessages.appendChild(typing);
      aiMessages.scrollTop = aiMessages.scrollHeight;
    }
    setTimeout(() => {
      if (typing.parentNode) typing.remove();
      const reply = getAiReply(clean);
      appendMsg(reply.text, "bot", reply.wa || null);
    }, 450);
  };

  // Interação viva do Genos na página (olhar seguindo o mouse + balão contextual no scroll)
  const genosMiniImg = document.getElementById("genosMiniImg");
  const genosBubble = document.getElementById("genosBubble");
  const genosBubbleText = document.getElementById("genosBubbleText");
  const genosBubbleClose = document.getElementById("genosBubbleClose");
  let bubbleDismissed = false;

  if (genosMiniImg) {
    window.addEventListener("mousemove", (e) => {
      const rect = genosMiniImg.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 320));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / 320));
      genosMiniImg.style.transform = `translate(${(dx * 2.2).toFixed(1)}px, ${(dy * 2.2).toFixed(1)}px) rotate(${(dx * 6).toFixed(1)}deg)`;
    });
  }

  if (genosBubbleClose && genosBubble) {
    genosBubbleClose.addEventListener("click", (e) => {
      e.stopPropagation();
      bubbleDismissed = true;
      genosBubble.hidden = true;
    });
  }

  if (genosBubble) {
    genosBubble.addEventListener("click", () => {
      genosBubble.hidden = true;
      openAiWidget();
    });
  }

  const genosReactions = [
    { id: "#demonstracao", msg: "Esse aí sou eu em ação no Genos IA!" },
    { id: "#solucoes", msg: "Posso indicar a solução ideal pro seu negócio." },
    { id: "#projetos", msg: "Clique nas interfaces para ampliar ou me pergunte!" },
    { id: "#orcamento", msg: "Monte seu escopo aqui ou faça a triagem comigo!" },
    { id: "#contato", msg: "Diagnóstico gratuito em 15 min no WhatsApp!" }
  ];

  let lastReaction = "";
  setTimeout(() => {
    if (!bubbleDismissed && aiWidget && aiWidget.hidden && genosBubble) {
      genosBubble.hidden = false;
    }
  }, 1800);

  window.addEventListener("scroll", () => {
    if (bubbleDismissed || !aiWidget || !aiWidget.hidden || !genosBubble || !genosBubbleText) return;
    const pos = window.scrollY + window.innerHeight * 0.45;
    for (const r of genosReactions) {
      const el = document.querySelector(r.id);
      if (el && el.offsetTop <= pos && el.offsetTop + el.offsetHeight > pos) {
        if (lastReaction !== r.id) {
          lastReaction = r.id;
          genosBubbleText.textContent = r.msg;
          genosBubble.hidden = false;
        }
        break;
      }
    }
  });

  if (aiForm && aiInput) {
    aiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleAiSend(aiInput.value);
      aiInput.value = "";
    });
  }

  document.querySelectorAll("[data-ai-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleAiSend(btn.dataset.aiQ);
    });
  });

  // 12. Scroll Reveal + Efeito Scramble
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_";
  const scrambleText = (el) => {
    const target = el.dataset.scramble;
    if (!target) return;
    let iter = 0;
    const interval = setInterval(() => {
      el.textContent = target
        .split("")
        .map((c, i) => (i < iter || c === " " ? target[i] : chars[Math.floor(Math.random() * chars.length)]))
        .join("");
      if (iter >= target.length) clearInterval(interval);
      iter += 0.5;
    }, 24);
  };

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          const scr = entry.target.querySelector("[data-scramble]") || (entry.target.hasAttribute("data-scramble") ? entry.target : null);
          if (scr) scrambleText(scr);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 11. Canvas 2D Rede Neural + Pacotes de Dados pulsantes
  const canvas = document.getElementById("tech-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let nodes = [];
    const mouse = { x: null, y: null, radius: 160 };

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initNodes();
    });
    window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("mouseout", () => { mouse.x = null; mouse.y = null; });

    const colors = ["rgba(47, 129, 247, 0.65)", "rgba(188, 140, 255, 0.5)", "rgba(63, 185, 80, 0.5)"];
    class Node {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.55;
        this.vy = (Math.random() - 0.5) * 0.55;
        this.r = Math.random() * 1.9 + 0.9;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }
      draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function initNodes() {
      nodes = [];
      const count = Math.min(95, Math.floor((width * height) / 15500));
      for (let i = 0; i < count; i++) nodes.push(new Node());
    }
    initNodes();

    let tick = 0;
    function animate() {
      tick += 0.025;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].update();
        nodes[i].draw();
        for (let j = i + 1; j < nodes.length; j++) {
          const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (dist < 125) {
            ctx.strokeStyle = `rgba(48, 54, 61, ${(1 - dist / 125) * 0.78})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();

            // Pacote de dados viajando entre nós próximos
            if ((i + j) % 19 === 0) {
              const t = (tick + i * 0.17) % 1;
              const px = nodes[i].x + (nodes[j].x - nodes[i].x) * t;
              const py = nodes[i].y + (nodes[j].y - nodes[i].y) * t;
              ctx.fillStyle = "rgba(88, 166, 255, 0.85)";
              ctx.beginPath();
              ctx.arc(px, py, 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        if (mouse.x !== null) {
          const md = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
          if (md < mouse.radius) {
            ctx.strokeStyle = `rgba(47, 129, 247, ${(1 - md / mouse.radius) * 0.58})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animate);
    }
    animate();
  }
});

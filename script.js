document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  // Toast de feedback global
  const siteToast = document.getElementById("siteToast");
  let toastTimer = null;
  const showToast = (message) => {
    if (!siteToast || !message) return;
    siteToast.textContent = message;
    siteToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      siteToast.hidden = true;
    }, 2600);
  };

  // Modo Foco (redução manual de animações e fundo)
  const focusModeBtn = document.getElementById("focusModeBtn");
  const cmdFocusToggle = document.getElementById("cmdFocusToggle");
  const FOCUS_STORAGE_KEY = "tsls_focus_mode";
  let syncCanvasMotion = () => {};
  const isReduced = () => prefersReducedMotion || document.body.classList.contains("focus-mode");

  const setFocusMode = (active, notify = false) => {
    document.body.classList.toggle("focus-mode", active);
    if (focusModeBtn) {
      focusModeBtn.classList.toggle("is-active", active);
      focusModeBtn.setAttribute("aria-pressed", String(active));
    }
    try { localStorage.setItem(FOCUS_STORAGE_KEY, active ? "1" : "0"); } catch (_) { }
    syncCanvasMotion();
    if (notify) {
      showToast(active ? "Modo foco ativado (efeitos reduzidos)." : "Modo visual completo reativado.");
    }
  };

  let savedFocus = false;
  try { savedFocus = localStorage.getItem(FOCUS_STORAGE_KEY) === "1"; } catch (_) { }
  if (savedFocus) setFocusMode(true, false);

  if (focusModeBtn) {
    focusModeBtn.addEventListener("click", () => {
      setFocusMode(!document.body.classList.contains("focus-mode"), true);
    });
  }
  if (cmdFocusToggle) {
    cmdFocusToggle.addEventListener("click", () => {
      toggleCmd(false);
      setFocusMode(!document.body.classList.contains("focus-mode"), true);
    });
  }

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

  // 2. Navegação ativa + Progresso de leitura + Reações no scroll (listener único)
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.querySelector(".site-header");
  const navIndicator = document.getElementById("navIndicator");
  const navLinks = Array.from(document.querySelectorAll(".main-nav a[data-nav]"));
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  const scrollHud = document.getElementById("scrollHud");
  const scrollPct = document.getElementById("scrollPct");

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

  if (scrollHud) {
    scrollHud.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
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
    if (!prefersReducedMotion) {
      setInterval(() => {
        if (document.hidden) return;
        const target = cells[Math.floor(Math.random() * cells.length)];
        const lvl = levels[Math.floor(Math.random() * levels.length)];
        target.className = `gh-cell ${lvl}`.trim();
      }, 360);
    }
  }

  // 3. Efeitos de ponteiro fino (Cursor Glow, Botões Magnéticos, 3D Tilt, Spotlight)
  const cursorGlow = document.getElementById("cursorGlow");
  if (isFinePointer) {
    window.addEventListener("mousemove", (e) => {
      if (isReduced()) return;
      if (cursorGlow) {
        cursorGlow.style.opacity = "1";
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      }
    }, { passive: true });

    document.querySelectorAll(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        if (isReduced()) return;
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
        if (isReduced()) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });

    document.querySelectorAll(".spotlight-item").forEach((item) => {
      item.addEventListener("mousemove", (e) => {
        if (isReduced()) return;
        const rect = item.getBoundingClientRect();
        item.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
        item.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
      });
    });
  }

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
    contato: "$ whoami --contact\nWhatsApp: (27) 99257-7542\nInstagram: @tslopesolutions\nGitHub: github.com/tslopesolutions",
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
    if (isReduced()) {
      terminalOutput.textContent = text;
      return;
    }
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

  // 7. Lightbox para Interfaces (mouse e teclado)
  const imgModal = document.getElementById("imgModal");
  const modalImg = document.getElementById("modalImg");
  const closeModal = document.getElementById("closeModal");
  const modalBackdrop = document.getElementById("modalBackdrop");

  const openImgModal = (img) => {
    if (!imgModal || !modalImg) return;
    modalImg.src = img.getAttribute("src");
    modalImg.alt = img.getAttribute("alt") || "Interface";
    imgModal.hidden = false;
    if (closeModal) closeModal.focus();
  };
  const hideImgModal = () => { if (imgModal) imgModal.hidden = true; };

  document.querySelectorAll("[data-lightbox]").forEach((img) => {
    img.addEventListener("click", () => openImgModal(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openImgModal(img);
      }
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

  // 9. Copiar WhatsApp
  const copyBtn = document.getElementById("copyWhatsAppBtn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", async () => {
      const val = copyBtn.dataset.copy || "(27) 99257-7542";
      try {
        await navigator.clipboard.writeText(val);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "✓ Número copiado!";
        showToast("WhatsApp (27) 99257-7542 copiado!");
        setTimeout(() => { copyBtn.textContent = orig; }, 2200);
      } catch (_) { }
    });
  }

  const downloadVcfBtn = document.getElementById("downloadVcfBtn");
  if (downloadVcfBtn) {
    downloadVcfBtn.addEventListener("click", () => {
      showToast("Cartão de contato TSLopeSolutions.vcf baixado.");
    });
  }

  // 9B. Modal de Ficha Técnica dos Projetos
  const specModal = document.getElementById("specModal");
  const specBackdrop = document.getElementById("specBackdrop");
  const closeSpecModal = document.getElementById("closeSpecModal");
  const specTag = document.getElementById("specTag");
  const specTitle = document.getElementById("specTitle");
  const specSummary = document.getElementById("specSummary");
  const specChallenge = document.getElementById("specChallenge");
  const specDelivery = document.getElementById("specDelivery");
  const specStack = document.getElementById("specStack");
  const specRuntime = document.getElementById("specRuntime");
  const specPrimaryLink = document.getElementById("specPrimaryLink");
  const specQuoteBtn = document.getElementById("specQuoteBtn");

  const projectSpecs = {
    "ml-site": {
      tag: "Site institucional • Produção",
      tagClass: "tag-blue",
      title: "ML Assessoria Contábil",
      summary: "Presença digital profissional voltada para explicar a atuação em Salão-Parceiro e gerar atendimento direto pelo WhatsApp.",
      challenge: "Estruturar serviços contábeis de forma clara para clientes no celular e conectar a página ao domínio oficial .com.br.",
      delivery: "Site institucional responsivo, navegação objetiva, ferramentas úteis integradas e conversão direta para o WhatsApp da contadora.",
      stack: ["HTML5 Semântico", "CSS Responsivo", "JavaScript", "SEO Local"],
      runtime: "Produção em mlcontadora.com.br",
      url: "https://mlcontadora.com.br/",
      urlLabel: "Visitar mlcontadora.com.br ↗",
      prefill: "Site Institucional"
    },
    "waleska": {
      tag: "Site de beleza • Firebase Hosting",
      tagClass: "tag-purple",
      title: "Waleska Barbosa Lash Design",
      summary: "Página única criada a partir do banner e da tabela promocional da cliente, unindo identidade visual exclusiva e agendamento rápido.",
      challenge: "Substituir imagens e tabelas dispersas por um link rápido para divulgação no Instagram @wb.lash.",
      delivery: "Layout fiel à paleta lilás e marrom da cliente, galeria ampliável, FAQ e botões diretos para WhatsApp e Instagram.",
      stack: ["HTML5", "CSS3", "JavaScript", "Firebase Hosting"],
      runtime: "Produção em waleska-barbosa-lash.web.app (pronto para .com.br)",
      url: "https://waleska-barbosa-lash.web.app/",
      urlLabel: "Visitar site ao vivo ↗",
      prefill: "Landing Page de Vendas"
    },
    "ml-gestao": {
      tag: "Sistema Operacional • Uso Interno",
      tagClass: "tag-green",
      title: "ML Contabilidade — Gestão Operacional",
      summary: "Painel interno unificado que centraliza importação de extratos, conferência Extrato x Razão, somador XML e rotinas da equipe.",
      challenge: "Reduzir conferências manuais dispersas entre arquivos, planilhas e lembretes de prazos fiscais.",
      delivery: "Aplicação operacional com regras De-Para, agenda, mural fiscal e validação estruturada em um fluxo único.",
      stack: ["Python", "SQLite", "Interface Desktop/Web", "Automação XML/OFX"],
      runtime: "Uso interno em ambiente da equipe contábil",
      url: "https://wa.me/5527992577542?text=Ol%C3%A1%20Thiago!%20Gostaria%20de%20saber%20mais%20sobre%20sistemas%20operacionais%20como%20o%20ML%20Gest%C3%A3o.",
      urlLabel: "Solicitar demonstração no WhatsApp ↗",
      prefill: "Sistema Sob Medida"
    },
    "financeagent": {
      tag: "Dados // Conciliação",
      tagClass: "tag-blue",
      title: "FinanceAgent — Central Financeira",
      summary: "Plataforma desktop local-first para importar extratos OFX e CSV, validar lançamentos e acompanhar fluxo de caixa.",
      challenge: "Conciliar lotes de extratos sem depender de planilhas frágeis nem enviar dados sensíveis para servidores externos.",
      delivery: "Base SQLite em modo WAL com importação estruturada, categorização de despesas e painel executivo local.",
      stack: ["Python", "SQLite WAL", "Parser OFX/CSV", "Diagnóstico Financeiro"],
      runtime: "Execução local-first • Portfólio público no GitHub",
      url: "https://github.com/tslopesolutions/FinanceAgent-Portfolio",
      urlLabel: "Ver repositório no GitHub ↗",
      prefill: "Automação de Planilhas/PDF/OFX"
    },
    "cronos": {
      tag: "Finanças // Python",
      tagClass: "tag-purple",
      title: "Cronos — Conselheiro Financeiro",
      summary: "Aplicação local em Python e SQLite com modo privado e agente inteligente para organizar movimentações e orçamento 50/30/20.",
      challenge: "Centralizar contas, faturas e metas orçamentárias mantendo privacidade total dos registros no dispositivo.",
      delivery: "Interface local com categorização assistida, acompanhamento de faturas e visão consolidada de gastos.",
      stack: ["Python", "SQLite", "Modo Privado", "Agente IA"],
      runtime: "Aplicação local • Portfólio público no GitHub",
      url: "https://github.com/tslopesolutions/Cronos-Financas-Portfolio",
      urlLabel: "Ver repositório no GitHub ↗",
      prefill: "Sistema Sob Medida"
    },
    "genos": {
      tag: "IA // Assistentes",
      tagClass: "tag-green",
      title: "Genos IA — Assistente Configurável",
      summary: "Projeto de assistente com interação por texto e voz, painel modular e integração de automações locais sob confirmação.",
      challenge: "Unir interface visual, voz e execução segura de rotinas assistidas mantendo controle humano em ações críticas.",
      delivery: "Arquitetura modular com fluxo de comandos, logs estruturados e integrações configuráveis por ambiente.",
      stack: ["Python", "IA / LLM", "Voz & Texto", "Automação Modular"],
      runtime: "Aplicação modular • Apresentação no GitHub",
      url: "https://github.com/tslopesolutions/Genos_IA-Portfolio",
      urlLabel: "Ver apresentação no GitHub ↗",
      prefill: "Integração com IA"
    },
    "central": {
      tag: "Python // Estruturas de Dados",
      tagClass: "tag-purple",
      title: "Central de Atendimento",
      summary: "Sistema de terminal em Python para registrar chamados, organizar filas, priorizar solicitações e consultar protocolos.",
      challenge: "Aplicar estruturas de dados de forma prática para ordenar atendimentos sem perder rastreabilidade de histórico.",
      delivery: "Fluxo completo de abertura, triagem por prioridade e consulta rápida por protocolo em terminal.",
      stack: ["Python", "Filas & Prioridade", "CLI Estruturada"],
      runtime: "Projeto acadêmico • Código público no GitHub",
      url: "https://github.com/tslopesolutions/Trabalho_Final_Central_Atendimento",
      urlLabel: "Ver repositório no GitHub ↗",
      prefill: "Sistema Sob Medida"
    }
  };

  let specPrefillTarget = "Site Institucional";
  const hideSpecModal = () => {
    if (specModal) specModal.hidden = true;
  };
  const openSpecModal = (key) => {
    const item = projectSpecs[key];
    if (!item || !specModal) return;
    if (specTag) {
      specTag.textContent = item.tag;
      specTag.className = `project-tag ${item.tagClass}`;
    }
    if (specTitle) specTitle.textContent = item.title;
    if (specSummary) specSummary.textContent = item.summary;
    if (specChallenge) specChallenge.textContent = item.challenge;
    if (specDelivery) specDelivery.textContent = item.delivery;
    if (specRuntime) specRuntime.textContent = item.runtime;
    if (specStack) {
      specStack.textContent = "";
      item.stack.forEach((tech) => {
        const badge = document.createElement("span");
        badge.textContent = tech;
        specStack.appendChild(badge);
      });
    }
    if (specPrimaryLink) {
      specPrimaryLink.href = item.url;
      specPrimaryLink.textContent = item.urlLabel;
    }
    specPrefillTarget = item.prefill || "Site Institucional";
    specModal.hidden = false;
    if (closeSpecModal) closeSpecModal.focus();
  };

  document.querySelectorAll("[data-project-spec]").forEach((btn) => {
    btn.addEventListener("click", () => openSpecModal(btn.dataset.projectSpec));
  });
  if (closeSpecModal) closeSpecModal.addEventListener("click", hideSpecModal);
  if (specBackdrop) specBackdrop.addEventListener("click", hideSpecModal);

  // 10. Simulador de Escopo / Orçamento com highlight DOM seguro + UTMs + Copiar resumo
  const simPreview = document.getElementById("simPreviewCode");
  const simSendBtn = document.getElementById("simSendBtn");
  const simCopyBtn = document.getElementById("simCopyBtn");
  const simClientInput = document.getElementById("simClientName");
  const simServiceBtns = document.querySelectorAll(".sim-chip");
  const simExtraBtns = document.querySelectorAll(".sim-extra");

  let selectedService = "Site Institucional";
  const selectedExtras = new Set();
  let lastOrderSummary = "";

  // Captura UTMs se o visitante veio de campanha
  const urlParams = new URLSearchParams(window.location.search);
  const utmTags = ["utm_source", "utm_medium", "utm_campaign", "utm_term"]
    .map((key) => {
      const val = urlParams.get(key);
      return val ? `${key}=${val}` : "";
    })
    .filter(Boolean);

  const appendJsonToken = (parent, cls, text) => {
    const span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = text;
    parent.appendChild(span);
  };

  const renderHighlightedScope = (jsonObj) => {
    if (!simPreview) return;
    simPreview.textContent = "";
    const keys = Object.keys(jsonObj);
    appendJsonToken(simPreview, "json-punc", "{\n");
    keys.forEach((k, idx) => {
      const val = jsonObj[k];
      appendJsonToken(simPreview, "json-punc", "  ");
      appendJsonToken(simPreview, "json-key", `"${k}"`);
      appendJsonToken(simPreview, "json-punc", ": ");
      if (Array.isArray(val)) {
        appendJsonToken(simPreview, "json-punc", "[\n");
        val.forEach((item, j) => {
          appendJsonToken(simPreview, "json-punc", "    ");
          appendJsonToken(simPreview, "json-str", JSON.stringify(item));
          appendJsonToken(simPreview, "json-punc", j < val.length - 1 ? ",\n" : "\n");
        });
        appendJsonToken(simPreview, "json-punc", "  ]");
      } else {
        const cls = k === "status" ? "json-status" : "json-str";
        appendJsonToken(simPreview, cls, JSON.stringify(val));
      }
      appendJsonToken(simPreview, "json-punc", idx < keys.length - 1 ? ",\n" : "\n");
    });
    appendJsonToken(simPreview, "json-punc", "}");
  };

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
    renderHighlightedScope(jsonObj);

    const extrasText = extrasList.length ? `\nAdicionais: ${extrasList.join(", ")}` : "";
    const clientText = client !== "Não informado" ? `\nNome/Empresa: ${client}` : "";
    const utmText = utmTags.length ? `\nOrigem: ${utmTags.join(" | ")}` : "";
    lastOrderSummary = `Olá Thiago! Vi o site da TSLopeSolutions e gostaria de um orçamento.\n\nServiço: ${selectedService}${extrasText}${clientText}${utmText}`;
    simSendBtn.href = `https://wa.me/5527992577542?text=${encodeURIComponent(lastOrderSummary)}`;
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

  if (simCopyBtn && navigator.clipboard) {
    simCopyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(lastOrderSummary);
        showToast("Resumo do pedido copiado para a área de transferência!");
      } catch (_) { }
    });
  }

  const selectSimulatorService = (targetService) => {
    if (!targetService) return;
    simServiceBtns.forEach((b) => {
      const match = b.dataset.service === targetService;
      b.classList.toggle("is-selected", match);
      if (match) selectedService = targetService;
    });
    updateSimulator();
  };

  if (specQuoteBtn) {
    specQuoteBtn.addEventListener("click", () => {
      selectSimulatorService(specPrefillTarget);
      hideSpecModal();
    });
  }

  document.querySelectorAll("[data-prefill]").forEach((link) => {
    link.addEventListener("click", () => {
      selectSimulatorService(link.dataset.prefill);
    });
  });

  updateSimulator();

  // 11. Assistente IA Genos (com memória de sessão e controles modernos)
  const aiToggle = document.getElementById("aiToggle");
  const aiWidget = document.getElementById("aiWidget");
  const aiClear = document.getElementById("aiClear");
  const aiClose = document.getElementById("aiClose");
  const aiMessages = document.getElementById("aiMessages");
  const aiForm = document.getElementById("aiForm");
  const aiInput = document.getElementById("aiInput");
  const cmdOpenAi = document.getElementById("cmdOpenAi");
  const genosDock = document.getElementById("genosDock");
  const genosMiniImg = document.getElementById("genosMiniImg");
  const genosBubble = document.getElementById("genosBubble");
  const genosBubbleText = document.getElementById("genosBubbleText");
  const genosBubbleClose = document.getElementById("genosBubbleClose");

  const GENOS_HISTORY_KEY = "tsls_genos_history_v1";
  const GENOS_WELCOME =
    "Olá! Eu sou o Genos, assistente da TSLopeSolutions.\nPosso tirar dúvidas sobre sites, automações em Python, sistemas sob medida, prazos ou iniciar uma triagem rápida com você.";

  let aiBooted = false;
  let triageStep = 0;
  let bubbleDismissed = false;
  let chatHistory = [];
  const triageData = { objetivo: "", rotina: "", nome: "" };

  const saveChatHistory = () => {
    try {
      sessionStorage.setItem(GENOS_HISTORY_KEY, JSON.stringify(chatHistory.slice(-30)));
    } catch (_) { }
  };

  const loadChatHistory = () => {
    try {
      const raw = sessionStorage.getItem(GENOS_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  };

  const positionAiWidget = () => {
    if (!aiWidget || !genosDock) return;
    if (!genosDock.style.left || window.innerWidth <= 480) {
      aiWidget.style.left = "";
      aiWidget.style.right = "";
      aiWidget.style.top = "";
      aiWidget.style.bottom = "";
      return;
    }
    const dockRect = genosDock.getBoundingClientRect();
    const wWidth = Math.min(390, window.innerWidth - 32);
    const wHeight = Math.min(540, Math.round(window.innerHeight * 0.76));
    const left = Math.max(16, Math.min(window.innerWidth - wWidth - 16, dockRect.right - wWidth));
    const spaceAbove = dockRect.top - 16;
    const top =
      spaceAbove >= Math.min(320, wHeight)
        ? Math.max(16, dockRect.top - Math.min(wHeight, spaceAbove) - 10)
        : Math.min(window.innerHeight - wHeight - 16, dockRect.bottom + 10);

    aiWidget.style.right = "auto";
    aiWidget.style.bottom = "auto";
    aiWidget.style.left = `${left}px`;
    aiWidget.style.top = `${Math.max(16, top)}px`;
  };

  const clampGenosDock = () => {
    if (!genosDock || !genosDock.style.left) return;
    const maxLeft = Math.max(8, window.innerWidth - genosDock.offsetWidth - 8);
    const maxTop = Math.max(8, window.innerHeight - genosDock.offsetHeight - 8);
    const curLeft = parseFloat(genosDock.style.left) || 0;
    const curTop = parseFloat(genosDock.style.top) || 0;
    genosDock.style.left = `${Math.max(8, Math.min(maxLeft, curLeft))}px`;
    genosDock.style.top = `${Math.max(8, Math.min(maxTop, curTop))}px`;
    if (aiWidget && !aiWidget.hidden) positionAiWidget();
  };

  const renderMsgElement = (entry) => {
    if (!aiMessages) return;
    const div = document.createElement("div");
    div.className = `ai-msg ${entry.who === "user" ? "ai-msg-user" : "ai-msg-bot"}`;
    div.textContent = entry.text;

    if (entry.wa || entry.navHash) {
      const actions = document.createElement("div");
      actions.className = "ai-msg-actions";
      if (entry.navHash) {
        const nav = document.createElement("a");
        nav.className = "ai-msg-nav";
        nav.href = entry.navHash;
        nav.textContent = entry.navLabel || "Ir para a seção ↓";
        nav.addEventListener("click", () => {
          if (window.innerWidth <= 760) closeAiWidget();
        });
        actions.appendChild(nav);
      }
      if (entry.wa) {
        const a = document.createElement("a");
        a.className = "ai-msg-cta";
        a.href = `https://wa.me/5527992577542?text=${encodeURIComponent(entry.wa)}`;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Enviar diagnóstico no WhatsApp →";
        actions.appendChild(a);
      }
      div.appendChild(actions);
    }

    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  };

  const appendMsg = (text, who, extra = {}, persist = true) => {
    const entry = {
      text,
      who,
      wa: extra.wa || null,
      navHash: extra.navHash || null,
      navLabel: extra.navLabel || null
    };
    renderMsgElement(entry);
    if (persist) {
      chatHistory.push(entry);
      saveChatHistory();
    }
  };

  const openAiWidget = () => {
    if (!aiWidget || !aiToggle) return;
    if (genosBubble) genosBubble.hidden = true;
    positionAiWidget();
    aiWidget.hidden = false;
    document.body.classList.add("ai-open");
    aiToggle.setAttribute("aria-expanded", "true");
    if (!aiBooted) {
      aiBooted = true;
      const saved = loadChatHistory();
      if (saved.length) {
        chatHistory = saved;
        saved.forEach((entry) => renderMsgElement(entry));
      } else {
        appendMsg(GENOS_WELCOME, "bot");
      }
    }
    if (aiInput) aiInput.focus();
  };

  const closeAiWidget = () => {
    if (!aiWidget || !aiToggle) return;
    aiWidget.hidden = true;
    document.body.classList.remove("ai-open");
    aiToggle.setAttribute("aria-expanded", "false");
  };

  if (aiClear) {
    aiClear.addEventListener("click", () => {
      triageStep = 0;
      chatHistory = [];
      try { sessionStorage.removeItem(GENOS_HISTORY_KEY); } catch (_) { }
      if (aiMessages) aiMessages.textContent = "";
      appendMsg(GENOS_WELCOME, "bot");
      showToast("Conversa com o Genos reiniciada.");
      if (aiInput) aiInput.focus();
    });
  }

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

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      toggleCmd(cmdModal ? cmdModal.hidden : true);
    } else if (e.key === "Escape") {
      hideImgModal();
      hideSpecModal();
      toggleCmd(false);
      closeAiWidget();
    }
  });

  // Arrastar o Genos livremente pela tela (mouse e toque)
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
      if (aiWidget && !aiWidget.hidden) positionAiWidget();
    });

    const stopDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      aiToggle.classList.remove("is-dragging");
      try { aiToggle.releasePointerCapture(e.pointerId); } catch (_) { }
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
        wa: "Olá Thiago! Conversei com o Genos no site e quero saber sobre a criação de um site."
      };
    }
    if (q.includes("automat") || q.includes("planilha") || q.includes("pdf") || q.includes("ofx") || q.includes("xml")) {
      return {
        text: "Desenvolvemos automações em Python para ler extratos PDF/OFX/Excel, somar XMLs, gerar relatórios e enviar alertas no WhatsApp/Telegram sem trabalho manual.",
        wa: "Olá Thiago! Conversei com o Genos no site e quero automatizar uma rotina na minha empresa."
      };
    }
    if (q.includes("sistema") || q.includes("financeagent") || q.includes("cronos") || q.includes("pronto")) {
      return {
        text: "Temos sistemas reais em operação: ML Gestão Operacional (rotinas contábeis), FinanceAgent (conciliação OFX/CSV local-first em SQLite WAL) e Cronos (gestão financeira). Também criamos sistemas web/desktop sob medida.",
        wa: "Olá Thiago! Conversei com o Genos no site e tenho interesse em um sistema sob medida / pronto."
      };
    }
    if (q.includes("ia") || q.includes("genos") || q.includes("intelig")) {
      return {
        text: "Integramos assistentes de IA para triagem de clientes, atendimento por texto/voz e classificação automática de dados (como no projeto Genos IA), sempre com supervisão e segurança.",
        wa: "Olá Thiago! Conversei com o Genos no site e quero saber sobre integração de IA."
      };
    }
    if (q.includes("preço") || q.includes("valor") || q.includes("quanto") || q.includes("orçamento")) {
      return {
        text: "Cada projeto tem um escopo próprio. Fazemos uma análise gratuita de 15 min no WhatsApp ou você pode montar seu pedido direto no Simulador da página. Quer iniciar a triagem rápida?",
        navHash: "#orcamento",
        navLabel: "Abrir Simulador de Pedido ↓"
      };
    }
    if (q.includes("prazo") || q.includes("demora") || q.includes("tempo") || q.includes("entrega")) {
      return {
        text: "O prazo varia conforme o projeto (landing page, site completo ou sistema sob medida). Depois de entender suas referências e materiais na conversa inicial de 15 min, já passamos o cronograma das 5 etapas."
      };
    }
    if (q.includes("calcul") || q.includes("econom") || q.includes("hora")) {
      return {
        text: "Você pode calcular em segundos quanto tempo sua rotina manual consome por mês e por ano usando a Calculadora de Rotina aqui no site.",
        navHash: "#calculadora",
        navLabel: "Abrir Calculadora de Rotina ↓"
      };
    }
    if (q.includes("contato") || q.includes("whatsapp") || q.includes("instagram") || q.includes("telefone") || q.includes("qrcode")) {
      return {
        text: "Você fala direto com o Thiago Lopes pelo WhatsApp (27) 99257-7542, pelo Instagram @tslopesolutions ou escaneando o QR Code na seção de Contato.",
        navHash: "#contato",
        navLabel: "Ir para Contato & QR Code ↓",
        wa: "Olá Thiago! Vim pelo assistente Genos no site."
      };
    }
    if (q.includes("dúvida") || q.includes("duvida") || q.includes("o que você") || q.includes("o que voce") || q.includes("ajuda") || /^(oi|ol[aá]|bom dia|boa tarde|boa noite)[!.?\s]*$/.test(q)) {
      return {
        text: "Consigo tirar suas dúvidas sobre:\n• Criação de sites (institucional, landing page e domínio .com.br)\n• Automações Python (PDF, OFX, XML e planilhas)\n• Sistemas prontos e sob medida (FinanceAgent, Cronos, Gestão)\n• Integração de IA e orçamento pelo Simulador\n\nMe diga o que você precisa ou clique em '✦ Triagem rápida' abaixo!"
      };
    }
    return {
      text: "Posso te orientar sobre Sites, Automações Python/PDF/OFX, Sistemas (FinanceAgent, Cronos, Gestão Operacional), prazos ou Integração de IA. Se preferir, clique em '✦ Triagem rápida' abaixo!",
      wa: `Olá Thiago! Deixei uma pergunta com o Genos no site: "${raw}"`
    };
  };

  const handleAiSend = (text) => {
    const clean = (text || "").trim();
    if (!clean) return;
    appendMsg(clean, "user");
    const typing = document.createElement("div");
    typing.className = "ai-msg ai-msg-bot ai-typing";
    typing.setAttribute("aria-label", "Genos digitando");
    typing.innerHTML = "<span></span><span></span><span></span>";
    if (aiMessages) {
      aiMessages.appendChild(typing);
      aiMessages.scrollTop = aiMessages.scrollHeight;
    }
    setTimeout(() => {
      if (typing.parentNode) typing.remove();
      const reply = getAiReply(clean);
      appendMsg(reply.text, "bot", {
        wa: reply.wa || null,
        navHash: reply.navHash || null,
        navLabel: reply.navLabel || null
      });
    }, 360);
  };

  if (genosMiniImg && isFinePointer) {
    let miniRect = genosMiniImg.getBoundingClientRect();
    window.addEventListener("resize", () => {
      miniRect = genosMiniImg.getBoundingClientRect();
      clampGenosDock();
      if (activeLink) moveIndicator(activeLink);
    });
    window.addEventListener("mousemove", (e) => {
      if (isReduced()) return;
      const cx = miniRect.left + miniRect.width / 2;
      const cy = miniRect.top + miniRect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 320));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 320));
      genosMiniImg.style.transform = `translate(${(dx * 2.2).toFixed(1)}px, ${(dy * 2.2).toFixed(1)}px) rotate(${(dx * 6).toFixed(1)}deg)`;
    }, { passive: true });
  } else {
    window.addEventListener("resize", () => {
      clampGenosDock();
      if (activeLink) moveIndicator(activeLink);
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
    { id: "#diagnostico", msg: "Qual desses 6 sinais acontece hoje aí?" },
    { id: "#demonstracao", msg: "Esse é o projeto Genos IA em ação!" },
    { id: "#solucoes", msg: "Posso indicar a solução ideal pro seu negócio." },
    { id: "#playground", msg: "Teste personalizar uma prévia do seu site aqui!" },
    { id: "#calculadora", msg: "Calcule quantas horas sua rotina manual consome!" },
    { id: "#processo", msg: "Veja nossos 5 passos claros de entrega." },
    { id: "#projetos", msg: "Clique nas interfaces para ampliar ou me pergunte!" },
    { id: "#diferenciais", msg: "Veja por que código próprio abre mais rápido!" },
    { id: "#sobre", msg: "Atendimento direto com o Thiago Lopes." },
    { id: "#orcamento", msg: "Monte seu escopo aqui ou faça a triagem comigo!" },
    { id: "#contato", msg: "Diagnóstico gratuito em 15 min no WhatsApp!" }
  ];

  let lastReaction = "";
  setTimeout(() => {
    if (!bubbleDismissed && aiWidget && aiWidget.hidden && genosBubble) {
      genosBubble.hidden = false;
    }
  }, 1800);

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

  // 11B. Diagnóstico Interativo (01 / 06)
  const diagData = [
    {
      title: "Site lento ou invisível no Google",
      cost: "Quem pesquisa no celular fecha a aba em poucos segundos se o site demora a carregar ou aparece mal estruturado — e você perde o cliente antes mesmo do primeiro contato.",
      fix: "Desenvolvemos páginas leves em código próprio com imagens WebP otimizadas, SEO técnico e hospedagem rápida pronta para o domínio .com.br da sua empresa.",
      prefill: "Site Institucional"
    },
    {
      title: "Visitas que não viram mensagens no WhatsApp",
      cost: "Anúncios e indicações até levam gente para a página, mas sem botões claros, prova visual e mensagem pronta, o visitante sai sem chamar no WhatsApp.",
      fix: "Estruturamos a jornada com chamadas diretas, simulador/agendamento objetivo e botões de WhatsApp com mensagem já preenchida.",
      prefill: "Landing Page de Vendas"
    },
    {
      title: "Visual genérico que não passa autoridade",
      cost: "Um site com cara de modelo pronto igual ao de vários concorrentes passa improviso e faz o cliente comparar apenas pelo menor preço.",
      fix: "Criamos o layout fiel à identidade, paleta e logo da sua marca, valorizando seus diferenciais reais desde a primeira dobra.",
      prefill: "Site Institucional"
    },
    {
      title: "Horas perdidas em planilhas, PDFs e OFX",
      cost: "Conferir extratos manualmente, somar XMLs ou preencher planilhas repetitivas consome tempo da equipe e abre margem para erros.",
      fix: "Automatizamos essas rotinas com scripts em Python e aplicações local-first SQLite sob medida para processar lotes em segundos.",
      prefill: "Automação de Planilhas/PDF/OFX"
    },
    {
      title: "Catálogo ou tabela de preços presos em PDF",
      cost: "O cliente precisa baixar um arquivo pesado no celular, dá zoom para ler e desiste ou pede preço toda hora no privado.",
      fix: "Transformamos serviços e tabelas em vitrines rápidas na web onde o cliente escolhe o item e já envia o pedido organizado no WhatsApp.",
      prefill: "Catálogo / Agendamento WhatsApp"
    },
    {
      title: "Falta de triagem e alertas no atendimento",
      cost: "Sem triagem inicial nem avisos automáticos, prazos passam batido e o atendimento perde tempo perguntando dados básicos manualmente.",
      fix: "Integramos fluxos de triagem assistida, alertas automáticos (WhatsApp/Telegram) e assistentes de IA configuráveis.",
      prefill: "Integração com IA"
    }
  ];

  const diagBtns = document.querySelectorAll(".diag-btn[data-diag-idx]");
  const diagBody = document.getElementById("diagBody");
  const diagTitle = document.getElementById("diagTitle");
  const diagCost = document.getElementById("diagCost");
  const diagFix = document.getElementById("diagFix");
  const diagCounter = document.getElementById("diagCounter");
  const diagBarFill = document.getElementById("diagBarFill");
  const diagCta = document.getElementById("diagCta");

  if (diagBtns.length && diagTitle && diagCost && diagFix) {
    diagBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.diagIdx || 0);
        const item = diagData[idx];
        if (!item) return;

        diagBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        diagTitle.textContent = item.title;
        diagCost.textContent = item.cost;
        diagFix.textContent = item.fix;
        if (diagCounter) diagCounter.textContent = `0${idx + 1} / 0${diagData.length}`;
        if (diagBarFill) diagBarFill.style.width = `${((idx + 1) / diagData.length) * 100}%`;
        if (diagCta) diagCta.dataset.prefill = item.prefill;

        if (diagBody) {
          diagBody.classList.remove("diag-flash");
          void diagBody.offsetWidth;
          diagBody.classList.add("diag-flash");
        }
      });
    });
  }

  // 11C. Playground Ao Vivo
  const playBrandInput = document.getElementById("playBrandInput");
  const playHeadlineInput = document.getElementById("playHeadlineInput");
  const playCtaInput = document.getElementById("playCtaInput");
  const playSwatches = document.querySelectorAll(".play-swatch");
  const playCanvas = document.getElementById("playCanvas");
  const playBrandPreview = document.getElementById("playBrandPreview");
  const playUrlPreview = document.getElementById("playUrlPreview");
  const playHeadlinePreview = document.getElementById("playHeadlinePreview");
  const playCtaPreview = document.getElementById("playCtaPreview");
  const playWaBtn = document.getElementById("playWaBtn");

  let playAccentName = "Azul Tech";
  const slugifyBrand = (str) => {
    const clean = (str || "suaempresa")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 24);
    return clean || "suaempresa";
  };

  const updatePlayground = () => {
    const brand = playBrandInput && playBrandInput.value.trim() ? playBrandInput.value.trim() : "Sua Empresa";
    const headline =
      playHeadlineInput && playHeadlineInput.value.trim()
        ? playHeadlineInput.value.trim()
        : "Atendimento profissional que gera confiança desde o primeiro clique.";
    const cta = playCtaInput && playCtaInput.value.trim() ? playCtaInput.value.trim() : "Falar no WhatsApp";

    if (playBrandPreview) playBrandPreview.textContent = brand;
    if (playUrlPreview) playUrlPreview.textContent = `https://${slugifyBrand(brand)}.com.br`;
    if (playHeadlinePreview) playHeadlinePreview.textContent = headline;
    if (playCtaPreview) playCtaPreview.textContent = cta;

    if (playWaBtn) {
      const msg = `Olá Thiago! Testei o Playground no site da TSLopeSolutions e quero um projeto nessa linha:\n\nMarca: ${brand}\nChamada: ${headline}\nBotão: ${cta}\nCor de destaque: ${playAccentName}`;
      playWaBtn.href = `https://wa.me/5527992577542?text=${encodeURIComponent(msg)}`;
    }
  };

  if (playBrandInput || playHeadlineInput || playCtaInput) {
    [playBrandInput, playHeadlineInput, playCtaInput].forEach((el) => {
      if (el) el.addEventListener("input", updatePlayground);
    });
    playSwatches.forEach((sw) => {
      sw.addEventListener("click", () => {
        playSwatches.forEach((s) => {
          const active = s === sw;
          s.classList.toggle("is-active", active);
          s.setAttribute("aria-pressed", String(active));
        });
        const accent = sw.dataset.accent || "#2f81f7";
        playAccentName = sw.dataset.accentName || "Azul Tech";
        if (playCanvas) playCanvas.style.setProperty("--play-accent", accent);
        updatePlayground();
      });
    });
    updatePlayground();
  }

  // 11D. Processo em 5 Passos Clicáveis
  const procSteps = [
    {
      badge: "ETAPA 01 DE 05",
      title: "Diagnóstico inicial sem compromisso",
      desc: "Conversamos sobre seu objetivo, o público que precisa atingir e as tarefas manuais ou gargalos que precisam ser resolvidos primeiro.",
      clientRole: "Compartilhar sua necessidade, referências e materiais que já possui (logo, serviços ou planilhas).",
      tslRole: "Mapeamento técnico direto e recomendação objetiva da solução ideal sem complexidade desnecessária."
    },
    {
      badge: "ETAPA 02 DE 05",
      title: "Escopo claro e proposta fechada",
      desc: "Definimos exatamente quais páginas, integrações ou rotinas serão construídas, com prazo combinado e valores transparentes.",
      clientRole: "Validar as prioridades, formas de contato e objetivos comerciais do projeto.",
      tslRole: "Entrega da estrutura definida por etapas para aprovação antes de iniciar o código."
    },
    {
      badge: "ETAPA 03 DE 05",
      title: "Design fiel à sua identidade",
      desc: "Construímos o visual respeitando sua paleta, logotipo, fotos reais e legibilidade perfeita tanto no desktop quanto no celular.",
      clientRole: "Enviar logo, fotos ou tabelas reais e revisar a prévia interativa em link de teste.",
      tslRole: "Prototipagem visual limpa, responsiva e focada em conversão para o WhatsApp."
    },
    {
      badge: "ETAPA 04 DE 05",
      title: "Desenvolvimento e validação conjunta",
      desc: "Programamos o site, automação ou sistema em código próprio e revisamos fluxos, formulários, velocidade e cenários reais de uso.",
      clientRole: "Testar o link de homologação no computador e no celular e pedir ajustes finais.",
      tslRole: "Ajustes rápidos, otimização de imagens WebP, SEO técnico e verificação sem erros."
    },
    {
      badge: "ETAPA 05 DE 05",
      title: "Publicação no ar e acompanhamento",
      desc: "Subimos o projeto em hospedagem rápida (Firebase Hosting ou GitHub Pages) pronto para domínio .com.br e entregamos pronto para uso.",
      clientRole: "Receber os links finais e, se desejar, contar com suporte contínuo pelo WhatsApp.",
      tslRole: "Publicação segura, conferência final ao vivo e suporte próximo pós-entrega."
    }
  ];

  const procBtns = document.querySelectorAll(".proc-step-btn[data-step-idx]");
  const procTrackFill = document.getElementById("procTrackFill");
  const procBadge = document.getElementById("procBadge");
  const procTitle = document.getElementById("procTitle");
  const procDesc = document.getElementById("procDesc");
  const procClientRole = document.getElementById("procClientRole");
  const procTslRole = document.getElementById("procTslRole");

  if (procBtns.length && procTitle && procDesc) {
    procBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.stepIdx || 0);
        const step = procSteps[idx];
        if (!step) return;

        procBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        if (procTrackFill) procTrackFill.style.width = `${((idx + 1) / procSteps.length) * 100}%`;
        if (procBadge) procBadge.textContent = step.badge;
        procTitle.textContent = step.title;
        procDesc.textContent = step.desc;
        if (procClientRole) procClientRole.textContent = step.clientRole;
        if (procTslRole) procTslRole.textContent = step.tslRole;
      });
    });
  }

  // 11E. Calculadora de Tempo em Rotinas (#calculadora)
  const calcTaskBtns = document.querySelectorAll("[data-calc-task]");
  const calcHours = document.getElementById("calcHours");
  const calcPeople = document.getElementById("calcPeople");
  const calcHoursVal = document.getElementById("calcHoursVal");
  const calcPeopleVal = document.getElementById("calcPeopleVal");
  const calcTaskLabel = document.getElementById("calcTaskLabel");
  const calcMonthHours = document.getElementById("calcMonthHours");
  const calcYearHours = document.getElementById("calcYearHours");
  const calcWorkdays = document.getElementById("calcWorkdays");
  const calcWaBtn = document.getElementById("calcWaBtn");

  let activeCalcTask = "Planilhas & Relatórios";
  const updateCalculator = () => {
    if (!calcHours || !calcPeople) return;
    const hours = Number(calcHours.value || 6);
    const people = Number(calcPeople.value || 2);
    const monthHours = hours * people * 4;
    const yearHours = hours * people * 52;
    const workdays = Math.round(yearHours / 8);

    if (calcHoursVal) calcHoursVal.textContent = `${hours}h / sem`;
    if (calcPeopleVal) calcPeopleVal.textContent = people === 1 ? "1 pessoa" : `${people} pessoas`;
    if (calcTaskLabel) calcTaskLabel.textContent = activeCalcTask;
    if (calcMonthHours) calcMonthHours.textContent = `${monthHours}h`;
    if (calcYearHours) calcYearHours.textContent = `${yearHours}h`;
    if (calcWorkdays) calcWorkdays.textContent = String(workdays);

    if (calcWaBtn) {
      const msg =
        `Olá Thiago! Fiz uma conta na Calculadora de Rotina do site.\n` +
        `Rotina: ${activeCalcTask}\n` +
        `Volume informado: ${hours}h/semana por ${people === 1 ? "1 pessoa" : `${people} pessoas`} (${monthHours}h/mês e ${yearHours}h/ano). Quero avaliar uma automação.`;
      calcWaBtn.href = `https://wa.me/5527992577542?text=${encodeURIComponent(msg)}`;
    }
  };

  calcTaskBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      calcTaskBtns.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      activeCalcTask = btn.dataset.calcTask || "Planilhas & Relatórios";
      updateCalculator();
    });
  });
  if (calcHours) calcHours.addEventListener("input", updateCalculator);
  if (calcPeople) calcPeople.addEventListener("input", updateCalculator);
  updateCalculator();

  // 12. Scroll Reveal + Efeito Scramble (declarado antes do onScrollUpdate)
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_";
  const scrambleText = (el) => {
    const target = el.dataset.scramble;
    if (!target) return;
    if (isReduced()) {
      el.textContent = target;
      return;
    }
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
  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    reveals.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 1.1) {
        el.classList.add("is-visible");
        const scr = el.querySelector("[data-scramble]") || (el.hasAttribute("data-scramble") ? el : null);
        if (scr) scrambleText(scr);
      }
    });
  };

  const dotLinks = Array.from(document.querySelectorAll("[data-dot-nav]"));
  const dotSections = dotLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);

  // Listener único de scroll com requestAnimationFrame + { passive: true }
  let scrollTicking = false;
  const onScrollUpdate = () => {
    scrollTicking = false;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.round((window.scrollY / h) * 100) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (scrollPct) scrollPct.textContent = `${pct}%`;
    if (scrollHud) scrollHud.classList.toggle("is-visible", window.scrollY > 360);
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    revealVisible();

    const pos = window.scrollY + 150;
    sections.forEach((sec, idx) => {
      if (sec.offsetTop <= pos && sec.offsetTop + sec.offsetHeight > pos) {
        activeLink = navLinks[idx];
        navLinks.forEach((l) => l.classList.toggle("is-active", l === activeLink));
        moveIndicator(activeLink);
      }
    });

    if (dotLinks.length && dotSections.length) {
      const dotPos = window.scrollY + window.innerHeight * 0.38;
      let activeDotIdx = 0;
      dotSections.forEach((sec, idx) => {
        if (sec.offsetTop <= dotPos) activeDotIdx = idx;
      });
      dotLinks.forEach((link, idx) => {
        const active = idx === activeDotIdx;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    if (!bubbleDismissed && aiWidget && aiWidget.hidden && genosBubble && genosBubbleText) {
      const reactPos = window.scrollY + window.innerHeight * 0.45;
      for (const r of genosReactions) {
        const el = document.querySelector(r.id);
        if (el && el.offsetTop <= reactPos && el.offsetTop + el.offsetHeight > reactPos) {
          if (lastReaction !== r.id) {
            lastReaction = r.id;
            genosBubbleText.textContent = r.msg;
            genosBubble.hidden = false;
          }
          break;
        }
      }
    }
  };

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScrollUpdate);
    }
  }, { passive: true });
  onScrollUpdate();

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          const scr = entry.target.querySelector("[data-scramble]") || (entry.target.hasAttribute("data-scramble") ? entry.target : null);
          if (scr) scrambleText(scr);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => obs.observe(el));
    revealVisible();
    window.addEventListener("load", revealVisible);
    window.addEventListener("hashchange", () => setTimeout(revealVisible, 60));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 13. Canvas 2D Rede Neural HiDPI + Pausa em aba oculta
  const canvas = document.getElementById("tech-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let nodes = [];
    let animId = null;
    const mouse = { x: null, y: null, radius: 160 };

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const colors = ["rgba(47, 129, 247, 0.65)", "rgba(188, 140, 255, 0.5)", "rgba(63, 185, 80, 0.5)"];
    class Node {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.52;
        this.vy = (Math.random() - 0.5) * 0.52;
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
      const maxCount = width <= 760 ? 28 : 72;
      const count = Math.min(maxCount, Math.floor((width * height) / 18000));
      for (let i = 0; i < count; i++) nodes.push(new Node());
    }

    sizeCanvas();
    initNodes();

    let tick = 0;
    function renderFrame(stepMotion) {
      if (stepMotion) tick += 0.025;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        if (stepMotion) nodes[i].update();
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

            if (stepMotion && (i + j) % 19 === 0) {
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
        if (stepMotion && mouse.x !== null && !isReduced()) {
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
    }

    function animate() {
      if (document.hidden || isReduced()) {
        animId = null;
        return;
      }
      renderFrame(true);
      animId = requestAnimationFrame(animate);
    }

    syncCanvasMotion = () => {
      if (isReduced()) {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
        renderFrame(false);
      } else if (!document.hidden && animId === null) {
        animate();
      }
    };

    window.addEventListener("resize", () => {
      sizeCanvas();
      initNodes();
      if (isReduced()) renderFrame(false);
    });

    if (isFinePointer) {
      window.addEventListener("mousemove", (e) => {
        if (isReduced()) return;
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }, { passive: true });
      window.addEventListener("mouseout", () => { mouse.x = null; mouse.y = null; });
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !isReduced() && animId === null) {
        animate();
      }
    });

    if (isReduced()) {
      renderFrame(false);
    } else {
      animate();
    }
  }
});

/* FortClin Hospital Dia & FortClub — Interactive Behavior */

(function () {
  "use strict";

  const WHATSAPP_FORTCLUB = "551732143788";

  // Single official FortClub plan
  const PLAN = {
    name: "Plano Família FortClub",
    monthly: 33,
    priceLabel: "R$ 33,00/mês",
    coverage: "Titular + dependentes"
  };

  // Reference pricing used in the annual savings calculator (BRL, reflecting up to 70% discount)
  const COSTS = {
    consultaParticular: 180,
    consultaClub: 30,
    exameParticular: 180,
    exameClub: 54, // 70% off
    odontoParticular: 300,
    odontoClub: 90 // 70% off
  };

  const brl = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  function formatBRL(value) {
    return brl.format(Math.max(0, value));
  }

  function plural(count, singular, pluralWord) {
    return `${count} ${count === 1 ? singular : pluralWord}`;
  }

  /* ------------------------------------------------------------------------
     Header Scroll State & Mobile Menu
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const stickyBar = document.getElementById("mobile-sticky-bar");
  const heroSection = document.getElementById("inicio");

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }
    if (stickyBar && heroSection) {
      const heroBottom = heroSection.offsetHeight * 0.65;
      stickyBar.hidden = scrollY < heroBottom;
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (menuToggle && mobileNav && header) {
    function setMenuOpen(open) {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
      mobileNav.hidden = !open;
      header.classList.toggle("is-menu-open", open);
    }

    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Interactive FortClub Savings Calculator (Single R$ 33/mês plan)
     ------------------------------------------------------------------------ */
  const rangeConsultas = document.getElementById("range-consultas");
  const rangeExames = document.getElementById("range-exames");
  const rangeOdonto = document.getElementById("range-odonto");
  const outConsultas = document.getElementById("out-consultas");
  const outExames = document.getElementById("out-exames");
  const outOdonto = document.getElementById("out-odonto");
  const resEconomia = document.getElementById("res-economia");
  const resPayback = document.getElementById("res-payback");
  const resParticular = document.getElementById("res-particular");
  const resServicosClub = document.getElementById("res-servicos-club");
  const resMensalidade = document.getElementById("res-mensalidade");
  const resTotalClub = document.getElementById("res-total-club");
  const btnUsarPlano = document.getElementById("btn-usar-plano-simulado");

  function updateCalculator() {
    if (!rangeConsultas || !rangeExames || !rangeOdonto) return;

    const consultas = Number(rangeConsultas.value);
    const exames = Number(rangeExames.value);
    const odonto = Number(rangeOdonto.value);

    outConsultas.textContent = plural(consultas, "consulta", "consultas");
    outExames.textContent = plural(exames, "exame", "exames");
    outOdonto.textContent = plural(odonto, "procedimento", "procedimentos");

    const particularTotal =
      consultas * COSTS.consultaParticular +
      exames * COSTS.exameParticular +
      odonto * COSTS.odontoParticular;

    const clubServices =
      consultas * COSTS.consultaClub +
      exames * COSTS.exameClub +
      odonto * COSTS.odontoClub;

    const annualFee = PLAN.monthly * 12;
    const clubTotal = clubServices + annualFee;
    const savings = Math.max(0, particularTotal - clubTotal);
    const percentSaved = particularTotal > 0 ? Math.round((savings / particularTotal) * 100) : 0;

    resParticular.textContent = formatBRL(particularTotal);
    resServicosClub.textContent = formatBRL(clubServices);
    resMensalidade.textContent = formatBRL(annualFee);
    resTotalClub.textContent = formatBRL(clubTotal);
    resEconomia.textContent = formatBRL(savings);

    if (particularTotal === 0) {
      resPayback.textContent =
        "Mova os controles ao lado para ver a economia real com descontos de até 70% em consultas, exames e odontologia.";
    } else if (savings > 0) {
      resPayback.textContent =
        `Com esse uso, o cartão FortClub gera ${percentSaved}% de economia real já descontando as 12 mensalidades de R$ 33,00.`;
    } else {
      resPayback.textContent =
        "Mesmo com pouco uso presencial, você conta com até 70% de desconto, avaliação odontológica gratuita e telemedicina 24 horas.";
    }
  }

  [rangeConsultas, rangeExames, rangeOdonto].forEach(function (el) {
    if (el) el.addEventListener("input", updateCalculator);
  });

  updateCalculator();

  /* ------------------------------------------------------------------------
     FortClub Digital Card Live Preview & Subtle 3D Tilt
     ------------------------------------------------------------------------ */
  const cardStage = document.getElementById("card-stage");
  const fortclubCard = document.getElementById("fortclub-card");
  const previewHolderName = document.getElementById("preview-holder-name");
  const buyerNameInput = document.getElementById("buyer-name");

  if (buyerNameInput && previewHolderName) {
    buyerNameInput.addEventListener("input", function () {
      const cleaned = buyerNameInput.value.trim();
      previewHolderName.textContent = cleaned ? cleaned : "Seu nome completo";
    });
  }

  if (btnUsarPlano) {
    btnUsarPlano.addEventListener("click", function () {
      activateModeTab("comprar");
      const section = document.getElementById("fortclub");
      if (section) section.scrollIntoView({ behavior: "smooth" });
      if (buyerNameInput) {
        setTimeout(function () {
          buyerNameInput.focus({ preventScroll: true });
        }, 450);
      }
    });
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (cardStage && fortclubCard && !prefersReducedMotion.matches) {
    cardStage.addEventListener("mousemove", function (event) {
      const rect = fortclubCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      fortclubCard.style.transform = `rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
    });

    cardStage.addEventListener("mouseleave", function () {
      fortclubCard.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  /* ------------------------------------------------------------------------
     FortClub Mode Switcher (Comprar online vs Falar com consultor)
     ------------------------------------------------------------------------ */
  const tabComprar = document.getElementById("tab-comprar");
  const tabConsultor = document.getElementById("tab-consultor");
  const panelComprar = document.getElementById("panel-comprar");
  const panelConsultor = document.getElementById("panel-consultor");

  function activateModeTab(mode) {
    const isBuy = mode === "comprar";
    if (tabComprar && tabConsultor && panelComprar && panelConsultor) {
      tabComprar.classList.toggle("is-active", isBuy);
      tabConsultor.classList.toggle("is-active", !isBuy);
      tabComprar.setAttribute("aria-selected", String(isBuy));
      tabConsultor.setAttribute("aria-selected", String(!isBuy));
      panelComprar.hidden = !isBuy;
      panelConsultor.hidden = isBuy;
    }
  }

  if (tabComprar) {
    tabComprar.addEventListener("click", function () {
      activateModeTab("comprar");
    });
  }

  if (tabConsultor) {
    tabConsultor.addEventListener("click", function () {
      activateModeTab("consultor");
    });
  }

  /* ------------------------------------------------------------------------
     Input Masks (CPF & Brazilian Phone)
     ------------------------------------------------------------------------ */
  function maskCPF(value) {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  function maskPhone(value) {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 10) {
      return digits
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d)/, "$1-$2");
    }
    return digits
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2");
  }

  const cpfInput = document.getElementById("buyer-cpf");
  const phoneInputs = [
    document.getElementById("buyer-phone"),
    document.getElementById("lead-phone")
  ];

  if (cpfInput) {
    cpfInput.addEventListener("input", function () {
      cpfInput.value = maskCPF(cpfInput.value);
    });
  }

  phoneInputs.forEach(function (input) {
    if (input) {
      input.addEventListener("input", function () {
        input.value = maskPhone(input.value);
      });
    }
  });

  /* ------------------------------------------------------------------------
     Direct Purchase Form Submission
     ------------------------------------------------------------------------ */
  const formComprar = document.getElementById("form-comprar");
  const buyError = document.getElementById("buy-error");
  const buySuccess = document.getElementById("buy-success");
  const buySuccessText = document.getElementById("buy-success-text");
  const buySummaryList = document.getElementById("buy-summary-list");
  const btnWhatsappConfirmacao = document.getElementById("btn-whatsapp-confirmacao");
  const btnEditarCompra = document.getElementById("btn-editar-compra");

  if (formComprar) {
    formComprar.addEventListener("submit", function (event) {
      event.preventDefault();

      const paymentInput = formComprar.querySelector('input[name="payment-method"]:checked');
      const name = formComprar.elements.name.value.trim();
      const cpf = formComprar.elements.cpf.value.trim();
      const phone = formComprar.elements.phone.value.trim();
      const email = formComprar.elements.email.value.trim();

      const cpfDigits = cpf.replace(/\D/g, "");
      const phoneDigits = phone.replace(/\D/g, "");

      if (name.length < 3) {
        buyError.textContent = "Informe seu nome completo para emitir o cartão.";
        buyError.hidden = false;
        formComprar.elements.name.focus();
        return;
      }
      if (cpfDigits.length !== 11) {
        buyError.textContent = "Informe um CPF válido com 11 dígitos.";
        buyError.hidden = false;
        formComprar.elements.cpf.focus();
        return;
      }
      if (phoneDigits.length < 10) {
        buyError.textContent = "Informe um número de WhatsApp com DDD.";
        buyError.hidden = false;
        formComprar.elements.phone.focus();
        return;
      }
      if (!email.includes("@") || !email.includes(".")) {
        buyError.textContent = "Informe um e-mail válido para receber o comprovante.";
        buyError.hidden = false;
        formComprar.elements.email.focus();
        return;
      }

      buyError.hidden = true;

      const payment = paymentInput ? paymentInput.value : "Cartão de crédito recorrente";
      const protocol = "FC-" + String(Date.now()).slice(-6);

      buySuccessText.textContent =
        `Recebemos os dados de pré-adesão de ${name}. Conclua o pagamento no portal oficial do FortClub ou envie o resumo direto para um consultor ativar agora.`;

      buySummaryList.innerHTML = "";
      const rows = [
        ["Protocolo", protocol],
        ["Plano", `${PLAN.name} (${PLAN.priceLabel})`],
        ["Forma de pagamento", payment],
        ["WhatsApp", phone]
      ];
      rows.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "ledger-row";
        const dt = document.createElement("dt");
        dt.textContent = item[0];
        const dd = document.createElement("dd");
        dd.className = "tabular";
        dd.textContent = item[1];
        row.appendChild(dt);
        row.appendChild(dd);
        buySummaryList.appendChild(row);
      });

      const waMessage = [
        `Olá! Quero concluir a compra do cartão FortClub (${protocol}).`,
        `Plano: ${PLAN.name} (${PLAN.priceLabel})`,
        `Titular: ${name}`,
        `CPF: ${cpf}`,
        `E-mail: ${email}`,
        `Pagamento preferido: ${payment}`
      ].join("\n");

      btnWhatsappConfirmacao.href =
        `https://wa.me/${WHATSAPP_FORTCLUB}?text=${encodeURIComponent(waMessage)}`;

      formComprar.hidden = true;
      buySuccess.hidden = false;
    });
  }

  if (btnEditarCompra && formComprar && buySuccess) {
    btnEditarCompra.addEventListener("click", function () {
      buySuccess.hidden = true;
      formComprar.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     Consultant Form Submission
     ------------------------------------------------------------------------ */
  const formConsultor = document.getElementById("form-consultor");
  const leadError = document.getElementById("lead-error");
  const leadSuccess = document.getElementById("lead-success");
  const leadSuccessText = document.getElementById("lead-success-text");
  const btnOpenWhatsappLead = document.getElementById("btn-open-whatsapp-lead");
  const btnNovoContato = document.getElementById("btn-novo-contato");

  if (formConsultor) {
    formConsultor.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = formConsultor.elements.leadName.value.trim();
      const phone = formConsultor.elements.leadPhone.value.trim();
      const period = formConsultor.elements.leadPeriod.value;
      const topic = formConsultor.elements.leadTopic.value;

      if (name.length < 2) {
        leadError.textContent = "Informe seu nome para iniciarmos o atendimento.";
        leadError.hidden = false;
        formConsultor.elements.leadName.focus();
        return;
      }

      if (phone.replace(/\D/g, "").length < 10) {
        leadError.textContent = "Informe seu WhatsApp com DDD.";
        leadError.hidden = false;
        formConsultor.elements.leadPhone.focus();
        return;
      }

      leadError.hidden = true;

      const waText = [
        `Olá, equipe FortClub! Meu nome é ${name}.`,
        `Assunto: ${topic}.`,
        `Melhor horário para retorno: ${period}.`,
        `Meu WhatsApp: ${phone}.`
      ].join("\n");

      btnOpenWhatsappLead.href =
        `https://wa.me/${WHATSAPP_FORTCLUB}?text=${encodeURIComponent(waText)}`;

      leadSuccessText.textContent =
        `Tudo pronto, ${name}. Clique no botão abaixo para abrir a conversa já preenchida com um consultor do FortClub no WhatsApp.`;

      formConsultor.hidden = true;
      leadSuccess.hidden = false;
    });
  }

  if (btnNovoContato && formConsultor && leadSuccess) {
    btnNovoContato.addEventListener("click", function () {
      leadSuccess.hidden = true;
      formConsultor.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     Services Directory Tabs
     ------------------------------------------------------------------------ */
  const serviceTabs = document.querySelectorAll("[data-service-tab]");
  const servicePanels = document.querySelectorAll("[data-service-panel]");

  serviceTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.getAttribute("data-service-tab");
      serviceTabs.forEach(function (item) {
        const active = item.getAttribute("data-service-tab") === target;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      servicePanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-service-panel") !== target;
      });
    });
  });

  /* ------------------------------------------------------------------------
     Structure Horizontal Card Carousel (Buttons, Live Counter & Drag)
     ------------------------------------------------------------------------ */
  const carousel = document.getElementById("structure-carousel");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const counterEl = document.getElementById("carousel-counter");

  if (carousel) {
    const cards = Array.from(carousel.querySelectorAll(".structure-card"));
    const total = cards.length;
    let rafId = null;

    function getStepWidth() {
      if (cards.length < 2) return 360;
      const gap = cards[1].offsetLeft - (cards[0].offsetLeft + cards[0].offsetWidth);
      return cards[0].offsetWidth + Math.max(0, gap);
    }

    function updateCarouselState() {
      rafId = null;
      const step = getStepWidth();
      const maxScroll = Math.max(1, carousel.scrollWidth - carousel.clientWidth);
      const currentIdx = Math.min(total, Math.max(1, Math.round(carousel.scrollLeft / step) + 1));

      if (counterEl) {
        counterEl.textContent = `${currentIdx} / ${total}`;
      }
      if (prevBtn) {
        prevBtn.disabled = carousel.scrollLeft <= 4;
      }
      if (nextBtn) {
        nextBtn.disabled = carousel.scrollLeft >= maxScroll - 4;
      }
    }

    carousel.addEventListener("scroll", function () {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateCarouselState);
      }
    }, { passive: true });

    window.addEventListener("resize", updateCarouselState);
    updateCarouselState();

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        carousel.scrollBy({
          left: -getStepWidth(),
          behavior: prefersReducedMotion.matches ? "auto" : "smooth"
        });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        carousel.scrollBy({
          left: getStepWidth(),
          behavior: prefersReducedMotion.matches ? "auto" : "smooth"
        });
      });
    }

    // Mouse drag-to-scroll on desktop
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;

    carousel.addEventListener("mousedown", function (event) {
      if (event.button !== 0) return;
      isDragging = true;
      startX = event.pageX;
      startScrollLeft = carousel.scrollLeft;
      carousel.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", function (event) {
      if (!isDragging) return;
      const delta = event.pageX - startX;
      carousel.scrollLeft = startScrollLeft - delta;
    });

    window.addEventListener("mouseup", function () {
      if (!isDragging) return;
      isDragging = false;
      carousel.classList.remove("is-dragging");
    });
  }
})();

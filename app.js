"use strict";

const journeys = [
  {
    id: "ONB-001",
    accountName: "Alfa Cloud",
    owner: "Ana Lima",
    status: "active",
    startDate: "2026-05-01",
    targetActivationDays: 18,
    currentDay: 11,
    blocked: false,
    currentStep: "Treinamento operacional",
    steps: [
      { name: "Kickoff", owner: "Ana Lima", status: "done", dueDay: 2 },
      { name: "Mapeamento de processo", owner: "Bruno Reis", status: "done", dueDay: 5 },
      { name: "Configuracao inicial", owner: "Marina Costa", status: "done", dueDay: 8 },
      { name: "Treinamento operacional", owner: "Ana Lima", status: "active", dueDay: 13 },
      { name: "Ativacao assistida", owner: "Ana Lima", status: "pending", dueDay: 18 }
    ]
  },
  {
    id: "ONB-002",
    accountName: "Boreal Analytics",
    owner: "Carlos Nunes",
    status: "blocked",
    startDate: "2026-04-22",
    targetActivationDays: 21,
    currentDay: 25,
    blocked: true,
    currentStep: "Integracao API",
    steps: [
      { name: "Kickoff", owner: "Carlos Nunes", status: "done", dueDay: 2 },
      { name: "Mapeamento de processo", owner: "Carlos Nunes", status: "done", dueDay: 6 },
      { name: "Configuracao inicial", owner: "Marina Costa", status: "done", dueDay: 10 },
      { name: "Integracao API", owner: "Diego Santos", status: "blocked", dueDay: 16 },
      { name: "Ativacao assistida", owner: "Carlos Nunes", status: "pending", dueDay: 21 }
    ]
  },
  {
    id: "ONB-003",
    accountName: "Cobalto Commerce",
    owner: "Marina Costa",
    status: "attention",
    startDate: "2026-05-05",
    targetActivationDays: 14,
    currentDay: 12,
    blocked: false,
    currentStep: "Ativacao assistida",
    steps: [
      { name: "Kickoff", owner: "Marina Costa", status: "done", dueDay: 1 },
      { name: "Configuracao inicial", owner: "Marina Costa", status: "done", dueDay: 6 },
      { name: "Treinamento operacional", owner: "Ana Lima", status: "done", dueDay: 10 },
      { name: "Ativacao assistida", owner: "Marina Costa", status: "active", dueDay: 14 }
    ]
  },
  {
    id: "ONB-004",
    accountName: "Delta Services",
    owner: "Ana Lima",
    status: "done",
    startDate: "2026-04-12",
    targetActivationDays: 15,
    currentDay: 13,
    blocked: false,
    currentStep: "Concluido",
    steps: [
      { name: "Kickoff", owner: "Ana Lima", status: "done", dueDay: 2 },
      { name: "Configuracao inicial", owner: "Marina Costa", status: "done", dueDay: 8 },
      { name: "Treinamento operacional", owner: "Ana Lima", status: "done", dueDay: 12 },
      { name: "Ativacao assistida", owner: "Ana Lima", status: "done", dueDay: 15 }
    ]
  }
];

const statusLabels = {
  active: "Ativo",
  blocked: "Bloqueado",
  attention: "Atencao",
  done: "Concluido"
};

const state = {
  status: "todos",
  owner: "todos",
  search: "",
  selectedJourneyId: journeys[0].id
};

const elements = {
  statusFilter: document.querySelector("#statusFilter"),
  ownerFilter: document.querySelector("#ownerFilter"),
  searchInput: document.querySelector("#searchInput"),
  kpiGrid: document.querySelector("#kpiGrid"),
  journeyList: document.querySelector("#journeyList"),
  journeyDetail: document.querySelector("#journeyDetail"),
  resultCount: document.querySelector("#resultCount")
};

function createElement(tagName, className = "", text = "") {
  const element = document.createElement(tagName);

  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  return element;
}

function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

function normalizeText(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function renderSelectOptions(selectElement, values, defaultLabel) {
  clearElement(selectElement);

  const defaultOption = document.createElement("option");
  defaultOption.value = "todos";
  defaultOption.textContent = defaultLabel;
  selectElement.appendChild(defaultOption);

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = statusLabels[value] || value;
    selectElement.appendChild(option);
  });
}

function calculatePriority(journey) {
  let score = 0;

  if (journey.blocked) {
    score += 60;
  }

  if (journey.currentDay > journey.targetActivationDays) {
    score += 30 + (journey.currentDay - journey.targetActivationDays);
  }

  if (journey.status === "attention") {
    score += 20;
  }

  return score;
}

function getFilteredJourneys() {
  const search = normalizeText(state.search);

  return journeys
    .filter((journey) => {
      const matchesStatus = state.status === "todos" || journey.status === state.status;
      const matchesOwner = state.owner === "todos" || journey.owner === state.owner;
      const matchesSearch =
        !search ||
        normalizeText(journey.accountName).includes(search) ||
        normalizeText(journey.currentStep).includes(search);

      return matchesStatus && matchesOwner && matchesSearch;
    })
    .sort((firstJourney, secondJourney) => calculatePriority(secondJourney) - calculatePriority(firstJourney));
}

function calculateMetrics(filteredJourneys) {
  const activeJourneys = filteredJourneys.filter((journey) => journey.status !== "done");
  const blockedJourneys = filteredJourneys.filter((journey) => journey.blocked);
  const delayedJourneys = filteredJourneys.filter((journey) => journey.currentDay > journey.targetActivationDays);
  const averageActivationDays =
    filteredJourneys.length > 0
      ? filteredJourneys.reduce((sum, journey) => sum + journey.currentDay, 0) / filteredJourneys.length
      : 0;

  return {
    total: filteredJourneys.length,
    active: activeJourneys.length,
    blocked: blockedJourneys.length,
    delayed: delayedJourneys.length,
    averageActivationDays
  };
}

function renderKpis(metrics) {
  const kpis = [
    { label: "Clientes no recorte", value: String(metrics.total), detail: "Jornadas filtradas" },
    { label: "Em andamento", value: String(metrics.active), detail: "Ainda nao concluidas" },
    { label: "Bloqueadas", value: String(metrics.blocked), detail: "Exigem atuacao imediata" },
    { label: "Tempo medio", value: `${metrics.averageActivationDays.toFixed(1)} dias`, detail: "Dias corridos de jornada" }
  ];

  clearElement(elements.kpiGrid);

  kpis.forEach((kpi) => {
    const card = createElement("article", "kpi-card");
    card.appendChild(createElement("span", "", kpi.label));
    card.appendChild(createElement("strong", "", kpi.value));
    card.appendChild(createElement("small", "", kpi.detail));
    elements.kpiGrid.appendChild(card);
  });
}

function renderJourneyList(filteredJourneys) {
  clearElement(elements.journeyList);
  elements.resultCount.textContent = `${filteredJourneys.length} clientes`;

  if (!filteredJourneys.length) {
    elements.journeyList.appendChild(createElement("div", "empty-state", "Nenhuma jornada encontrada."));
    clearElement(elements.journeyDetail);
    elements.journeyDetail.appendChild(createElement("div", "empty-state", "Selecione outro filtro para ver detalhes."));
    return;
  }

  if (!filteredJourneys.some((journey) => journey.id === state.selectedJourneyId)) {
    state.selectedJourneyId = filteredJourneys[0].id;
  }

  filteredJourneys.forEach((journey) => {
    const button = createElement(
      "button",
      `journey-card${journey.id === state.selectedJourneyId ? " is-selected" : ""}`
    );
    const textGroup = createElement("div");
    const badge = createElement("span", `badge ${journey.status}`, statusLabels[journey.status]);

    textGroup.appendChild(createElement("strong", "", journey.accountName));
    textGroup.appendChild(
      createElement(
        "span",
        "",
        `${journey.owner} | ${journey.currentStep} | dia ${journey.currentDay}/${journey.targetActivationDays}`
      )
    );
    button.appendChild(textGroup);
    button.appendChild(badge);
    button.addEventListener("click", () => {
      state.selectedJourneyId = journey.id;
      updateDashboard();
    });
    elements.journeyList.appendChild(button);
  });
}

function renderJourneyDetail(filteredJourneys) {
  const selectedJourney = filteredJourneys.find((journey) => journey.id === state.selectedJourneyId);
  clearElement(elements.journeyDetail);

  if (!selectedJourney) {
    elements.journeyDetail.appendChild(createElement("div", "empty-state", "Nenhuma jornada selecionada."));
    return;
  }

  const summary = createElement("section", "detail-summary");
  const title = createElement("h3", "", selectedJourney.accountName);
  const description = createElement(
    "p",
    "",
    `${statusLabels[selectedJourney.status]} | ${selectedJourney.currentStep}`
  );
  const definitionList = document.createElement("dl");
  const summaryItems = [
    ["Responsavel", selectedJourney.owner],
    ["Inicio", selectedJourney.startDate],
    ["Dia atual", String(selectedJourney.currentDay)],
    ["Meta", `${selectedJourney.targetActivationDays} dias`]
  ];

  summary.appendChild(title);
  summary.appendChild(description);
  summaryItems.forEach(([label, value]) => {
    const wrapper = createElement("div");
    wrapper.appendChild(createElement("dt", "", label));
    wrapper.appendChild(createElement("dd", "", value));
    definitionList.appendChild(wrapper);
  });
  summary.appendChild(definitionList);
  elements.journeyDetail.appendChild(summary);

  const stepList = createElement("div", "step-list");
  selectedJourney.steps.forEach((step) => {
    const item = createElement("div", "step-item");
    const dot = createElement("span", `step-dot ${step.status}`);
    const content = createElement("div");
    content.appendChild(createElement("strong", "", step.name));
    content.appendChild(createElement("span", "", `${step.owner} | prazo ate o dia ${step.dueDay}`));
    item.appendChild(dot);
    item.appendChild(content);
    stepList.appendChild(item);
  });
  elements.journeyDetail.appendChild(stepList);
}

function updateDashboard() {
  const filteredJourneys = getFilteredJourneys();
  const metrics = calculateMetrics(filteredJourneys);

  renderKpis(metrics);
  renderJourneyList(filteredJourneys);
  renderJourneyDetail(filteredJourneys);
}

function bindEvents() {
  elements.statusFilter.addEventListener("change", (event) => {
    state.status = event.target.value;
    updateDashboard();
  });

  elements.ownerFilter.addEventListener("change", (event) => {
    state.owner = event.target.value;
    updateDashboard();
  });

  elements.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    updateDashboard();
  });
}

function initialize() {
  const statuses = [...new Set(journeys.map((journey) => journey.status))];
  const owners = [...new Set(journeys.map((journey) => journey.owner))].sort();

  renderSelectOptions(elements.statusFilter, statuses, "Todos");
  renderSelectOptions(elements.ownerFilter, owners, "Todos");
  bindEvents();
  updateDashboard();
}

initialize();

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const demoForm = document.getElementById("demoForm");
const registerForm = document.getElementById("registerForm");
const reviewForm = document.getElementById("reviewForm");
const registerStatus = document.getElementById("registerStatus");
const reviewStatus = document.getElementById("reviewStatus");
const whatsappInput = document.getElementById("professionalWhatsapp");
const grid = document.getElementById("professionalGrid");
const storageKey = "maoCerta.professionals";
let editingProfessionalIndex = null;
let reviewingProfessionalIndex = null;
let selectedCategory = "Todos";
let submittedService = "";
let submittedLocation = "";

function openModal(title, text, activeForm = null){
  modalTitle.textContent = title;
  modalText.textContent = text;
  demoForm.hidden = activeForm !== "demo";
  registerForm.hidden = activeForm !== "register";
  reviewForm.hidden = activeForm !== "review";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
}
function closeModal(){
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
}
document.getElementById("modalClose").addEventListener("click", closeModal);
document.querySelector(".modal-backdrop").addEventListener("click", closeModal);
document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

document.getElementById("loginBtn").addEventListener("click", () =>
  openModal("Entrar", "Área de demonstração. Você poderá conectar este formulário ao seu sistema de autenticação.", "demo")
);

function readRegisteredProfessionals(){
  const saved = window.localStorage.getItem(storageKey);
  if(!saved) return [];

  const professionals = JSON.parse(saved);
  if(!Array.isArray(professionals) || professionals.some(professional =>
    !professional ||
    typeof professional.name !== "string" ||
    typeof professional.profession !== "string" ||
    typeof professional.city !== "string" ||
    typeof professional.description !== "string" ||
    (professional.whatsapp !== undefined && typeof professional.whatsapp !== "string") ||
    (professional.reviews !== undefined && (
      !Array.isArray(professional.reviews) ||
      professional.reviews.some(review =>
        !review ||
        !Number.isInteger(review.rating) ||
        review.rating < 1 ||
        review.rating > 5 ||
        typeof review.comment !== "string" ||
        typeof review.createdAt !== "string"
      )
    ))
  )){
    throw new Error("Os cadastros salvos neste navegador estão em um formato inválido.");
  }
  return professionals;
}

function normalizeWhatsAppNumber(value){
  const digits = value.replace(/\D/g, "");
  if(digits.length === 10 || digits.length === 11) return `55${digits}`;
  if((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return digits;
  return null;
}

function createWhatsAppLink(professional){
  if(typeof professional.whatsapp !== "string") return null;
  const number = normalizeWhatsAppNumber(professional.whatsapp);
  if(!number) return null;

  const message = `Olá, ${professional.name}! Encontrei seu perfil no Mão Certa e gostaria de saber mais sobre seus serviços.`;
  const link = document.createElement("a");
  link.className = "outline-btn whatsapp-btn";
  link.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Chamar no WhatsApp";
  link.setAttribute("aria-label", `Chamar ${professional.name} no WhatsApp`);
  return link;
}

function createProfessionalCard(professional, registrationIndex){
  const card = document.createElement("article");
  card.className = "professional-card";
  card.dataset.category = professional.profession;
  card.dataset.registrationIndex = String(registrationIndex);

  const avatar = document.createElement("div");
  avatar.className = "avatar avatar-yellow";
  avatar.textContent = professional.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toLocaleUpperCase("pt-BR"))
    .join("");

  const badge = document.createElement("span");
  badge.className = "new-profile";
  badge.textContent = "Novo perfil";

  const name = document.createElement("h3");
  name.textContent = professional.name;

  const profession = document.createElement("p");
  profession.className = "profession";
  profession.textContent = professional.profession;

  const reviews = professional.reviews || [];
  const rating = document.createElement("div");
  rating.className = reviews.length ? "rating rating-summary" : "rating rating-empty";

  const stars = document.createElement("span");
  stars.className = reviews.length ? "review-stars" : "empty-stars";
  stars.setAttribute("aria-hidden", "true");
  if(reviews.length){
    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    const roundedStars = Math.round(average);
    stars.textContent = `${"★".repeat(roundedStars)}${"☆".repeat(5 - roundedStars)}`;
    const score = document.createElement("span");
    score.textContent = `${average.toLocaleString("pt-BR", {minimumFractionDigits: 1, maximumFractionDigits: 1})} (${reviews.length} avaliações)`;
    rating.setAttribute("aria-label", `Nota média ${score.textContent}`);
    rating.append(stars, score);
  } else {
    stars.textContent = "☆☆☆☆☆";
    const ratingStatus = document.createElement("span");
    ratingStatus.textContent = "Ainda sem avaliações";
    rating.setAttribute("aria-label", "Ainda sem avaliações");
    rating.append(stars, ratingStatus);
  }

  const bio = document.createElement("p");
  bio.className = "bio";
  bio.textContent = professional.description;

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const location = document.createElement("span");
  location.textContent = `⌖ ${professional.city}`;

  const profileButton = document.createElement("button");
  profileButton.className = "outline-btn profile-btn";
  profileButton.type = "button";
  profileButton.textContent = "Ver perfil";

  const reviewButton = document.createElement("button");
  reviewButton.className = "outline-btn review-btn";
  reviewButton.type = "button";
  reviewButton.textContent = "Avaliar";
  reviewButton.setAttribute("aria-label", `Avaliar ${professional.name}`);

  const contactLink = createWhatsAppLink(professional);
  if(contactLink){
    footer.append(location, contactLink, profileButton, reviewButton);
  } else {
    const addWhatsAppButton = document.createElement("button");
    addWhatsAppButton.className = "outline-btn add-whatsapp-btn";
    addWhatsAppButton.type = "button";
    addWhatsAppButton.textContent = "Adicionar WhatsApp";
    footer.append(location, addWhatsAppButton, profileButton, reviewButton);
  }
  card.append(avatar, badge, name, profession, rating, bio, footer);
  return card;
}

function renderRegisteredProfessionals(professionals){
  professionals.forEach((professional, index) => {
    grid.appendChild(createProfessionalCard(professional, index));
  });
}

let registeredProfessionals = [];
let storageError = null;
try {
  registeredProfessionals = readRegisteredProfessionals();
  renderRegisteredProfessionals(registeredProfessionals);
} catch(error) {
  storageError = error;
  console.error("Não foi possível carregar os cadastros de profissionais.", error);
}

function normalizeSearchText(value){
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

function filterProfessionalCards(){
  const matchingCards = [];
  grid.querySelectorAll(".professional-card").forEach(card => {
    const name = normalizeSearchText(card.querySelector("h3").textContent);
    const profession = normalizeSearchText(card.querySelector(".profession").textContent);
    const description = normalizeSearchText(card.querySelector(".bio").textContent);
    const city = normalizeSearchText(card.querySelector(".card-footer span").textContent);
    const matchesCategory = selectedCategory === "Todos" || card.dataset.category === selectedCategory;
    const matchesService = !submittedService ||
      [name, profession, description].some(value => value.includes(submittedService));
    const matchesLocation = !submittedLocation || city.includes(submittedLocation);
    const matches = matchesCategory && matchesService && matchesLocation;
    card.style.display = matches ? "" : "none";
    if(matches) matchingCards.push(card);
  });
  return matchingCards;
}

document.getElementById("registerBtn").addEventListener("click", () => {
  if(storageError){
    openModal("Cadastro indisponível", "Não foi possível ler os cadastros salvos neste navegador. Confira as permissões de armazenamento e tente novamente. Nenhum dado foi alterado.");
    return;
  }
  editingProfessionalIndex = null;
  registerForm.reset();
  whatsappInput.setCustomValidity("");
  registerForm.querySelector('button[type="submit"]').textContent = "Cadastrar profissional";
  registerStatus.classList.remove("is-error");
  registerStatus.textContent = "";
  openModal(
    "Cadastrar meu serviço",
    "Preencha seus dados para adicionar seu perfil à lista de profissionais deste navegador.",
    "register"
  );
});

whatsappInput.addEventListener("input", () => {
  whatsappInput.setCustomValidity("");
});

registerForm.addEventListener("submit", event => {
  event.preventDefault();
  registerStatus.classList.remove("is-error");

  const formData = new FormData(registerForm);
  const whatsapp = normalizeWhatsAppNumber(formData.get("whatsapp").trim());
  if(!whatsapp){
    whatsappInput.setCustomValidity("Informe um telefone com DDD, como (51) 99999-9999.");
    whatsappInput.reportValidity();
    return;
  }

  const professional = {
    name: formData.get("name").trim(),
    profession: formData.get("profession"),
    city: formData.get("city").trim(),
    description: formData.get("description").trim(),
    whatsapp
  };

  try {
    const updatedProfessionals = [...registeredProfessionals];
    const card = editingProfessionalIndex === null
      ? null
      : grid.querySelector(`[data-registration-index="${editingProfessionalIndex}"]`);
    const registrationIndex = editingProfessionalIndex === null
      ? updatedProfessionals.length
      : editingProfessionalIndex;
    if(editingProfessionalIndex === null){
      updatedProfessionals.push(professional);
    } else {
      updatedProfessionals[editingProfessionalIndex] = professional;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(updatedProfessionals));
    registeredProfessionals = updatedProfessionals;
    const updatedCard = createProfessionalCard(professional, registrationIndex);
    if(card){
      card.replaceWith(updatedCard);
    } else {
      grid.appendChild(updatedCard);
    }
    editingProfessionalIndex = null;
    submittedService = "";
    submittedLocation = "";
    document.getElementById("serviceSearch").value = "";
    document.getElementById("locationSearch").value = "";
    document.querySelector('.filter[data-filter="Todos"]').click();
    registerForm.reset();
    registerForm.querySelector('button[type="submit"]').textContent = "Cadastrar profissional";
    closeModal();
    document.getElementById("profissionais").scrollIntoView({behavior:"smooth"});
  } catch(error) {
    console.error("Não foi possível salvar o cadastro do profissional.", error);
    registerStatus.textContent = "Não foi possível salvar o cadastro neste navegador. Verifique o espaço disponível e as permissões de armazenamento e tente novamente.";
    registerStatus.classList.add("is-error");
  }
});

grid.addEventListener("click", event => {
  const addWhatsAppButton = event.target.closest(".add-whatsapp-btn");
  if(addWhatsAppButton){
    const card = addWhatsAppButton.closest(".professional-card");
    const registrationIndex = Number(card.dataset.registrationIndex);
    const professional = registeredProfessionals[registrationIndex];
    if(!professional) return;

    editingProfessionalIndex = registrationIndex;
    document.getElementById("professionalName").value = professional.name;
    document.getElementById("professionalProfession").value = professional.profession;
    document.getElementById("professionalCity").value = professional.city;
    whatsappInput.value = professional.whatsapp || "";
    whatsappInput.setCustomValidity("");
    document.getElementById("professionalDescription").value = professional.description;
    registerForm.querySelector('button[type="submit"]').textContent = "Salvar alterações";
    registerStatus.classList.remove("is-error");
    registerStatus.textContent = "";
    openModal(
      "Atualizar perfil",
      "Adicione seu WhatsApp e confirme a autorização para que clientes possam entrar em contato.",
      "register"
    );
    return;
  }

  const reviewButton = event.target.closest(".review-btn");
  if(reviewButton){
    const card = reviewButton.closest(".professional-card");
    reviewingProfessionalIndex = Number(card.dataset.registrationIndex);
    const professional = registeredProfessionals[reviewingProfessionalIndex];
    if(!professional) return;

    reviewForm.reset();
    document.getElementById("reviewComment").setCustomValidity("");
    reviewStatus.classList.remove("is-error");
    reviewStatus.textContent = "";
    openModal(
      `Avaliar ${professional.name}`,
      "Escolha uma nota e conte como foi sua experiência com este profissional.",
      "review"
    );
    return;
  }

  const button = event.target.closest(".profile-btn");
  if(!button) return;

  const card = button.closest(".professional-card");
  const name = card.querySelector("h3").textContent;
  const profession = card.querySelector(".profession").textContent;
  const bio = card.querySelector(".bio").textContent;
  const location = card.querySelector(".card-footer span").textContent;
  const isNewProfile = card.querySelector(".new-profile");
  const registrationIndex = Number(card.dataset.registrationIndex);
  const registeredProfessional = registeredProfessionals[registrationIndex];
  let details = `${profession}. Nesta demonstração, a página de perfil pode receber fotos, portfólio, avaliações, serviços, disponibilidade e botão para solicitar orçamento.`;
  if(isNewProfile && registeredProfessional){
    const reviews = registeredProfessional.reviews || [];
    const reviewDetails = reviews.length
      ? `Avaliação média ${(
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      ).toLocaleString("pt-BR", {minimumFractionDigits: 1, maximumFractionDigits: 1})} de 5, com ${reviews.length} avaliações. Comentários: ${reviews.map(review => `${review.rating}/5 — ${review.comment}`).join(" | ")}`
      : "Ainda sem avaliações.";
    details = `${profession}. ${bio} ${location}. ${reviewDetails}`;
  }
  openModal(name, details);
});

reviewForm.addEventListener("submit", event => {
  event.preventDefault();
  reviewStatus.classList.remove("is-error");

  const professional = registeredProfessionals[reviewingProfessionalIndex];
  if(!professional){
    reviewStatus.textContent = "Não foi possível encontrar este perfil. Feche a janela e tente novamente.";
    reviewStatus.classList.add("is-error");
    return;
  }

  const formData = new FormData(reviewForm);
  const rating = Number(formData.get("rating"));
  const comment = formData.get("comment").trim();
  if(!comment){
    document.getElementById("reviewComment").setCustomValidity("Escreva um comentário antes de enviar.");
    document.getElementById("reviewComment").reportValidity();
    return;
  }

  const updatedProfessionals = [...registeredProfessionals];
  updatedProfessionals[reviewingProfessionalIndex] = {
    ...professional,
    reviews: [
      ...(professional.reviews || []),
      {rating, comment, createdAt: new Date().toISOString()}
    ]
  };

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(updatedProfessionals));
    registeredProfessionals = updatedProfessionals;
    const card = grid.querySelector(`[data-registration-index="${reviewingProfessionalIndex}"]`);
    if(card){
      card.replaceWith(createProfessionalCard(
        registeredProfessionals[reviewingProfessionalIndex],
        reviewingProfessionalIndex
      ));
    }
    reviewingProfessionalIndex = null;
    closeModal();
    openModal("Avaliação enviada", "Obrigado! A avaliação foi salva neste navegador. Para ficar visível a clientes em outros dispositivos, é necessário conectar um banco de dados.");
  } catch(error) {
    console.error("Não foi possível salvar a avaliação.", error);
    reviewStatus.textContent = "Não foi possível salvar a avaliação neste navegador. Verifique as permissões de armazenamento e tente novamente.";
    reviewStatus.classList.add("is-error");
  }
});

document.getElementById("reviewComment").addEventListener("input", event => {
  event.target.setCustomValidity("");
});

document.querySelectorAll(".filter").forEach(filter => {
  filter.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(f => f.classList.remove("active"));
    filter.classList.add("active");
    selectedCategory = filter.dataset.filter;
    filterProfessionalCards();
  });
});

document.querySelectorAll(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    document.getElementById("serviceSearch").value = card.dataset.service;
    document.getElementById("profissionais").scrollIntoView({behavior:"smooth"});
  });
});

document.getElementById("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const service = normalizeSearchText(document.getElementById("serviceSearch").value);
  const location = normalizeSearchText(document.getElementById("locationSearch").value);
  if(!service && !location){
    openModal("Faça uma busca", "Digite o nome de um profissional, um serviço ou uma cidade.");
    return;
  }

  submittedService = service;
  submittedLocation = location;
  selectedCategory = "Todos";
  document.querySelectorAll(".filter").forEach(filter => {
    filter.classList.toggle("active", filter.dataset.filter === "Todos");
  });
  const matches = filterProfessionalCards();
  if(matches.length === 0){
    const query = [service, location].filter(Boolean).join(" em ");
    openModal("Nenhum profissional encontrado", `Não encontramos profissionais para "${query}". Tente outro nome, serviço ou cidade.`);
    return;
  }

  document.getElementById("profissionais").scrollIntoView({behavior:"smooth"});
  if(matches.length === 1){
    matches[0].scrollIntoView({behavior:"smooth", block:"center"});
    matches[0].querySelector(".profile-btn").click();
  }
});

document.getElementById("demoForm").addEventListener("submit", e => {
  e.preventDefault();
  openModal("Tudo certo!", "Formulário de demonstração enviado. Para produção, podemos salvar esses dados em Firebase, Supabase ou outro backend.");
});

const menuButton = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menu");
  });
});

document.querySelectorAll('a[href="#seja-profissional"]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    if(window.location.hash !== "#seja-profissional"){
      window.history.pushState(null, "", "#seja-profissional");
    }
    document.getElementById("seja-profissional").scrollIntoView({
      behavior: "instant",
      block: "start"
    });
  });
});

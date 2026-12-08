const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const demoForm = document.getElementById("demoForm");
const registerForm = document.getElementById("registerForm");
const registerStatus = document.getElementById("registerStatus");
const grid = document.getElementById("professionalGrid");
const storageKey = "maoCerta.professionals";

function openModal(title, text, activeForm = null){
  modalTitle.textContent = title;
  modalText.textContent = text;
  demoForm.hidden = activeForm !== "demo";
  registerForm.hidden = activeForm !== "register";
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
    typeof professional.description !== "string"
  )){
    throw new Error("Os cadastros salvos neste navegador estão em um formato inválido.");
  }
  return professionals;
}

function createProfessionalCard(professional){
  const card = document.createElement("article");
  card.className = "professional-card";
  card.dataset.category = professional.profession;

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

  footer.append(location, profileButton);
  card.append(avatar, badge, name, profession, bio, footer);
  return card;
}

function renderRegisteredProfessionals(professionals){
  professionals.forEach(professional => {
    grid.appendChild(createProfessionalCard(professional));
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

document.getElementById("registerBtn").addEventListener("click", () => {
  if(storageError){
    openModal("Cadastro indisponível", "Não foi possível ler os cadastros salvos neste navegador. Confira as permissões de armazenamento e tente novamente. Nenhum dado foi alterado.");
    return;
  }
  registerStatus.classList.remove("is-error");
  registerStatus.textContent = "";
  openModal(
    "Cadastrar meu serviço",
    "Preencha seus dados para adicionar seu perfil à lista de profissionais deste navegador.",
    "register"
  );
});

registerForm.addEventListener("submit", event => {
  event.preventDefault();
  registerStatus.classList.remove("is-error");

  const formData = new FormData(registerForm);
  const professional = {
    name: formData.get("name").trim(),
    profession: formData.get("profession"),
    city: formData.get("city").trim(),
    description: formData.get("description").trim()
  };

  try {
    const updatedProfessionals = [...registeredProfessionals, professional];
    window.localStorage.setItem(storageKey, JSON.stringify(updatedProfessionals));
    registeredProfessionals = updatedProfessionals;
    grid.appendChild(createProfessionalCard(professional));
    document.querySelector('.filter[data-filter="Todos"]').click();
    registerForm.reset();
    closeModal();
    document.getElementById("profissionais").scrollIntoView({behavior:"smooth"});
  } catch(error) {
    console.error("Não foi possível salvar o cadastro do profissional.", error);
    registerStatus.textContent = "Não foi possível salvar o cadastro neste navegador. Verifique o espaço disponível e as permissões de armazenamento e tente novamente.";
    registerStatus.classList.add("is-error");
  }
});

grid.addEventListener("click", event => {
  const button = event.target.closest(".profile-btn");
  if(!button) return;

  const card = button.closest(".professional-card");
  const name = card.querySelector("h3").textContent;
  const profession = card.querySelector(".profession").textContent;
  const bio = card.querySelector(".bio").textContent;
  const location = card.querySelector(".card-footer span").textContent;
  const isNewProfile = card.querySelector(".new-profile");
  const details = isNewProfile
    ? `${profession}. ${bio} ${location}. Perfil novo, ainda sem avaliações.`
    : `${profession}. Nesta demonstração, a página de perfil pode receber fotos, portfólio, avaliações, serviços, disponibilidade e botão para solicitar orçamento.`;
  openModal(name, details);
});

document.querySelectorAll(".filter").forEach(filter => {
  filter.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(f => f.classList.remove("active"));
    filter.classList.add("active");
    const selected = filter.dataset.filter;
    grid.querySelectorAll(".professional-card").forEach(card => {
      card.style.display = selected === "Todos" || card.dataset.category === selected ? "" : "none";
    });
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
  const service = document.getElementById("serviceSearch").value.trim();
  const location = document.getElementById("locationSearch").value.trim();
  if(!service && !location){
    openModal("Faça uma busca", "Digite um serviço ou uma cidade para encontrar profissionais.");
    return;
  }
  const query = [service, location].filter(Boolean).join(" em ");
  openModal("Busca realizada", `A busca por "${query}" está pronta para ser conectada ao banco de profissionais e aos filtros reais.`);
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

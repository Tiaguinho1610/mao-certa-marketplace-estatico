const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const demoForm = document.getElementById("demoForm");
const registerForm = document.getElementById("registerForm");
const registerStatus = document.getElementById("registerStatus");
const whatsappInput = document.getElementById("professionalWhatsapp");
const grid = document.getElementById("professionalGrid");
const storageKey = "maoCerta.professionals";
let editingProfessionalIndex = null;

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
    typeof professional.description !== "string" ||
    (professional.whatsapp !== undefined && typeof professional.whatsapp !== "string")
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

  const rating = document.createElement("div");
  rating.className = "rating rating-empty";
  rating.setAttribute("aria-label", "Ainda sem avaliações");

  const emptyStars = document.createElement("span");
  emptyStars.className = "empty-stars";
  emptyStars.setAttribute("aria-hidden", "true");
  emptyStars.textContent = "☆☆☆☆☆";

  const ratingStatus = document.createElement("span");
  ratingStatus.textContent = "Ainda sem avaliações";
  rating.append(emptyStars, ratingStatus);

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

  const contactLink = createWhatsAppLink(professional);
  if(contactLink){
    footer.append(location, contactLink, profileButton);
  } else {
    const addWhatsAppButton = document.createElement("button");
    addWhatsAppButton.className = "outline-btn add-whatsapp-btn";
    addWhatsAppButton.type = "button";
    addWhatsAppButton.textContent = "Adicionar WhatsApp";
    footer.append(location, addWhatsAppButton, profileButton);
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

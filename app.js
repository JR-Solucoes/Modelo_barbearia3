const $ = id => document.getElementById(id);
const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const reais = v => `R$\u00a0${v}`;
const minutos = h => { const [a, b] = h.split(":"); return a * 60 + +b; };
const plural = (n, s) => `${n} ${s}${n === 1 ? "" : "s"}`;

document.title = `${CONFIG.nome} Barbearia | ${CONFIG.bairro}, ${CONFIG.cidade}`;
document.querySelectorAll("[data-t]").forEach(el => el.textContent = CONFIG[el.dataset.t]);
$("ano").textContent = new Date().getFullYear();

// Abre o WhatsApp ou, sem número configurado, mostra a mensagem na tela
function enviarWhats(msg) {
  if (CONFIG.whatsapp) return window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  $("demoMsg").textContent = msg;
  $("demo").showModal();
}
$("whats").onclick = $("fone").onclick = () => enviarWhats("Olá! Quero marcar um horário.");
$("presente").onclick = () => enviarWhats("Olá! Quero comprar um vale-corte de presente.");

// ---- Horários e mapa ----
const agora = new Date(), hojeN = agora.getDay(), min = agora.getHours() * 60 + agora.getMinutes();
const hoje = CONFIG.horarios[hojeN];
if (hoje && min >= minutos(hoje[0]) && min < minutos(hoje[1])) {
  $("status").textContent = "Aberto agora, até";
  $("statusHora").textContent = hoje[1];
} else {
  // Próxima abertura: hoje mais tarde ou o próximo dia com expediente
  const n = [0, 1, 2, 3, 4, 5, 6, 7].find(i => CONFIG.horarios[(hojeN + i) % 7] && (i || min < minutos(hoje[0])));
  const d = (hojeN + n) % 7;
  $("status").textContent = "Fechado agora. Abre";
  $("statusHora").textContent = `${n === 0 ? "hoje" : n === 1 ? "amanhã" : DIAS[d].toLowerCase()}, ${CONFIG.horarios[d][0]}`;
}
$("horas").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr class="${d === hojeN ? "hoje" : ""}"><th scope="row">${DIAS[d]}</th><td>${CONFIG.horarios[d] ? CONFIG.horarios[d].join(" às ") : "Fechado"}</td></tr>`).join("");
const mapa = encodeURIComponent(CONFIG.mapa);
$("mapLink").href = `https://www.google.com/maps/search/?api=1&query=${mapa}`;
$("mapFrame").src = `https://www.google.com/maps?q=${mapa}&output=embed`;

// ---- Cortes ----
$("listaCortes").innerHTML = CONFIG.cortes.map((c, i) => `<details name="corte" ${i ? "" : "open"}><summary>${c.nome}<span>${reais(c.preco)}</span></summary>
  <div class="det"><img src="${c.foto}" alt="${c.nome}" loading="lazy"><div><p>${c.desc}</p><dl><div><dt>Leva</dt><dd>${c.min} min</dd></div><div><dt>Volte em</dt><dd>${c.volta}</dd></div></dl><button class="btn verde" type="button" data-marcar data-corte="${i}">Marcar ${c.nome.toLowerCase()}</button></div></div></details>`).join("");

// ---- Clube ----
const inclui = p => [p.cortes && plural(p.cortes, "corte"), p.barbas && plural(p.barbas, "barba")].filter(Boolean).join(" e ") + " por mês";
$("planos").innerHTML = CONFIG.planos.map((p, i) => `<article class="plano"><b>${p.nome}</b><span class="val">${reais(p.preco)}<small>/mês</small></span><span>${inclui(p)}</span><button type="button" data-plano="${i}" aria-label="Quero o plano ${p.nome}">Quero este</button></article>`).join("");
$("planos").onclick = e => {
  const b = e.target.closest("[data-plano]");
  if (b) { const p = CONFIG.planos[b.dataset.plano]; enviarWhats(`Olá! Quero assinar o plano ${p.nome}: ${inclui(p)}, por ${reais(p.preco)}.`); }
};
function calcular() {
  const c = +$("nCortes").value, b = +$("nBarbas").value, a = CONFIG.avulso;
  $("oCortes").textContent = c; $("oBarbas").textContent = b;
  const avulso = c * a.corte + b * a.barba;
  // O que passar do plano é cobrado como avulso
  const custos = CONFIG.planos.map(p => p.preco + Math.max(0, c - p.cortes) * a.corte + Math.max(0, b - p.barbas) * a.barba);
  const menor = Math.min(...custos), i = custos.indexOf(menor), vale = menor < avulso;
  [...$("planos").children].forEach((el, j) => el.classList.toggle("melhor", vale && j === i));
  const p = CONFIG.planos[i], extra = menor - p.preco;
  $("veredito").textContent = !avulso ? "Mexa nos controles para ver a conta."
    : vale ? `Avulso daria ${reais(avulso)}. Com o ${p.nome}${extra ? ` e ${reais(extra)} de extras` : ""}, fica ${reais(menor)}. Você economiza ${reais(avulso - menor)} por mês.`
    : `Avulso dá ${reais(avulso)}. Nesse ritmo, pagar por visita sai melhor que o clube.`;
}
$("nCortes").oninput = $("nBarbas").oninput = calcular;
calcular();

// ---- Equipe ----
$("gente").innerHTML = CONFIG.equipe.map((p, i) => `<article class="pessoa"><img src="${p.foto}" alt="Retrato de ${p.nome}" loading="lazy"><div><h3>${p.nome}</h3><p>Puxa papo de: ${p.papo.toLowerCase()}</p><button type="button" data-marcar data-quem="${i}">Marcar com ${p.nome}</button></div></article>`).join("");

// ---- Marcar ----
$("fCorte").innerHTML = CONFIG.cortes.map(c => `<option value="${c.nome}">${c.nome} (${reais(c.preco)})</option>`).join("");
$("fQuem").innerHTML = ["Quem estiver livre", ...CONFIG.equipe.map(p => p.nome)].map(n => `<option>${n}</option>`).join("");
$("fDia").min = agora.toLocaleDateString("sv-SE"); // AAAA-MM-DD no fuso local
document.addEventListener("click", e => {
  const b = e.target.closest("[data-marcar]");
  if (!b) return;
  if (b.dataset.corte) $("fCorte").selectedIndex = +b.dataset.corte;
  if (b.dataset.quem) $("fQuem").selectedIndex = +b.dataset.quem + 1;
  $("marcar").showModal();
});
$("sair").onclick = () => $("marcar").close();
const diaSemana = () => new Date($("fDia").value + "T12:00").getDay();
$("fDia").oninput = () => $("fDia").setCustomValidity($("fDia").value && !CONFIG.horarios[diaSemana()] ? `${DIAS[diaSemana()]} estamos fechados. Escolha outro dia.` : "");
$("form").onsubmit = e => {
  e.preventDefault();
  $("marcar").close();
  const [, m, d] = $("fDia").value.split("-");
  enviarWhats(`Olá! Sou ${$("fNome").value.trim()} e quero marcar:\n- ${$("fCorte").value}\n- Com: ${$("fQuem").value}\n- ${DIAS[diaSemana()]}, ${d}/${m}, de ${new FormData(e.target).get("per")}`.replace("de tarde", "à tarde").replace("de noite", "à noite"));
};

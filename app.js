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
const iso = d => d.toLocaleDateString("sv-SE"); // AAAA-MM-DD no fuso local
const somaDias = n => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + n);
// Expediente de uma data, ou null se for dia fechado ou folga
const expediente = d => CONFIG.folgas.includes(iso(d)) ? null : CONFIG.horarios[d.getDay()];
const hoje = expediente(agora);
if (hoje && min >= minutos(hoje[0]) && min < minutos(hoje[1])) {
  $("status").textContent = "Aberto agora, até";
  $("statusHora").textContent = hoje[1];
} else {
  // Próxima abertura: hoje mais tarde ou o próximo dia com expediente
  let n = hoje && min < minutos(hoje[0]) ? 0 : 1;
  while (n < 60 && !expediente(somaDias(n))) n++;
  const d = somaDias(n), h = expediente(d);
  $("status").textContent = h ? "Fechado agora. Abre" : "Estamos";
  $("statusHora").textContent = h ? `${n === 0 ? "hoje" : n === 1 ? "amanhã" : n < 7 ? DIAS[d.getDay()].toLowerCase() : `${d.getDate()}/${d.getMonth() + 1}`}, ${h[0]}` : "de folga";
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

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const paraHora = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const ultimoDia = somaDias(CONFIG.diasAFrente);
let diaEscolhido = null, mesVisto = null;

// Horários em que o serviço escolhido começa e termina dentro do expediente
function horariosDe(d) {
  const h = expediente(d), dura = CONFIG.cortes[$("fCorte").selectedIndex].min, r = [];
  if (!h || iso(d) < iso(agora) || d > ultimoDia) return r;
  for (let m = minutos(h[0]); m + dura <= minutos(h[1]); m += CONFIG.intervaloMinutos)
    if (iso(d) !== iso(agora) || m > min) r.push(paraHora(m));
  return r;
}
function desenharMes() {
  const a = mesVisto.getFullYear(), m = mesVisto.getMonth();
  $("calMes").textContent = `${MESES[m]} de ${a}`;
  $("calAnt").disabled = mesVisto <= agora;
  $("calProx").disabled = new Date(a, m + 1, 1) > ultimoDia;
  let html = DIAS.map(d => `<abbr title="${d}">${d[0]}</abbr>`).join("") + "<i></i>".repeat(mesVisto.getDay());
  for (let n = 1; n <= new Date(a, m + 1, 0).getDate(); n++) {
    const d = new Date(a, m, n), livre = horariosDe(d).length > 0;
    html += `<button type="button" data-dia="${n}" ${livre ? "" : "disabled"} aria-pressed="${!!diaEscolhido && iso(d) === iso(diaEscolhido)}" aria-label="${DIAS[d.getDay()]}, ${n} de ${MESES[m].toLowerCase()}${livre ? "" : ", indisponível"}">${n}</button>`;
  }
  $("cal").innerHTML = html;
}
function desenharHoras() {
  const antes = new FormData($("form")).get("hora");
  $("hTit").textContent = diaEscolhido ? `Horário, ${DIAS[diaEscolhido.getDay()].toLowerCase()} ${diaEscolhido.getDate()}/${diaEscolhido.getMonth() + 1}` : "Horário";
  $("fHoras").innerHTML = diaEscolhido ? horariosDe(diaEscolhido).map(h => `<label><input type="radio" name="hora" value="${h}" ${h === antes ? "checked" : ""}><span>${h}</span></label>`).join("") : "<p>Escolha um dia primeiro.</p>";
}
function atualizarAgenda() {
  if (diaEscolhido && !horariosDe(diaEscolhido).length) diaEscolhido = null;
  desenharMes();
  desenharHoras();
}
// Começa no próximo dia com horário
for (let n = 0; n <= CONFIG.diasAFrente && !diaEscolhido; n++) if (horariosDe(somaDias(n)).length) diaEscolhido = somaDias(n);
mesVisto = new Date((diaEscolhido || agora).getFullYear(), (diaEscolhido || agora).getMonth(), 1);
atualizarAgenda();
$("fCorte").onchange = atualizarAgenda;
$("calAnt").onclick = () => { mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() - 1, 1); desenharMes(); };
$("calProx").onclick = () => { mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() + 1, 1); desenharMes(); };
$("cal").onclick = e => {
  const b = e.target.closest("[data-dia]");
  if (!b) return;
  diaEscolhido = new Date(mesVisto.getFullYear(), mesVisto.getMonth(), +b.dataset.dia);
  atualizarAgenda();
  $("cal").querySelector("[aria-pressed=true]").focus();
};
$("fHoras").onchange = () => $("erro").textContent = "";

document.addEventListener("click", e => {
  const b = e.target.closest("[data-marcar]");
  if (!b) return;
  if (b.dataset.corte) $("fCorte").selectedIndex = +b.dataset.corte;
  if (b.dataset.quem) $("fQuem").selectedIndex = +b.dataset.quem + 1;
  $("erro").textContent = "";
  atualizarAgenda();
  $("marcar").showModal();
});
$("sair").onclick = () => $("marcar").close();
$("form").onsubmit = e => {
  e.preventDefault();
  const hora = new FormData(e.target).get("hora");
  if (!diaEscolhido || !hora) return $("erro").textContent = diaEscolhido ? "Escolha um horário." : "Escolha um dia e um horário.";
  $("marcar").close();
  const [, m, d] = iso(diaEscolhido).split("-");
  enviarWhats(`Olá! Sou ${$("fNome").value.trim()} e quero marcar:\n- ${$("fCorte").value}\n- Com: ${$("fQuem").value}\n- ${DIAS[diaEscolhido.getDay()]}, ${d}/${m}, às ${hora}`);
};

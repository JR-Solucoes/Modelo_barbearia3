// ============================================================
//  DADOS DA BARBEARIA: edite só este arquivo para cada cliente
//  (cores: início do style.css | logo: img/logo.svg)
// ============================================================
const CONFIG = {
  nome: "Boa Prosa",

  // Só números, com 55 + DDD. Ex: "5551999998888"
  // Vazio = modo demonstração: mostra a mensagem na tela em vez de abrir o WhatsApp.
  whatsapp: "",
  telefoneExibido: "(51) 90000-0000",

  endereco: "Rua Modelo, 789",
  bairro: "Centro",
  cidade: "Porto Alegre/RS",
  mapa: "Centro Histórico, Porto Alegre - RS", // busca usada no Google Maps

  // Começa no domingo. null = fechado
  horarios: [null, ["13:00", "20:00"], ["09:00", "20:00"], ["09:00", "20:00"], ["09:00", "20:00"], ["09:00", "21:00"], ["08:00", "17:00"]],

  // Feriados e folgas (AAAA-MM-DD): ficam bloqueados no calendário
  folgas: ["2026-12-25", "2027-01-01"],
  diasAFrente: 60,       // até quantos dias à frente o cliente pode marcar
  intervaloMinutos: 30,  // de quanto em quanto tempo aparece um horário

  semHora: "De segunda a quinta, até as 16h, é só chegar. Sexta e sábado, melhor marcar.",

  // "volta" = de quanto em quanto tempo o cliente deve refazer
  cortes: [
    { nome: "Baixinho", preco: 40, min: 30, volta: "3 semanas", desc: "Máquina em cima e dos lados, contorno limpo. Lavou, secou, saiu.", foto: "img/baixinho.jpg" },
    { nome: "Degradê", preco: 50, min: 45, volta: "2 semanas", desc: "Da pele até o topo sem marca de máquina. Com risquinho, se quiser.", foto: "img/degrade.jpg" },
    { nome: "Social", preco: 50, min: 40, volta: "4 semanas", desc: "Tesoura em cima, lateral discreta. Vai bem no escritório e no churrasco.", foto: "img/social.jpg" },
    { nome: "Topete", preco: 55, min: 50, volta: "4 semanas", desc: "Volume na frente, finalizado no secador e no spray.", foto: "img/topete.jpg" },
    { nome: "Barba", preco: 35, min: 30, volta: "2 semanas", desc: "Toalha quente, tesoura, navalha e óleo. Quase um cochilo.", foto: "img/barba.jpg" },
  ],

  // Clube: preço avulso usado na conta e o que cada plano inclui por mês
  avulso: { corte: 50, barba: 35 },
  planos: [
    { nome: "Leve", preco: 45, cortes: 1, barbas: 0 },
    { nome: "Em dia", preco: 109, cortes: 2, barbas: 1 },
    { nome: "Na régua", preco: 199, cortes: 4, barbas: 2 },
  ],

  equipe: [
    { nome: "Tião", papo: "Vinil, samba e receita de feijão", foto: "img/tiao.jpg" },
    { nome: "Léo", papo: "Futebol de várzea e viagem de moto", foto: "img/leo.jpg" },
    { nome: "Davi", papo: "Surfe, cachos e série ruim", foto: "img/davi.jpg" },
    { nome: "Nico", papo: "Videogame antigo e café coado", foto: "img/nico.jpg" },
  ],
};

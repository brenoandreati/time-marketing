// Textos e dados da Donna usados pelo robô.
// Tudo que está marcado CONFIRMAR precisa da aprovação da Donna antes de ligar em produção.
// Campo com valor null não aparece para o cliente: o robô manda a pessoa falar com a equipe.

export const NEGOCIO = {
  nome: "Donna Cerimonial & Eventos",
  bairro: "Glória, Vila Velha",
  instagram: "instagram.com/donnacerimonial.eventos",
  endereco: null, // CONFIRMAR: endereço completo
  mapa: null, // CONFIRMAR: link do Google Maps
  // Horário de atendimento humano (horário de Brasília). 0 = domingo.
  horario: { dias: [1, 2, 3, 4, 5, 6], inicio: 9, fim: 18 }, // CONFIRMAR
  textoHorario: "segunda a sábado, das 9h às 18h", // CONFIRMAR
};

export const PACOTES = {
  casamento: {
    titulo: "Casamento",
    preco: "a partir de R$ 23.990 para 100 convidados", // CONFIRMAR valor e validade
    itens: [
      "espaço climatizado e área garden",
      "decoração com lounge e iluminação cênica",
      "buffet com volantes, ilha gastronômica e jantar",
      "maquete de 3 andares e confeitaria",
      "fotógrafo e sonorização",
      "camarim, segurança, limpeza e estacionamento",
    ], // CONFIRMAR
  },
  "15anos": {
    titulo: "15 anos",
    preco: null, // CONFIRMAR: valor a partir de
    itens: [
      "espaço climatizado e área garden",
      "buffet, decoração e iluminação",
      "equipe no dia, da entrada à valsa",
    ], // CONFIRMAR
  },
  outros: {
    titulo: "Formatura, corporativo e outros",
    preco: null, // proposta sob medida
    itens: [
      "salão climatizado para até 250 pessoas",
      "buffet e estrutura completa",
      "equipe no dia",
    ], // CONFIRMAR
  },
};

// URLs públicas de fotos do espaço (https). Vazio = não envia fotos.
export const FOTOS = []; // CONFIRMAR: 4 a 6 fotos do salão, garden, decoração e buffet

export const CAPACIDADE = "até 250 convidados em formato de festa"; // CONFIRMAR

export const RESPOSTAS = {
  pagamento: null, // CONFIRMAR: entrada, parcelas e formas aceitas
  fornecedor: null, // CONFIRMAR: regra de fornecedor externo
  bebida: null, // CONFIRMAR: o que está incluso de bebida
  visita: null, // CONFIRMAR: dias e horários de visita
  baile: null, // CONFIRMAR: o que é o Baile do Donna, data e como participar
};

// Opções do menu principal (aparecem como lista no WhatsApp)
export const MENU = [
  { id: "casamento", titulo: "Casamento", descricao: "Pacote completo no nosso espaço" },
  { id: "15anos", titulo: "15 anos", descricao: "Festa de debutante completa" },
  { id: "outros", titulo: "Formatura e outros", descricao: "Corporativo e eventos sociais" },
  { id: "visita", titulo: "Conhecer o espaço", descricao: "Agendar uma visita" },
  { id: "baile", titulo: "Baile do Donna", descricao: "Eventos abertos" },
  { id: "cliente", titulo: "Já sou cliente", descricao: "Falar sobre meu evento" },
  { id: "equipe", titulo: "Falar com a equipe", descricao: "Atendimento humano" },
];

export const PROXIMO_PASSO = [
  { id: "pp_visita", titulo: "Agendar visita" },
  { id: "pp_orcamento", titulo: "Checar data e valor" },
  { id: "pp_pesquisando", titulo: "Só pesquisando" },
];

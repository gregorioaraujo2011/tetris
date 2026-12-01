/* BioTetris - Lógica do jogo de classificação dos vertebrados */

// Lista das 4 colunas na ordem da tela (índices 0, 1, 2 e 3)
const GRUPOS_COLUNAS = ["Mamíferos", "Aves", "Répteis", "Anfíbios"];

// Banco de 10 animais desafiadores com explicação educativa para cada um
const LISTA_ANIMAIS = [
  {
    nome: "Baleia-jubarte",
    grupo: "Mamíferos",
    explicacao: "A baleia vive na água, mas respira por pulmões, tem glândulas mamárias e pelos na fase fetal."
  },
  {
    nome: "Pinguim",
    grupo: "Aves",
    explicacao: "Mesmo sem voar, o pinguim possui penas, bico e põe ovos com casca calcária, sendo uma ave."
  },
  {
    nome: "Salamandra",
    grupo: "Anfíbios",
    explicacao: "A salamandra parece um lagarto, mas tem pele úmida sem escamas e passa por metamorfose."
  },
  {
    nome: "Morcego",
    grupo: "Mamíferos",
    explicacao: "O morcego é o único mamífero capaz de voar de verdade; possui pelos e amamenta seus filhotes."
  },
  {
    nome: "Tartaruga-marinha",
    grupo: "Répteis",
    explicacao: "A tartaruga tem pele seca e queratinizada (casco e escamas) e bota ovos em terra firme."
  },
  {
    nome: "Cobra-cega",
    grupo: "Anfíbios",
    explicacao: "Apesar do nome, a cobra-cega (cecília) não tem escamas e tem pele fina e úmida, sendo um anfíbio."
  },
  {
    nome: "Ornitorrinco",
    grupo: "Mamíferos",
    explicacao: "Mesmo pondo ovos e tendo bico, o ornitorrinco tem pelos e produz leite para os filhotes."
  },
  {
    nome: "Avestruz",
    grupo: "Aves",
    explicacao: "O avestruz não voa, mas tem corpo coberto de penas, asas e bico característicos das aves."
  },
  {
    nome: "Jacaré-do-papo-amarelo",
    grupo: "Répteis",
    explicacao: "O jacaré possui pele grossa com placas córneas e respiração exclusivamente pulmonar."
  },
  {
    nome: "Perereca",
    grupo: "Anfíbios",
    explicacao: "A perereca depende de ambientes úmidos para respiração cutânea e reprodução na água."
  }
];

// Variáveis de estado da partida
let animaisDaPartida = [];
let indiceAtual = 0;
let colunaAtual = 1;
let posicaoY = 0;
let pontos = 0;
let vidas = 2;
let jogoRodando = false;
let acelerando = false;
let tempoInicio = 0;
let ultimoQuadro = 0;
let idAnimacao = null;

// Constantes de física da queda
const ALTURA_ARENA = 310;
const ALTURA_BASE = 58;
const ALTURA_BLOCO = 48;
const LIMITE_QUEDA = ALTURA_ARENA - ALTURA_BASE - ALTURA_BLOCO;
const META_ACERTOS = 7;

// Referências aos elementos da tela
const telaInicio = document.getElementById("tela-inicio");
const telaFim = document.getElementById("tela-fim");
const blocoAtivo = document.getElementById("bloco-ativo");
const nomeAnimalEl = document.getElementById("nome-animal");
const placarRodada = document.getElementById("placar-rodada");
const placarPontos = document.getElementById("placar-pontos");
const placarVidas = document.getElementById("placar-vidas");
const caixaFeedback = document.getElementById("caixa-feedback");
const tituloFim = document.getElementById("titulo-fim");
const resumoFim = document.getElementById("resumo-fim");
const detalheFim = document.getElementById("detalhe-fim");

function embaralharLista(listaOriginal) {
  const copia = [...listaOriginal];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }
  return copia;
}

function atualizarPlacar() {
  const numeroExibido = Math.min(indiceAtual + 1, LISTA_ANIMAIS.length);
  placarRodada.textContent = `Bloco: ${numeroExibido}/${LISTA_ANIMAIS.length}`;
  placarPontos.textContent = `Acertos: ${pontos}`;
  placarVidas.textContent = vidas > 0 ? `Vidas: ${"❤️".repeat(vidas)}` : "Vidas: 💔";
}

function desenharBloco() {
  blocoAtivo.style.left = `${colunaAtual * 25}%`;
  blocoAtivo.style.top = `${posicaoY}px`;
}

function carregarProximoBloco() {
  if (indiceAtual >= animaisDaPartida.length || vidas <= 0) {
    finalizarPartida();
    return;
  }

  const animalAtual = animaisDaPartida[indiceAtual];
  nomeAnimalEl.textContent = animalAtual.nome;
  colunaAtual = Math.floor(Math.random() * 4);
  posicaoY = 0;
  acelerando = false;

  atualizarPlacar();
  desenharBloco();
}function verificarEncaixe() {
  const animalAtual = animaisDaPartida[indiceAtual];
  const grupoEscolhido = GRUPOS_COLUNAS[colunaAtual];

  if (grupoEscolhido === animalAtual.grupo) {
    pontos += 1;
    caixaFeedback.className = "caixa-feedback acerto";
    caixaFeedback.textContent = `Correto! ${animalAtual.explicacao}`;
  } else {
    vidas -= 1;
    caixaFeedback.className = "caixa-feedback erro";
    caixaFeedback.textContent = `Errou (${grupoEscolhido})! ${animalAtual.explicacao}`;
  }

  indiceAtual += 1;
  atualizarPlacar();

  if (vidas <= 0 || indiceAtual >= animaisDaPartida.length) {
    finalizarPartida();
  } else {
    carregarProximoBloco();
  }
}

function loopJogo(timestamp) {
  if (!jogoRodando) return;

  if (!ultimoQuadro) {
    ultimoQuadro = timestamp;
  }

  const deltaSegundos = (timestamp - ultimoQuadro) / 1000;
  ultimoQuadro = timestamp;

  const velocidadeBase = 52 + indiceAtual * 9;
  const velocidadeAtual = acelerando ? 320 : velocidadeBase;

  posicaoY += velocidadeAtual * deltaSegundos;

  if (posicaoY >= LIMITE_QUEDA) {
    posicaoY = LIMITE_QUEDA;
    desenharBloco();
    verificarEncaixe();
  } else {
    desenharBloco();
  }

  if (jogoRodando) {
    idAnimacao = requestAnimationFrame(loopJogo);
  }
}

function iniciarPartida() {
  animaisDaPartida = embaralharLista(LISTA_ANIMAIS);
  indiceAtual = 0;
  pontos = 0;
  vidas = 2;
  jogoRodando = true;
  tempoInicio = Date.now();
  ultimoQuadro = 0;

  telaInicio.hidden = true;
  telaFim.hidden = true;
  caixaFeedback.className = "caixa-feedback";
  caixaFeedback.textContent = "Mova o bloco para a coluna certa antes que ele toque a base!";

  carregarProximoBloco();
  notificarAlturaPortal();

  if (idAnimacao) {
    cancelAnimationFrame(idAnimacao);
  }
  idAnimacao = requestAnimationFrame(loopJogo);
}

function finalizarPartida() {
  jogoRodando = false;
  if (idAnimacao) {
    cancelAnimationFrame(idAnimacao);
  }

  const tempoTotalMs = Date.now() - tempoInicio;
  const venceu = vidas > 0 && pontos >= META_ACERTOS;

  if (venceu) {
    tituloFim.textContent = "Missão Concluída! 🏆";
    resumoFim.textContent = `Parabéns! Você acertou ${pontos} de ${LISTA_ANIMAIS.length} animais.`;
    detalheFim.textContent = "Você dominou a classificação dos vertebrados no modo difícil!";
  } else if (vidas <= 0) {
    tituloFim.textContent = "Sistema Sobrecarregado! 💥";
    resumoFim.textContent = `Você perdeu suas 2 vidas com ${pontos} acertos.`;
    detalheFim.textContent = `Para vencer a missão, você precisa de pelo menos ${META_ACERTOS} acertos. Tente novamente!`;
  } else {
    tituloFim.textContent = "Quase lá! 🔬";
    resumoFim.textContent = `Você acertou ${pontos} de ${LISTA_ANIMAIS.length} animais.`;
    detalheFim.textContent = `A meta mínima da missão era de ${META_ACERTOS} acertos. Revise as dicas e tente de novo!`;
  }

  telaFim.hidden = false;
  notificarAlturaPortal();

  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: LISTA_ANIMAIS.length,
      timeMs: tempoTotalMs,
      detail: { jogo: "biotetris" }
    },
    "*"
  );
}

function moverHorizontal(direcao) {
  if (!jogoRodando) return;
  const novaColuna = colunaAtual + direcao;
  if (novaColuna >= 0 && novaColuna <= 3) {
    colunaAtual = novaColuna;
    desenharBloco();
  }
}

function alternarTema(temaForcado) {
  const atual = document.documentElement.getAttribute("data-theme");
  const proximo = temaForcado || (atual === "light" ? "dark" : "light");
  if (proximo === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

function notificarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

document.getElementById("botao-iniciar").addEventListener("click", iniciarPartida);
document.getElementById("botao-reiniciar").addEventListener("click", iniciarPartida);
document.getElementById("botao-tema").addEventListener("click", () => alternarTema());

document.getElementById("btn-esquerda").addEventListener("click", () => moverHorizontal(-1));
document.getElementById("btn-direita").addEventListener("click", () => moverHorizontal(1));

const btnDescer = document.getElementById("btn-descer");
btnDescer.addEventListener("pointerdown", () => {
  if (jogoRodando) acelerando = true;
});
btnDescer.addEventListener("pointerup", () => {
  acelerando = false;
});
btnDescer.addEventListener("pointerleave", () => {
  acelerando = false;
});

window.addEventListener("keydown", (evento) => {
  if (!jogoRodando) return;

  if (evento.key === "ArrowLeft" || evento.key === "a" || evento.key === "A") {
    evento.preventDefault();
    moverHorizontal(-1);
  } else if (evento.key === "ArrowRight" || evento.key === "d" || evento.key === "D") {
    evento.preventDefault();
    moverHorizontal(1);
  } else if (evento.key === "ArrowDown" || evento.key === "s" || evento.key === "S") {
    evento.preventDefault();
    acelerando = true;
  }
});

window.addEventListener("keyup", (evento) => {
  if (evento.key === "ArrowDown" || evento.key === "s" || evento.key === "S") {
    acelerando = false;
  }
});

window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme" && (dados.theme === "light" || dados.theme === "dark")) {
    alternarTema(dados.theme);
  }

  if (dados.type === "vrgame:fullscreen") {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }
});

window.addEventListener("resize", notificarAlturaPortal);

window.addEventListener("load", () => {
  notificarAlturaPortal();
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
});
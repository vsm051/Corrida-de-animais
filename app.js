"use strict";

/*
 * CONFIGURAÇÃO DOS 25 COMPETIDORES
 * Depois, basta trocar name e image pelas imagens/nome reais.
 */
const competitors = [
  { id: 1,  name: "Peru",      image: "assets/animals/01.png", flip: false },
  { id: 2,  name: "Pavão",     image: "assets/animals/02.png", flip: true  },
  { id: 3,  name: "Porco",     image: "assets/animals/03.png", flip: true  },
  { id: 4,  name: "Macaco",    image: "assets/animals/04.png", flip: false },
  { id: 5,  name: "Leão",      image: "assets/animals/05.png", flip: false },
  { id: 6,  name: "Jacaré",    image: "assets/animals/06.png", flip: true  },
  { id: 7,  name: "Gato",      image: "assets/animals/07.png", flip: false },
  { id: 8,  name: "Galo",      image: "assets/animals/08.png", flip: false },
  { id: 9,  name: "Elefante",  image: "assets/animals/09.png", flip: false },
  { id: 10, name: "Cavalo",    image: "assets/animals/10.png", flip: false },
  { id: 11, name: "Coelho",    image: "assets/animals/11.png", flip: false },
  { id: 12, name: "Cobra",     image: "assets/animals/12.png", flip: true  },
  { id: 13, name: "Camelo",    image: "assets/animals/13.png", flip: true  },
  { id: 14, name: "Carneiro",  image: "assets/animals/14.png", flip: true  },
  { id: 15, name: "Cabra",     image: "assets/animals/15.png", flip: false },
  { id: 16, name: "Cachorro",  image: "assets/animals/16.png", flip: false },
  { id: 17, name: "Borboleta", image: "assets/animals/17.png", flip: false },
  { id: 18, name: "Burro",     image: "assets/animals/18.png", flip: false },
  { id: 19, name: "Águia",     image: "assets/animals/19.png", flip: false },
  { id: 20, name: "Avestruz",  image: "assets/animals/20.png", flip: false },
  { id: 21, name: "Veado",     image: "assets/animals/21.png", flip: true  },
  { id: 22, name: "Urso",      image: "assets/animals/22.png", flip: false },
  { id: 23, name: "Tigre",     image: "assets/animals/23.png", flip: false },
  { id: 24, name: "Touro",     image: "assets/animals/24.png", flip: false },
  { id: 25, name: "Vaca",      image: "assets/animals/25-vaca.svg", flip: false },
];

const labelPalette = [
  ["#1677d2", "#fff"], ["#e53935", "#fff"], ["#39a852", "#fff"],
  ["#ffffff", "#111"], ["#101010", "#fff"], ["#777777", "#fff"],
  ["#fb8c00", "#111"], ["#6d4c41", "#fff"], ["#fdd835", "#111"],
  ["#8e24aa", "#fff"], ["#00acc1", "#06272b"], ["#d81b60", "#fff"],
  ["#7cb342", "#102000"], ["#5e35b1", "#fff"], ["#3949ab", "#fff"],
  ["#00897b", "#fff"], ["#c0ca33", "#111"], ["#f4511e", "#fff"],
  ["#546e7a", "#fff"], ["#8d6e63", "#fff"], ["#43a047", "#fff"],
  ["#1e88e5", "#fff"], ["#ffb300", "#111"], ["#6a1b9a", "#fff"],
  ["#c62828", "#fff"],
];

const lanesElement = document.getElementById("lanes");
const startButton = document.getElementById("startButton");
const countdownElement = document.getElementById("countdown");
const winnerScreen = document.getElementById("winnerScreen");
const winnerImage = document.getElementById("winnerImage");
const winnerName = document.getElementById("winnerName");
const prizeValue = document.getElementById("prizeValue");
const newRaceButton = document.getElementById("newRaceButton");
const confettiElement = document.getElementById("confetti");

let raceInProgress = false;
let activeAnimations = [];

/**
 * Inteiro uniforme em [0, maxExclusive), usando Web Crypto e rejection sampling.
 * Isso evita até o minúsculo viés que existiria com valor % maxExclusive.
 */
function secureRandomInt(maxExclusive) {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > 0x100000000) {
    throw new RangeError("maxExclusive deve ser um inteiro entre 1 e 2^32.");
  }

  const range = 0x100000000; // 2^32
  const limit = range - (range % maxExclusive);
  const buffer = new Uint32Array(1);
  let value;

  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % maxExclusive;
}

function secureRandomFloat() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] / 0x100000000;
}

function randomBetween(min, max) {
  return min + secureRandomFloat() * (max - min);
}

function shuffleSecure(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createLanes() {
  lanesElement.replaceChildren();

  competitors.forEach((competitor, index) => {
    const lane = document.createElement("div");
    lane.className = "lane";

    const racer = document.createElement("div");
    racer.className = "racer";
    racer.id = `racer-${index}`;
    racer.dataset.index = String(index);

    const image = document.createElement("img");
    image.className = "racer-image";
    image.src = competitor.image;
    image.alt = competitor.name;
    image.draggable = false;
    image.style.setProperty("--direction", competitor.flip ? "-1" : "1");

    const label = document.createElement("span");
    label.className = "racer-label";
    label.textContent = competitor.name;
    label.style.setProperty("--tag-color", labelPalette[index][0]);
    label.style.setProperty("--tag-text", labelPalette[index][1]);

    racer.append(label, image);
    lane.append(racer);
    lanesElement.append(lane);
  });
}

const FIXED_PRIZE = "300,00";

function getPrize() {
  return FIXED_PRIZE;
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function runCountdown() {
  countdownElement.hidden = false;

  for (const value of [3, 2, 1]) {
    countdownElement.textContent = String(value);
    countdownElement.style.animation = "none";
    void countdownElement.offsetWidth;
    countdownElement.style.animation = "countdown-pop .45s ease-out";
    await sleep(900);
  }

  countdownElement.textContent = "JÁ!";
  countdownElement.style.animation = "none";
  void countdownElement.offsetWidth;
  countdownElement.style.animation = "countdown-pop .45s ease-out";
  await sleep(550);
  countdownElement.hidden = true;
}

function getTrackMetrics(racer) {
  const track = document.getElementById("track");
  const finishLine = track.querySelector(".finish-line");
  const image = racer.querySelector(".racer-image");

  const trackRect = track.getBoundingClientRect();
  const finishRect = finishLine.getBoundingClientRect();
  const imageRect = image.getBoundingClientRect();

  const finishCenterX = finishRect.left - trackRect.left + (finishRect.width / 2);
  const imageFrontX = imageRect.right - trackRect.left;

  // A etiqueta começa colada na borda esquerda e o animal parte sobre a linha
  // de largada. Na chegada, a frente da imagem passa claramente pela linha.
  const travel = Math.max(24, finishCenterX - imageFrontX + (imageRect.width * 0.34));
  return { travel };
}

function makeRaceKeyframes(distance, wobbleSeed) {
  // Todos percorrem a pista com acelerações/desacelerações visuais diferentes.
  // O resultado não é decidido por estes pontos: o vencedor já foi sorteado antes.
  const phases = [0, .08, .17, .28, .40, .53, .66, .78, .89, 1];
  let previous = 0;

  return phases.map((phase, index) => {
    if (index === 0) return { transform: "translate3d(0, -50%, 0)", offset: 0 };
    if (index === phases.length - 1) return { transform: `translate3d(${distance}px, -50%, 0)`, offset: 1 };

    const baseline = phase;
    const wave = Math.sin((index + 1) * (1.25 + wobbleSeed)) * .024;
    const noise = randomBetween(-.018, .018);
    const progress = Math.max(previous + .035, Math.min(.965, baseline + wave + noise));
    previous = progress;
    return {
      transform: `translate3d(${distance * progress}px, -50%, 0)`,
      offset: phase,
    };
  });
}

function buildDurations(winnerIndex, winnerDurationMs) {
  const allOthers = competitors.map((_, index) => index).filter((index) => index !== winnerIndex);
  const shuffled = shuffleSecure(allOthers);
  const closeRivals = new Set(shuffled.slice(0, 4));

  return competitors.map((_, index) => {
    if (index === winnerIndex) return winnerDurationMs;
    if (closeRivals.has(index)) return winnerDurationMs + randomBetween(90, 650);

    const group = secureRandomInt(100);
    if (group < 30) return winnerDurationMs + randomBetween(700, 1900);
    if (group < 70) return winnerDurationMs + randomBetween(1900, 4500);
    return winnerDurationMs + randomBetween(4500, 8500);
  });
}

function animateRace(winnerIndex) {
  const winnerDurationMs = randomBetween(20000, 24000);
  const durations = buildDurations(winnerIndex, winnerDurationMs);
  activeAnimations = [];

  competitors.forEach((_, index) => {
    const racer = document.getElementById(`racer-${index}`);
    const { travel } = getTrackMetrics(racer);
    const destination = index === winnerIndex ? travel : travel + randomBetween(-8, 7);
    const keyframes = makeRaceKeyframes(destination, randomBetween(0, Math.PI * 2));

    racer.classList.add("running");
    const animation = racer.animate(keyframes, {
      duration: durations[index],
      easing: "cubic-bezier(.18,.05,.26,.98)",
      fill: "forwards",
    });

    activeAnimations.push(animation);
  });

  return winnerDurationMs;
}

function createConfetti() {
  const symbols = ["🎉", "🎊", "⭐", "🏆", "💰", "🎁", "✨", "🌟", "🐾"];
  confettiElement.replaceChildren();

  for (let i = 0; i < 55; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = symbols[secureRandomInt(symbols.length)];
    piece.style.left = `${randomBetween(0, 100)}%`;
    piece.style.setProperty("--size", `${randomBetween(16, 40)}px`);
    piece.style.setProperty("--opacity", randomBetween(.35, 1).toFixed(2));
    piece.style.setProperty("--duration", `${randomBetween(2.2, 4.2)}s`);
    piece.style.setProperty("--delay", `${randomBetween(0, .8)}s`);
    piece.style.setProperty("--drift", `${randomBetween(-120, 120)}px`);
    piece.style.setProperty("--rotation", `${randomBetween(280, 900)}deg`);
    confettiElement.append(piece);
  }
}

function showWinner(winnerIndex) {
  const winner = competitors[winnerIndex];
  winnerImage.src = winner.image;
  winnerImage.alt = `Animal vencedor: ${winner.name}`;
  winnerImage.style.setProperty("--direction", winner.flip ? "-1" : "1");
  winnerName.textContent = winner.name;
  prizeValue.textContent = `PRÊMIO: R$ ${getPrize()}`;
  createConfetti();
  winnerScreen.hidden = false;
  newRaceButton.focus({ preventScroll: true });
}

function emphasizeFinish(winnerIndex) {
  const winnerRacer = document.getElementById(`racer-${winnerIndex}`);
  winnerRacer.classList.add("winner-crossing");
}

async function startRace() {
  if (raceInProgress) return;
  raceInProgress = true;
  startButton.disabled = true;

  // ÚNICO ponto que decide o campeão: 25 índices uniformes, 4% para cada um.
  const winnerIndex = secureRandomInt(competitors.length);

  await runCountdown();
  const winnerDurationMs = animateRace(winnerIndex);
  await sleep(winnerDurationMs);

  // O sorteio já terminou antes da corrida; este efeito é apenas visual.
  emphasizeFinish(winnerIndex);
  await sleep(650);
  showWinner(winnerIndex);
}

function resetRace() {
  activeAnimations.forEach((animation) => animation.cancel());
  activeAnimations = [];

  document.querySelectorAll(".racer").forEach((racer) => {
    racer.classList.remove("running", "winner-crossing");
    racer.style.transform = "translate3d(0, -50%, 0)";
  });

  winnerScreen.hidden = true;
  confettiElement.replaceChildren();
  startButton.disabled = false;
  raceInProgress = false;
  startButton.focus({ preventScroll: true });
}

startButton.addEventListener("click", startRace);
newRaceButton.addEventListener("click", resetRace);
winnerScreen.addEventListener("click", (event) => {
  if (event.target !== newRaceButton) resetRace();
});

document.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && !raceInProgress) startRace();
  if (event.key === "Escape" && !winnerScreen.hidden) resetRace();
});

window.addEventListener("resize", () => {
  // Evita posições incorretas se a janela for redimensionada durante a corrida.
  if (raceInProgress && winnerScreen.hidden) {
    // Não muda o vencedor; apenas conserva o layout até a próxima corrida.
  }
});

/*
 * Auditoria opcional no console:
 * await testarSorteio(250000)
 * Retorna contagens e percentuais por animal usando exatamente o mesmo sorteador.
 */
window.testarSorteio = async function testarSorteio(amostras = 250000) {
  const total = Math.max(1, Math.floor(Number(amostras)));
  const counts = Array(competitors.length).fill(0);

  for (let i = 0; i < total; i += 1) counts[secureRandomInt(competitors.length)] += 1;

  const result = competitors.map((competitor, index) => ({
    animal: competitor.name,
    vezes: counts[index],
    percentual: `${((counts[index] / total) * 100).toFixed(4)}%`,
  }));

  console.table(result);
  return result;
};

createLanes();

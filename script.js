// ============ EDITE AQUI ============
const CONFIG = {
  nome: "João Guilherme Molero", // seu nome completo
  githubUser: "moler0",           // usado para buscar seus repositórios automaticamente
  linkedin: "https://www.linkedin.com/in/moler0/",
  email: "seuemail@exemplo.com",
  whatsapp: "5511954624320",  // 55 + DDD + número, só dígitos
frases: [
  "projetos com IA",
  "automações que poupam tempo",
  "sites que saem do papel",
  "ferramentas para o dia a dia",
],  skills: ["HTML", "CSS", "JavaScript", "Python", "Git", "IA"],
  projetos: [
    {
      nome: "Site Performance Eventos",
      descricao: "A empresa dependia de um folder para mostrar seus serviços e não tinha um canal online para ser encontrada. O site reúne soluções, clientes e um botão de WhatsApp, facilitando o pedido de orçamento.",
      tecnologias: "HTML, CSS, JS",
      imagem: "img/performace.png",                      // ex.: "img/projeto1.png" (coloque a imagem na pasta img/)
      codigo: "https://github.com/moler0/Site-performace",
      demo: "https://performanceeventos.com",
    },
    { 
      nome: "Site Buenos Alfajores",
      descricao: "A Buenos Alfajores já tinha loja física, mas os pedidos dependiam de o cliente entrar em contato sem saber o que havia disponível. O site criou um catálogo online com produtos e valores, e o cliente que decide o que quer é direcionado ao WhatsApp para finalizar o pedido.",
      tecnologias: "HTML, CSS, JS",
      imagem: "img/buenos.png",                      // ex.: "img/projeto1.png" (coloque a imagem na pasta img/)
      codigo: "https://github.com/moler0/buenos-alfajores",
      demo: "https://moler0.github.io/buenos-alfajores/",
    },
  ],
};
// ====================================

const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temMouse = matchMedia("(pointer: fine)").matches;

// Função auxiliar: cria elemento com texto seguro (textContent evita injetar HTML sem querer)
function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}
function link(texto, href) {
  const a = el("a", "", texto);
  a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
  return a;
}

// ---- Dados básicos ----
document.getElementById("nome").textContent = CONFIG.nome;
document.getElementById("rodape-nome").textContent = CONFIG.nome;
document.getElementById("ano").textContent = new Date().getFullYear();
document.getElementById("link-github").href = `https://github.com/${CONFIG.githubUser}`;
document.getElementById("link-linkedin").href = CONFIG.linkedin;
document.getElementById("link-email").href = `mailto:${CONFIG.email}`;
CONFIG.skills.forEach((s) => document.getElementById("skills").append(el("li", "", s)));

// ---- Efeito de digitação ----
const alvo = document.getElementById("digitando");
if (reduzMovimento) {
  alvo.textContent = CONFIG.frases[0];
} else {
  let f = 0, c = 0, apagando = false;
  (function digitar() {
    const frase = CONFIG.frases[f];
    c += apagando ? -1 : 1;
    alvo.textContent = frase.slice(0, c);
    let espera = apagando ? 40 : 90;
    if (!apagando && c === frase.length) { apagando = true; espera = 1400; }
    else if (apagando && c === 0) { apagando = false; f = (f + 1) % CONFIG.frases.length; espera = 400; }
    setTimeout(digitar, espera);
  })();
}

// ---- Cartões de projeto ----
function criarCartao(p, i) {
  const c = el("article", "cartao");
  c.tabIndex = 0;
  if (p.imagem) {
    const m = el("div", "moldura");
    const img = el("img", "imagem");
    img.src = p.imagem; img.alt = `Captura de tela do projeto ${p.nome}`; img.loading = "lazy";
    m.append(img); c.append(m);
  } else {
    // Sem imagem: gera um degradê único para cada projeto
    const ph = el("div", "sem-imagem");
    ph.style.background = `linear-gradient(135deg, hsl(${(i * 70 + 170) % 360} 80% 40%), hsl(${(i * 70 + 250) % 360} 70% 18%))`;
    c.append(ph);
  }
  const corpo = el("div", "corpo");
  const acoes = el("div", "acoes");
  if (p.codigo) acoes.append(link("código", p.codigo));
  if (p.demo) acoes.append(link("ao vivo", p.demo));
  corpo.append(el("h3", "", p.nome), el("p", "", p.descricao), el("span", "meta", p.tecnologias), acoes);
  c.append(corpo);  

  if (temMouse && !reduzMovimento) {
    c.addEventListener("mousemove", (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
      c.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
      c.style.setProperty("--px", `${x * 100}%`);
      c.style.setProperty("--py", `${y * 100}%`);
    });
    c.addEventListener("mouseleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  }
  return c;
}
CONFIG.projetos.forEach((p, i) => document.getElementById("projetos").append(criarCartao(p, i)));

// ---- Automação: busca seus repositórios no GitHub ----
const areaRepos = document.getElementById("repos");
fetch(`https://api.github.com/users/${CONFIG.githubUser}/repos?sort=pushed&per_page=30`)
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((repos) => {
    areaRepos.textContent = "";
    const lista = repos.filter((r) => !r.fork).slice(0, 6);
    if (!lista.length) { areaRepos.append(el("p", "status", "Nenhum repositório público encontrado ainda.")); return; }
    lista.forEach((r, i) => {
      const c = criarCartao({
        nome: r.name,
        descricao: r.description || "Sem descrição. Adicione uma no GitHub!",
        tecnologias: `${r.language || "—"}  ★ ${r.stargazers_count}`,
        imagem: "", codigo: r.html_url, demo: r.homepage || "",
      }, i + 3);
      areaRepos.append(c);
    });
  })
  .catch(() => {
    areaRepos.textContent = "";
    areaRepos.append(el("p", "status", "Não consegui carregar o GitHub agora. Confira o githubUser no script.js."));
  });

// ---- Luz que segue o mouse ----
if (temMouse) {
  addEventListener("mousemove", (e) => {
    document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
    document.documentElement.style.setProperty("--my", `${e.clientY}px`);
  });
}

// ---- Entrada das seções ao rolar ----
const obs = new IntersectionObserver((itens) => {
  itens.forEach((i) => { if (i.isIntersecting) { i.target.classList.add("visivel"); obs.unobserve(i.target); } });
}, { threshold: 0.1 });
document.querySelectorAll(".revelar").forEach((s) => obs.observe(s));

// ---- Fundo de partículas que reage ao mouse ----
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
let W, H, pontos = [];
const mouse = { x: -999, y: -999 };
addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

function iniciar() {
  const dpr = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const qtd = Math.min(90, Math.floor((W * H) / 16000)); // menos pontos em telas pequenas
  pontos = Array.from({ length: qtd }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
  }));
}
function desenhar() {
  ctx.clearRect(0, 0, W, H);
  for (const p of pontos) {
    if (!reduzMovimento) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    ctx.fillStyle = "rgba(61,242,224,.7)";
    ctx.fillRect(p.x, p.y, 2, 2);
  }
  // Linhas entre pontos próximos (e entre pontos e o mouse)
  const todos = [...pontos, mouse];
  for (let a = 0; a < todos.length; a++) {
    for (let b = a + 1; b < todos.length; b++) {
      const d = Math.hypot(todos[a].x - todos[b].x, todos[a].y - todos[b].y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(139,108,255,${(1 - d / 130) * 0.5})`;
        ctx.beginPath(); ctx.moveTo(todos[a].x, todos[a].y); ctx.lineTo(todos[b].x, todos[b].y); ctx.stroke();
      }
    }
  }
  if (!reduzMovimento) requestAnimationFrame(desenhar);
}
addEventListener("resize", iniciar);
iniciar();
desenhar();

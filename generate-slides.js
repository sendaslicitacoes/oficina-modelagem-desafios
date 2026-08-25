const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const path = require("path");

// ── Icon rendering helpers ──────────────────────────────────────────────
function renderIconSvg(IconComponent, color = "#000000", size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
}

async function iconToBase64Png(IconComponent, color, size = 256) {
  const svg = renderIconSvg(IconComponent, color, size);
  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + pngBuffer.toString("base64");
}

// ── Constants ───────────────────────────────────────────────────────────
const SLIDE_W = 10;
const SLIDE_H = 5.625;

// Color palette (derived from Startup Pampa brand)
const C = {
  darkBg:    "0F1729",
  navyBg:    "1A2A6C",
  blue:      "4D65E3",
  blueLight: "6B7FFF",
  green:     "24D96C",
  greenDark: "1FB85E",
  white:     "FFFFFF",
  offWhite:  "F8F9FC",
  textDark:  "1A1A2E",
  textMuted: "6B7280",
  glass:     "1E2D5A",
  accent:    "00E5A0",
};

// Paths to brand assets
const BASE = "/home/emersonrizzatti/Downloads/Agente de Modelagem de Dasafios";
const LOGO_PAMPATEC = path.join(BASE, "PampaTec Identidade Visual/logo pampatec - fundo transparente.png");
const LOGO_STARTUP  = path.join(BASE, "Startup Pampa Identidade Visual/Logo  Startup Pampa.png");
const TRILHA_IMG    = path.join(BASE, "Startup Pampa Identidade Visual/Trilha_Startup_Pampa_2026.png");

// ── Helper factories (avoids pptxgenjs option mutation bug) ─────────────
const makeShadow = () => ({ type: "outer", blur: 8, offset: 3, angle: 135, color: "000000", opacity: 0.18 });
const makeShadowSm = () => ({ type: "outer", blur: 4, offset: 2, angle: 135, color: "000000", opacity: 0.12 });

// ── Shared functions ────────────────────────────────────────────────────

function addLogos(slide) {
  // PampaTec top-left
  slide.addImage({
    path: LOGO_PAMPATEC,
    x: 0.35, y: 0.2, h: 0.5,
    w: 1.2,
    sizing: { type: "contain", w: 1.2, h: 0.5 },
  });
  // Startup Pampa top-right
  slide.addImage({
    path: LOGO_STARTUP,
    x: 8.4, y: 0.15, h: 0.55,
    w: 1.3,
    sizing: { type: "contain", w: 1.3, h: 0.55 },
  });
}

function addFooterBar(slide, text) {
  slide.addShape("rect", {
    x: 0, y: 5.15, w: SLIDE_W, h: 0.475,
    fill: { color: C.darkBg, transparency: 70 },
  });
  slide.addText(text || "PampaTec  |  Startup Pampa  |  LabISE — Unipampa", {
    x: 0, y: 5.15, w: SLIDE_W, h: 0.475,
    fontSize: 8, color: C.white, align: "center", valign: "middle",
    fontFace: "Calibri", italic: true,
  });
}

function darkSlide(pres) {
  const slide = pres.addSlide();
  slide.background = { color: C.darkBg };
  return slide;
}

function lightSlide(pres) {
  const slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  return slide;
}

function addSectionTag(slide, tag, opts = {}) {
  const x = opts.x || 0.7;
  const y = opts.y || 0.95;
  slide.addShape("roundedRectangle", {
    x, y, w: tag.length * 0.11 + 0.5, h: 0.32,
    fill: { color: C.green, transparency: 85 },
    line: { color: C.green, width: 1.2, transparency: 60 },
    rectRadius: 0.16,
  });
  slide.addText(tag.toUpperCase(), {
    x, y, w: tag.length * 0.11 + 0.5, h: 0.32,
    fontSize: 8, fontFace: "Calibri", bold: true,
    color: C.green, align: "center", valign: "middle",
    charSpacing: 3, margin: 0,
  });
}

function addCardBg(slide, x, y, w, h, color) {
  slide.addShape("rect", {
    x, y, w, h,
    fill: { color: color || C.white },
    shadow: makeShadow(),
  });
}

// ── Main build ──────────────────────────────────────────────────────────
async function main() {
  // Load icons
  const { FaUniversity, FaRocket, FaLightbulb, FaUsers, FaFlask,
          FaBrain, FaStethoscope, FaSearch, FaChartBar, FaClipboardCheck,
          FaComments, FaCogs, FaExchangeAlt, FaHandshake, FaGraduationCap,
          FaArrowRight, FaPlay, FaFlag, FaCheckCircle, FaProjectDiagram,
          FaBoxOpen, FaStar } = require("react-icons/fa");

  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "PampaTec / Startup Pampa";
  pres.title = "Oficina de Modelagem de Desafios — Startup Pampa 2026";

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 1 — Conheça o PampaTec
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    // Gradient-like side panel
    slide.addShape("rect", { x: 0, y: 0, w: 5.5, h: SLIDE_H, fill: { color: C.navyBg } });
    // Diagonal accent
    slide.addShape("rect", { x: 4.8, y: 0, w: 0.12, h: SLIDE_H, fill: { color: C.green, transparency: 50 } });

    addLogos(slide);
    addSectionTag(slide, "PAMPATEC", { x: 0.7, y: 1.1 });

    slide.addText("Conheça o PampaTec", {
      x: 0.7, y: 1.6, w: 4.5, h: 0.7,
      fontSize: 30, fontFace: "Calibri", bold: true,
      color: C.white, margin: 0,
    });

    const iconUniv = await iconToBase64Png(FaUniversity, "#24D96C");
    const iconRocket = await iconToBase64Png(FaRocket, "#24D96C");
    const iconHandshake = await iconToBase64Png(FaHandshake, "#24D96C");

    const items = [
      { icon: iconUniv,      text: "O Parque Científico e Tecnológico\ndo Pampa (Campus Alegrete)" },
      { icon: iconRocket,    text: "Ambiente de fomento ao\nempreendedorismo inovador" },
      { icon: iconHandshake, text: "A ponte entre a Universidade\n(Unipampa) e a sociedade" },
    ];

    items.forEach((item, i) => {
      const yPos = 2.55 + i * 0.92;
      slide.addImage({ data: item.icon, x: 0.75, y: yPos, w: 0.36, h: 0.36 });
      slide.addText(item.text, {
        x: 1.25, y: yPos - 0.05, w: 3.8, h: 0.7,
        fontSize: 12, fontFace: "Calibri", color: "D0D5E8",
        lineSpacingMultiple: 1.2, margin: 0,
      });
    });

    // Right side — large icon composition
    const iconFlask = await iconToBase64Png(FaFlask, "#4D65E3", 512);
    slide.addImage({ data: iconFlask, x: 6.2, y: 1.4, w: 2.8, h: 2.8, transparency: 15 });
    const iconGrad = await iconToBase64Png(FaGraduationCap, "#24D96C", 512);
    slide.addImage({ data: iconGrad, x: 7.3, y: 3.4, w: 1.8, h: 1.8, transparency: 25 });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 2 — Ecossistema de Inovação
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = lightSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "ECOSSISTEMA");

    slide.addText("Transformando Conhecimento\nem Desenvolvimento", {
      x: 0.7, y: 1.5, w: 5, h: 0.9,
      fontSize: 26, fontFace: "Calibri", bold: true,
      color: C.textDark, margin: 0,
    });

    const iconLightbulb = await iconToBase64Png(FaLightbulb, "#4D65E3");
    const iconUsers = await iconToBase64Png(FaUsers, "#4D65E3");
    const iconFlag = await iconToBase64Png(FaFlag, "#4D65E3");

    const cards = [
      { icon: iconLightbulb, title: "Ideias & Startups",  desc: "Suporte a ideias, startups e\nempresas de base tecnológica" },
      { icon: iconUsers,     title: "Infraestrutura",     desc: "Laboratórios, espaços de\ntreinamento e coworking" },
      { icon: iconFlag,      title: "Fronteira Oeste",    desc: "Fomento à cultura empreendedora\nna região do Pampa Gaúcho" },
    ];

    cards.forEach((card, i) => {
      const cx = 0.7 + i * 3.05;
      const cy = 2.75;
      addCardBg(slide, cx, cy, 2.8, 2.2, C.white);
      // Accent top stripe
      slide.addShape("rect", { x: cx, y: cy, w: 2.8, h: 0.06, fill: { color: i === 0 ? C.blue : i === 1 ? C.green : C.blueLight } });
      slide.addImage({ data: card.icon, x: cx + 0.3, y: cy + 0.3, w: 0.4, h: 0.4 });
      slide.addText(card.title, {
        x: cx + 0.8, y: cy + 0.3, w: 1.7, h: 0.4,
        fontSize: 13, fontFace: "Calibri", bold: true,
        color: C.textDark, valign: "middle", margin: 0,
      });
      slide.addText(card.desc, {
        x: cx + 0.3, y: cy + 0.9, w: 2.2, h: 1.0,
        fontSize: 11, fontFace: "Calibri", color: C.textMuted,
        lineSpacingMultiple: 1.3, margin: 0,
      });
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 3 — Startup Pampa 2026
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "STARTUP PAMPA");

    slide.addText("Venha pro Startup Pampa 2026", {
      x: 0.7, y: 1.5, w: 5.5, h: 0.7,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.white, margin: 0,
    });

    slide.addText("Tem uma ideia de negócio inovador?\nVamos colocá-la em prática!", {
      x: 0.7, y: 2.3, w: 5, h: 0.7,
      fontSize: 15, fontFace: "Calibri", color: C.green,
      lineSpacingMultiple: 1.4, margin: 0,
    });

    const highlights = [
      { icon: await iconToBase64Png(FaRocket, "#FFFFFF"),  text: "Jornada prática de 12 semanas (da ideação ao MVP)" },
      { icon: await iconToBase64Png(FaUsers, "#FFFFFF"),   text: "Mentorias individuais e workshops práticos" },
      { icon: await iconToBase64Png(FaStar, "#FFFFFF"),    text: "Network direto com investidores e certificado" },
    ];

    highlights.forEach((h, i) => {
      const yPos = 3.2 + i * 0.6;
      slide.addShape("rect", {
        x: 0.7, y: yPos, w: 5.2, h: 0.48,
        fill: { color: C.white, transparency: 92 },
      });
      slide.addImage({ data: h.icon, x: 0.85, y: yPos + 0.08, w: 0.32, h: 0.32 });
      slide.addText(h.text, {
        x: 1.3, y: yPos, w: 4.5, h: 0.48,
        fontSize: 12, fontFace: "Calibri", color: "D0D5E8",
        valign: "middle", margin: 0,
      });
    });

    // Right side decorative
    const rocketBig = await iconToBase64Png(FaRocket, "#4D65E3", 512);
    slide.addImage({ data: rocketBig, x: 6.8, y: 1.2, w: 2.5, h: 2.5, transparency: 20 });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 4 — A Trilha
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = lightSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "A TRILHA");

    slide.addText("A Trilha Startup Pampa", {
      x: 0.7, y: 1.2, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.textDark, align: "center", margin: 0,
    });

    slide.addText("Um passo a passo criado para transformar estudantes em empreendedores de impacto.", {
      x: 1.5, y: 1.8, w: 7, h: 0.4,
      fontSize: 12, fontFace: "Calibri", color: C.textMuted,
      align: "center", margin: 0,
    });

    // Trilha image — full width, centered
    slide.addImage({
      path: TRILHA_IMG,
      x: 0.6, y: 2.3, w: 8.8, h: 2.85,
      sizing: { type: "contain", w: 8.8, h: 2.85 },
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 5 — Abertura da Oficina
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    // Full dark with accent glow
    slide.addShape("rect", { x: 0, y: 0, w: SLIDE_W, h: SLIDE_H, fill: { color: C.navyBg, transparency: 60 } });
    addLogos(slide);
    addSectionTag(slide, "OFICINA", { x: 3.2, y: 1.2 });

    slide.addText("A Oficina de Hoje", {
      x: 1.5, y: 1.7, w: 7, h: 0.7,
      fontSize: 34, fontFace: "Calibri", bold: true,
      color: C.white, align: "center", margin: 0,
    });

    // Central quote block
    slide.addShape("rect", {
      x: 1.2, y: 2.6, w: 7.6, h: 1.5,
      fill: { color: C.white, transparency: 92 },
      line: { color: C.green, width: 1.5 },
    });
    slide.addText('"Hoje vocês vão transformar um problema real\nem um diagnóstico estruturado,\ncom a ajuda de um agente de IA."', {
      x: 1.5, y: 2.7, w: 7, h: 1.3,
      fontSize: 18, fontFace: "Calibri", italic: true,
      color: C.white, align: "center", valign: "middle",
      lineSpacingMultiple: 1.4, margin: 0,
    });

    const brainIcon = await iconToBase64Png(FaBrain, "#24D96C", 512);
    slide.addImage({ data: brainIcon, x: 4.25, y: 4.2, w: 0.8, h: 0.8, transparency: 30 });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 6 — Diagnóstico Vem Primeiro
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = lightSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "CONCEITO");

    slide.addText("O Diagnóstico Vem Primeiro", {
      x: 0.7, y: 1.5, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.textDark, margin: 0,
    });

    // Two-column layout: quote vs analogy
    // Left card
    addCardBg(slide, 0.7, 2.4, 4.1, 2.5, C.white);
    slide.addShape("rect", { x: 0.7, y: 2.4, w: 4.1, h: 0.06, fill: { color: C.blue } });
    const searchIcon = await iconToBase64Png(FaSearch, "#4D65E3");
    slide.addImage({ data: searchIcon, x: 1.0, y: 2.7, w: 0.45, h: 0.45 });
    slide.addText("A Regra de Ouro", {
      x: 1.6, y: 2.7, w: 2.5, h: 0.45,
      fontSize: 14, fontFace: "Calibri", bold: true,
      color: C.textDark, valign: "middle", margin: 0,
    });
    slide.addText('"Um problema mal definido\nnão pode ser bem resolvido."', {
      x: 1.0, y: 3.35, w: 3.5, h: 0.8,
      fontSize: 14, fontFace: "Calibri", italic: true,
      color: C.blue, lineSpacingMultiple: 1.4, margin: 0,
    });

    // Right card
    addCardBg(slide, 5.2, 2.4, 4.1, 2.5, C.white);
    slide.addShape("rect", { x: 5.2, y: 2.4, w: 4.1, h: 0.06, fill: { color: C.green } });
    const stethIcon = await iconToBase64Png(FaStethoscope, "#24D96C");
    slide.addImage({ data: stethIcon, x: 5.5, y: 2.7, w: 0.45, h: 0.45 });
    slide.addText("Analogia Médica", {
      x: 6.1, y: 2.7, w: 2.5, h: 0.45,
      fontSize: 14, fontFace: "Calibri", bold: true,
      color: C.textDark, valign: "middle", margin: 0,
    });
    slide.addText("Você não toma remédio\nantes de saber\nqual é a doença.", {
      x: 5.5, y: 3.35, w: 3.5, h: 0.8,
      fontSize: 14, fontFace: "Calibri", italic: true,
      color: C.greenDark, lineSpacingMultiple: 1.4, margin: 0,
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 7 — Sintoma x Dor Real
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "CONCEITO");

    slide.addText("Indo Além da Superfície", {
      x: 0.7, y: 1.4, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.white, margin: 0,
    });

    // Left: Sintoma
    slide.addShape("rect", {
      x: 0.7, y: 2.3, w: 4.1, h: 2.1,
      fill: { color: C.white, transparency: 90 },
      line: { color: "FF6B6B", width: 1.5 },
    });
    slide.addText("SINTOMA", {
      x: 0.7, y: 2.4, w: 4.1, h: 0.4,
      fontSize: 14, fontFace: "Calibri", bold: true,
      color: "FF6B6B", align: "center", margin: 0,
    });
    slide.addText('A queixa superficial:\n"As vendas caíram"', {
      x: 1.0, y: 2.85, w: 3.5, h: 0.8,
      fontSize: 13, fontFace: "Calibri", italic: true,
      color: "D0D5E8", align: "center", lineSpacingMultiple: 1.3, margin: 0,
    });

    // Arrow
    const arrowIcon = await iconToBase64Png(FaArrowRight, "#24D96C", 256);
    slide.addImage({ data: arrowIcon, x: 4.65, y: 2.95, w: 0.5, h: 0.5 });

    // Right: Dor Real
    slide.addShape("rect", {
      x: 5.2, y: 2.3, w: 4.1, h: 2.1,
      fill: { color: C.white, transparency: 90 },
      line: { color: C.green, width: 1.5 },
    });
    slide.addText("DOR REAL", {
      x: 5.2, y: 2.4, w: 4.1, h: 0.4,
      fontSize: 14, fontFace: "Calibri", bold: true,
      color: C.green, align: "center", margin: 0,
    });
    slide.addText("O problema estruturado\npor trás do sintoma", {
      x: 5.5, y: 2.85, w: 3.5, h: 0.8,
      fontSize: 13, fontFace: "Calibri", italic: true,
      color: "D0D5E8", align: "center", lineSpacingMultiple: 1.3, margin: 0,
    });

    slide.addText("É por isso que o nosso Agente de IA valida e parafraseia antes de avançar!", {
      x: 1.5, y: 4.5, w: 7, h: 0.4,
      fontSize: 11, fontFace: "Calibri", italic: true,
      color: C.green, align: "center", margin: 0,
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 8 — O Nosso Parceiro de IA
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = lightSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "AGENTE IA");

    slide.addText("Agente de Modelagem\nde Desafios", {
      x: 0.7, y: 1.4, w: 5, h: 0.9,
      fontSize: 26, fontFace: "Calibri", bold: true,
      color: C.textDark, margin: 0,
    });

    slide.addText("Projeto LabISE — Unipampa", {
      x: 0.7, y: 2.3, w: 4, h: 0.35,
      fontSize: 11, fontFace: "Calibri", color: C.blue,
      margin: 0,
    });

    // Description card
    addCardBg(slide, 0.7, 2.8, 5, 2.2, C.white);
    slide.addShape("rect", { x: 0.7, y: 2.8, w: 0.07, h: 2.2, fill: { color: C.blue } });

    const brainAI = await iconToBase64Png(FaBrain, "#4D65E3");
    slide.addImage({ data: brainAI, x: 1.0, y: 3.0, w: 0.4, h: 0.4 });
    slide.addText("Consultor Sênior em IA", {
      x: 1.5, y: 3.0, w: 3.5, h: 0.4,
      fontSize: 13, fontFace: "Calibri", bold: true,
      color: C.textDark, valign: "middle", margin: 0,
    });
    slide.addText("Um especialista em diagnóstico organizacional e engenharia de software que conduz a equipe ao diagnóstico preciso.", {
      x: 1.0, y: 3.5, w: 4.4, h: 0.6,
      fontSize: 11, fontFace: "Calibri", color: C.textMuted,
      lineSpacingMultiple: 1.3, margin: 0,
    });

    // Maiêutica highlight
    slide.addShape("rect", {
      x: 1.0, y: 4.2, w: 4.4, h: 0.6,
      fill: { color: C.green, transparency: 90 },
    });
    slide.addText("O Método: Maiêutica Socrática — o agente não dá respostas prontas; ele faz as perguntas certas para o grupo \"parir\" a clareza.", {
      x: 1.1, y: 4.2, w: 4.3, h: 0.6,
      fontSize: 10, fontFace: "Calibri", italic: true,
      color: C.greenDark, lineSpacingMultiple: 1.3, margin: 0,
    });

    // Right decorative
    const cogsIcon = await iconToBase64Png(FaCogs, "#4D65E3", 512);
    slide.addImage({ data: cogsIcon, x: 6.5, y: 1.5, w: 2.8, h: 2.8, transparency: 15 });
    const brainLg = await iconToBase64Png(FaBrain, "#24D96C", 512);
    slide.addImage({ data: brainLg, x: 7.2, y: 3.5, w: 1.8, h: 1.8, transparency: 25 });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 9 — Ferramentas nos Bastidores
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "FERRAMENTAS");

    slide.addText("As Ferramentas nos Bastidores", {
      x: 0.7, y: 1.4, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.white, margin: 0,
    });

    // Left: KT
    slide.addShape("rect", {
      x: 0.7, y: 2.3, w: 4.1, h: 2.5,
      fill: { color: C.white, transparency: 92 },
      line: { color: C.blue, width: 1.2 },
    });
    const exchangeIcon = await iconToBase64Png(FaExchangeAlt, "#4D65E3");
    slide.addImage({ data: exchangeIcon, x: 1.0, y: 2.5, w: 0.4, h: 0.4 });
    slide.addText("Kepner-Tregoe\n(IS / IS NOT)", {
      x: 1.55, y: 2.45, w: 2.8, h: 0.55,
      fontSize: 14, fontFace: "Calibri", bold: true,
      color: C.blue, margin: 0,
    });
    slide.addText("Trabalha por contraste:\ndescobrir onde a dor NÃO\nacontece revela a causa real.", {
      x: 1.0, y: 3.15, w: 3.5, h: 1.0,
      fontSize: 12, fontFace: "Calibri", color: "C0C8E0",
      lineSpacingMultiple: 1.4, margin: 0,
    });

    // Compact IS / IS NOT visual
    slide.addShape("rect", { x: 1.0, y: 4.2, w: 1.6, h: 0.35, fill: { color: C.blue, transparency: 50 } });
    slide.addText("IS (Onde ocorre)", { x: 1.0, y: 4.2, w: 1.6, h: 0.35, fontSize: 9, fontFace: "Calibri", bold: true, color: C.white, align: "center", valign: "middle", margin: 0 });
    slide.addShape("rect", { x: 2.8, y: 4.2, w: 1.7, h: 0.35, fill: { color: "FF6B6B", transparency: 50 } });
    slide.addText("IS NOT (Onde não)", { x: 2.8, y: 4.2, w: 1.7, h: 0.35, fontSize: 9, fontFace: "Calibri", bold: true, color: C.white, align: "center", valign: "middle", margin: 0 });

    // Right: GUT
    slide.addShape("rect", {
      x: 5.2, y: 2.3, w: 4.1, h: 2.5,
      fill: { color: C.white, transparency: 92 },
      line: { color: C.green, width: 1.2 },
    });
    const chartIcon = await iconToBase64Png(FaChartBar, "#24D96C");
    slide.addImage({ data: chartIcon, x: 5.5, y: 2.5, w: 0.4, h: 0.4 });
    slide.addText("Matriz GUT\n(Modo Oficina)", {
      x: 6.05, y: 2.45, w: 2.8, h: 0.55,
      fontSize: 14, fontFace: "Calibri", bold: true,
      color: C.green, margin: 0,
    });
    slide.addText("Semáforo rápido para priorizar\nentre Gravidade, Urgência\ne Tendência.", {
      x: 5.5, y: 3.15, w: 3.5, h: 1.0,
      fontSize: 12, fontFace: "Calibri", color: "C0C8E0",
      lineSpacingMultiple: 1.4, margin: 0,
    });

    // Semaphore visual
    const colors = [
      { c: "22C55E", label: "Baixo" },
      { c: "EAB308", label: "Médio" },
      { c: "EF4444", label: "Alto" },
    ];
    colors.forEach((col, i) => {
      slide.addShape("oval", { x: 5.7 + i * 1.1, y: 4.2, w: 0.35, h: 0.35, fill: { color: col.c } });
      slide.addText(col.label, { x: 5.55 + i * 1.1, y: 4.55, w: 0.65, h: 0.25, fontSize: 8, fontFace: "Calibri", color: "A0A8C0", align: "center", margin: 0 });
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 10 — Fluxo da Conversa com o Agente
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = lightSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "FLUXO");

    slide.addText("O Que Esperar da Interação?", {
      x: 0.7, y: 1.4, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.textDark, align: "center", margin: 0,
    });

    const steps = [
      { num: "1", title: "Identificação",   desc: "da Equipe",        color: C.blue },
      { num: "2", title: "Relato Livre",     desc: "do Problema",     color: "3B82F6" },
      { num: "3", title: "Triagem GUT",      desc: "Semáforo",        color: C.green },
      { num: "4", title: "Caracterização",   desc: "Onde/O Que/Quando", color: "10B981" },
      { num: "5", title: "Registro Final",   desc: "Pacote de Diagnóstico", color: C.greenDark },
    ];

    steps.forEach((step, i) => {
      const cx = 0.55 + i * 1.88;
      const cy = 2.4;

      // Card
      slide.addShape("rect", {
        x: cx, y: cy, w: 1.7, h: 2.5,
        fill: { color: C.white },
        shadow: makeShadowSm(),
      });

      // Number circle
      slide.addShape("oval", {
        x: cx + 0.55, y: cy + 0.25, w: 0.6, h: 0.6,
        fill: { color: step.color },
      });
      slide.addText(step.num, {
        x: cx + 0.55, y: cy + 0.25, w: 0.6, h: 0.6,
        fontSize: 20, fontFace: "Calibri", bold: true,
        color: C.white, align: "center", valign: "middle", margin: 0,
      });

      // Title
      slide.addText(step.title, {
        x: cx + 0.1, y: cy + 1.05, w: 1.5, h: 0.4,
        fontSize: 12, fontFace: "Calibri", bold: true,
        color: C.textDark, align: "center", margin: 0,
      });
      // Desc
      slide.addText(step.desc, {
        x: cx + 0.1, y: cy + 1.45, w: 1.5, h: 0.5,
        fontSize: 10, fontFace: "Calibri", color: C.textMuted,
        align: "center", lineSpacingMultiple: 1.2, margin: 0,
      });

      // Arrow between steps
      if (i < steps.length - 1) {
        slide.addShape("rect", {
          x: cx + 1.7, y: cy + 1.1, w: 0.18, h: 0.06,
          fill: { color: C.textMuted, transparency: 50 },
        });
      }
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 11 — O Resultado Final
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "ENTREGÁVEL");

    slide.addText("O Entregável de Hoje", {
      x: 0.7, y: 1.4, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.white, align: "center", margin: 0,
    });

    // Central card
    slide.addShape("rect", {
      x: 1.5, y: 2.3, w: 7, h: 2.5,
      fill: { color: C.white, transparency: 92 },
      line: { color: C.green, width: 1.5 },
    });

    const boxIcon = await iconToBase64Png(FaBoxOpen, "#24D96C", 512);
    slide.addImage({ data: boxIcon, x: 4.35, y: 2.5, w: 0.9, h: 0.9 });

    slide.addText('"Pacote de Diagnóstico"', {
      x: 2, y: 3.4, w: 6, h: 0.5,
      fontSize: 20, fontFace: "Calibri", bold: true,
      color: C.green, align: "center", margin: 0,
    });

    slide.addText("Ao fim da interação, o agente gera um bloco estruturado\ncom a narrativa, a análise Kepner-Tregoe e a priorização GUT.", {
      x: 2, y: 3.9, w: 6, h: 0.55,
      fontSize: 12, fontFace: "Calibri", color: "C0C8E0",
      align: "center", lineSpacingMultiple: 1.3, margin: 0,
    });

    // Next step badge
    slide.addShape("rect", {
      x: 2.8, y: 4.55, w: 4.4, h: 0.35,
      fill: { color: C.blue, transparency: 70 },
    });
    const arrowR = await iconToBase64Png(FaArrowRight, "#FFFFFF");
    slide.addImage({ data: arrowR, x: 2.9, y: 4.57, w: 0.28, h: 0.28 });
    slide.addText('Próxima fase: oficina "Do Desafio ao Protótipo"', {
      x: 3.25, y: 4.55, w: 3.9, h: 0.35,
      fontSize: 10, fontFace: "Calibri", bold: true,
      color: C.white, valign: "middle", margin: 0,
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 12 — Preparando o Terreno (Parte 1)
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = lightSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "MÃO NA MASSA");

    slide.addText("Passo a Passo (Parte 1)", {
      x: 0.7, y: 1.4, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.textDark, margin: 0,
    });

    const step12Items = [
      {
        icon: await iconToBase64Png(FaUsers, "#4D65E3"),
        title: "Formar os Grupos",
        desc: "Até 5 pessoas (misturando\nalunos de Gestão e Engenharia!).",
        accent: C.blue,
      },
      {
        icon: await iconToBase64Png(FaLightbulb, "#24D96C"),
        title: "Brainstorm (15 min)",
        desc: "Escolher uma categoria:\nSociedade, Empresas,\nGovernos ou Perfis Individuais.",
        accent: C.green,
      },
      {
        icon: await iconToBase64Png(FaCheckCircle, "#4D65E3"),
        title: "Dica & Filtro de Escolha",
        desc: "Indiquem 2 a 5 problemas.\nÉ real? Quem sente?\nDá pra exemplificar?",
        accent: C.blue,
      },
    ];

    step12Items.forEach((item, i) => {
      const cx = 0.7 + i * 3.05;
      const cy = 2.3;
      addCardBg(slide, cx, cy, 2.8, 2.6, C.white);
      // Accent left bar
      slide.addShape("rect", { x: cx, y: cy, w: 0.06, h: 2.6, fill: { color: item.accent } });

      slide.addImage({ data: item.icon, x: cx + 0.25, y: cy + 0.25, w: 0.4, h: 0.4 });
      slide.addText(item.title, {
        x: cx + 0.75, y: cy + 0.25, w: 1.8, h: 0.4,
        fontSize: 12, fontFace: "Calibri", bold: true,
        color: C.textDark, valign: "middle", margin: 0,
      });
      slide.addText(item.desc, {
        x: cx + 0.25, y: cy + 0.85, w: 2.3, h: 1.4,
        fontSize: 11, fontFace: "Calibri", color: C.textMuted,
        lineSpacingMultiple: 1.3, margin: 0,
      });
    });

    // Small note about GUT
    slide.addText("O agente tem a Matriz GUT para priorizar — no final resta apenas 1 problema!", {
      x: 1.5, y: 5.0, w: 7, h: 0.3,
      fontSize: 10, fontFace: "Calibri", italic: true,
      color: C.green, align: "center", margin: 0,
    });

    addFooterBar(slide);
  }

  // ════════════════════════════════════════════════════════════════════
  // SLIDE 13 — Hora de Conversar com o Agente (Parte 2)
  // ════════════════════════════════════════════════════════════════════
  {
    const slide = darkSlide(pres);
    addLogos(slide);
    addSectionTag(slide, "PRÁTICA");

    slide.addText("Passo a Passo (Parte 2)", {
      x: 0.7, y: 1.4, w: 8.6, h: 0.6,
      fontSize: 28, fontFace: "Calibri", bold: true,
      color: C.white, margin: 0,
    });

    const practiceItems = [
      {
        icon: await iconToBase64Png(FaComments, "#FFFFFF"),
        title: "Papéis",
        desc: "Elejam um porta-voz para digitar.\nO grupo todo discute antes de enviar!",
      },
      {
        icon: await iconToBase64Png(FaPlay, "#24D96C"),
        title: "Iniciando",
        desc: "Acessem o link do Gem\n(Agente LabISE).",
      },
      {
        icon: await iconToBase64Png(FaCogs, "#FFFFFF"),
        title: "Modo Oficina",
        desc: 'Respondam "oficina" no início\npara usar a Matriz GUT simplificada.',
      },
      {
        icon: await iconToBase64Png(FaClipboardCheck, "#24D96C"),
        title: "Entrega",
        desc: "Copiem o Pacote de Diagnóstico\ne salvem no documento do grupo.",
      },
    ];

    practiceItems.forEach((item, i) => {
      const cx = 0.55 + i * 2.35;
      const cy = 2.3;

      slide.addShape("rect", {
        x: cx, y: cy, w: 2.15, h: 2.6,
        fill: { color: C.white, transparency: 92 },
        line: { color: i % 2 === 0 ? C.blue : C.green, width: 1 },
      });

      slide.addImage({ data: item.icon, x: cx + 0.78, y: cy + 0.25, w: 0.45, h: 0.45 });
      slide.addText(item.title, {
        x: cx + 0.15, y: cy + 0.85, w: 1.85, h: 0.35,
        fontSize: 13, fontFace: "Calibri", bold: true,
        color: C.white, align: "center", margin: 0,
      });
      slide.addText(item.desc, {
        x: cx + 0.15, y: cy + 1.3, w: 1.85, h: 1.0,
        fontSize: 10, fontFace: "Calibri", color: "C0C8E0",
        align: "center", lineSpacingMultiple: 1.3, margin: 0,
      });
    });

    addFooterBar(slide);
  }

  // ── Write file ────────────────────────────────────────────────────
  const outputPath = path.join(BASE, "Oficina_Modelagem_Desafios.pptx");
  await pres.writeFile({ fileName: outputPath });
  console.log("Presentation generated successfully at:", outputPath);
}

main().catch(err => { console.error("Error generating presentation:", err); process.exit(1); });

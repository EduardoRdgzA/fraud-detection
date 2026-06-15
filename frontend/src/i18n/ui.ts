// Centralized copy for both languages. Used from .astro frontmatter (server)
// and from client <script> blocks (which resolve the language at runtime via
// langFromDocument()). Strings that interpolate runtime values are stored as
// functions; the rest are plain strings (some carry inline HTML and are
// rendered with set:html in the sections).

export type Lang = "es" | "en";

export const languages: Record<Lang, string> = {
  es: "Español",
  en: "English",
};

export const defaultLang: Lang = "es";

// Number formatting locale per language (used in client scripts).
export const numberLocale: Record<Lang, string> = {
  es: "es-MX",
  en: "en-US",
};

const ui = {
  es: {
    meta: {
      title: "Fraud Detection — XGBoost + SHAP",
      // título de la pestaña del navegador (corto + autoría); el `title` de
      // arriba se reserva para og:title/twitter:title (más descriptivo).
      docTitle: "Fraud · Rdgz-Á",
      description:
        "Detección de fraude bancario sobre el dataset BAF (NeurIPS 2022) con XGBoost, Optuna y SHAP. Demo desplegado con FastAPI + Astro.",
      ogLocale: "es_ES",
      ogImageAlt:
        "Fraud Detection — demo de detección de fraude con XGBoost, Optuna y SHAP por Eduardo Rdgz-Á",
    },
    nav: {
      backToProfile: "Volver al perfil",
      // Etiqueta del toggle: muestra el idioma al que se cambia.
      toggleLabel: "EN",
      toggleAria: "View in English",
    },
    hero: {
      eyebrow: "ML Portfolio · Eduardo Rdgz-Á",
      h1Html:
        'Detecta <span class="hero-emph">8 de cada 10 fraudes</span> revisando solo las alertas del modelo.',
      lead:
        "Modelo de ranking que ayuda al equipo de revisión manual a inspeccionar primero las transacciones más sospechosas. Entrenado sobre 1M de transacciones bancarias anonimizadas.",
      ctaDemo: "Ver demo en vivo →",
      ctaMemo: "Memo técnico (PDF)",
      datasetLabel: "Dataset:",
      paperLink: "ver paper ↗",
      imgAlt:
        "Visualización abstracta de partículas en onda — representación de datos",
    },
    context: {
      eyebrow: "El problema",
      h2: "Por qué la detección de fraude no es un problema de clasificación cualquiera",
      card1Title: "Por qué importa",
      card1:
        "El sector bancario procesa millones de transacciones cada día. Solo cerca del 1% son fraudulentas, pero el costo de no detectarlas — chargebacks, multas regulatorias, pérdida de confianza del cliente — se multiplica rápido. Cada fraude inspeccionado a tiempo es dinero que no sale del banco.",
      card2Title: "Por qué es difícil",
      card2Html:
        'Cuando los fraudes son tan raros, las métricas tradicionales engañan. Un modelo que dijera "no es fraude" a todas las transacciones tendría 99% de accuracy y sería completamente inútil. El reto real no es clasificar en blanco y negro, sino <strong>ordenar las transacciones por riesgo</strong> para que el equipo de revisión manual sepa qué mirar primero.',
      card3Title: "Cómo lo aborda este modelo",
      card3Html:
        "Cada transacción recibe una probabilidad de fraude entre 0 y 1, y el equipo de revisión inspecciona las más altas. Con el umbral de decisión por defecto, el modelo detecta cerca del <strong>80% del fraude</strong> marcando solo las transacciones que lo superan — un balance que puedes ajustar en vivo en la siguiente sección.",
      bridge:
        "A continuación, cómo medimos si el modelo cumple esa promesa, cómo se comporta al mover el umbral de decisión, qué features pesan más, y tres casos reales con la predicción del modelo desplegado.",
    },
    metrics: {
      eyebrow: "Sección 01 · Qué tan bueno es",
      h2: "El modelo optimizado detecta más fraude con menos errores",
      lead:
        "Evaluación sobre 200 000 transacciones que el modelo no vio durante entrenamiento. Se comparan dos versiones del mismo algoritmo: una baseline sin tuning y la versión final ajustada con Optuna.",
      cardDiscBefore: "Capacidad de discriminación — antes",
      cardDiscAfter: "Capacidad de discriminación — después",
      cardRankBefore: "Calidad del ranking — antes",
      cardRankAfter: "Calidad del ranking — después",
      aucRocBaseline: "AUC-ROC baseline",
      aucPrBaseline: "AUC-PR baseline",
      rocTitle: "Curva de sensibilidad–especificidad",
      rocTitleSub: "curva ROC",
      prTitle: "Curva de precisión–sensibilidad",
      prTitleSub: "curva precision-recall",
      rocInsight:
        "Entre más pegada al vértice superior izquierdo, mejor distingue el modelo entre transacciones legítimas y fraudulentas. El modelo optimizado mejora +0.055 respecto a la versión inicial.",
      prInsight:
        "Muestra qué tan preciso es el modelo conforme aumenta su cobertura de fraude. La curva cae gradualmente — el modelo mantiene precisión útil incluso al capturar una fracción mayor del fraude total.",
      dataSource:
        "Fuente: 200 000 transacciones de test, dataset BAF (NeurIPS 2022).",
      // client
      deltaSuffix: "vs baseline",
      randomModel: "modelo aleatorio",
    },
    behavior: {
      eyebrow: "Sección 02 · Decisión de producto",
      h2: "Ajusta el balance entre cobertura y carga de trabajo",
      lead:
        'El threshold es el punto a partir del cual el modelo declara una transacción como sospechosa. No existe un valor "correcto" — depende de cuánta capacidad de revisión manual tenga el equipo. Subirlo reduce falsas alarmas pero deja escapar fraude; bajarlo atrapa más fraude pero genera más trabajo. Mueve el slider para ver el efecto en vivo sobre las 200 000 transacciones de test.',
      cmTitle: "Matriz de error",
      cmTitleSub: "matriz de confusión",
      derivedTitle: "Métricas derivadas",
      precisionHint: "De cada alerta, ¿cuántas eran fraude real?",
      recallHint: "Del fraude total, ¿cuánto capturó el modelo?",
      f1Hint: "Balance entre precisión y cobertura.",
      fprHint: "% de legítimas marcadas como sospechosas.",
      dataSource:
        "Fuente: 200 000 transacciones de test, dataset BAF (NeurIPS 2022). Threshold por defecto: 0.50.",
      note:
        "Nota: el threshold por defecto (0.5) es una referencia neutral, no un valor óptimo. En producción, el threshold depende del costo relativo entre un fraude no detectado y una falsa alarma — una decisión del negocio, no del modelo.",
      // client
      cmPredLegit: "Predicción: legítima",
      cmPredFraud: "Predicción: fraude",
      cmRealLegit: "Realidad: legítima",
      cmRealFraud: "Realidad: fraude",
      cmInsight: (
        flagged: string,
        tp: string,
        fp: string,
        recallPct: string,
        fn: string,
      ) =>
        `Con el umbral actual, el modelo señala <strong>${flagged} transacciones</strong> como sospechosas — de las cuales <strong>${tp} son fraude real</strong> y <strong>${fp} son alertas incorrectas</strong>. Atrapa el <strong>${recallPct}% del fraude total</strong>, dejando escapar <strong>${fn} casos</strong>.`,
    },
    shap: {
      eyebrow: "Sección 03 · Por qué predice lo que predice",
      h2: "El modelo señala exactamente qué disparó la sospecha",
      leadHtml:
        'Un modelo que solo arroja una probabilidad no le sirve al equipo de revisión: necesitan saber qué levantó la sospecha para investigar. <strong>SHAP</strong> atribuye a cada variable cuánto empujó la decisión hacia "fraude" o "legítimo". Aquí se muestran las 20 variables que más pesan en promedio sobre 2 000 transacciones de test.',
      insight:
        "El estatus de vivienda y el sistema operativo del dispositivo son las señales más determinantes. Variables de comportamiento reciente — frecuencia de solicitudes, visitas a sucursal — pesan más que datos demográficos estáticos como la edad del cliente.",
      dataSource:
        "Fuente: SHAP TreeExplainer sobre 2 000 transacciones de test del dataset BAF.",
      plotTitle: "Importancia global de variables",
      plotTitleSub: "valor SHAP medio",
      // client
      xAxisTitle: "Importancia relativa",
    },
    demo: {
      eyebrow: "Sección 04 · El modelo en producción",
      h2: "Pasa una transacción por el modelo y observa la detección",
      lead:
        "Selecciona un caso para enviarlo al modelo desplegado en este servidor. Cada caso es una transacción real del conjunto de test: el modelo nunca la vio durante el entrenamiento.",
      loading: "Cargando…",
      emptyText: "Selecciona un caso arriba para evaluarlo en tiempo real.",
      nodeClient: "Cliente",
      nodeClientSub: "datos entrantes",
      nodeModel: "Modelo XGBoost",
      nodeModelSub: "procesando",
      nodeResult: "Decisión",
      nodeResultSub: "veredicto",
      probLabel: "prob. fraude",
      reasonsTitle: "Señales que dispararon la decisión",
      dataSource:
        "Fuente: dataset BAF (NeurIPS 2022). Predicción y atribuciones SHAP calculadas en vivo por el modelo desplegado en este servidor.",
      // client
      caseWord: "CASO",
      chipHint: "▶ evaluar",
      verdictFraud: "FRAUDE",
      verdictFraudSub: "transacción bloqueada",
      verdictReview: "REVISIÓN",
      verdictReviewSub: "requiere revisión manual",
      verdictApproved: "APROBADA",
      verdictApprovedSub: "transacción legítima",
      errorLoading: (msg: string) => `Error cargando casos: ${msg}`,
    },
    resources: {
      eyebrow: "Sección 05",
      h2: "Recursos del proyecto",
      lead:
        "Documentación pensada para tres audiencias distintas. El código completo, las decisiones de diseño con su justificación, y el análisis exploratorio paso a paso.",
      repoTitle: "Repositorio",
      repoDesc:
        "Código completo en GitHub. Backend FastAPI, frontend Astro, modelo, notebook y CI.",
      memoTitle: "Memo técnico (PDF)",
      memoDesc:
        "5 minutos de lectura. Decisiones clave: desbalance, threshold, features, tuning.",
      notebookTitle: "Notebook completo",
      notebookDesc:
        "EDA, baseline, tuning con Optuna, SHAP. Para discusión técnica profunda.",
      edaTitle: "Reporte EDA interactivo",
      edaDesc:
        "Sweetviz auto-generado: distribución de cada feature, correlaciones, comparativa fraude vs legítimo.",
      stackTitle: "Stack técnico",
      contactAria: "Contacto",
    },
  },

  en: {
    meta: {
      title: "Fraud Detection — XGBoost + SHAP",
      docTitle: "Fraud · Rdgz-Á",
      description:
        "Bank fraud detection on the BAF dataset (NeurIPS 2022) with XGBoost, Optuna, and SHAP. Demo deployed with FastAPI + Astro.",
      ogLocale: "en_US",
      ogImageAlt:
        "Fraud Detection — a fraud detection demo with XGBoost, Optuna, and SHAP by Eduardo Rdgz-Á",
    },
    nav: {
      backToProfile: "Back to profile",
      toggleLabel: "ES",
      toggleAria: "Ver en español",
    },
    hero: {
      eyebrow: "ML Portfolio · Eduardo Rdgz-Á",
      h1Html:
        'Catch <span class="hero-emph">8 out of every 10 frauds</span> by reviewing only the model’s alerts.',
      lead:
        "A ranking model that helps the manual review team inspect the most suspicious transactions first. Trained on 1M anonymized bank transactions.",
      ctaDemo: "See the live demo →",
      ctaMemo: "Technical memo (PDF)",
      datasetLabel: "Dataset:",
      paperLink: "view paper ↗",
      imgAlt:
        "Abstract wave-particle visualization — a representation of data",
    },
    context: {
      eyebrow: "The problem",
      h2: "Why fraud detection isn’t an ordinary classification problem",
      card1Title: "Why it matters",
      card1:
        "Banks process millions of transactions every day. Only about 1% are fraudulent, but the cost of missing them — chargebacks, regulatory fines, lost customer trust — adds up fast. Every fraud caught in time is money that stays inside the bank.",
      card2Title: "Why it’s hard",
      card2Html:
        'When fraud is this rare, traditional metrics are misleading. A model that called every transaction "not fraud" would score 99% accuracy and be completely useless. The real challenge isn’t black-and-white classification, it’s <strong>ranking transactions by risk</strong> so the manual review team knows what to look at first.',
      card3Title: "How this model tackles it",
      card3Html:
        "Each transaction gets a fraud probability between 0 and 1, and the review team inspects the highest ones. At the default decision threshold, the model catches around <strong>80% of fraud</strong> by flagging only the transactions above it — a balance you can tune live in the next section.",
      bridge:
        "Next: how we measure whether the model keeps that promise, how it behaves as you move the decision threshold, which features carry the most weight, and three real cases scored by the deployed model.",
    },
    metrics: {
      eyebrow: "Section 01 · How good it is",
      h2: "The tuned model catches more fraud with fewer mistakes",
      lead:
        "Evaluated on 200,000 transactions the model never saw during training. Two versions of the same algorithm are compared: an untuned baseline and the final version tuned with Optuna.",
      cardDiscBefore: "Discrimination power — before",
      cardDiscAfter: "Discrimination power — after",
      cardRankBefore: "Ranking quality — before",
      cardRankAfter: "Ranking quality — after",
      aucRocBaseline: "AUC-ROC baseline",
      aucPrBaseline: "AUC-PR baseline",
      rocTitle: "Sensitivity–specificity curve",
      rocTitleSub: "ROC curve",
      prTitle: "Precision–sensitivity curve",
      prTitleSub: "precision-recall curve",
      rocInsight:
        "The closer the curve hugs the top-left corner, the better the model tells legitimate and fraudulent transactions apart. The tuned model improves by +0.055 over the initial version.",
      prInsight:
        "Shows how precise the model stays as its fraud coverage grows. The curve declines gradually — the model keeps useful precision even while capturing a larger share of total fraud.",
      dataSource:
        "Source: 200,000 test transactions, BAF dataset (NeurIPS 2022).",
      deltaSuffix: "vs baseline",
      randomModel: "random model",
    },
    behavior: {
      eyebrow: "Section 02 · Product decision",
      h2: "Tune the balance between coverage and workload",
      lead:
        'The threshold is the point at which the model declares a transaction suspicious. There’s no "right" value — it depends on how much manual review capacity the team has. Raising it cuts false alarms but lets fraud slip through; lowering it catches more fraud but creates more work. Move the slider to see the effect live across all 200,000 test transactions.',
      cmTitle: "Error matrix",
      cmTitleSub: "confusion matrix",
      derivedTitle: "Derived metrics",
      precisionHint: "Of every alert, how many were actual fraud?",
      recallHint: "Of all fraud, how much did the model catch?",
      f1Hint: "Balance between precision and coverage.",
      fprHint: "% of legitimate transactions flagged as suspicious.",
      dataSource:
        "Source: 200,000 test transactions, BAF dataset (NeurIPS 2022). Default threshold: 0.50.",
      note:
        "Note: the default threshold (0.5) is a neutral reference, not an optimal value. In production, the threshold depends on the relative cost of a missed fraud versus a false alarm — a business decision, not a model one.",
      cmPredLegit: "Predicted: legitimate",
      cmPredFraud: "Predicted: fraud",
      cmRealLegit: "Actual: legitimate",
      cmRealFraud: "Actual: fraud",
      cmInsight: (
        flagged: string,
        tp: string,
        fp: string,
        recallPct: string,
        fn: string,
      ) =>
        `At the current threshold, the model flags <strong>${flagged} transactions</strong> as suspicious — of which <strong>${tp} are actual fraud</strong> and <strong>${fp} are false alarms</strong>. It catches <strong>${recallPct}% of all fraud</strong>, letting <strong>${fn} cases</strong> slip through.`,
    },
    shap: {
      eyebrow: "Section 03 · Why it predicts what it predicts",
      h2: "The model pinpoints exactly what triggered the suspicion",
      leadHtml:
        'A model that only outputs a probability isn’t enough for the review team: they need to know what raised the flag in order to investigate. <strong>SHAP</strong> attributes to each variable how much it pushed the decision toward "fraud" or "legitimate." Shown here are the 20 variables that weigh the most on average across 2,000 test transactions.',
      insight:
        "Housing status and the device operating system are the most decisive signals. Recent-behavior variables — request frequency, branch visits — weigh more than static demographics like the customer’s age.",
      dataSource:
        "Source: SHAP TreeExplainer over 2,000 test transactions from the BAF dataset.",
      plotTitle: "Global feature importance",
      plotTitleSub: "mean SHAP value",
      xAxisTitle: "Relative importance",
    },
    demo: {
      eyebrow: "Section 04 · The model in production",
      h2: "Run a transaction through the model and watch the detection",
      lead:
        "Pick a case to send it to the model deployed on this server. Each case is a real transaction from the test set: the model never saw it during training.",
      loading: "Loading…",
      emptyText: "Pick a case above to evaluate it in real time.",
      nodeClient: "Client",
      nodeClientSub: "incoming data",
      nodeModel: "XGBoost model",
      nodeModelSub: "processing",
      nodeResult: "Decision",
      nodeResultSub: "verdict",
      probLabel: "fraud prob.",
      reasonsTitle: "Signals that drove the decision",
      dataSource:
        "Source: BAF dataset (NeurIPS 2022). Prediction and SHAP attributions computed live by the model deployed on this server.",
      caseWord: "CASE",
      chipHint: "▶ evaluate",
      verdictFraud: "FRAUD",
      verdictFraudSub: "transaction blocked",
      verdictReview: "REVIEW",
      verdictReviewSub: "needs manual review",
      verdictApproved: "APPROVED",
      verdictApprovedSub: "legitimate transaction",
      errorLoading: (msg: string) => `Error loading cases: ${msg}`,
    },
    resources: {
      eyebrow: "Section 05",
      h2: "Project resources",
      lead:
        "Documentation written for three different audiences. The full source code, the design decisions with their rationale, and the step-by-step exploratory analysis.",
      repoTitle: "Repository",
      repoDesc:
        "Full source code on GitHub. FastAPI backend, Astro frontend, model, notebook, and CI.",
      memoTitle: "Technical memo (PDF)",
      memoDesc:
        "A 5-minute read. Key decisions: class imbalance, threshold, features, tuning.",
      notebookTitle: "Full notebook",
      notebookDesc:
        "EDA, baseline, Optuna tuning, SHAP. For a deep technical discussion.",
      edaTitle: "Interactive EDA report",
      edaDesc:
        "Auto-generated Sweetviz: distribution of every feature, correlations, fraud vs. legitimate comparison.",
      stackTitle: "Tech stack",
      contactAria: "Contact",
    },
  },
} as const;

export function getUi(lang: Lang) {
  return ui[lang] ?? ui[defaultLang];
}

// Used inside client <script> blocks to resolve the active language from the
// rendered <html lang="…"> attribute.
export function langFromDocument(): Lang {
  if (typeof document !== "undefined" && document.documentElement.lang.startsWith("en")) {
    return "en";
  }
  return "es";
}

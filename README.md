# 💳 FinQA — Fintech Quality Assurance & Test Automation

Proyecto de automatización de pruebas para un flujo financiero de transferencias, con foco en **idempotencia**, casos borde transaccionales y ejecución en **CI**. Incluye pruebas E2E Web con Playwright + TypeScript y pruebas E2E Mobile con WebdriverIO + Appium sobre dispositivos reales en BrowserStack. El análisis de requerimientos y el diseño de casos de prueba se apoyaron en IA (Claude).

![Playwright](https://img.shields.io/badge/Playwright-TypeScript-2EAD33?logo=playwright&logoColor=white)
![WebdriverIO](https://img.shields.io/badge/WebdriverIO-v9-EA5906?logo=webdriverio&logoColor=white)
![BrowserStack](https://img.shields.io/badge/BrowserStack-App%20Automate-F26B21)
![CI](https://github.com/Gisela84spina/finqa-fintech-qa/actions/workflows/qa-fintech.yml/badge.svg)

---

## 📌 Qué cubre este proyecto

- **Automatización de API:** pruebas con Playwright + TypeScript contra el servidor de `src/`, ejecutadas automáticamente en CI.
- **Idempotencia y concurrencia en transferencias:** verifica que reintentar una misma operación o enviar solicitudes simultáneas no genere movimientos duplicados, un riesgo crítico en sistemas de pagos.
- **Automatización Mobile en la nube:** pruebas E2E con WebdriverIO v9 + Appium + Mocha en un Google Pixel 7 Pro real, vía BrowserStack App Automate.
- **CI:** workflow de GitHub Actions que ejecuta la suite automáticamente.
- **Análisis con IA:** uso de Claude para derivar reglas de negocio, criterios de aceptación y matrices de casos borde (valores límite, timeouts, precisión monetaria) antes de escribir los tests.

---

## 🧱 Estructura del repositorio

```text
finqa-fintech-qa/
├── .github/workflows/
│   └── qa-fintech.yml          # Pipeline de CI (GitHub Actions)
├── src/
│   └── server.js               # Servidor de la aplicación bajo prueba
├── tests/
│   ├── transfers.idempotency.spec.ts   # Pruebas Web: idempotencia de transferencias
│   └── mobile/
│       └── smoke.spec.ts       # Prueba E2E Mobile (WebdriverIO + Appium + BrowserStack)
├── playwright.config.ts        # Configuración del runner web
├── wdio.conf.ts                # Configuración del runner mobile (BrowserStack)
└── package.json                # Dependencias y scripts
```

---

## 🚀 Stack tecnológico

| Área | Tecnologías |
|---|---|
| Automatización Web | Playwright, TypeScript |
| Automatización Mobile | WebdriverIO v9, Appium, Mocha, TypeScript |
| Ejecución en la nube | BrowserStack App Automate (Android real: Google Pixel 7 Pro) |
| CI/CD | GitHub Actions |
| IA aplicada a QA | Claude (análisis de requerimientos y casos borde) |

---

## 📱 Ejecución E2E Mobile en BrowserStack

La suite mobile valida flujos críticos de usuario sobre hardware real alojado en la nube, sin necesidad de SDK de Android ni emuladores locales.

- **Estado:** ejecución verificada en BrowserStack (`1 passed`, confirmado por CLI y por el dashboard de App Automate).
- **Observabilidad:** logs en tiempo real, inspección de red y grabación de video desde App Automate.

🎥 **Demo:** [Ver video de la prueba E2E](https://drive.google.com/file/d/18K8LffUCah0QKZcwXifK35wGr6cJFwra/view?usp=sharing)

---

## 🛠️ Instalación y ejecución

### Requisitos

- Node.js 18 o superior
- Cuenta de BrowserStack (solo para las pruebas mobile)

### Pasos

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/Gisela84spina/finqa-fintech-qa.git
   cd finqa-fintech-qa
   ```

2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Ejecutar pruebas de API (Playwright):

   ```bash
   # Servidor corregido: todos los tests pasan
   FIX_BUG=true npx playwright test

   # Servidor con defecto: TC-IDEM-02 falla a propósito (ver "Hallazgo")
   npx playwright test
   ```

4. Ver el reporte HTML de la última ejecución:

   ```bash
   npx playwright show-report
   ```

5. Ejecutar pruebas Mobile (BrowserStack):

   ```bash
   export BROWSERSTACK_USERNAME="tu_usuario"
   export BROWSERSTACK_ACCESS_KEY="tu_access_key"
   npx wdio run wdio.conf.ts
   ```

> ⚠️ Las credenciales de BrowserStack se leen desde variables de entorno. Nunca las subas al repositorio.

---

## 🐞 Hallazgo: race condition en transferencias

El servidor de prueba (`src/server.js`) tiene dos modos, controlados por la variable de entorno `FIX_BUG`, para poder reproducir el defecto y comprobar su corrección:

| Modo | Comando | TC-IDEM-02 (doble clic simultáneo) |
|---|---|---|
| Con defecto (por defecto) | `npx playwright test` | ❌ Falla: dos pedidos simultáneos con la misma `idempotency_key` devuelven `201` y `201`, es decir, se debita dos veces. |
| Corregido | `FIX_BUG=true npx playwright test` | ✅ Pasa: devuelve `201` y `409`, y se debita una sola vez. |

**Causa:** el servidor verifica si la clave ya existe, espera (simulando latencia) y recién después la registra. En esa ventana entran dos pedidos y ambos se procesan.

**Corrección:** registrar la clave de forma síncrona, antes de cualquier operación asíncrona, para que el segundo pedido la encuentre ocupada y reciba `409 Conflict`.

TC-IDEM-01 (dos pedidos secuenciales con la misma clave) pasa en ambos modos.

---

## 🎯 Qué demuestra este proyecto

- Diseño de un framework de testing desde cero, con foco en riesgos reales de un sistema financiero.
- Capacidad de pasar del análisis funcional a la implementación (TypeScript, Playwright, WebdriverIO).
- Integración de pruebas en un pipeline de CI.
- Uso práctico de IA para acelerar el análisis de requerimientos y el diseño de pruebas.

---

## 👩‍💻 Autora

**Gisela Spina** — QA Engineer
[GitHub](https://github.com/Gisela84spina)
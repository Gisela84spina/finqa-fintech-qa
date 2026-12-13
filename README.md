# 💳 FinQA — Fintech Quality Assurance & Test Automation

Proyecto de automatización de pruebas para un flujo financiero de transferencias, con foco en **idempotencia**, validaciones de entrada y ejecución en **CI**. Incluye pruebas de API con Playwright + TypeScript y un smoke test mobile de conexión con WebdriverIO + Appium sobre un dispositivo real en BrowserStack. Para el análisis y el diseño de pruebas me apoyé en IA (Claude).

![Playwright](https://img.shields.io/badge/Playwright-TypeScript-2EAD33?logo=playwright&logoColor=white)
![WebdriverIO](https://img.shields.io/badge/WebdriverIO-v9-EA5906?logo=webdriverio&logoColor=white)
![BrowserStack](https://img.shields.io/badge/BrowserStack-App%20Automate-F26B21)
![CI](https://github.com/Gisela84spina/finqa-fintech-qa/actions/workflows/qa-fintech.yml/badge.svg)

---

## 📌 Qué cubre este proyecto

- **Automatización de API:** pruebas con Playwright + TypeScript contra el servidor de `src/`, ejecutadas automáticamente en CI.
- **Idempotencia y concurrencia en transferencias:** verifica que reintentar una operación o enviar solicitudes simultáneas no duplique movimientos, y que un rechazo por fondos insuficientes permita reintentar con la misma clave.
- **Validaciones de entrada:** rechazo de montos inválidos, cuentas iguales o inexistentes y monedas que no corresponden, comprobando que los saldos no cambien.
- **Smoke test mobile en la nube:** comprueba que se puede abrir una sesión en un Google Pixel 7 Pro real con la app de ejemplo de BrowserStack (`bs://sample.app`). No prueba una app de FinQA.
- **CI:** workflow de GitHub Actions que ejecuta las pruebas de API con el servidor corregido (`FIX_BUG=true`).
- **Análisis con IA:** uso de Claude como apoyo para analizar reglas de negocio y diseñar casos de prueba (capturas de la configuración y del pedido en `evidencias-qa/`).

---

## 🧱 Estructura del repositorio

```text
finqa-fintech-qa/
├── .github/workflows/
│   └── qa-fintech.yml          # Pipeline de CI (GitHub Actions)
├── src/
│   └── server.js               # Servidor de la aplicación bajo prueba
├── tests/
│   ├── transfers.idempotency.spec.ts   # Pruebas de API: idempotencia y concurrencia
│   ├── transfers.validation.spec.ts    # Pruebas de API: validaciones de entrada
│   └── mobile/
│       └── smoke.spec.ts       # Smoke test mobile (WebdriverIO + Appium + BrowserStack)
├── evidencias-qa/              # Capturas de ejecuciones y del uso de IA
├── playwright.config.ts        # Configuración de las pruebas de API
├── wdio.conf.ts                # Configuración del runner mobile (BrowserStack)
└── package.json                # Dependencias y scripts
```

---

## 🚀 Stack tecnológico

| Área | Tecnologías |
|---|---|
| Automatización de API | Playwright, TypeScript |
| Automatización Mobile | WebdriverIO v9, Appium, Mocha, TypeScript |
| Ejecución en la nube | BrowserStack App Automate (Android real: Google Pixel 7 Pro) |
| CI/CD | GitHub Actions |
| IA aplicada a QA | Claude (análisis y diseño de casos de prueba) |

---

## 📱 Smoke test mobile en BrowserStack

La prueba `TC-MOB-01` verifica la conexión con un dispositivo real en la nube, sin necesidad de SDK de Android ni emuladores locales. Usa la app de ejemplo de BrowserStack y es la base para sumar flujos de usuario.

- **Estado:** ejecución verificada en BrowserStack (`1 passed`, confirmado por CLI y por el dashboard de App Automate).
- **Observabilidad:** logs en tiempo real, inspección de red y grabación de video desde App Automate.

🎥 **Demo:** [Ver video de la prueba E2E](https://drive.google.com/file/d/18K8LffUCah0QKZcwXifK35wGr6cJFwra/view?usp=sharing)

---

## 🛠️ Instalación y ejecución

### Requisitos

- Node.js 20.19 o superior (en la rama 22, desde 22.12)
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

5. Ejecutar el smoke test mobile (BrowserStack):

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

Si la transferencia se rechaza por fondos insuficientes, la clave se libera y el mismo pedido se puede reintentar (TC-IDEM-03).

**Limitación conocida:** reutilizar una clave ya procesada con datos distintos devuelve el mismo `409` que un reintento idéntico.

---

## 🎯 Qué demuestra este proyecto

- Diseño de pruebas automatizadas con foco en riesgos reales de un sistema financiero.
- Capacidad de pasar del análisis funcional a la implementación (TypeScript, Playwright, WebdriverIO).
- Integración de pruebas en un pipeline de CI.
- Uso práctico de IA para acelerar el análisis de requerimientos y el diseño de pruebas.

---

## 👩‍💻 Autora

**Gisela Spina** — QA Engineer
[GitHub](https://github.com/Gisela84spina)
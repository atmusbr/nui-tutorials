# Padrão das NUIs (FiveM)

Fonte da verdade: **`_template/`**. Toda NUI em `nuis/` segue este documento.
São 51 repos git separados (sem workspace) — a sincronização é feita pelo
script `sync-from-template.mjs` na raiz de `nuis/`.

---

## 1. Stack canônica

Vue 3 + Vite 5 + Tailwind 3 + Pinia. Build IIFE → `dist/script.js` + `dist/style.css`
(formato consumido pelo CEF do FiveM). Gerenciador: **pnpm@10.28.2**.

### Versões travadas (lockstep)

Critério: **última versão dentro da major atual** (bump seguro, sem migração).
Majors pendentes (Tailwind 4, Vite 8, Vue Router 5, Pinia 3, VueUse 14) são
**projeto à parte**, com piloto — NÃO entram aqui.

| Pacote | Versão |
|---|---|
| vue | ^3.5.38 |
| vue-router | ^4.6.4 |
| pinia | ^2.3.1 |
| @vueuse/core | ^11.3.0 |
| maska | ^3.2.0 |
| vite | ^5.4.21 |
| @vitejs/plugin-vue | ^5.2.4 |
| tailwindcss | ^3.4.19 |
| autoprefixer | ^10.5.1 |
| postcss | ^8.5.15 |
| terser | ^5.48.0 |

---

## 2. Sincronização — dois tiers

A auditoria mostrou que **não dá pra copiar verbatim** a maioria dos arquivos: os
utils divergem na **API do módulo** (dialeto export) e configs carregam **intenção
por-resource**. Por isso o sync tem dois tiers.

### Tier AUTO (`--write` aplica — aditivo/cirúrgico, seguro)

- `.prettierrc` — copiado verbatim (arquivo novo, sem consumidores).
- `package.json` — alinha **só as versões** das deps/devDeps + `packageManager`,
  preservando `name`, `description`, `scripts`.

### Tier REVIEW (só relatório — migrar com revisão/piloto)

| Arquivo | Por que não é verbatim |
|---|---|
| `vite.config.js` / `jsconfig.json` | aliases extras por-resource (`@mock`, `@data`, …) |
| `postcss.config.js` | `boosting` tem recipe byte-match (`cssnano`) |
| `src/utils/fetchNui.js` | **dialeto export** diverge (`pause` = named-only) |
| `src/utils/useColors.js` | **dialeto export** diverge (`hud`, `loading`, `pause` = named) |
| `src/utils/isBrowser.js` | lógica idêntica; só formatação → Prettier resolve |
| `src/utils/registerTheme.js` | 31 canônicos + 9 ausentes + 10 variantes (ver abaixo) |
| `src/composables/useNuiEvent.js` | **protocolo por-resource** (ver abaixo) — não unificar |
| `src/stores/theme.js` | **estado/helpers por-resource** — não é stub, é seed do resource |

### Dialeto canônico dos utils: **default-export** ✅ migrado

Supermaioria (47 `fetchNui` default, 37 `useColors` objeto-default). Os outliers
**named-export** (`pause` = `fetchNui`+`useColors`; `hud`, `loading` = `useColors`)
**já foram migrados** para default-export (util + import sites). `hud` manteve a
função extra `luminance`.

### `useNuiEvent` — protocolo é por-resource (NÃO migrar)

A divergência reflete o formato que o **client Lua** envia via `SendNUIMessage`:

- Maioria + canônico: `{ Action, Payload }` → callback recebe `Payload`.
- `loading`: `{ eventName, ...data }` → callback recebe o resto espalhado.
- `ox_target`: `{ event, ...payload }` → callback recebe payload (ou `undefined`).
- `referrals`: `{ Action, Payload }` porém single-handler (Map); `survival`: idem
  canônico com `onUnmounted`. Equivalentes — alinhar é opcional, sem ganho real.

Trocar o protocolo de `loading`/`ox_target` quebraria a comunicação com o client.

### `theme.js` — seed por-resource (NÃO migrar)

Cada resource inicializa o `ref` com seu estado (`currency`, `shadow`, `groups`,
helpers de item…). `lscustoms` exporta `const theme` **e** `default theme` porque
seus componentes usam os dois estilos de import — **ambos são necessários**.

### `registerTheme.js` — canônico + variantes

- **31 canônicos** + **9 ausentes** (mecanismo próprio / sem tema dinâmico).
- O canônico agora protege o `fetchNui("Theme")` com **try/catch** (callback
  ausente/erro cai no fallback de defaults, não quebra o tema). Propagado aos 31.
- **10 variantes** com motivo pra diferir — NÃO mexer:
  - hardcoded sem `config` (`notifycall`, `skinweapon`, `routes`) — outra arquitetura;
  - valor próprio (`radio` = cor fallback `#7826ff`);
  - lógica extra (`engine` 110L, `radar` 117L);
  - já robustos com try/catch (`survival`, `hud`);
  - refactor puro equivalente (`races`, `pause` = named-export).

---

## 3. Arquivos POR-RESOURCE (legitimamente diferentes)

- `index.html` — `<title>` próprio (mantém `lang="pt-BR"` + fonte Manrope).
- `src/main.js` — bootstrap padrão (mock em DEV antes do mount); rotas/pinia conforme a UI.
- `src/App.vue` — layout e o bloco `registerTheme({...})` com as cores default do resource.
- `tailwind.config.js` — **base compartilhada** (`keyframes`, `animation`, `fontFamily`,
  `ringWidth`, `backgroundImage`, mecanismo `rgb(var(--x))`) idêntica; só as **cores**
  do resource mudam.
- `src/style.css` — base compartilhada; ajustes pontuais por resource.
- `src/components/`, `src/icons/`, `src/directives/`, `src/views/`, `src/router/`,
  `src/stores/` (além de `theme`) — variam com a complexidade da UI. Regra:
  **quando existe, segue a convenção**; UIs mínimas podem não ter.
- `src/mock/browser.js` — **obrigatório** (mock de dev). Por-resource no conteúdo.

---

## 3b. Kit do template (disponível para clonar)

Além do plumbing, o `_template` traz peças prontas (resource importa o que usar):

- **utils**: `formatNumber` (Intl pt-BR cacheado), `formatTime` (MM:SS),
  `formatDate`, `validateFields`, `imageError`.
- **directive**: `maska` (lib `maska`, já é dep) — registrada no `main.js`.
- **components — formulário**: `Input`, `Textarea`, `Editor` (Tiptap), `Select`,
  `Dropdown`, `Slider`, `Switch`, `Checkbox`, `Radio`.
- **components — ação/layout**: `Button`, `ButtonNew`, `ActionButton`,
  `EditorButton`, `MenuLink`, `Card`, `Tabs`, `Container`, `PageTitle`, `Dialog`.
- **components — feedback/dados**: `Badge`, `ProgressBar`, `Skeleton`, `Loading`,
  `Empty`, `Pagination`, `Avatar`, `Toasts`.
- **composables**: `useNuiEvent`, `useKeyboard`, `useClipboard`, `useDebounce`.
- **icons**: ~33 (setas, chevrons, Check/Close/Plus/Trash/Edit/Search/Eye,
  Lock/User/Home/Clock/Calendar/Copy/Info, Bold/Italic/Underline,
  Transfer/Trophy/Shield/Bank…).

> A view `Home` é uma **vitrine viva** demonstrando tudo isso (rode `pnpm dev`).

---

## 4. Formatação + lint

Prettier compartilhado (`.prettierrc` sincronizado). Estilo canônico: **aspas
duplas + ponto-e-vírgula**. Sem isso, auditoria de drift fica impossível
(diferença cosmética vira ruído).

**ESLint** flat (`eslint.config.js`, `vue/essential` + compat Prettier) no
template, com scripts `lint`/`format`. É **template-only** — não propagado aos 50
(rodar em massa surfaria muitos pontos que não são "seguros"). `.gitattributes`
(`eol=lf`) + `.editorconfig` **são** propagados (configs infra, sem failure mode).

**`htmlWhitespaceSensitivity: "strict"` é obrigatório.** Com o default (`"css"`),
o Prettier introduz quebras de linha em texto de template (`<div>Texto</div>` →
multlinha) e o compilador do Vue preserva um espaço nas bordas — mudando o
`script.js` buildado. Com `"strict"` o Prettier não mexe no whitespace de
template e o build sai **byte-idêntico** (provado em `mdt`/`hud`/`ems`: `script.js`
idêntico; `style.css` difere só por espaço após `:` em media query — não-funcional).

---

## 5. i18n — REMOVIDO

Não há i18n. Os diretórios `src/locales/` (vazios/vestigiais) foram removidos e a
dep órfã `vue-i18n` (só no `inventory`) foi retirada. Strings ficam direto no código
(pt-BR). Os skills `nui-i18n` / `nui-locale-export` estão **aposentados**.

---

## 6. Sincronizar

```sh
# auditar drift (não escreve nada)
node sync-from-template.mjs --check

# aplicar em todos
node sync-from-template.mjs --write

# aplicar só em alguns
node sync-from-template.mjs --write garages inventory
```

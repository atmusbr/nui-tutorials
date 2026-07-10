# tutorials

NUI de FiveM reconstruída a partir do bundle de produção em `_original/`.

## Desenvolvimento

```sh
pnpm install
pnpm dev
```

Durante o desenvolvimento no navegador, o modo mock abre automaticamente a
interface com empregos de exemplo. Use `window.nui.open()`,
`window.nui.close()` e `window.nui.send(Action, Payload)` no console.

## Build

```sh
pnpm build
node _diff.mjs
```

O build gera `dist/index.html`, `dist/script.js`, `dist/style.css` e
`dist/images/map.png`. O verificador compara todas as regras CSS com o artefato
original.

## Contrato NUI

- Recebe `{ Action: "Open", Payload: locations }` para abrir a interface.
- Recebe `{ Action: "Close" }` para fechá-la.
- Envia `Close` ao pressionar `Escape`.
- Envia `Waypoint` com `{ Location }` ao marcar um emprego.
- Busca `Theme` no resource `vrp`.

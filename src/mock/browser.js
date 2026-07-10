import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "tutorials";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  const locations = [
    {
      Name: "Taxista",
      Video: "dQw4w9WgXcQ",
      Coords: { x: 895.17, y: -179.33 },
    },
    {
      Name: "Caminhoneiro",
      Video: "dQw4w9WgXcQ",
      Coords: { x: 1196.71, y: -3253.64 },
    },
    {
      Name: "Lixeiro",
      Video: "dQw4w9WgXcQ",
      Coords: { x: -322.25, y: -1545.86 },
    },
    {
      Name: "Lenhador",
      Video: "dQw4w9WgXcQ",
      Coords: { x: -552.12, y: 5348.58 },
    },
    {
      Name: "Minerador",
      Video: "",
      Coords: { x: 2953.13, y: 2787.49 },
    },
  ];

  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const response = await realFetch(THEME_URL);
      themeCache = await response.json();
    } catch (error) {
      console.warn("[mock] Falha ao buscar o tema; usando defaults.", error);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: getTheme,
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
    Waypoint: (body) => {
      console.log("[mock] Waypoint", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input?.url ?? "";
    const match =
      /^https?:\/\/(?:tutorials|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      body = {};
    }

    const handler = callbacks[match[1]];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const style = document.body.style;
    style.backgroundImage = `url("${BACKGROUND_URL}")`;
    style.backgroundSize = "cover";
    style.backgroundPosition = "center";
    style.backgroundRepeat = "no-repeat";
  };

  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    locations,
    open: (payload = locations) => send("Open", payload),
    close: () => send("Close"),
    select: (index = 0) => {
      const item = locations[index];
      if (!item) return;
      console.log("[mock] Emprego selecionado", index, item);
    },
  };

  const seed = () => {
    window.nui.open();
    console.log(
      [
        "%c[mock] Helpers disponíveis em window.nui:",
        "  nui.open()",
        "  nui.close()",
        "  nui.open([...])",
        "  nui.send('Open', nui.locations)",
        "  nui.send('Close')",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  setTimeout(seed, 50);
}

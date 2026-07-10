import fetchNui from "./fetchNui";
import useColors from "./useColors";
import { theme } from "@stores/theme";

export default async function registerTheme(config) {
  const { hexToRgb, rgbToHsl, hslToRgb, darkenColor } = useColors;
  let response = await fetchNui("Theme", {}, "vrp");

  if (!response) {
    response = {
      main: "#5865f2",
      mainText: "#ffffff",
      ...Object.fromEntries(
        Object.entries(config).map(([key, value]) => [key, value.default]),
      ),
    };
  }

  const baseTo = rgbToHsl(31, 6, 3);
  const baseFrom = rgbToHsl(18, 4, 2);
  const resourceName =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";
  const getDeep = (object, path) =>
    path.reduce(
      (value, key) =>
        value && value[key] !== undefined ? value[key] : undefined,
      object,
    );

  for (const key in config) {
    const entry = config[key];
    if (!entry) continue;
    const parts = key.split("-");
    let value = getDeep(response, parts);

    if (entry.rgb && parts[0] && response.scripts?.[resourceName]?.[parts[0]]) {
      const scriptValue = getDeep(response.scripts[resourceName], parts);
      if (typeof scriptValue === "string") value = scriptValue;
    }

    if (value == null || value === "") value = entry.default;
    if (entry.variable) theme.value[entry.variable] = value;
    if (typeof value !== "string") continue;

    const rgb = hexToRgb(value);
    if (!rgb) continue;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    if (entry.rgb) {
      document.documentElement.style.setProperty(
        `--${key}`,
        `${rgb.r} ${rgb.g} ${rgb.b}`,
      );
    }
    if (entry.fromTo) {
      const from = hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseFrom.s,
        baseFrom.l,
      );
      const to = hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseTo.s,
        baseTo.l,
      );
      document.documentElement.style.setProperty(
        "--from",
        `${from.r} ${from.g} ${from.b}`,
      );
      document.documentElement.style.setProperty(
        "--to",
        `${to.r} ${to.g} ${to.b}`,
      );
    }
    if (entry.grayscaleCheck && hsl.s === 0) theme.value.grayscale = true;
    if (entry.hover) {
      const hover = darkenColor(rgb.r, rgb.g, rgb.b, 20);
      if (hover) {
        document.documentElement.style.setProperty(
          `--${key}Hover`,
          `${hover.r} ${hover.g} ${hover.b}`,
        );
      }
    }
  }
}

import assert from "node:assert/strict";
import { test } from "node:test";
import { orcaTerminalTheme, orcaTheme } from "./orca.ts";
import { variant } from "./test-palette.ts";

type Rgba = [number, number, number, number];

const rgba = (hex: string): Rgba => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
  hex.length === 9 ? Number.parseInt(hex.slice(7, 9), 16) / 255 : 1,
];
/** CSS `color-mix(in srgb, a percent%, b)`. */
const mix = (a: Rgba, b: Rgba, percent: number): Rgba =>
  a.map((channel, index) => (channel * percent + b[index] * (100 - percent)) / 100) as Rgba;
/** A color at an opacity, painted on an opaque surface. */
const over = (top: Rgba, percent: number, surface: Rgba): Rgba =>
  mix([top[0], top[1], top[2], 1], surface, top[3] * percent);
const luminance = ([r, g, b]: Rgba): number => {
  const channel = (value: number): number => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
/** WCAG contrast ratio of two opaque colors. */
const contrast = (a: Rgba, b: Rgba): number => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

test("orcaTheme maps exactly these Orca tokens, in order", () => {
  assert.deepEqual(Object.keys(orcaTheme(variant("Madoe Night")).tokens), [
    "--background",
    "--foreground",
    "--card",
    "--popover",
    "--primary",
    "--primary-foreground",
    "--secondary",
    "--accent",
    "--border",
    "--ring",
    "--sidebar",
    "--tab-bar",
    "--split-divider",
    "--split-divider-hover",
    "--text-link",
    "--editor-selection",
    "--diff-added",
    "--diff-removed",
    "--git-decoration-added",
    "--git-decoration-modified",
    "--git-decoration-deleted",
    "--git-decoration-renamed",
    "--git-decoration-untracked",
    "--git-decoration-copied",
  ]);
});

test("orcaTheme maps palette tokens to Orca tokens", () => {
  const night = orcaTheme(variant("Madoe Night"));
  assert.equal(night.schemaVersion, 1);
  assert.equal(night.base, "dark");
  assert.equal(night.tokens["--background"], "#0e0e0e");
  assert.equal(night.tokens["--accent"], "#242424");
  assert.equal(night.tokens["--ring"], "#c8c8c8");
  assert.equal(night.tokens["--editor-selection"], "#3838387a");
  assert.equal(night.tokens["--split-divider-hover"], "#505058");
  const day = orcaTheme(variant("Madoe Day"));
  assert.equal(day.base, "light");
  assert.equal(day.tokens["--popover"], "#f0f0f0");
  assert.equal(day.tokens["--primary"], "#2f64d2");
  assert.equal(day.tokens["--sidebar"], "#eaeaea");
  assert.equal(day.tokens["--git-decoration-modified"], "#3a5fa0");
  assert.equal(day.tokens["--git-decoration-copied"], "#0082aa");
});

test("orcaTheme gives comments the doc comment color and keeps the other code colors", () => {
  const { tokenColors } = orcaTheme(variant("Madoe Night"));
  const settings = (name: string): unknown =>
    tokenColors.find((rule) => rule.name === name)?.settings;
  assert.deepEqual(settings("comment"), { foreground: "#5a638c", fontStyle: "italic" });
  assert.deepEqual(settings("keyword"), { foreground: "#bb9af7", fontStyle: "" });
  assert.deepEqual(settings("constructor"), { foreground: "#7aa2f7", fontStyle: "" });
});

test("orcaTheme fails when a mapped color token is missing from the palette", () => {
  const theme = variant("Madoe Night");
  delete theme.colors.paneFocusedBorder;
  assert.throws(() => orcaTheme(theme), {
    message: 'Unknown color token "paneFocusedBorder" in Madoe Night',
  });
});

test("orcaTerminalTheme writes the ANSI colors, the cursor, and a solid selection", () => {
  assert.deepEqual(orcaTerminalTheme(variant("Madoe Night")), {
    schemaVersion: 1,
    mode: "dark",
    terminal: {
      background: "#0a0a0a",
      foreground: "#c8c8c8",
      cursor: "#c8c8c8",
      cursorAccent: "#0a0a0a",
      selectionBackground: "#383838",
      selectionForeground: "#e1e1e1",
      black: "#141414",
      brightBlack: "#5a5a5a",
      red: "#f7768e",
      brightRed: "#ff5370",
      green: "#9ece6a",
      brightGreen: "#9ece6a",
      yellow: "#e0af68",
      brightYellow: "#ffdb69",
      blue: "#7aa2f7",
      brightBlue: "#7aa2f7",
      magenta: "#bb9af7",
      brightMagenta: "#bb9af7",
      cyan: "#7dcfff",
      brightCyan: "#7dcfff",
      white: "#c8c8c8",
      brightWhite: "#e1e1e1",
    },
  });
  assert.equal(orcaTerminalTheme(variant("Madoe Day")).mode, "light");
});

test("orcaTerminalTheme fails when an ANSI color token is missing from the palette", () => {
  const theme = variant("Madoe Day");
  delete theme.colors.terminalAnsiBrightCyan;
  assert.throws(() => orcaTerminalTheme(theme), {
    message: 'Unknown color token "terminalAnsiBrightCyan" in Madoe Day',
  });
});

// Orca does not paint a theme color that fails its contrast checks, and it gives no error. These tests apply the
// checks of stablyai/orca at commit 69db804 (plugin-theme-contrast-rules.ts, plugin-theme-css-fallbacks.ts,
// plugin-monaco-theme.ts) to each token that Madoe sets and to each token that Orca derives from them.
for (const name of ["Madoe Night", "Madoe Day"] as const) {
  test(`Orca paints each color of ${name}`, () => {
    const theme = orcaTheme(variant(name));
    const dark = theme.base === "dark";
    const token = (key: string): Rgba => rgba(theme.tokens[key]);
    const background = token("--background");
    const foreground = token("--foreground");
    const sidebar = token("--sidebar");
    // Orca derives the muted text color: the foreground mixed 70% into the background.
    const muted = mix(foreground, background, 70);
    const checks: Array<[label: string, color: Rgba, surface: Rgba, minimum: number]> = [
      ["text on the canvas and the editor", foreground, background, 4.5],
      ["muted text on the canvas and the editor", muted, background, 4.5],
      ["text on a card", foreground, token("--card"), 4.5],
      ["text on a popover", foreground, token("--popover"), 4.5],
      ["label on a primary button", token("--primary-foreground"), token("--primary"), 4.5],
      ["text on a secondary button", foreground, token("--secondary"), 4.5],
      ["muted text on a quiet fill", muted, token("--secondary"), 4.5],
      ["text on a hover fill", foreground, token("--accent"), 4.5],
      ["text on a sidebar", foreground, sidebar, 4.5],
      ["link in the editor", token("--text-link"), background, 4.5],
      ["text in a selection", foreground, over(token("--editor-selection"), 100, background), 4.5],
      ["focus ring on the canvas", token("--ring"), background, 2],
      ["focus ring on a sidebar", token("--ring"), sidebar, 2],
    ];
    // Orca derives the diff tints from the two diff colors, at these opacities for dark and light.
    const chatCanvas = dark ? mix(foreground, background, 5) : background;
    for (const [side, line, emphasis] of [
      ["--diff-added", dark ? 16 : 13, dark ? 20 : 15],
      ["--diff-removed", dark ? 18 : 11, dark ? 20 : 15],
    ] as const) {
      const hue = token(side);
      checks.push(
        [`text on a ${side} line`, foreground, over(hue, line, background), 4.5],
        [`text on ${side} characters`, foreground, over(hue, emphasis, background), 4.5],
        [`chat ${side} text`, mix(foreground, hue, 30), over(hue, line, chatCanvas), 4.5],
      );
    }
    for (const key of Object.keys(theme.tokens).filter((k) => k.startsWith("--git-decoration-"))) {
      checks.push([`${key} on a sidebar`, token(key), sidebar, 3]);
    }
    for (const rule of theme.tokenColors) {
      checks.push([`${rule.name} code`, rgba(rule.settings.foreground), background, 3]);
    }
    for (const [label, color, surface, minimum] of checks) {
      const ratio = contrast(color, surface);
      assert.ok(ratio >= minimum, `${label} is ${ratio.toFixed(2)}:1, and Orca needs ${minimum}:1`);
    }
  });
}

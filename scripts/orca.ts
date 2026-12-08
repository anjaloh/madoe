import { ansi } from "./ghostty.ts";
import { color, type Theme } from "./theme.ts";
import { vscodeTokenColors } from "./vscode.ts";

export interface OrcaTheme {
  schemaVersion: 1;
  base: "dark" | "light";
  tokens: Record<string, string>;
  tokenColors: ReturnType<typeof vscodeTokenColors>;
}

export interface OrcaTerminalTheme {
  schemaVersion: 1;
  mode: "dark" | "light";
  terminal: Record<string, string>;
}

// Orca derives each token that is not here from these tokens. Orca drops a text color below 4.5:1 together with
// its surface, so the muted text color is not here: textMuted is 4.4:1 on the Madoe Night canvas.
const tokens = (player: Theme["players"][number]): Record<string, string> => ({
  "--background": "editorBackground",
  "--foreground": "text",
  "--card": "surfaceBackground",
  "--popover": "elevatedSurfaceBackground",
  "--primary": "textAccent",
  "--primary-foreground": "editorBackground",
  "--secondary": "elementBackground",
  // Orca also paints the active editor line with this color, so it is the weakest hover color.
  "--accent": "ghostElementHover",
  "--border": "border",
  // Orca also paints the editor cursor with the focus ring color.
  "--ring": player.cursor,
  "--sidebar": "panelBackground",
  "--tab-bar": "tabBarBackground",
  "--split-divider": "paneGroupBorder",
  "--split-divider-hover": "paneFocusedBorder",
  "--text-link": "textAccent",
  "--editor-selection": player.selection,
  "--diff-added": "created",
  "--diff-removed": "deleted",
  "--git-decoration-added": "created",
  "--git-decoration-modified": "modified",
  "--git-decoration-deleted": "deleted",
  "--git-decoration-renamed": "renamed",
  "--git-decoration-untracked": "created",
  // Madoe has no token for a copied file. Orca gives copied and renamed files one color.
  "--git-decoration-copied": "renamed",
});

/** Export one neutral palette variant as an Orca app theme. */
export function orcaTheme(theme: Theme): OrcaTheme {
  return {
    schemaVersion: 1,
    base: theme.appearance,
    tokens: Object.fromEntries(
      Object.entries(tokens(theme.players[0])).map(([token, source]) => [
        token,
        color(theme, source),
      ]),
    ),
    // Orca drops a code color below 3:1 on the editor. The comment color is below 3:1 in both variants.
    tokenColors: vscodeTokenColors(theme, new Map([["comment", "commentDoc"]])),
  };
}

/** Export one neutral palette variant as an Orca terminal palette. */
export function orcaTerminalTheme(theme: Theme): OrcaTerminalTheme {
  const player = theme.players[0];
  const terminal: Record<string, string> = {
    background: color(theme, "terminalBackground"),
    foreground: color(theme, "terminalForeground"),
    cursor: color(theme, player.cursor),
    cursorAccent: color(theme, "terminalBackground"),
    // Orca accepts six-digit colors only, so the selection is solid, as in the Ghostty port.
    selectionBackground: color(theme, player.selection).slice(0, 7),
    selectionForeground: color(theme, "terminalBrightForeground"),
  };
  for (const name of ansi) {
    terminal[name.toLowerCase()] = color(theme, `terminalAnsi${name}`);
    terminal[`bright${name}`] = color(theme, `terminalAnsiBright${name}`);
  }
  return { schemaVersion: 1, mode: theme.appearance, terminal };
}

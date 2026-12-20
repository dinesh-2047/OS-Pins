export const categories = [
  "All pins",
  "GitHub",
  "Development",
  "Community",
  "Writing",
  "Design",
];
export const pins = [
  [
    "First PR",
    1,
    "Open your first pull request on GitHub.",
    "GitPullRequest",
    "#ab86ff",
  ],
  [
    "Bug Hunter",
    2,
    "Track down a bug and share a reproducible fix.",
    "Bug",
    "#ff767d",
  ],
  [
    "Star Collector",
    1,
    "Receive a star on a public repository.",
    "Star",
    "#ffbe35",
  ],
  [
    "Open Source Hero",
    3,
    "Help someone make their first contribution.",
    "Heart",
    "#51d3ac",
  ],
  [
    "Code Master",
    2,
    "Build a project in a new language.",
    "CodeXml",
    "#76bcff",
  ],
  ["First Post", 4, "Publish your first article on DEV.", "PenTool", "#eb93cf"],
  ["Launch Day", 2, "Ship your first public release.", "Rocket", "#ff9959"],
  ["Design Guru", 5, "Create a reusable design system.", "Palette", "#b495ff"],
  [
    "Repo Starter",
    1,
    "Create a public GitHub repository.",
    "FolderGit2",
    "#65c9ee",
  ],
  ["Mentor", 3, "Review a newcomer’s pull request.", "Users", "#ff9e74"],
  ["100 Commits", 1, "Reach 100 public commits.", "Zap", "#ffc445"],
  [
    "Storyteller",
    4,
    "Publish at least five DEV articles.",
    "BookOpen",
    "#8b9aff",
  ],
  [
    "Pixel Perfect",
    5,
    "Make a layout work on mobile and desktop.",
    "Blocks",
    "#fa80aa",
  ],
  ["AI Explorer", 2, "Build a tool using an AI model.", "Bot", "#55d4bc"],
  [
    "Community Builder",
    3,
    "Reach ten GitHub followers.",
    "MessagesSquare",
    "#79bafa",
  ],
  [
    "Accessibility Ally",
    5,
    "Make a flow usable with just a keyboard.",
    "Accessibility",
    "#c69aff",
  ],
  ["Issue Scout", 1, "Open an issue on GitHub.", "CircleDot", "#68d59a"],
  [
    "Docs Champion",
    4,
    "Write a getting started guide.",
    "NotebookPen",
    "#ff914e",
  ],
  [
    "Team Player",
    3,
    "Pair up to solve a tricky problem.",
    "Handshake",
    "#f4bb44",
  ],
  [
    "Refactor Pro",
    2,
    "Simplify a module while keeping its tests green.",
    "Wrench",
    "#9a91fa",
  ],
].map(([name, category, description, icon, color], id) => ({
  id,
  name,
  category: categories[category],
  description,
  icon,
  color,
}));
export const themes = [
  "Lilac",
  "Peach",
  "Mint",
  "Sky",
  "Midnight",
  "Graphite",
  "Lemon",
];
export const empty = {
  name: "",
  bio: "",
  ids: [],
  positions: {},
  theme: 4,
  published: false,
};
export function normalize(value) {
  if (
    !value ||
    !Array.isArray(value.ids) ||
    value.ids.length > 120 ||
    !value.ids.every(
      (id) =>
        (Number.isInteger(id) && pins[id]) ||
        (typeof id === "string" &&
          /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)),
    ) ||
    typeof value.name !== "string" ||
    typeof value.bio !== "string" ||
    !Number.isInteger(value.theme) ||
    !themes[value.theme]
  )
    throw Error("Invalid board");
  const ids = [...new Set(value.ids)];
  if (ids.length > 100) throw Error("Board full");
  const positions = Object.fromEntries(
    ids
      .filter((id) => value.positions?.[id])
      .map((id) => [id, position(value.positions[id])]),
  );
  return {
    name: value.name.slice(0, 40),
    bio: value.bio.slice(0, 140),
    ids,
    positions,
    theme: value.theme,
    published: value.published === true && value.ids.length > 0,
  };
}
export function suggestions(source, data) {
  if (source === "dev")
    return [data.length > 0 && 5, data.length >= 5 && 11].filter(
      Number.isInteger,
    );
  const [user, repos, prs, issues, commits] = data;
  return [
    user.public_repos > 0 && 8,
    user.followers >= 10 && 14,
    repos.some((r) => r.stargazers_count > 0) && 2,
    prs.total_count > 0 && 0,
    issues.total_count > 0 && 16,
    commits.total_count >= 100 && 10,
  ].filter(Number.isInteger);
}

export const backgrounds = [
  "#f0e9ff",
  "#ffeadb",
  "#dcfaee",
  "#e0f3ff",
  "#211e36",
  "#15181f",
  "#fff6ce",
];
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export function position({ x, y, size, rotation }) {
  if (![x, y, size, rotation].every(Number.isFinite))
    throw Error("Invalid position");
  size = clamp(Math.round(size), 55, 260);
  const margin = Math.ceil(size * 0.55);
  return {
    x: clamp(Math.round(x), margin, 1200 - margin),
    y: clamp(Math.round(y), margin, 400 - margin),
    size,
    rotation: clamp(Math.round(rotation), -180, 180),
  };
}
export function arrange(ids) {
  if (!ids.length) return {};
  const rows = Math.ceil(Math.sqrt(ids.length / 3)),
    cols = Math.ceil(ids.length / rows);
  const size = Math.min(240, Math.floor(348 / rows), Math.floor(1080 / cols));
  return Object.fromEntries(
    ids.map((id, i) => {
      const row = Math.floor(i / cols),
        count = Math.min(cols, ids.length - row * cols);
      return [
        id,
        position({
          x:
            600 +
            ((i % cols) - (count - 1) / 2) * Math.min(size * 1.14, 1200 / cols),
          y: (400 * (row + 0.5)) / rows,
          size,
          rotation: [-9, 6, -4, 11, 0][i % 5],
        }),
      ];
    }),
  );
}
export function layout(board) {
  return { ...arrange(board.ids), ...board.positions };
}

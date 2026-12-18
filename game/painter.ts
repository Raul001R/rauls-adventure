type Grid = string[];

/** Paints shapes into a string grid, using the palette characters from tiles.ts. */
export class Painter {
  private cells: string[][];
  private width: number;
  private height: number;

  constructor(width: number, height: number, fill = ".") {
    this.width = width;
    this.height = height;
    this.cells = Array.from({ length: height }, () => Array<string>(width).fill(fill));
  }

  rect(x: number, y: number, width: number, height: number, color: string) {
    for (let row = y; row < y + height; row++)
      for (let col = x; col < x + width; col++)
        if (this.cells[row]?.[col] !== undefined) this.cells[row][col] = color;
    return this;
  }

  /** A filled rectangle with a one-pixel outline. */
  box(x: number, y: number, width: number, height: number, color: string) {
    return this.rect(x, y, width, height, "k").rect(x + 1, y + 1, width - 2, height - 2, color);
  }

  stamp(grid: Grid, x: number, y: number) {
    grid.forEach((row, dy) =>
      [...row].forEach((color, dx) => {
        if (color !== ".") this.rect(x + dx, y + dy, 1, 1, color);
      }),
    );
    return this;
  }

  /** Colours every pixel `pick` returns a colour for, then outlines the shape. */
  shape(pick: (x: number, y: number) => string | null) {
    for (let y = 0; y < this.height; y++)
      for (let x = 0; x < this.width; x++) {
        const color = pick(x, y);
        if (!color) continue;
        const edge = !pick(x - 1, y) || !pick(x + 1, y) || !pick(x, y - 1) || !pick(x, y + 1);
        this.cells[y][x] = edge ? "k" : color;
      }
    return this;
  }

  grid(): Grid {
    return this.cells.map((row) => row.join(""));
  }
}

export const ICONS = {
  flask: [
    "....kkkk....",
    "....kuuk....",
    "....kuuk....",
    "....kuuk....",
    "...kuuuuk...",
    "..kuuuuuuk..",
    "..kTTTTTTk..",
    ".kTTTTuTTTk.",
    ".kTTuTTTTTk.",
    "kTTTTTTTTTTk",
    "kTTTTTTTTTTk",
    ".kkkkkkkkkk.",
  ],
  briefcase: [
    "............",
    "....kkkk....",
    "...kk..kk...",
    "kkkkkkkkkkkk",
    "kddddddddddk",
    "kddddddddddk",
    "kkkkkyykkkkk",
    "kddddyyddddk",
    "kddddddddddk",
    "kddddddddddk",
    "kkkkkkkkkkkk",
    "............",
  ],
  book: [
    "............",
    ".kkkkkkkkkk.",
    "kuuuukkuuuuk",
    "kubbukkubbuk",
    "kuuuukkuuuuk",
    "kubbukkubbuk",
    "kuuuukkuuuuk",
    "kubbukkubbuk",
    "kuuuukkuuuuk",
    "krrrrkkrrrrk",
    ".kkkkkkkkkk.",
    "............",
  ],
  trophy: [
    "..kkkkkkkk..",
    "kkkyyyyyykkk",
    "k.kyuyyyyk.k",
    "k.kyuyyyyk.k",
    "kkkyuyyyykkk",
    "..kyyyyyyk..",
    "...kyyyyk...",
    "....kyyk....",
    "....kyyk....",
    "...kyyyyk...",
    "..kddddddk..",
    "..kkkkkkkk..",
  ],
  plus: [
    "............",
    "....kkkk....",
    "....kbbk....",
    "....kbbk....",
    "kkkkkbbkkkkk",
    "kbbbbbbbbbbk",
    "kbbbbbbbbbbk",
    "kkkkkbbkkkkk",
    "....kbbk....",
    "....kbbk....",
    "....kkkk....",
    "............",
  ],
};

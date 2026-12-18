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

  grid(): Grid {
    return this.cells.map((row) => row.join(""));
  }
}

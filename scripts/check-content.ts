// Lists unfinished content. Exits 1 if there is any. Run before deploying.
import * as portfolio from "../content/portfolio.ts";
import { findTodos } from "../content/visible.ts";

const todos = findTodos({ ...portfolio });
if (todos.length > 0) {
  console.log(`Unfinished content (hidden from visitors):\n${todos.map((path) => `  - ${path}`).join("\n")}`);
  process.exitCode = 1;
} else {
  console.log("All content is filled in.");
}

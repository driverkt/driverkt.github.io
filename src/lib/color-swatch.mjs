/**
 * colorSwatch — inline code that is just a color, such as `#4e89ae` or
 * `oklch(48% 0.08 238)`, gets a small swatch at its start, at build time.
 * Styled by `.swatch` and `code.color` in site.css. Code blocks are left
 * alone; class="notypeset" on the code or a parent opts out.
 */
import { defineHastPlugin } from "satteri";

// A hex color, or a color function holding only numbers and units.
const COLOR = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?:[\d\s.,%/+-]|deg|rad|turn|none)*\))$/i;

const classes = (el) => {
  const c = el.properties?.className;
  return Array.isArray(c) ? c : typeof c === "string" ? c.split(/\s+/) : [];
};

export const colorSwatch = defineHastPlugin({
  name: "color-swatch",
  element: {
    filter: ["code"],
    visit(node, ctx) {
      const text = ctx.textContent(node);
      const color = text.trim();
      if (!COLOR.test(color) || classes(node).includes("notypeset")) return;
      for (let p = ctx.parent(node); p && p.type === "element"; p = ctx.parent(p)) {
        if (p.tagName === "pre" || classes(p).includes("notypeset")) return;
      }
      // The swatch goes inside the code, so the two never part at a line end.
      const swatch = {
        type: "element",
        tagName: "span",
        properties: { className: ["swatch"], ariaHidden: "true", style: `background-color: ${color}` },
        children: [],
      };
      return {
        type: "element",
        tagName: "code",
        properties: { ...node.properties, className: [...classes(node), "color"] },
        children: [swatch, { type: "text", value: text }],
      };
    },
  },
});

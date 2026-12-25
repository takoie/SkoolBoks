export function escapeHtml(text = "") {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Prints only this content, without the app around it. */
export function printHtml(html) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
  frame.addEventListener("load", () => {
    frame.contentWindow.addEventListener("afterprint", () => frame.remove());
    frame.contentWindow.print();
  });
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><style>
    body { margin: 0; font-family: Figtree, sans-serif; }
    img { max-width: 100%; max-height: 98vh; }
  </style>${html}`;
  document.body.append(frame);
}

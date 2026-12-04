// Only these properties and selectors can be published by the editor.
export const APPEARANCE_GROUPS = [
  { id: "page", label: "Nền trang", fields: [
    ["pageBg", "Màu nền", "body", "background"],
  ] },
  { id: "header", label: "Thanh đầu trang", fields: [
    ["headerBg", "Màu nền", "header.top", "background"],
    ["brandText", "Màu tên website", ".top .brand b", "color"],
  ] },
  { id: "heading", label: "Tiêu đề trang", fields: [
    ["headingText", "Màu chữ", ".pagehead h1", "color"],
    ["headingSize", "Cỡ chữ", ".pagehead h1", "font-size", 18, 52],
  ] },
  { id: "card", label: "Thẻ nội dung", fields: [
    ["cardBg", "Màu nền", ".panel", "background"],
    ["cardBorder", "Màu viền", ".panel", "border-color"],
    ["cardRadius", "Bo góc", ".panel", "border-radius", 0, 32],
    ["cardTitle", "Màu tiêu đề thẻ", ".panel h3", "color"],
  ] },
  { id: "button", label: "Nút thao tác", fields: [
    ["buttonBg", "Màu nền", ":is(.gbtn,.navbtn)", "background"],
    ["buttonText", "Màu chữ", ":is(.gbtn,.navbtn)", "color"],
    ["buttonRadius", "Bo góc", ":is(.gbtn,.navbtn)", "border-radius", 0, 99],
  ] },
  { id: "footer", label: "Chân trang", fields: [
    ["footerBg", "Màu nền", ":is(main footer,.donatebar .dn-in)", "background"],
    ["footerText", "Màu chữ", ":is(main footer,.donatebar .dn-msg)", "color"],
  ] },
];

export function normalizeAppearance(raw) {
  const result = { plain: {}, game: {} };
  for (const mode of Object.keys(result)) {
    for (const { fields } of APPEARANCE_GROUPS) {
      for (const [key, , , , min, max] of fields) {
        const v = raw?.[mode]?.[key];
        if (min !== undefined) {
          if (Number.isInteger(v) && v >= min && v <= max) result[mode][key] = v;
        } else if (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)) {
          result[mode][key] = v.toLowerCase();
        }
      }
    }
  }
  return result;
}

export function appearanceCss(raw) {
  const config = normalizeAppearance(raw);
  const rules = [];
  for (const [mode, values] of Object.entries(config)) {
    const scope = mode === "plain" ? 'html[data-ui="plain"]' : 'html:not([data-ui="plain"])';
    for (const { fields } of APPEARANCE_GROUPS) {
      for (const [key, , selector, property] of fields) {
        const v = values[key];
        if (v !== undefined) rules.push(`${scope} ${selector}{${property}:${typeof v === "number" ? v + "px" : v}!important}`);
      }
    }
  }
  return rules.join("\n");
}

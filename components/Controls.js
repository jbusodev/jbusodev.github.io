import React, { useEffect, useState } from "react";

// Small line icons drawn with the current text colour.
const Icon = ({ children }) => (
  <svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const Mouse = ({ left, wheel }) => (
  <>
    <rect x="13" y="6" width="14" height="24" rx="7" />
    <line x1="20" y1="6" x2="20" y2="15" />
    {left && <path d="M20 6.5a6.5 6.5 0 0 0-6.5 6.5v2h6.5z" fill="currentColor" stroke="none" />}
    {wheel && <line x1="20" y1="9.5" x2="20" y2="12.5" strokeWidth="3.2" />}
  </>
);

const icons = {
  drag: (
    <Icon>
      <Mouse left />
      <path d="M8 34h24M8 34l3-3M8 34l3 3M32 34l-3-3M32 34l-3 3" />
    </Icon>
  ),
  scroll: (
    <Icon>
      <Mouse wheel />
      <path d="M33 10v14M33 10l-3 3M33 10l3 3M33 24l-3-3M33 24l3-3" />
    </Icon>
  ),
  click: (
    <Icon>
      <Mouse left />
      <path d="M6 8l3 2M5 15h3.5M6 22l3-2" />
    </Icon>
  ),
  touchDrag: (
    <Icon>
      <circle cx="20" cy="16" r="5" fill="currentColor" stroke="none" />
      <path d="M7 30h26M7 30l3-3M7 30l3 3M33 30l-3-3M33 30l-3 3" />
    </Icon>
  ),
  pinch: (
    <Icon>
      <circle cx="11" cy="29" r="4" fill="currentColor" stroke="none" />
      <circle cx="29" cy="11" r="4" fill="currentColor" stroke="none" />
      <path d="M15 25l3.5-3.5M25 15l-3.5 3.5M18.5 21.5h-3.5M18.5 21.5v3.5M21.5 18.5h3.5M21.5 18.5v-3.5" />
    </Icon>
  ),
  tap: (
    <Icon>
      <circle cx="20" cy="20" r="4.5" fill="currentColor" stroke="none" />
      <circle cx="20" cy="20" r="10" strokeDasharray="3 3" />
    </Icon>
  ),
};

const Keys = ({ rows }) => (
  <span className="keys" aria-hidden="true">
    {rows.map((row, i) => (
      <span key={i} className="key-row">
        {row.map(k => (
          <kbd key={k}>{k}</kbd>
        ))}
      </span>
    ))}
  </span>
);

export default function Controls({ t }) {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia === "function") setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  const rows = touch
    ? [
        { icon: icons.touchDrag, key: t.drag, text: t.dragText },
        { icon: icons.pinch, key: t.pinch, text: t.scrollText },
        { icon: icons.tap, key: t.tap, text: t.clickText },
        { icon: <span className="menu-pill" aria-hidden="true"><span /></span>, key: t.menu, text: t.menuText },
      ]
    : [
        { icon: icons.drag, key: t.drag, text: t.dragText },
        { icon: icons.scroll, key: t.scroll, text: t.scrollText },
        {
          icon: (
            <span className="keys-pair">
              <Keys rows={[["W"], ["A", "S", "D"]]} />
              <Keys rows={[["↑"], ["←", "↓", "→"]]} />
            </span>
          ),
          key: `WASD ${t.or} ${t.arrows}`,
          text: t.keysText,
        },
        { icon: icons.click, key: t.click, text: t.clickText },
        { icon: <span className="menu-pill" aria-hidden="true"><span /></span>, key: t.menu, text: t.menuText },
      ];

  return (
    <section className="controls" aria-labelledby="controls-title">
      <h3 id="controls-title">{t.title}</h3>
      <ul>
        {rows.map(r => (
          <li key={r.key}>
            <span className="control-icon">{r.icon}</span>
            <span className="control-text">
              <strong>{r.key}</strong>
              <span>{r.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

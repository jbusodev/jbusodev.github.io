import React, { useEffect, useRef, useState, useCallback } from "react";
import { LOCALES, LOCALE_NAMES, localePath, format } from "i18n";
import Controls from "./Controls";

export default function Portfolio({ content }) {
  const { profile, islands, ui, locale } = content;
  const byId = Object.fromEntries(islands.map(i => [i.id, i]));

  const mountRef = useRef(null);
  const labelsRef = useRef(null);
  const worldRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [zone, setZone] = useState("home");
  const [panelOpen, setPanelOpen] = useState(false);
  const [travelling, setTravelling] = useState(null);
  const [project, setProject] = useState(-1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let world;
    let cancelled = false;
    import("./world/World")
      .then(({ World }) => {
        if (cancelled) return;
        world = new World(mountRef.current, labelsRef.current, islands, {
          onZone: id => setZone(id),
          onTravel: id => {
            setTravelling(id);
            setPanelOpen(false);
          },
          onArrive: id => {
            setTravelling(null);
            setZone(id);
            setPanelOpen(true);
          },
          onProject: i => {
            setProject(i);
            setPanelOpen(true);
          },
        });
        worldRef.current = world;
        setTimeout(() => !cancelled && setPanelOpen(true), 2200);
        setReady(true);
      })
      .catch(e => {
        console.error(e);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (world) world.dispose();
    };
    // The page reloads on language change, so the world is built once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setPanelInset(panelOpen ? 400 : 0);
  }, [panelOpen, ready]);

  // Menu buttons fast-travel; clicking an island in the scene still walks there.
  const go = useCallback(id => worldRef.current && worldRef.current.travelTo(id, { fast: true }), []);

  const selectProject = i => {
    setProject(i);
    if (worldRef.current) worldRef.current.highlightProject(i);
  };

  const info = byId[zone] || byId.home;

  return (
    <div className={"world" + (failed ? " no-webgl" : "")}>
      <a className="skip-link" href="#text-version">
        {ui.skip}
      </a>

      <div className="canvas-mount" ref={mountRef} aria-hidden="true" />
      <div className="labels" ref={labelsRef} />

      <header className="brand">
        <h1>{profile.name}</h1>
        <p>{profile.role}</p>
      </header>

      <div className="top-actions">
        <nav className="lang-switch" aria-label={ui.language}>
          {LOCALES.map(l => (
            <a
              key={l}
              href={localePath(l)}
              hrefLang={l}
              lang={l}
              title={LOCALE_NAMES[l]}
              aria-current={l === locale ? "page" : undefined}
              onClick={() => {
                try {
                  localStorage.setItem("lang", l);
                } catch (e) {}
              }}
            >
              {l.toUpperCase()}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button className="ghost" onClick={() => worldRef.current && worldRef.current.overview()}>
            {ui.overview}
          </button>
          {profile.links.map(l => (
            <a key={l.href} className="ghost" href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      </div>

      <nav className="island-nav" aria-label={ui.nav}>
        {islands.map(i => (
          <button
            key={i.id}
            style={{ "--c": i.color }}
            className={[zone === i.id ? "active" : "", travelling === i.id ? "travelling" : ""].join(" ")}
            aria-pressed={zone === i.id}
            onClick={() => go(i.id)}
          >
            <span className="dot" />
            {i.short}
          </button>
        ))}
      </nav>

      <div className="toast" role="status" aria-live="polite">
        {travelling ? format(ui.walking, { name: byId[travelling].name }) : ""}
      </div>

      <aside
        className={"panel" + (panelOpen ? " open" : "")}
        style={{ "--c": info.color }}
        aria-hidden={!panelOpen}
        inert={panelOpen ? undefined : ""}
        aria-labelledby="panel-title"
      >
        <button className="close" onClick={() => setPanelOpen(false)} aria-label={ui.closePanel}>
          ×
        </button>
        <span className="eyebrow">{info.name}</span>
        <h2 id="panel-title">{info.title}</h2>
        <p className="intro">{info.id === "home" ? profile.tagline : info.intro}</p>
        {info.id === "home" && <Controls t={ui.controls} />}
        {info.id === "home" && <p>{info.intro}</p>}
        {info.body && info.body.map((b, i) => <p key={i}>{b}</p>)}

        {info.projects && (
          <div className="projects">
            {info.projects.map((p, i) => (
              <article
                key={p.id}
                className={"project" + (project === i ? " selected" : "")}
                onMouseEnter={() => selectProject(i)}
                onFocus={() => selectProject(i)}
              >
                <span className="tag">{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="chips">
                  {(p.stack || []).map(s => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                {p.href && (
                  <a href={p.href} target="_blank" rel="noopener noreferrer">
                    {ui.viewProject}
                  </a>
                )}
              </article>
            ))}
          </div>
        )}

        {info.book && (
          <a className="book" href={info.book.href} target="_blank" rel="noopener noreferrer">
            <span className="book-cover" aria-hidden="true">
              <span>{info.book.title}</span>
            </span>
            <span className="book-info">
              <span className="tag">{ui.bookTag}</span>
              <strong>{info.book.title}</strong>
              {info.book.subtitle && <em>{info.book.subtitle}</em>}
              <span className="blurb">{info.book.blurb}</span>
              <span className="cta">{info.book.cta} →</span>
            </span>
          </a>
        )}

        {info.soundcloud && panelOpen && (
          <iframe
            className="soundcloud"
            title={ui.soundcloudTitle}
            allow="autoplay"
            loading="lazy"
            src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(info.soundcloud)}&color=%23b5179e&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`}
          />
        )}

        {info.highlights && (
          <dl className="highlights">
            {info.highlights.map(h => (
              <div key={h.label}>
                <dt>{h.label}</dt>
                <dd>{h.text}</dd>
              </div>
            ))}
          </dl>
        )}

        {info.id === "home" && (
          <div className="jump">
            {islands
              .filter(i => i.id !== "home")
              .map(i => (
                <button key={i.id} style={{ "--c": i.color }} onClick={() => go(i.id)}>
                  {i.short} →
                </button>
              ))}
          </div>
        )}
      </aside>

      {!panelOpen && ready && !travelling && (
        <button className="reopen" style={{ "--c": info.color }} onClick={() => setPanelOpen(true)}>
          {format(ui.show, { name: info.name })}
        </button>
      )}

      <div className="hint">{ui.hint}</div>

      <div className={"loader" + (ready || failed ? " done" : "")} aria-hidden="true">
        <div className="loader-inner">
          <div className="loader-island" />
          <p>{ui.loading}</p>
        </div>
      </div>

      {/* The whole portfolio as plain text: read by screen readers and search
          engines, opened with the skip link, and shown when WebGL fails. */}
      <section id="text-version" className="text-version" aria-labelledby="text-version-title">
        <div className="text-inner">
          {failed && <p className="notice">{ui.webglError}</p>}
          <h2 id="text-version-title">{ui.textVersion}</h2>
          {!failed && (
            <a className="back" href="#">
              {ui.backTo3d}
            </a>
          )}
          <p>{profile.tagline}</p>
          {islands.map(i => (
            <section key={i.id} aria-labelledby={`tv-${i.id}`}>
              <h3 id={`tv-${i.id}`}>{i.title}</h3>
              <p>{i.intro}</p>
              {i.body && i.body.map((b, k) => <p key={k}>{b}</p>)}
              {i.projects && (
                <ul>
                  {i.projects.map(p => (
                    <li key={p.id}>
                      {p.href ? (
                        <a href={p.href} target="_blank" rel="noopener noreferrer">
                          {p.title}
                        </a>
                      ) : (
                        <strong>{p.title}</strong>
                      )}{" "}
                      ({p.tag}): {p.description}
                    </li>
                  ))}
                </ul>
              )}
              {i.book && (
                <p>
                  <a href={i.book.href} target="_blank" rel="noopener noreferrer">
                    {i.book.title}
                  </a>
                  {i.book.subtitle ? `, ${i.book.subtitle}` : ""}. {i.book.blurb}
                </p>
              )}
              {i.soundcloud && (
                <p>
                  <a href={i.soundcloud} target="_blank" rel="noopener noreferrer">
                    {ui.listenSoundcloud}
                  </a>
                </p>
              )}
              {i.highlights && (
                <dl>
                  {i.highlights.map(h => (
                    <div key={h.label}>
                      <dt>{h.label}</dt>
                      <dd>{h.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          ))}
          <p>
            {profile.links.map((l, k) => (
              <React.Fragment key={l.id}>
                {k > 0 && " · "}
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </React.Fragment>
            ))}
          </p>
        </div>
      </section>
    </div>
  );
}

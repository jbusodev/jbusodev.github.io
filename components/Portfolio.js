import React, { useEffect, useRef, useState, useCallback } from "react";
import { profile, islands } from "./world/content";

const byId = Object.fromEntries(islands.map(i => [i.id, i]));

export default function Portfolio() {
  const mountRef = useRef(null);
  const labelsRef = useRef(null);
  const worldRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [zone, setZone] = useState("home");
  const [panelOpen, setPanelOpen] = useState(false);
  const [travelling, setTravelling] = useState(null);
  const [project, setProject] = useState(-1);
  const [error, setError] = useState(null);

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
        setError("Your browser could not start WebGL.");
      });
    return () => {
      cancelled = true;
      if (world) world.dispose();
    };
  }, []);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setPanelInset(panelOpen ? 400 : 0);
  }, [panelOpen, ready]);

  const go = useCallback(id => worldRef.current && worldRef.current.travelTo(id), []);

  const selectProject = i => {
    setProject(i);
    if (worldRef.current) worldRef.current.highlightProject(i);
  };

  const info = byId[zone] || byId.home;

  return (
    <div className="world">
      <div className="canvas-mount" ref={mountRef} />
      <div className="labels" ref={labelsRef} />

      <header className="brand">
        <h1>{profile.name}</h1>
        <p>{profile.role}</p>
      </header>

      <div className="top-actions">
        <button className="ghost" onClick={() => worldRef.current && worldRef.current.overview()}>
          Overview
        </button>
        {profile.links.map(l => (
          <a key={l.href} className="ghost" href={l.href} target="_blank" rel="noreferrer">
            {l.label}
          </a>
        ))}
      </div>

      <nav className="island-nav" aria-label="Islands">
        {islands.map(i => (
          <button
            key={i.id}
            style={{ "--c": i.color }}
            className={[zone === i.id ? "active" : "", travelling === i.id ? "travelling" : ""].join(" ")}
            onClick={() => go(i.id)}
          >
            <span className="dot" />
            {i.short}
          </button>
        ))}
      </nav>

      {travelling && <div className="toast">Walking to {byId[travelling].name}…</div>}

      <aside className={"panel" + (panelOpen ? " open" : "")} style={{ "--c": info.color }} aria-hidden={!panelOpen}>
        <button className="close" onClick={() => setPanelOpen(false)} aria-label="Close panel">
          ×
        </button>
        <span className="eyebrow">{info.name}</span>
        <h2>{info.title}</h2>
        <p className="intro">{info.id === "home" ? profile.tagline : info.intro}</p>
        {info.id === "home" && <p>{info.intro}</p>}
        {info.body && info.body.map((b, i) => <p key={i}>{b}</p>)}

        {info.projects && (
          <div className="projects">
            {info.projects.map((p, i) => (
              <article
                key={p.title}
                className={"project" + (project === i ? " selected" : "")}
                onMouseEnter={() => selectProject(i)}
                onFocus={() => selectProject(i)}
                tabIndex={0}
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
                  <a href={p.href} target="_blank" rel="noreferrer">
                    View project →
                  </a>
                )}
              </article>
            ))}
          </div>
        )}

        {info.book && (
          <a className="book" href={info.book.href} target="_blank" rel="noreferrer">
            <span className="book-cover" aria-hidden="true">
              <span>{info.book.title}</span>
            </span>
            <span className="book-info">
              <span className="tag">Self-published book</span>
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
            title="SoundCloud tracks"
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
          Show {info.name}
        </button>
      )}

      <div className="hint">Drag to orbit · Scroll to zoom · WASD to roam · Click an island to travel</div>

      <div className={"loader" + (ready ? " done" : "")}>
        <div className="loader-inner">
          <div className="loader-island" />
          <p>{error || "Raising islands from the sea…"}</p>
        </div>
      </div>
    </div>
  );
}

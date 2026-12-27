import { lazy, Suspense } from "react";
import "./styles/studio.css";

// three.js is large: load the 3D scene in its own chunk after the page has painted.
const Studio = lazy(() => import("./scene/Studio.jsx"));

export default function StudioApp() {
  return (
    <main className="band">
      <h1>Every color is its own mood.</h1>
      <p className="lead">Every mood has its own music.</p>
      <div className="studio">
        <Suspense fallback={<p className="studio-loading">Setting up the studio…</p>}>
          <Studio />
        </Suspense>
      </div>
    </main>
  );
}
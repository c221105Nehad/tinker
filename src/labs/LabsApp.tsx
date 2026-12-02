import { useState } from "react";
import Lab01Cube from "./Lab01Cube";
import Lab02Lights from "./Lab02Lights";
import Lab03Camera from './Lab03Camera';
import Lab04Gltf from './Lab04Gltf';
import Lab05Raycast from './Lab05Raycast';
import Lab06ExportChair from './Lab06ExportChair';
import Lab07Viewer from './Lab07Viewer'

const labs = [
  { id: "cube", title: "01 · Cube", Component: Lab01Cube },
  { id: "lights", title: "02 · Lights", Component: Lab02Lights },
  { id: 'camera', title: '03 · Camera', Component: Lab03Camera },
  { id: 'gltf', title: '04 · GLB', Component: Lab04Gltf },
  { id: 'raycast', title: '05 · Raycast', Component: Lab05Raycast },
  { id: 'export', title: '06 · Export chair', Component: Lab06ExportChair },
  { id: 'viewer', title: '07 · Viewer', Component: Lab07Viewer, forceFallback: true },
];

export default function LabsApp() {
  const [active, setActive] = useState(labs[0].id);
  const lab = labs.find((l) => l.id === active)!;

  return (
    <div className="flex h-full">
      <nav
        aria-label="Labs"
        className="w-56 shrink-0 space-y-1 border-r border-ink/10 p-4"
      >
        <h1 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60">
          Tinker Labs
        </h1>
        {labs.map((l) => (
          <button
            key={l.id}
            onClick={() => setActive(l.id)}
            aria-current={l.id === active ? "page" : undefined}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
              l.id === active ? "bg-ink text-paper" : "hover:bg-ink/5"
            }`}
          >
            {l.title}
          </button>
        ))}
      </nav>
      <main className="min-w-0 flex-1">
        <lab.Component />
      </main>
    </div>
  );
}

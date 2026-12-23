import type { ShotOutcome } from "../domain/types";
export function Scene({
  outcome,
  busy,
}: {
  outcome?: ShotOutcome;
  busy: boolean;
}) {
  const rare = outcome === "GOAL_RARE",
    saved = outcome === "SAVED_MISS";
  return (
    <svg
      aria-hidden
      className={"pitch " + (saved ? "save" : "")}
      viewBox="0 0 64 48"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern id="net" width="3" height="3" patternUnits="userSpaceOnUse">
          <path fill="#167a52" d="M0 0h3v1H1v2H0z" />
        </pattern>
        <pattern id="fans" width="16" height="8" patternUnits="userSpaceOnUse">
          <path fill="#09553e" d="M0 0h16v8H0z" />
          <path
            fill="#28b87d"
            d="M1 0h2v2H1zM8 3h2v2H8zM13 1h2v2h-2zM4 5h2v2H4z"
          />
          <path fill="white" d="M5 1h2v1H5zM1 4h1v2H1zM14 5h1v1h-1z" />
          <path fill="#df82be" d="M10 0h1v2h-1zM11 5h2v1h-2z" />
        </pattern>
      </defs>
      <path fill="#1d9a67" d="M0 0h64v48H0z" />
      <path fill="url(#fans)" d="M0 0h64v13H0z" />
      <path d="M0 13h64v4H0z" />
      <path fill="#df82be" d="M0 14h6v2H0zM58 14h6v2h-6zM0 18h64v1H0z" />
      <path fill="#198e6b" d="M0 24h64v7H0zM0 38h64v10H0z" />
      <path
        fill="#28b87d"
        d="M3 27h3v1H3zM56 34h4v1h-4zM14 42h2v1h-2zM49 45h3v1h-3zM6 22h2v1H6zM59 20h2v1h-2z"
      />
      <path fill="white" d="M0 38h64v1H0zM31 44h2v1h-2z" />
      <path d="M9 39V7h46v32h-4V11H13v28z" />
      <path fill="white" d="M10 38V8h44v30h-2V10H12v28z" />
      <path fill="url(#net)" d="M13 11h38v27H13z" />
      <path fill="#09553e" d="M23 37h18v1H23z" />
      <g
        className={!outcome ? "keeper" : ""}
        transform={
          rare
            ? "translate(-10 -2) rotate(-60 32 29)"
            : saved
              ? "translate(9 -3) rotate(56 32 29)"
              : outcome
                ? "translate(6 2) rotate(32 32 29)"
                : undefined
        }
      >
        <path d="M29 19h6v1h1v5h-2v1h3v2h2v-2h3v5h-6v2h2v4h1v1h-5v-4h-4v4h-5v-1h1v-4h2v-2h-6v-5h3v2h2v-2h3v-1h-2v-5h1z" />
        <path
          fill="#1868db"
          d="M29 22h4v-1h1v1h1v2h-2v1h-3v-1h-1zM28 27h8v2h3v1h-4v2h-6v-2h-4v-1h3zM27 34h2v2h-2zM35 34h2v2h-2z"
        />
        <path fill="#df82be" d="M22 27h2v3h-2zM40 27h2v3h-2zM31 26h2v1h-2z" />
        <path
          fill="white"
          d="M31 28h2v3h-1v-2h-1zM30 22h1v1h-1zM33 22h1v1h-1z"
        />
      </g>
      {rare && (
        <path
          fill="#df82be"
          d="M45 11h1v3h-1zM42 12h7v1h-7zM48 17h1v3h-1zM47 18h3v1h-3z"
        />
      )}
      <g
        className={busy ? "kick" : ""}
        transform={
          rare
            ? "translate(47 11)"
            : saved
              ? "translate(47 28)"
              : outcome
                ? "translate(29 32)"
                : "translate(30 42)"
        }
      >
        <path d="M0 0h4v4H0zM-1 1h6v2h-6zM1 -1h2v6H1z" />
        <path fill="white" d="M1 0h2v1H1zM0 1h1v2H0zM3 1h1v2H3zM1 3h2v1H1z" />
      </g>
    </svg>
  );
}

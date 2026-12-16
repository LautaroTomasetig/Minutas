// Line-art illustrations for the orange hero. They inherit `color` (white)
// and use --accent-deep for depth; motion lives in globals.css (.art-*).
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function MicArt() {
  return (
    <svg className="art mic-art" viewBox="0 0 260 210" aria-hidden="true">
      <g className="mic-head">
        <rect
          x="104"
          y="18"
          width="52"
          height="100"
          rx="26"
          className="art-fill"
        />
        <g {...line}>
          <rect x="104" y="18" width="52" height="100" rx="26" />
          <g opacity=".7">
            <path className="mic-level" d="M118 48h24" />
            <path className="mic-level" d="M118 64h24" />
            <path className="mic-level" d="M118 80h24" />
          </g>
        </g>
      </g>
      <g {...line}>
        <path d="M86 92v8a44 44 0 0 0 88 0v-8" />
        <path d="M130 144v28M104 176h52" />
      </g>
      <g {...line} className="mic-wave">
        <path d="M70 52a62 62 0 0 0 0 96" />
        <path d="M190 52a62 62 0 0 1 0 96" />
      </g>
      <g {...line} className="mic-wave late">
        <path d="M44 34a92 92 0 0 0 0 132" />
        <path d="M216 34a92 92 0 0 1 0 132" />
      </g>
      <g className="art-twinkle" fill="currentColor">
        <circle cx="34" cy="186" r="4" />
        <circle cx="228" cy="18" r="5" />
        <circle cx="236" cy="190" r="3" />
      </g>
    </svg>
  );
}

export function FormArt() {
  return (
    <svg className="art" viewBox="0 0 240 190" aria-hidden="true">
      <rect
        x="56"
        y="22"
        width="128"
        height="156"
        rx="16"
        className="art-fill"
      />
      <g {...line}>
        <rect x="56" y="22" width="128" height="156" rx="16" />
        <rect x="92" y="10" width="56" height="24" rx="9" />
        <path className="art-draw" pathLength={100} d="M78 62h84" />
        <path className="art-draw d2" pathLength={100} d="M78 92h60" />
        <path className="art-draw d3" pathLength={100} d="M78 122h72" />
        <circle cx="94" cy="152" r="9" />
        <circle cx="122" cy="152" r="9" />
        <path d="M144 152h18" />
      </g>
      <g {...line} className="art-float">
        <path d="M190 70l22-22 12 12-22 22-16 4z" />
        <path d="M206 54l12 12" />
      </g>
    </svg>
  );
}

export function UploadArt() {
  return (
    <svg className="art" viewBox="0 0 240 190" aria-hidden="true">
      <path
        d="M62 30h82l36 36v104a12 12 0 0 1-12 12H62a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12z"
        className="art-fill"
      />
      <g {...line}>
        <path d="M62 30h82l36 36v104a12 12 0 0 1-12 12H62a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12z" />
        <path d="M144 30v24a12 12 0 0 0 12 12h24" />
        <g className="art-bars">
          <path className="art-bar" d="M76 128v16" />
          <path className="art-bar" d="M92 116v40" />
          <path className="art-bar" d="M108 124v24" />
          <path className="art-bar" d="M124 108v56" />
          <path className="art-bar" d="M140 120v32" />
          <path className="art-bar" d="M156 130v12" />
        </g>
      </g>
      <g {...line} className="art-float">
        <path d="M206 112V58M186 78l20-20 20 20" />
      </g>
    </svg>
  );
}

export function ProcessingArt() {
  return (
    <svg className="art" viewBox="0 0 260 190" aria-hidden="true">
      <g {...line} className="art-bars">
        <path className="art-bar" d="M24 82v26" />
        <path className="art-bar" d="M40 62v66" />
        <path className="art-bar" d="M56 74v42" />
        <path className="art-bar" d="M72 52v86" />
        <path className="art-bar" d="M88 70v50" />
      </g>
      <path
        {...line}
        className="art-flow"
        d="M106 95h40"
        strokeDasharray="6 9"
      />
      <path
        d="M164 34h52l24 24v96a10 10 0 0 1-10 10h-66a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z"
        className="art-fill"
      />
      <g {...line}>
        <path d="M164 34h52l24 24v96a10 10 0 0 1-10 10h-66a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z" />
        <path className="art-write" pathLength={100} d="M170 76h50" />
        <path className="art-write w2" pathLength={100} d="M170 100h40" />
        <path className="art-write w3" pathLength={100} d="M170 124h50" />
      </g>
      <g {...line} className="art-twinkle">
        <path d="M128 30v16M120 38h16" />
      </g>
    </svg>
  );
}

export function MinuteArt() {
  return (
    <svg className="art" viewBox="0 0 240 190" aria-hidden="true">
      <g className="art-float">
        <rect
          x="60"
          y="18"
          width="116"
          height="152"
          rx="14"
          className="art-fill"
        />
        <g {...line}>
          <rect x="60" y="18" width="116" height="152" rx="14" />
          <path d="M82 48h56M82 74h72M82 96h60M82 118h72" />
        </g>
      </g>
      <circle cx="178" cy="148" r="28" fill="currentColor" />
      <path
        d="M165 148l9 9 18-19"
        fill="none"
        className="art-check"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="art-twinkle" fill="currentColor">
        <circle cx="36" cy="40" r="5" />
        <circle cx="212" cy="36" r="4" />
        <circle cx="30" cy="150" r="3" />
      </g>
    </svg>
  );
}

export function DoneArt() {
  return (
    <svg className="art done-art" viewBox="0 0 240 190" aria-hidden="true">
      <g className="done-badge">
        <circle cx="120" cy="95" r="62" className="art-fill" />
        <circle cx="120" cy="95" r="62" {...line} />
        <path
          className="art-check"
          pathLength={60}
          d="M92 96l19 19 38-40"
          {...line}
          stroke="currentColor"
          strokeWidth={7}
        />
      </g>
      <circle cx="120" cy="95" r="80" {...line} className="done-ring" />
      <g className="art-twinkle" fill="currentColor">
        <circle cx="34" cy="44" r="5" />
        <circle cx="210" cy="30" r="4" />
        <circle cx="214" cy="160" r="3" />
        <circle cx="28" cy="150" r="3" />
      </g>
      <g {...line} className="art-twinkle late">
        <path d="M200 70v14M193 77h14" />
        <path d="M44 96v12M38 102h12" />
      </g>
    </svg>
  );
}

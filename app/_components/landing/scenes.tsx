import type { CSSProperties } from "react";
import Scene from "./Scene";
import { qrModulesPath } from "./qr";
import s from "./landing.module.css";

// Inline custom properties (--i, --z, ...) that drive the CSS in landing.module.css.
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

// Scanning the 3D code opens the homepage, so the decoration is also a real code.
const qr = qrModulesPath(process.env.NEXT_PUBLIC_APP_URL || "https://qrbuilderstudio.com");
const QR_VIEWBOX = `-2 -2 ${qr.size + 4} ${qr.size + 4}`;

function ExtrudedQr({ small = false, spin = false }: { small?: boolean; spin?: boolean }) {
  return (
    <div className={`${s.rig} ${small ? s.rigSmall : ""} ${spin ? s.rigSpin : ""}`}>
      <div className={s.plate}>
        <span className={s.edgeFront} />
        <span className={s.edgeSide} />
      </div>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox={QR_VIEWBOX}
          className={`${s.layer} ${i === 5 ? s.layerTop : ""}`}
          style={v({ "--i": i })}
        >
          <path d={qr.d} />
        </svg>
      ))}
      {!small && <span className={s.beam} />}
    </div>
  );
}

function Chip({
  label,
  value,
  live = false,
  style,
}: {
  label: string;
  value: string;
  live?: boolean;
  style: CSSProperties;
}) {
  return (
    <div className={s.chip} style={style}>
      {live && <span className={s.dot} />}
      <span>
        <small>{label}</small>
        {value}
      </span>
    </div>
  );
}

export function HeroScene() {
  return (
    <Scene tilt className={`${s.scene} ${s.hero}`}>
      <div className={`${s.space} ${s.tilt}`}>
        <div className={`${s.space} ${s.float}`}>
          <ExtrudedQr />
        </div>
        <Chip
          live
          label="New scan"
          value="London, GB · just now"
          style={v({ left: "0", top: "8%", "--z": "5em", "--d": "1.3s" })}
        />
        <Chip
          label="Destination"
          value="→ /menu-summer"
          style={v({ right: "0", top: "40%", "--z": "8em", "--d": "1.7s" })}
        />
        <Chip
          label="A/B split"
          value="50 / 50 · 2 pages"
          style={v({ left: "6%", bottom: "6%", "--z": "3em", "--d": "2.1s" })}
        />
      </div>
    </Scene>
  );
}

export function CtaScene() {
  return (
    <Scene className={`${s.scene} ${s.mini}`}>
      <div className={s.space}>
        <ExtrudedQr small spin />
      </div>
    </Scene>
  );
}

const DESTINATIONS = [
  { k: 0, path: "menu-spring", title: "Spring menu" },
  { k: 2, path: "menu-summer", title: "Summer menu" },
  { k: 1, path: "menu-autumn", title: "Autumn menu" },
];

export function EditScene() {
  return (
    <Scene className={`${s.scene} ${s.edit}`}>
      <div className={`${s.space} ${s.editStage}`}>
        <div className={s.printed}>
          <svg viewBox={QR_VIEWBOX}>
            <path d={qr.d} />
          </svg>
          <p>Printed once</p>
          <p>/r/menu</p>
        </div>
        <div className={s.wire}>
          <span className={s.pulseTrack} />
        </div>
        <div className={s.stack}>
          {DESTINATIONS.map((d) => (
            <div key={d.path} className={s.dest} style={v({ "--k": d.k })}>
              <div className={s.destBar}>
                <span className={s.dot} />
                yourcafe.com/{d.path}
              </div>
              <div className={s.destBody}>
                <strong>{d.title}</strong>
                <i />
                <i />
                <i />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}

const WEEK = [38, 52, 46, 64, 58, 80, 94];

export function AnalyticsScene() {
  return (
    <Scene className={`${s.scene} ${s.analytics}`}>
      <div className={s.space}>
        <div className={s.board}>
          <div className={s.boardHead}>
            <small>Scans · last 7 days</small>
            <strong>1,284</strong>
          </div>
          <div className={s.bars}>
            {WEEK.map((h, i) => (
              <span
                key={i}
                className={`${s.bar} ${i === WEEK.length - 1 ? s.barLive : ""}`}
                style={v({ "--h": h, "--i": i })}
              />
            ))}
          </div>
        </div>
        <Chip
          live
          label="Top city"
          value="London · 412"
          style={v({ right: "2%", top: "6%", "--z": "6em", "--d": "1s" })}
        />
        <Chip
          label="Bots filtered"
          value="37 link previews dropped"
          style={v({ left: "0", bottom: "8%", "--z": "4em", "--d": "1.4s" })}
        />
      </div>
    </Scene>
  );
}

export function ApiScene() {
  const lines = [
    <>
      <span className={s.muted}>$</span> curl -X POST /api/v1/qrcodes \
    </>,
    <>
      {"    "}-H <span className={s.accent}>&quot;X-API-Key: qr_sk_••••&quot;</span> \
    </>,
    <>
      {"    "}-d <span className={s.accent}>&apos;{"{"}&quot;destination_url&quot;:</span>
    </>,
    <>
      {"         "}
      <span className={s.accent}>&quot;https://acme.co/launch&quot;{"}"}&apos;</span>
      <span className={s.caret} />
    </>,
  ];

  return (
    <Scene className={`${s.scene} ${s.api}`}>
      <div className={s.space}>
        <div className={s.term}>
          <div className={s.termBar}>
            <i />
            <i />
            <i />
          </div>
          <div className={s.termBody}>
            {lines.map((line, i) => (
              <span key={i} className={s.line} style={v({ "--i": i })}>
                {line}
              </span>
            ))}
          </div>
        </div>
        <div className={s.response}>
          <b>201 Created</b>
          {`\n"short_slug": "a1B2c3",\n"tracking_url": "…/r/a1B2c3"`}
        </div>
        <Chip
          live
          label="Webhook"
          value="qr.created → 200 OK"
          style={v({ right: "6%", top: "4%", "--z": "7em", "--d": "4s" })}
        />
      </div>
    </Scene>
  );
}

export function SheetsGlyph() {
  return (
    <Scene className={`${s.scene} ${s.mini}`}>
      <div className={s.space}>
        <div className={s.sheets}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={s.sheet} style={v({ "--i": i })} />
          ))}
        </div>
      </div>
    </Scene>
  );
}

export function TilesGlyph() {
  return (
    <Scene className={`${s.scene} ${s.mini}`}>
      <div className={s.space}>
        <div className={s.tiles}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className={s.tile} style={v({ "--i": (i % 3) + Math.floor(i / 3) })}>
              {/* Three finder squares: enough to read as a QR code at this size. */}
              <svg viewBox="0 0 11 11" className={s.tileFront}>
                <path d="M1 1h3v3H1zM7 1h3v3H7zM1 7h3v3H1zM6 6h1v1H6zM8 8h2v2H8z" />
              </svg>
              <span className={s.tileBack} />
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}

const CUBE_FACES = ["RLS", "AUDIT", "GDPR", "HTTPS"];

export function CubeGlyph() {
  return (
    <Scene className={`${s.scene} ${s.mini}`}>
      <div className={s.space}>
        <div className={s.cube}>
          {CUBE_FACES.map((label, i) => (
            <div key={label} className={s.face} style={v({ "--r": `${i * 90}deg` })}>
              <span>{label}</span>
            </div>
          ))}
          <div className={`${s.face} ${s.faceTop}`} />
          <div className={`${s.face} ${s.faceBottom}`} />
        </div>
      </div>
    </Scene>
  );
}

export function StepsRule() {
  return (
    <Scene className={s.rule}>
      <span />
    </Scene>
  );
}

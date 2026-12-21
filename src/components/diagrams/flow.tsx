import { tx, type FlowLayout, type FlowStage } from "@/content/diagrams";
import type { Locale } from "@/i18n/routing";
import { FormArt } from "./form-art";

// Bildirimsel akış diyagramı. Metin gerçek HTML: taranabilir, seçilebilir,
// ekran okuyucuda sıralı liste. Teller ve sinyaller CSS (globals.css).

/** Yatay yerleşime geçiş eşiği (kapsayıcı genişliği) */
const LAYOUT_CLASS: Record<FlowLayout["direction"], string> = {
  column: "",
  row: "@[44rem]:flow-h",
  "row-wide": "@[58rem]:flow-h",
};

/** globals.css'teki sinyal döngüsü (saniye); her tel döngünün 1 saniyesini kullanır */
const CYCLE = 6;

const delay = (seconds: number) =>
  ({ "--d": `${seconds.toFixed(2)}s` }) as React.CSSProperties;

export function Flow({
  spec,
  locale,
}: {
  spec: FlowLayout;
  locale: Locale;
}) {
  const { stages, group } = spec;
  const linkCount = stages.length - 1;
  const hasReturn = stages.some((stage) => stage.link?.both);
  // Gidiş (ve varsa dönüş) tek döngüye sığacak şekilde teller arası adım
  const step = Math.min(
    1,
    CYCLE / (hasReturn ? linkCount * 2 : linkCount + 1),
  );

  const renderLink = (stage: FlowStage, i: number) => {
    const link = stage.link ?? {};
    return (
      <li
        key={`link-${i}`}
        aria-hidden="true"
        className={`flow-link${link.both ? " flow-link--both" : ""}`}
      >
        {link.label ? (
          <span className="flow-link-label">{tx(link.label, locale)}</span>
        ) : null}
        <span className="flow-wire">
          <span className="flow-signal" style={delay((i - 1) * step)} />
          {link.both ? (
            <span
              className="flow-signal flow-signal--back"
              style={delay((2 * linkCount - i) * step)}
            />
          ) : null}
        </span>
      </li>
    );
  };

  const renderStage = (stage: FlowStage, i: number) => (
    <li
      key={`stage-${i}`}
      className={`flow-stage${stage.nodes.length > 1 ? " flow-stage--multi" : ""}`}
      style={{ "--cols": stage.nodes.length } as React.CSSProperties}
    >
      {stage.nodes.map((node, n) => (
        <div
          key={n}
          className={[
            "flow-node",
            node.kind ? `flow-node--${node.kind}` : "",
            node.art ? "flow-node--art" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          // Sinyal bu aşamaya ulaştığında kenar kısa süre parlar
          data-hit={i > 0 ? "" : undefined}
          style={i > 0 ? delay((i - 1) * step + 0.88) : undefined}
        >
          {node.art ? <FormArt name={node.art} className="flow-art" /> : null}
          <div className="min-w-0">
            <span className="flow-node-label">{tx(node.label, locale)}</span>
            {node.sub ? (
              <span className="flow-node-sub">{tx(node.sub, locale)}</span>
            ) : null}
          </div>
        </div>
      ))}
    </li>
  );

  const items: React.ReactNode[] = [];
  for (let i = 0; i < stages.length; i++) {
    if (i > 0) items.push(renderLink(stages[i], i));

    if (group && i === group.from) {
      const inner: React.ReactNode[] = [];
      for (let j = group.from; j <= group.to; j++) {
        if (j > group.from) inner.push(renderLink(stages[j], j));
        inner.push(renderStage(stages[j], j));
      }
      items.push(
        <li key={`group-${i}`} className="flow-group">
          <span className="label flow-group-label">
            {tx(group.label, locale)}
          </span>
          <ol className="flow">{inner}</ol>
        </li>,
      );
      i = group.to;
      continue;
    }

    items.push(renderStage(stages[i], i));
  }

  return <ol className={`flow ${LAYOUT_CLASS[spec.direction]}`}>{items}</ol>;
}

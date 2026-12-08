import type { ComponentChildren } from 'preact';
import type { RiderDoc } from '../../model/types';
import { buildRequirements, formatMeters, formatPower } from '../../rider/requirements';
import { buildChannelList } from '../../rider/channels';
import { buildIemNote, buildMonitorTable } from '../../rider/monitors';
import { PlotSvg } from '../plot/PlotSvg';
import './print.css';

function Logo({ doc }: { doc: RiderDoc }) {
  return <div class="sheet-logo">{doc.band.logo && <img src={doc.band.logo} alt={`Logo ${doc.band.name}`} />}</div>;
}

function Sheet({ doc, title, orientation = 'portrait', children }: { doc: RiderDoc; title: ComponentChildren; orientation?: 'portrait' | 'landscape'; children: ComponentChildren }) {
  return (
    <section class={`sheet ${orientation}`}>
      <header class="sheet-head"><Logo doc={doc} /><div class="sheet-title">{title}</div></header>
      {children}
    </section>
  );
}

function RequirementsSheet({ doc }: { doc: RiderDoc }) {
  const r = buildRequirements(doc);
  const m = formatMeters;
  return (
    <Sheet doc={doc} title={<><h1>{doc.band.name}</h1><h2>RIDER TÉCNICO</h2></>}>
      <dl class="reqs">
        <dt>PALCO:</dt>
        <dd><div>{m(r.stage.width)} m de boca de cena</div><div>{m(r.stage.depth)} m de fundo</div></dd>
        {r.risers.length > 0 && <>
          <dt>ESTRADOS:</dt>
          <dd>{r.risers.map((x) => (
            <div class="pair"><b>{x.section}:</b><span>
              <div>{x.count > 1 ? `${x.count} estrados de ` : ''}{m(x.w)} m x {m(x.d)} m de área</div>
              <div>{m(x.h)} m de altura</div></span></div>
          ))}</dd>
        </>}
        {r.power.length > 0 && <>
          <dt>CORRENTE:</dt>
          <dd>{r.power.map((x) => (
            <div class="pair"><b>{x.section}</b><span>{x.lines.map((l) => <div>{formatPower(l)}</div>)}</span></div>
          ))}</dd>
        </>}
        {r.others.length > 0 && <>
          <dt>OUTROS:</dt>
          <dd>{r.others.map((x) => <div class="pair"><b>{x.section}</b><span>{x.text}</span></div>)}</dd>
        </>}
      </dl>
    </Sheet>
  );
}

function ChannelsSheet({ doc }: { doc: RiderDoc }) {
  const lines = buildChannelList(doc);
  return (
    <section class="sheet portrait">
      <table class="rider-table channels">
        <thead>
          <tr class="page-head"><th colSpan={4}><header class="sheet-head"><Logo doc={doc} /><div class="sheet-title"><h2>Lista de Vias</h2></div></header></th></tr>
          <tr class="cols"><th>Via</th><th>Instrumento</th><th>MIC/D.I.</th><th>Tripé/Obs.</th></tr>
        </thead>
        <tbody>
          {lines.map((l, i) => l.type === 'header'
            ? <tr key={`h${i}`} class="group"><td /><td>{l.group}</td><td /><td /></tr>
            : <tr key={l.rowId}><td class="c">{l.via}</td><td>{l.instrument}</td><td class="c">{l.mic}</td><td class="c">{l.stand}</td></tr>)}
        </tbody>
      </table>
    </section>
  );
}

function MonitorsSheet({ doc }: { doc: RiderDoc }) {
  const rows = buildMonitorTable(doc);
  const notes = [...doc.texts.monitorNotes.split('\n').map((s) => s.trim()).filter(Boolean), buildIemNote(doc)];
  return (
    <Sheet doc={doc} title={<h2>Monição</h2>}>
      <table class="rider-table monitors">
        <thead><tr class="cols"><th>AUX</th><th>Músico</th><th>MIC/D.I.</th><th>Obs.</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.aux}><td class="c">{r.aux}</td><td>{r.musician}</td><td class="c">{r.type}</td><td class="c">{r.obs}</td></tr>)}</tbody>
      </table>
      <div class="notes">
        <p>Notas:</p>
        <ol type="a">{notes.map((n) => <li>{n}</li>)}</ol>
      </div>
      {doc.texts.contact.trim() && (
        <div class="contact">
          <p>Em caso de dúvida ou outra questão, por favor contactar:</p>
          <p class="pre">{doc.texts.contact}</p>
        </div>
      )}
    </Sheet>
  );
}

function PlotSheet({ doc }: { doc: RiderDoc }) {
  return (
    <Sheet doc={doc} title={<h2>Stage Plot</h2>} orientation="landscape">
      <div class="plot-box"><PlotSvg doc={doc} mode="print" /></div>
    </Sheet>
  );
}

export function RiderPages({ doc }: { doc: RiderDoc }) {
  return (
    <div class="rider-pages">
      <RequirementsSheet doc={doc} />
      <ChannelsSheet doc={doc} />
      <MonitorsSheet doc={doc} />
      <PlotSheet doc={doc} />
    </div>
  );
}

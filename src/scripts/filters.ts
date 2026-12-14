// Client-side filtering for the wiki's challenge and puzzle tables.
// Each <form data-filters="tableId"> controls the rows of that table.
// Filter state is mirrored in the URL so filtered views can be shared.

function setup(form: HTMLFormElement) {
  const table = document.getElementById(form.dataset.filters!);
  if (!table) return;
  const rows = [...table.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  const count = form.querySelector<HTMLElement>('[data-count]');

  // Restore filters from the URL.
  const params = new URLSearchParams(location.search);
  for (const el of form.elements as unknown as HTMLInputElement[]) {
    if (!el.name || !params.has(el.name)) continue;
    if (el.type === 'checkbox') el.checked = params.get(el.name) === '1';
    else el.value = params.get(el.name)!;
  }

  const apply = () => {
    const data = new FormData(form);
    const q = String(data.get('q') ?? '').trim().toLowerCase();
    const season = String(data.get('season') ?? '');
    const type = String(data.get('type') ?? '');
    const format = String(data.get('format') ?? '');
    const ptype = String(data.get('ptype') ?? '');
    const flag = String(data.get('flag') ?? '');
    const puzzleOnly = data.get('puzzle') === '1';
    const playable = data.get('playable') === '1';
    let shown = 0;
    for (const r of rows) {
      const d = r.dataset;
      const ok =
        (!q || d.text!.includes(q)) &&
        (!season || d.season === season) &&
        (!type || d.type === type) &&
        (!format || d.format!.split(' ').some((f) => f.startsWith(format))) &&
        (!ptype || d.ptypes!.split(' ').includes(ptype)) &&
        (!flag || d.flags!.split(' ').includes(flag)) &&
        (!puzzleOnly || d.ptypes !== '') &&
        (!playable || d.playable === '1');
      r.hidden = !ok;
      if (ok) shown++;
    }
    if (count) count.textContent = `${shown} of ${rows.length} shown`;
    const out = new URLSearchParams();
    for (const [k, v] of data) if (v) out.set(k, String(v));
    const qs = out.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  };

  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(apply));
  apply();
}

document.querySelectorAll<HTMLFormElement>('form[data-filters]').forEach(setup);

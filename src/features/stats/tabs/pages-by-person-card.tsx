import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SelectButton } from 'primereact/selectbutton';
import { InputNumber } from 'primereact/inputnumber';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { ProgressSpinner } from 'primereact/progressspinner';
import { StatCard, statsParams, useStatsQuery } from '../charts';
import '../charts/stats-charts.css';

/** One row of GET /stats/pagesbyperson: each work once, with its first printing's pages. */
export interface PersonPages {
    id: number;
    name: string;
    alt_name: string | null;
    works: number;
    pages: number;
}

export interface PersonPagesRow extends PersonPages {
    average: number;
}

const ROLES = [
    { label: 'Kirjoittajat', value: 1, column: 'Kirjoittaja' },
    { label: 'Suomentajat', value: 2, column: 'Suomentaja' },
    { label: 'Toimittajat', value: 3, column: 'Toimittaja' },
];

const DEFAULT_MIN_WORKS = 5;

/** The people with at least minWorks works, with pages per work (rounded) added. */
export const pagesRows = (rows: PersonPages[], minWorks: number): PersonPagesRow[] =>
    rows.filter(r => r.works >= minWorks).map(r => ({ ...r, average: Math.round(r.pages / r.works) }));

const fmt = (n: number) => n.toLocaleString('fi-FI');

/** Pages in total and per work for authors, translators or editors; genre follows the tab (books only). */
export const PagesByPersonCard = ({ genre }: { genre?: string }) => {
    const [role, setRole] = useState(1);
    const [minWorks, setMinWorks] = useState(DEFAULT_MIN_WORKS);
    const data = useStatsQuery<PersonPages[]>(`stats/pagesbyperson${statsParams({ role, genre })}`);
    const rows = useMemo(() => pagesRows(data.data ?? [], minWorks), [data.data, minWorks]);
    const column = ROLES.find(r => r.value === role)!.column;

    return (
        <StatCard
            title="Sivumäärät henkilöittäin"
            subtitle={`Sivuja yhteensä ja teosta kohden. Kukin teos lasketaan kerran, ensimmäisen sivumäärällisen painoksen mukaan${role === 2 ? '; suomentajalle vain hänen suomentamansa painokset, joten useasti painettu suomennos lasketaan kerran' : ''}. Kokoomateokset ja teokset ilman sivumäärää jätetään pois.`}
            controls={<>
                <SelectButton aria-label="Rooli" value={role} options={ROLES} optionLabel="label" optionValue="value"
                    allowEmpty={false} onChange={(e) => setRole(e.value)} />
                <div className="flex align-items-center gap-2">
                    <label htmlFor="pages-min-works" className="text-sm">Vähintään teoksia:</label>
                    <InputNumber inputId="pages-min-works" value={minWorks} min={1} max={500} showButtons
                        onValueChange={(e) => setMinWorks(e.value ?? 1)} inputClassName="w-4rem" />
                </div>
                {data.data && <span className="text-sm text-600">{fmt(rows.length)} henkilöä</span>}
            </>}
        >
            {!data.data ? <div className="flex justify-content-center p-4"><ProgressSpinner /></div> : (
                <DataTable value={rows} stripedRows size="small" dataKey="id" sortField="pages" sortOrder={-1} scrollable
                    className="stats-frozen-table"
                    paginator rows={20} emptyMessage="Ei henkilöitä näillä ehdoilla.">
                    <Column header="#" body={(_r, opts) => opts.rowIndex + 1} style={{ width: '3rem' }} frozen />
                    {/* the name stays in view when a phone scrolls the numbers sideways */}
                    <Column field="name" header={column} sortable frozen
                        body={(p: PersonPagesRow) => <Link to={`/people/${p.id}`}>{p.alt_name || p.name}</Link>} />
                    <Column field="works" header="Teoksia" sortable align="right" alignHeader="right"
                        body={(p: PersonPagesRow) => fmt(p.works)} />
                    <Column field="pages" header="Sivuja yhteensä" sortable align="right" alignHeader="right"
                        body={(p: PersonPagesRow) => fmt(p.pages)} />
                    <Column field="average" header="Keskimäärin" sortable align="right" alignHeader="right"
                        body={(p: PersonPagesRow) => fmt(p.average)} />
                </DataTable>
            )}
        </StatCard>
    );
};

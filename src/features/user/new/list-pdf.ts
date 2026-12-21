import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

import fontUrl from "./fonts/NotoSans-pdf.ttf?url";
import { download, listColumns, OPINION_LABEL } from "./list-export";

type Row = Record<string, unknown>;

const euros = (v: number) => `${v.toLocaleString("fi-FI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** The list as table text: Finnish headings, prices in euros, opinions in words, empty for missing values. */
export const pdfTable = (list: string, rows: Row[]) => {
    // the page shows no condition on the wishlist
    const cols = listColumns(list).filter(([key]) => !(list === "wishlist" && key === "condition_name"));
    const cell = (key: string, v: unknown) => v === null || v === undefined ? ""
        : key === "best_price" ? euros(Number(v))
        : key === "opinion" ? OPINION_LABEL[String(v)] ?? ""
        : String(v);
    return { head: cols.map(([, heading]) => heading), body: rows.map(r => cols.map(([key]) => cell(key, r[key]))) };
};

// jsPDF's built-in fonts can't draw č, ł, ō or я (and one such letter garbles the whole cell), so the table is set in an embedded font
const FONT = "NotoSans";

/** A landscape A4 PDF of the list; font is the TTF as a binary string. */
export const listPdf = (list: string, rows: Row[], font: string): ArrayBuffer => {
    const doc = new jsPDF({ orientation: "l", unit: "pt", format: "a4", compress: true });
    doc.addFileToVFS("NotoSans-pdf.ttf", font);
    doc.addFont("NotoSans-pdf.ttf", FONT, "normal");
    const { head, body } = pdfTable(list, rows);
    // one weight only: the heading row stands out by the theme's indigo, not bold
    autoTable(doc, { head: [head], body, styles: { font: FONT, fontSize: 8 }, headStyles: { fontStyle: "normal", fillColor: [63, 81, 181] } });
    return doc.output("arraybuffer");
};

export const downloadListPdf = async (list: string, rows: Row[]) => {
    const bytes = new Uint8Array(await (await fetch(fontUrl)).arrayBuffer());
    let font = "";
    for (let i = 0; i < bytes.length; i += 0x8000) font += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    download(new Blob([listPdf(list, rows, font)], { type: "application/pdf" }), `${list}.pdf`);
};

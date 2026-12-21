import type { Catalog } from '../catalog';
import type { agent as source } from '../zh-CN/agent';

export const agent: Catalog<typeof source> = {
  assistantName: 'Koi-Assistent',
  turns: {
    filtersQuestion: 'Wo werden die Filter der Bestellliste gespeichert? Bleiben sie nach dem Neuladen erhalten?',
    filtersAnswer: `Alle Filter stehen in den Query-Parametern der URL. Beim Neuladen, beim Teilen eines Links und mit der Zurück-Schaltfläche des Browsers werden sie genau so wiederhergestellt.

### Unterstützte Parameter

- \`id\`: exakte Übereinstimmung mit der Bestellnummer
- \`customer\`: Kundenname enthält den Suchbegriff
- \`status\`: \`pending\` / \`paid\` / \`shipped\` / \`cancelled\`
- \`from\`, \`to\`: Zeitraum des Erstellungsdatums im Format \`YYYY-MM-DD\`
- \`page\`, \`pageSize\`: Paginierung; als Seitengröße sind nur 10 / 20 / 50 zulässig

\`\`\`text
/orders?customer=Hoffmann&status=paid&from=2026-10-01&page=2
\`\`\`

Das Filterformular selbst wird manuell abgeschickt: Erst ein Klick auf „Suchen“ oder die Eingabetaste schreibt die Filter in die URL. So wird nicht bei jedem Tastendruck eine Abfrage gesendet.`,
    csvQuestion:
      'Und wenn ich die Bestellungen als CSV exportiere – werden die Zeichen beim Öffnen in Excel dann falsch dargestellt?',
    csvAnswer: `Nein. Beim Export wird eine UTF-8-BOM geschrieben, sodass Excel die Zeichenkodierung beim Öffnen per Doppelklick erkennt.

Beim Import sind drei Dinge zu beachten:

1. Abgeglichen wird über die Bestellnummer (Upsert): Vorhandene Bestellungen werden aktualisiert, neue angelegt.
2. Fehlerhafte Zeilen werden übersprungen; nach dem Import meldet ein Toast, wie viele es waren.
3. Die Felder werden anhand der Kopfzeile erkannt, die Reihenfolge der Spalten spielt keine Rolle.

> Die exportierte Datei enthält eine BOM. Wählen Sie bei „Daten → Aus Text/CSV“ trotzdem UTF-8 aus, damit Excel die Kodierung nicht noch einmal raten muss.`,
  },
};

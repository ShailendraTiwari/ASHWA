/**
 * Zero-dependency Microsoft Excel (.xlsx) reader & writer for ASHWA records.
 * Produces valid OOXML workbooks (ZIP + inlineStr worksheet + styled header row)
 * that open cleanly in Excel, LibreOffice Calc, Google Sheets, and openpyxl.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Standard CRC-32 table for PKZIP entries
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createZip(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of files) {
    const nameBuf = Buffer.from(name, 'utf8');
    const rawBuf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
    const compBuf = zlib.deflateRawSync(rawBuf);
    const crc = crc32(rawBuf);

    // Local file header (30 bytes + name)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4); // version needed
    lh.writeUInt16LE(0, 6);  // flags
    lh.writeUInt16LE(8, 8);  // deflate
    lh.writeUInt16LE(0, 10); // mod time
    lh.writeUInt16LE(0x5421, 12); // mod date
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(compBuf.length, 18);
    lh.writeUInt32LE(rawBuf.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    localParts.push(lh, nameBuf, compBuf);

    // Central directory header (46 bytes + name)
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4); // version made by
    ch.writeUInt16LE(20, 6); // version needed
    ch.writeUInt16LE(0, 8);  // flags
    ch.writeUInt16LE(8, 10); // deflate
    ch.writeUInt16LE(0, 12);
    ch.writeUInt16LE(0x5421, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(compBuf.length, 20);
    ch.writeUInt32LE(rawBuf.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);

    centralParts.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + compBuf.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function readZipEntries(zipBuf) {
  const entries = new Map();
  // Locate End of Central Directory signature scanning from the back
  let eocdOffset = -1;
  for (let i = zipBuf.length - 22; i >= Math.max(0, zipBuf.length - 65558); i--) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('Invalid XLSX/ZIP archive');

  const count = zipBuf.readUInt16LE(eocdOffset + 10);
  let pos = zipBuf.readUInt32LE(eocdOffset + 16);

  for (let i = 0; i < count; i++) {
    if (zipBuf.readUInt32LE(pos) !== 0x02014b50) break;
    const method = zipBuf.readUInt16LE(pos + 10);
    const compSize = zipBuf.readUInt32LE(pos + 20);
    const nameLen = zipBuf.readUInt16LE(pos + 28);
    const extraLen = zipBuf.readUInt16LE(pos + 30);
    const commentLen = zipBuf.readUInt16LE(pos + 32);
    const localOffset = zipBuf.readUInt32LE(pos + 42);
    const name = zipBuf.slice(pos + 46, pos + 46 + nameLen).toString('utf8');

    const localNameLen = zipBuf.readUInt16LE(localOffset + 26);
    const localExtraLen = zipBuf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const compSlice = zipBuf.slice(dataStart, dataStart + compSize);

    let data;
    if (method === 0) {
      data = compSlice;
    } else if (method === 8) {
      data = zlib.inflateRawSync(compSlice);
    } else {
      throw new Error(`Unsupported ZIP compression method: ${method}`);
    }
    entries.set(name, data);
    pos += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

function xmlEscape(str) {
  return String(str ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xmlUnescape(str) {
  return String(str ?? '')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function safeSpreadsheetText(val) {
  const s = String(val ?? '');
  // Guard against spreadsheet formula injection when opened in Excel
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function colLetter(idx) {
  let s = '';
  let n = idx + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function colIndexFromRef(ref) {
  const letters = (ref || 'A').replace(/\d+/g, '');
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

const COLUMNS = [
  { key: 'uid', header: 'UID', width: 22 },
  { key: 'typeLabel', header: 'Type', width: 14 },
  { key: 'type', header: 'Type Code', width: 12 },
  { key: 'name', header: 'Name / Title', width: 26 },
  { key: 'subtitle', header: 'Subtitle / Experience', width: 24 },
  { key: 'category', header: 'Role / Category', width: 24 },
  { key: 'categorySub', header: 'Availability / Specs', width: 22 },
  { key: 'price', header: 'Price / Rate', width: 16 },
  { key: 'contact', header: 'Contact Phone', width: 18 },
  { key: 'contactSub', header: 'Email / Owner / Location', width: 24 },
  { key: 'details', header: 'Details & Skills', width: 42 },
  { key: 'date', header: 'Date / Year', width: 16 },
  { key: 'ref', header: 'Ref / Record ID', width: 22 }
];

function buildWorksheetXml(records, columns = COLUMNS) {
  const colDefs = columns.map(
    (c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.width || 18}" customWidth="1"/>`
  ).join('');

  const headerCells = columns.map((c, i) => {
    const ref = `${colLetter(i)}1`;
    return `<c r="${ref}" t="inlineStr" s="1"><is><t xml:space="preserve">${xmlEscape(c.header)}</t></is></c>`;
  }).join('');

  const dataRows = records
    .map((rec, rowIdx) => {
      const r = rowIdx + 2;
      const cells = columns.map((col, colIdx) => {
        const ref = `${colLetter(colIdx)}${r}`;
        const raw = safeSpreadsheetText(rec[col.key] ?? '');
        return `<c r="${ref}" t="inlineStr" s="2"><is><t xml:space="preserve">${xmlEscape(raw)}</t></is></c>`;
      }).join('');
      return `<row r="${r}">${cells}</row>`;
    })
    .join('');

  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<cols>${colDefs}</cols>` +
    `<sheetData>` +
    `<row r="1" ht="24" customHeight="1">${headerCells}</row>` +
    dataRows +
    `</sheetData>` +
    `</worksheet>`
  );
}

function buildWorkbookXml(sheetName = 'ASHWA Records') {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets><sheet name="${xmlEscape(sheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
    `</workbook>`
  );
}

const CONTENT_TYPES_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
  `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
  `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
  `</Types>`;

const RELS_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
  `</Relationships>`;

const WORKBOOK_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
  `<sheets><sheet name="ASHWA Records" sheetId="1" r:id="rId1"/></sheets>` +
  `</workbook>`;

const WORKBOOK_RELS_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
  `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
  `</Relationships>`;

const STYLES_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
  `<fonts count="2">` +
  `<font><sz val="10"/><color rgb="FF382410"/><name val="Calibri"/></font>` +
  `<font><b/><sz val="11"/><color rgb="FFFAF3E0"/><name val="Calibri"/></font>` +
  `</fonts>` +
  `<fills count="3">` +
  `<fill><patternFill patternType="none"/></fill>` +
  `<fill><patternFill patternType="gray125"/></fill>` +
  `<fill><patternFill patternType="solid"><fgColor rgb="FF382410"/></patternFill></fill>` +
  `</fills>` +
  `<borders count="2">` +
  `<border><left/><right/><top/><bottom/><diagonal/></border>` +
  `<border>` +
  `<left style="thin"><color rgb="FFD8C48C"/></left>` +
  `<right style="thin"><color rgb="FFD8C48C"/></right>` +
  `<top style="thin"><color rgb="FFD8C48C"/></top>` +
  `<bottom style="thin"><color rgb="FFD8C48C"/></bottom>` +
  `<diagonal/>` +
  `</border>` +
  `</borders>` +
  `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="3">` +
  `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
  `<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
  `<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>` +
  `</cellXfs>` +
  `</styleSheet>`;

function writeSheetToXlsx(filePath, sheetName, columns, records) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const zipBuf = createZip([
    { name: '[Content_Types].xml', data: CONTENT_TYPES_XML },
    { name: '_rels/.rels', data: RELS_XML },
    { name: 'xl/workbook.xml', data: buildWorkbookXml(sheetName) },
    { name: 'xl/_rels/workbook.xml.rels', data: WORKBOOK_RELS_XML },
    { name: 'xl/styles.xml', data: STYLES_XML },
    { name: 'xl/worksheets/sheet1.xml', data: buildWorksheetXml(records, columns) }
  ]);
  const tmpPath = filePath + '.tmp';
  fs.writeFileSync(tmpPath, zipBuf);
  fs.renameSync(tmpPath, filePath);
}

function writeRecordsToXlsx(filePath, records) {
  writeSheetToXlsx(filePath, 'ASHWA Records', COLUMNS, records);
}

function readSheetFromXlsx(filePath, columns = COLUMNS) {
  if (!fs.existsSync(filePath)) return [];
  const zipBuf = fs.readFileSync(filePath);
  const entries = readZipEntries(zipBuf);
  const sheetXmlBuf = entries.get('xl/worksheets/sheet1.xml');
  if (!sheetXmlBuf) return [];
  const xml = sheetXmlBuf.toString('utf8');

  // Optional sharedStrings support if someone opens & re-saves the file in Microsoft Excel
  const sharedStrings = [];
  const ssBuf = entries.get('xl/sharedStrings.xml');
  if (ssBuf) {
    const ssXml = ssBuf.toString('utf8');
    const siMatches = ssXml.match(/<si\b[\s\S]*?<\/si>/g) || [];
    for (const si of siMatches) {
      const texts = [...si.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => xmlUnescape(m[1]));
      sharedStrings.push(texts.join(''));
    }
  }

  const rowMatches = xml.match(/<row\b[\s\S]*?<\/row>/g) || [];
  const records = [];

  for (const rowXml of rowMatches) {
    const rowNumMatch = rowXml.match(/r="(\d+)"/);
    const rowNum = rowNumMatch ? Number(rowNumMatch[1]) : 0;
    if (rowNum <= 1) continue; // skip header row

    const rec = {};
    const cellMatches = rowXml.match(/<c\b[\s\S]*?<\/c>/g) || [];
    for (const cellXml of cellMatches) {
      const refMatch = cellXml.match(/r="([A-Z]+\d+)"/);
      if (!refMatch) continue;
      const colIdx = colIndexFromRef(refMatch[1]);
      const col = columns[colIdx];
      if (!col) continue;

      const typeMatch = cellXml.match(/t="([^"]+)"/);
      const cellType = typeMatch ? typeMatch[1] : '';
      let value = '';

      if (cellType === 'inlineStr') {
        const tMatches = [...cellXml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)];
        value = tMatches.map((m) => xmlUnescape(m[1])).join('');
      } else if (cellType === 's') {
        const vMatch = cellXml.match(/<v>([\s\S]*?)<\/v>/);
        const idx = vMatch ? Number(vMatch[1]) : -1;
        value = sharedStrings[idx] ?? '';
      } else {
        const vMatch = cellXml.match(/<v>([\s\S]*?)<\/v>/);
        value = vMatch ? xmlUnescape(vMatch[1]) : '';
      }

      if (value.startsWith("'") && /^'[=+\-@\t\r]/.test(value)) {
        value = value.slice(1);
      }
      rec[col.key] = value;
    }

    if (Object.values(rec).some((v) => String(v || '').trim() !== '')) {
      records.push(rec);
    }
  }

  return records;
}

function readRecordsFromXlsx(filePath) {
  return readSheetFromXlsx(filePath, COLUMNS).filter((rec) => rec.uid || rec.name);
}

module.exports = {
  COLUMNS,
  writeSheetToXlsx,
  readSheetFromXlsx,
  writeRecordsToXlsx,
  readRecordsFromXlsx
};

import 'regenerator-runtime/runtime';

import { PassThrough } from 'node:stream';
import { expect } from 'chai';
// The package root, so the types come from index.d.ts (package.json "types").
import ExcelJS from '../..';

describe('typescript', () => {
  it('can create and buffer xlsx', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('blort');
    ws.getCell('A1').value = 7;
    const buffer = await wb.xlsx.writeBuffer({
      useStyles: true,
      useSharedStrings: true,
    });

    const wb2 = new ExcelJS.Workbook();
    await wb2.xlsx.load(buffer);
    const ws2 = wb2.getWorksheet('blort')!;
    expect(ws2.getCell('A1').value).to.equal(7);
  });
  it('can create and stream xlsx', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('blort');
    ws.getCell('A1').value = 7;

    // Stream the workbook through a PassThrough and read it back.
    // (xlsx.createInputStream() was removed in 4.0 in favour of xlsx.read().)
    const stream = new PassThrough();
    const wb2 = new ExcelJS.Workbook();
    const reading = wb2.xlsx.read(stream);
    await wb.xlsx.write(stream);
    stream.end();
    await reading;

    const ws2 = wb2.getWorksheet('blort')!;
    expect(ws2.getCell('A1').value).to.equal(7);
  });
});

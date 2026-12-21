/**
 * Copyright (c) 2014-2019 Guyon Roche
 * LICENCE: MIT - please refer to LICENSE file included with this module
 * or https://github.com/exceljs/exceljs/blob/master/LICENSE
 */

// archiver 8 is ESM-only (loaded through require(), unflagged since Node
// 22.12) and fast-csv 6 needs Node 22+.
if (parseInt(process.versions.node.split('.')[0], 10) < 22) {
  throw new Error('This build of exceljs needs Node.js 22.12 or later.');
}

module.exports = require('./lib/exceljs.nodejs.js');

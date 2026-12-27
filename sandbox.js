/* ==========================================================================
   StudySandbox — Pure-JS In-Browser Engines for SQLite, Jinja2, and Flask
   Zero dependencies, zero fetch(), zero backend — works from file:// & http.
   ========================================================================== */

(function () {
  'use strict';

  function escapeHtml(raw) {
    return String(raw === null || raw === undefined ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ========================================================================
     1. IN-MEMORY SQLITE ENGINE
     Supports CREATE/DROP/ALTER TABLE, INSERT, SELECT (DISTINCT, JOIN, LEFT JOIN,
     WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, aliases, COUNT/SUM/AVG/MIN/MAX,
     COALESCE, ROUND, UPPER, LOWER, LENGTH, strftime), UPDATE, DELETE, PRAGMA,
     BEGIN/COMMIT/ROLLBACK, and ? parameter binding.
     ======================================================================== */

  function splitSqlStatements(sql) {
    var stmts = [];
    var cur = '';
    var inSingle = false;
    var inDouble = false;
    var inLineComment = false;
    var inBlockComment = false;

    for (var i = 0; i < sql.length; i++) {
      var ch = sql[i];
      var next = sql[i + 1] || '';

      if (inLineComment) {
        if (ch === '\n') {
          inLineComment = false;
          cur += '\n';
        }
        continue;
      }
      if (inBlockComment) {
        if (ch === '*' && next === '/') {
          inBlockComment = false;
          i++;
        }
        continue;
      }
      if (!inSingle && !inDouble) {
        if (ch === '-' && next === '-') {
          inLineComment = true;
          i++;
          continue;
        }
        if (ch === '/' && next === '*') {
          inBlockComment = true;
          i++;
          continue;
        }
      }

      if (ch === "'" && !inDouble) {
        if (inSingle && next === "'") {
          cur += "''";
          i++;
          continue;
        }
        inSingle = !inSingle;
        cur += ch;
        continue;
      }
      if (ch === '"' && !inSingle) {
        inDouble = !inDouble;
        cur += ch;
        continue;
      }
      if (ch === ';' && !inSingle && !inDouble) {
        if (cur.trim()) {
          stmts.push(cur.trim());
        }
        cur = '';
        continue;
      }
      cur += ch;
    }
    if (cur.trim()) {
      stmts.push(cur.trim());
    }
    return stmts;
  }

  function splitTopLevelCommas(str) {
    var parts = [];
    var cur = '';
    var depth = 0;
    var inSingle = false;
    var inDouble = false;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      var next = str[i + 1] || '';
      if (ch === "'" && !inDouble) {
        if (inSingle && next === "'") {
          cur += "''";
          i++;
          continue;
        }
        inSingle = !inSingle;
        cur += ch;
        continue;
      }
      if (ch === '"' && !inSingle) {
        inDouble = !inDouble;
        cur += ch;
        continue;
      }
      if (!inSingle && !inDouble) {
        if (ch === '(' || ch === '[' || ch === '{') depth++;
        else if (ch === ')' || ch === ']' || ch === '}') depth--;
        else if (ch === ',' && depth === 0) {
          parts.push(cur.trim());
          cur = '';
          continue;
        }
      }
      cur += ch;
    }
    if (cur.trim()) {
      parts.push(cur.trim());
    }
    return parts;
  }

  function tokenizeExpr(str) {
    var tokens = [];
    var i = 0;
    while (i < str.length) {
      var ch = str[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if (ch === "'") {
        var s = '';
        i++;
        while (i < str.length) {
          if (str[i] === "'" && str[i + 1] === "'") {
            s += "'";
            i += 2;
          } else if (str[i] === "'") {
            i++;
            break;
          } else {
            s += str[i++];
          }
        }
        tokens.push({ type: 'STR', val: s });
        continue;
      }
      if (ch === '"') {
        var d = '';
        i++;
        while (i < str.length && str[i] !== '"') {
          d += str[i++];
        }
        i++;
        tokens.push({ type: 'ID', val: d });
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(str[i + 1] || ''))) {
        var num = '';
        while (i < str.length && /[0-9.]/.test(str[i])) {
          num += str[i++];
        }
        tokens.push({ type: 'NUM', val: Number(num) });
        continue;
      }
      var two = str.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '!=' || two === '<>' || two === '||') {
        tokens.push({ type: 'OP', val: two });
        i += 2;
        continue;
      }
      if ('=<>+-*/(),?'.indexOf(ch) !== -1) {
        tokens.push({ type: ch === '?' ? 'PARAM' : 'OP', val: ch });
        i++;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var id = '';
        while (i < str.length && /[A-Za-z0-9_.*]/.test(str[i])) {
          if (str[i] === '*' && id[id.length - 1] !== '.') break;
          id += str[i++];
        }
        tokens.push({ type: 'ID', val: id });
        continue;
      }
      i++;
    }
    return tokens;
  }

  function applyStrftime(fmt, val) {
    if (val === null || val === undefined) return null;
    var s = String(val).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (!m) return null;
    var year = m[1], month = m[2], day = m[3];
    var hour = m[4] || '00', minute = m[5] || '00', second = m[6] || '00';
    return String(fmt)
      .replace(/%Y/g, year)
      .replace(/%m/g, month)
      .replace(/%d/g, day)
      .replace(/%H/g, hour)
      .replace(/%M/g, minute)
      .replace(/%S/g, second);
  }

  function sqlLikeMatch(val, pattern) {
    if (val === null || val === undefined || pattern === null || pattern === undefined) return false;
    var escaped = String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var regexStr = '^' + escaped.replace(/%/g, '.*').replace(/_/g, '.') + '$';
    return new RegExp(regexStr, 'i').test(String(val));
  }

  function resolveIdentifier(name, row) {
    if (!row) return null;
    if (Object.prototype.hasOwnProperty.call(row, name)) return row[name];
    var lower = name.toLowerCase();
    var keys = Object.keys(row);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === lower) return row[keys[i]];
    }
    if (name.indexOf('.') !== -1) {
      var shortName = name.split('.').pop().toLowerCase();
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j].toLowerCase();
        if (k === shortName || k.endsWith('.' + shortName)) return row[keys[j]];
      }
    } else {
      for (var m = 0; m < keys.length; m++) {
        if (keys[m].toLowerCase().endsWith('.' + lower)) return row[keys[m]];
      }
    }
    return null;
  }

  function evalSqlExpr(exprStr, row, groupRows, paramsState) {
    var tokens = tokenizeExpr(exprStr);
    var pos = 0;

    function peek(offset) {
      return tokens[pos + (offset || 0)] || null;
    }
    function consume() {
      return tokens[pos++];
    }
    function isKw(tok, word) {
      return tok && tok.type === 'ID' && tok.val.toUpperCase() === word;
    }

    function parseOr() {
      var left = parseAnd();
      while (isKw(peek(), 'OR')) {
        consume();
        var right = parseAnd();
        left = Boolean(left) || Boolean(right);
      }
      return left;
    }

    function parseAnd() {
      var left = parseNot();
      while (isKw(peek(), 'AND')) {
        consume();
        var right = parseNot();
        left = Boolean(left) && Boolean(right);
      }
      return left;
    }

    function parseNot() {
      if (isKw(peek(), 'NOT')) {
        consume();
        return !parseNot();
      }
      return parseCompare();
    }

    function parseCompare() {
      var left = parseAdd();
      var tok = peek();
      if (!tok) return left;

      if (isKw(tok, 'IS')) {
        consume();
        var neg = false;
        if (isKw(peek(), 'NOT')) {
          consume();
          neg = true;
        }
        if (isKw(peek(), 'NULL')) {
          consume();
          var isNull = left === null || left === undefined;
          return neg ? !isNull : isNull;
        }
      }

      var negateOp = false;
      if (isKw(tok, 'NOT')) {
        var nextTok = peek(1);
        if (isKw(nextTok, 'IN') || isKw(nextTok, 'LIKE') || isKw(nextTok, 'BETWEEN')) {
          consume();
          negateOp = true;
          tok = peek();
        }
      }

      if (isKw(tok, 'LIKE')) {
        consume();
        var pat = parseAdd();
        var matched = sqlLikeMatch(left, pat);
        return negateOp ? !matched : matched;
      }

      if (isKw(tok, 'BETWEEN')) {
        consume();
        var low = parseAdd();
        if (isKw(peek(), 'AND')) consume();
        var high = parseAdd();
        var between = left !== null && left >= low && left <= high;
        return negateOp ? !between : between;
      }

      if (isKw(tok, 'IN')) {
        consume();
        var list = [];
        if (peek() && peek().val === '(') {
          consume();
          while (peek() && peek().val !== ')') {
            list.push(parseOr());
            if (peek() && peek().val === ',') consume();
          }
          if (peek() && peek().val === ')') consume();
        }
        var found = list.some(function (v) {
          return v == left;
        });
        return negateOp ? !found : found;
      }

      if (tok.type === 'OP' && ['=', '!=', '<>', '<', '<=', '>', '>='].indexOf(tok.val) !== -1) {
        consume();
        var right = parseAdd();
        if (left === null || left === undefined || right === null || right === undefined) return false;
        var a = (typeof left === 'number' || typeof right === 'number') && !isNaN(Number(left)) && !isNaN(Number(right))
          ? Number(left) : left;
        var b = (typeof left === 'number' || typeof right === 'number') && !isNaN(Number(left)) && !isNaN(Number(right))
          ? Number(right) : right;
        if (tok.val === '=') return a == b;
        if (tok.val === '!=' || tok.val === '<>') return a != b;
        if (tok.val === '<') return a < b;
        if (tok.val === '<=') return a <= b;
        if (tok.val === '>') return a > b;
        if (tok.val === '>=') return a >= b;
      }

      return left;
    }

    function parseAdd() {
      var left = parseMul();
      while (peek() && peek().type === 'OP' && (peek().val === '+' || peek().val === '-' || peek().val === '||')) {
        var op = consume().val;
        var right = parseMul();
        if (op === '||') left = String(left === null ? '' : left) + String(right === null ? '' : right);
        else if (op === '+') left = (left === null || right === null) ? null : Number(left) + Number(right);
        else left = (left === null || right === null) ? null : Number(left) - Number(right);
      }
      return left;
    }

    function parseMul() {
      var left = parseUnary();
      while (peek() && peek().type === 'OP' && (peek().val === '*' || peek().val === '/')) {
        var op = consume().val;
        var right = parseUnary();
        if (left === null || right === null) left = null;
        else if (op === '*') left = Number(left) * Number(right);
        else left = Number(right) === 0 ? null : Number(left) / Number(right);
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && peek().val === '-') {
        consume();
        var v = parsePrimary();
        return v === null ? null : -Number(v);
      }
      return parsePrimary();
    }

    function parsePrimary() {
      var tok = peek();
      if (!tok) return null;

      if (tok.type === 'NUM' || tok.type === 'STR') {
        consume();
        return tok.val;
      }
      if (tok.type === 'PARAM') {
        consume();
        if (paramsState && paramsState.index < paramsState.values.length) {
          return paramsState.values[paramsState.index++];
        }
        return null;
      }
      if (tok.type === 'OP' && tok.val === '(') {
        consume();
        var inner = parseOr();
        if (peek() && peek().val === ')') consume();
        return inner;
      }
      if (tok.type === 'ID') {
        var upper = tok.val.toUpperCase();
        if (upper === 'NULL') { consume(); return null; }
        if (upper === 'TRUE') { consume(); return 1; }
        if (upper === 'FALSE') { consume(); return 0; }
        if (upper === 'CURRENT_TIMESTAMP') { consume(); return '2026-03-05 15:00:00'; }
        if (upper === 'CASE') {
          consume(); // CASE
          var matchedVal = null;
          var hasMatch = false;
          while (peek() && !isKw(peek(), 'END')) {
            if (isKw(peek(), 'WHEN')) {
              consume();
              var condVal = parseOr();
              if (isKw(peek(), 'THEN')) consume();
              var thenVal = parseOr();
              if (!hasMatch && Boolean(condVal)) {
                matchedVal = thenVal;
                hasMatch = true;
              }
            } else if (isKw(peek(), 'ELSE')) {
              consume();
              var elseVal = parseOr();
              if (!hasMatch) {
                matchedVal = elseVal;
                hasMatch = true;
              }
            } else {
              consume();
            }
          }
          if (isKw(peek(), 'END')) consume();
          return matchedVal;
        }

        // Function call
        if (peek(1) && peek(1).val === '(') {
          var fnName = consume().val.toUpperCase();
          consume(); // '('
          var argStart = pos;
          var depth = 1;
          var argTokenLists = [];
          var currentList = [];
          while (pos < tokens.length && depth > 0) {
            var t = consume();
            if (t.val === '(') {
              depth++;
              currentList.push(t);
            } else if (t.val === ')') {
              depth--;
              if (depth > 0) currentList.push(t);
            } else if (t.val === ',' && depth === 1) {
              argTokenLists.push(currentList);
              currentList = [];
            } else {
              currentList.push(t);
            }
          }
          if (currentList.length) argTokenLists.push(currentList);
          void argStart;

          var argStrings = argTokenLists.map(function (list) {
            return list.map(function (tk) {
              return tk.type === 'STR' ? "'" + tk.val.replace(/'/g, "''") + "'" : String(tk.val);
            }).join(' ');
          });

          // Aggregate functions
          if (['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].indexOf(fnName) !== -1) {
            var rows = groupRows || (row ? [row] : []);
            var rawArg = (argStrings[0] || '').trim();
            if (fnName === 'COUNT') {
              if (rawArg === '*') return rows.length;
              var isDist = /^DISTINCT\s+/i.test(rawArg);
              var cleanArg = isDist ? rawArg.replace(/^DISTINCT\s+/i, '') : rawArg;
              var vals = rows.map(function (r) { return evalSqlExpr(cleanArg, r, null, null); })
                .filter(function (v) { return v !== null && v !== undefined; });
              if (isDist) {
                var seen = {};
                vals = vals.filter(function (v) {
                  var k = String(v);
                  if (seen[k]) return false;
                  seen[k] = true;
                  return true;
                });
              }
              return vals.length;
            }
            var aggVals = rows.map(function (r) { return evalSqlExpr(rawArg, r, null, null); })
              .filter(function (v) { return v !== null && v !== undefined; });
            if (aggVals.length === 0) return null;
            if (fnName === 'SUM') {
              return aggVals.reduce(function (acc, v) { return acc + Number(v); }, 0);
            }
            if (fnName === 'AVG') {
              var total = aggVals.reduce(function (acc, v) { return acc + Number(v); }, 0);
              return Math.round((total / aggVals.length) * 10000) / 10000;
            }
            if (fnName === 'MIN') {
              return aggVals.reduce(function (a, b) { return a < b ? a : b; });
            }
            if (fnName === 'MAX') {
              return aggVals.reduce(function (a, b) { return a > b ? a : b; });
            }
          }

          var evalArgs = argStrings.map(function (a) { return evalSqlExpr(a, row, groupRows, paramsState); });
          if (fnName === 'COALESCE' || fnName === 'IFNULL') {
            for (var c = 0; c < evalArgs.length; c++) {
              if (evalArgs[c] !== null && evalArgs[c] !== undefined) return evalArgs[c];
            }
            return null;
          }
          if (fnName === 'ROUND') {
            if (evalArgs[0] === null || evalArgs[0] === undefined) return null;
            var dec = evalArgs.length > 1 ? Number(evalArgs[1]) : 0;
            var factor = Math.pow(10, dec);
            return Math.round(Number(evalArgs[0]) * factor) / factor;
          }
          if (fnName === 'UPPER') return evalArgs[0] === null ? null : String(evalArgs[0]).toUpperCase();
          if (fnName === 'LOWER') return evalArgs[0] === null ? null : String(evalArgs[0]).toLowerCase();
          if (fnName === 'LENGTH') return evalArgs[0] === null ? null : String(evalArgs[0]).length;
          if (fnName === 'ABS') return evalArgs[0] === null ? null : Math.abs(Number(evalArgs[0]));
          if (fnName === 'STRFTIME') return applyStrftime(evalArgs[0], evalArgs[1]);
          return null;
        }

        consume();
        return resolveIdentifier(tok.val, row);
      }

      consume();
      return null;
    }

    return parseOr();
  }

  function hasAggregateCall(str) {
    return /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(str);
  }

  function createSqliteEngine() {
    var tables = {};
    var foreignKeysEnabled = false;
    var txSnapshot = null;

    function cloneTables(obj) {
      return JSON.parse(JSON.stringify(obj));
    }

    function findTable(name) {
      var lower = name.replace(/["`]/g, '').toLowerCase();
      var keys = Object.keys(tables);
      for (var i = 0; i < keys.length; i++) {
        if (keys[i].toLowerCase() === lower) return tables[keys[i]];
      }
      return null;
    }

    function validateRowConstraints(tbl, row, ignoreIndex) {
      for (var i = 0; i < tbl.columns.length; i++) {
        var col = tbl.columns[i];
        var val = row[col.name];
        if (col.notNull && (val === null || val === undefined)) {
          throw new Error('NOT NULL constraint failed: ' + tbl.name + '.' + col.name);
        }
        if ((col.unique || col.primaryKey) && val !== null && val !== undefined) {
          for (var r = 0; r < tbl.rows.length; r++) {
            if (r === ignoreIndex) continue;
            if (tbl.rows[r][col.name] === val) {
              throw new Error('UNIQUE constraint failed: ' + tbl.name + '.' + col.name);
            }
          }
        }
        if (col.checkExpr) {
          if (!evalSqlExpr(col.checkExpr, row, null, null)) {
            throw new Error('CHECK constraint failed: ' + col.checkExpr);
          }
        }
      }
      if (foreignKeysEnabled && tbl.foreignKeys && tbl.foreignKeys.length) {
        for (var fkIdx = 0; fkIdx < tbl.foreignKeys.length; fkIdx++) {
          var fk = tbl.foreignKeys[fkIdx];
          var fkVal = row[fk.column];
          if (fkVal === null || fkVal === undefined) continue;
          var refTbl = findTable(fk.refTable);
          if (!refTbl) throw new Error('FOREIGN KEY constraint failed: missing table ' + fk.refTable);
          var exists = refTbl.rows.some(function (rr) { return rr[fk.refColumn] == fkVal; });
          if (!exists) {
            throw new Error('FOREIGN KEY constraint failed: ' + tbl.name + '.' + fk.column + ' -> ' + fk.refTable + '.' + fk.refColumn);
          }
        }
      }
    }

    function executeOne(stmt, params) {
      var trimmed = stmt.trim();
      var upper = trimmed.toUpperCase();
      var paramsState = { values: Array.isArray(params) ? params : [], index: 0 };

      if (/^PRAGMA\s+FOREIGN_KEYS/i.test(trimmed)) {
        foreignKeysEnabled = /=\s*(ON|1|TRUE)/i.test(trimmed);
        return { type: 'pragma', message: 'PRAGMA foreign_keys = ' + (foreignKeysEnabled ? 'ON' : 'OFF') };
      }
      var tiMatch = trimmed.match(/^PRAGMA\s+TABLE_INFO\s*\(\s*["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\)/i);
      if (tiMatch) {
        var tiTbl = findTable(tiMatch[1]);
        var tiRows = tiTbl ? tiTbl.columns.map(function (c, idx) {
          return { cid: idx, name: c.name, type: c.type, notnull: c.notNull ? 1 : 0, dflt_value: c.defaultVal, pk: c.primaryKey ? 1 : 0 };
        }) : [];
        return { type: 'select', columns: ['cid', 'name', 'type', 'notnull', 'dflt_value', 'pk'], rows: tiRows };
      }
      if (/^BEGIN(\s+TRANSACTION)?$/i.test(trimmed)) {
        txSnapshot = cloneTables(tables);
        return { type: 'tx', message: 'Transaction started.' };
      }
      if (/^COMMIT$/i.test(trimmed)) {
        txSnapshot = null;
        return { type: 'tx', message: 'Transaction committed.' };
      }
      if (/^ROLLBACK$/i.test(trimmed)) {
        if (txSnapshot) {
          tables = txSnapshot;
          txSnapshot = null;
        }
        return { type: 'tx', message: 'Transaction rolled back.' };
      }

      // DROP TABLE
      var dropMatch = trimmed.match(/^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?$/i);
      if (dropMatch) {
        var existingDrop = findTable(dropMatch[1]);
        if (existingDrop) {
          delete tables[existingDrop.name];
        } else if (!/IF\s+EXISTS/i.test(trimmed)) {
          throw new Error('no such table: ' + dropMatch[1]);
        }
        return { type: 'ddl', message: 'Dropped table ' + dropMatch[1] + '.' };
      }

      // ALTER TABLE
      var alterAdd = trimmed.match(/^ALTER\s+TABLE\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s+ADD\s+(?:COLUMN\s+)?(.+)$/i);
      if (alterAdd) {
        var altTbl = findTable(alterAdd[1]);
        if (!altTbl) throw new Error('no such table: ' + alterAdd[1]);
        var colDef = alterAdd[2].trim();
        var colParts = colDef.split(/\s+/);
        var newColName = colParts[0].replace(/["`]/g, '');
        var defMatch = colDef.match(/\bDEFAULT\s+('(?:''|[^'])*'|-?\d+(?:\.\d+)?|NULL)/i);
        var defVal = null;
        if (defMatch) {
          defVal = evalSqlExpr(defMatch[1], {}, null, null);
        }
        altTbl.columns.push({
          name: newColName,
          type: (colParts[1] || 'TEXT').toUpperCase(),
          primaryKey: false,
          autoIncrement: false,
          notNull: /\bNOT\s+NULL\b/i.test(colDef),
          unique: /\bUNIQUE\b/i.test(colDef),
          defaultVal: defVal,
          checkExpr: null
        });
        altTbl.rows.forEach(function (r) { r[newColName] = defVal; });
        return { type: 'ddl', message: 'Added column ' + newColName + ' to ' + altTbl.name + '.' };
      }

      var alterRename = trimmed.match(/^ALTER\s+TABLE\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s+RENAME\s+TO\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?$/i);
      if (alterRename) {
        var oldTbl = findTable(alterRename[1]);
        if (!oldTbl) throw new Error('no such table: ' + alterRename[1]);
        delete tables[oldTbl.name];
        oldTbl.name = alterRename[2];
        tables[oldTbl.name] = oldTbl;
        return { type: 'ddl', message: 'Renamed table to ' + oldTbl.name + '.' };
      }

      // CREATE TABLE
      var createMatch = trimmed.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\(([\s\S]+)\)$/i);
      if (createMatch) {
        var tName = createMatch[1];
        if (findTable(tName)) {
          if (/IF\s+NOT\s+EXISTS/i.test(trimmed)) {
            return { type: 'ddl', message: 'Table ' + tName + ' already exists.' };
          }
          throw new Error('table ' + tName + ' already exists');
        }
        var defs = splitTopLevelCommas(createMatch[2]);
        var columns = [];
        var foreignKeys = [];

        defs.forEach(function (d) {
          var fkMatch = d.match(/^FOREIGN\s+KEY\s*\(\s*["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\)\s*REFERENCES\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\(\s*["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\)/i);
          if (fkMatch) {
            foreignKeys.push({ column: fkMatch[1], refTable: fkMatch[2], refColumn: fkMatch[3] });
            return;
          }
          if (/^(PRIMARY\s+KEY|UNIQUE|CHECK|CONSTRAINT)\b/i.test(d)) {
            return;
          }
          var m = d.match(/^["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*([A-Za-z]+)?([\s\S]*)$/);
          if (!m) return;
          var rest = m[3] || '';
          var defM = rest.match(/\bDEFAULT\s+('(?:''|[^'])*'|-?\d+(?:\.\d+)?|CURRENT_TIMESTAMP|NULL)/i);
          var defaultVal = null;
          if (defM) {
            if (/^CURRENT_TIMESTAMP$/i.test(defM[1])) defaultVal = '2026-03-15 10:00:00';
            else defaultVal = evalSqlExpr(defM[1], {}, null, null);
          }
          var checkM = rest.match(/\bCHECK\s*\(([^)]+)\)/i);
          var inlineFk = rest.match(/\bREFERENCES\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\(\s*["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*\)/i);
          if (inlineFk) {
            foreignKeys.push({ column: m[1], refTable: inlineFk[1], refColumn: inlineFk[2] });
          }
          columns.push({
            name: m[1],
            type: (m[2] || 'TEXT').toUpperCase(),
            primaryKey: /\bPRIMARY\s+KEY\b/i.test(rest),
            autoIncrement: /\bPRIMARY\s+KEY\b/i.test(rest) && /^INT/i.test(m[2] || ''),
            notNull: /\bNOT\s+NULL\b/i.test(rest),
            unique: /\bUNIQUE\b/i.test(rest),
            defaultVal: defaultVal,
            checkExpr: checkM ? checkM[1].trim() : null
          });
        });

        tables[tName] = { name: tName, columns: columns, foreignKeys: foreignKeys, rows: [], nextId: 1 };
        return { type: 'ddl', message: 'Created table ' + tName + ' (' + columns.length + ' columns).' };
      }

      // INSERT INTO
      var insertMatch = trimmed.match(/^INSERT\s+(?:OR\s+IGNORE\s+)?INTO\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s*(?:\(([^)]+)\))?\s*VALUES\s*([\s\S]+)$/i);
      if (insertMatch) {
        var insTbl = findTable(insertMatch[1]);
        if (!insTbl) throw new Error('no such table: ' + insertMatch[1]);
        var isOrIgnore = /^INSERT\s+OR\s+IGNORE/i.test(trimmed);
        var colNames = insertMatch[2]
          ? splitTopLevelCommas(insertMatch[2]).map(function (c) { return c.replace(/["`]/g, '').trim(); })
          : insTbl.columns.map(function (c) { return c.name; });

        var tuplesStr = insertMatch[3].trim();
        var tuples = [];
        var depth = 0, inS = false, curT = '';
        for (var ti = 0; ti < tuplesStr.length; ti++) {
          var tc = tuplesStr[ti];
          if (tc === "'") {
            if (inS && tuplesStr[ti + 1] === "'") { curT += "''"; ti++; continue; }
            inS = !inS;
            curT += tc;
            continue;
          }
          if (!inS) {
            if (tc === '(') {
              if (depth === 0) { depth = 1; curT = ''; continue; }
              depth++;
            } else if (tc === ')') {
              depth--;
              if (depth === 0) { tuples.push(curT); curT = ''; continue; }
            }
          }
          if (depth > 0) curT += tc;
        }

        var inserted = 0;
        tuples.forEach(function (tStr) {
          var vals = splitTopLevelCommas(tStr).map(function (v) {
            return evalSqlExpr(v, {}, null, paramsState);
          });
          var row = {};
          insTbl.columns.forEach(function (c) { row[c.name] = c.defaultVal; });
          colNames.forEach(function (cName, idx) {
            var matchCol = insTbl.columns.find(function (c) { return c.name.toLowerCase() === cName.toLowerCase(); });
            if (!matchCol) throw new Error('table ' + insTbl.name + ' has no column named ' + cName);
            row[matchCol.name] = vals[idx] !== undefined ? vals[idx] : null;
          });
          insTbl.columns.forEach(function (c) {
            if (c.autoIncrement) {
              if (row[c.name] === null || row[c.name] === undefined) {
                row[c.name] = insTbl.nextId++;
              } else if (Number(row[c.name]) >= insTbl.nextId) {
                insTbl.nextId = Number(row[c.name]) + 1;
              }
            }
          });
          try {
            validateRowConstraints(insTbl, row, -1);
            insTbl.rows.push(row);
            inserted++;
          } catch (err) {
            if (!isOrIgnore) throw err;
          }
        });
        return { type: 'dml', affected: inserted, message: 'Inserted ' + inserted + ' row' + (inserted === 1 ? '' : 's') + ' into ' + insTbl.name + '.' };
      }

      // UPDATE
      var updateMatch = trimmed.match(/^UPDATE\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+([\s\S]+))?$/i);
      if (updateMatch) {
        var updTbl = findTable(updateMatch[1]);
        if (!updTbl) throw new Error('no such table: ' + updateMatch[1]);
        var assignments = splitTopLevelCommas(updateMatch[2]).map(function (part) {
          var eqIdx = part.indexOf('=');
          return { col: part.slice(0, eqIdx).replace(/["`]/g, '').trim(), expr: part.slice(eqIdx + 1).trim() };
        });
        var whereExpr = updateMatch[3] ? updateMatch[3].trim() : null;
        var updated = 0;

        // Bind set params and where params cleanly per row
        var setParamStart = paramsState.index;
        for (var ui = 0; ui < updTbl.rows.length; ui++) {
          var rowCopy = Object.assign({}, updTbl.rows[ui]);
          var rowParams = { values: paramsState.values, index: setParamStart };
          var newVals = assignments.map(function (a) {
            return { col: a.col, val: evalSqlExpr(a.expr, rowCopy, null, rowParams) };
          });
          var matches = !whereExpr || Boolean(evalSqlExpr(whereExpr, rowCopy, null, rowParams));
          if (matches) {
            newVals.forEach(function (nv) {
              var colObj = updTbl.columns.find(function (c) { return c.name.toLowerCase() === nv.col.toLowerCase(); });
              if (!colObj) throw new Error('no such column: ' + nv.col);
              rowCopy[colObj.name] = nv.val;
            });
            validateRowConstraints(updTbl, rowCopy, ui);
            updTbl.rows[ui] = rowCopy;
            updated++;
          }
        }
        return { type: 'dml', affected: updated, message: 'Updated ' + updated + ' row' + (updated === 1 ? '' : 's') + ' in ' + updTbl.name + '.' };
      }

      // DELETE
      var deleteMatch = trimmed.match(/^DELETE\s+FROM\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?(?:\s+WHERE\s+([\s\S]+))?$/i);
      if (deleteMatch) {
        var delTbl = findTable(deleteMatch[1]);
        if (!delTbl) throw new Error('no such table: ' + deleteMatch[1]);
        var delWhere = deleteMatch[2] ? deleteMatch[2].trim() : null;
        var before = delTbl.rows.length;
        var startIdx = paramsState.index;
        delTbl.rows = delTbl.rows.filter(function (r) {
          if (!delWhere) return false;
          var rp = { values: paramsState.values, index: startIdx };
          return !Boolean(evalSqlExpr(delWhere, r, null, rp));
        });
        var deleted = before - delTbl.rows.length;
        return { type: 'dml', affected: deleted, message: 'Deleted ' + deleted + ' row' + (deleted === 1 ? '' : 's') + ' from ' + delTbl.name + '.' };
      }

      // Validate balanced quotes and parentheses before executing
      var quoteOpen = false;
      var parenBalance = 0;
      for (var qIdx = 0; qIdx < trimmed.length; qIdx++) {
        var ch = trimmed[qIdx];
        if (ch === "'") {
          if (quoteOpen && trimmed[qIdx + 1] === "'") {
            qIdx++;
            continue;
          }
          quoteOpen = !quoteOpen;
        } else if (!quoteOpen) {
          if (ch === '(') parenBalance++;
          else if (ch === ')') {
            parenBalance--;
            if (parenBalance < 0) throw new Error('SQLite syntax error: unexpected ")"');
          }
        }
      }
      if (quoteOpen) throw new Error('SQLite syntax error: unclosed single quote (\')');
      if (parenBalance > 0) throw new Error('SQLite syntax error: missing closing parenthesis ")"');

      // SELECT
      if (/^SELECT\b/i.test(upper)) {
        return executeSelect(trimmed, paramsState);
      }

      throw new Error('Unsupported or invalid SQL statement: ' + trimmed.slice(0, 60));
    }

    function executeSelect(stmt, paramsState) {
      var body = stmt.replace(/^SELECT\b/i, '').trim();
      if (!body) {
        throw new Error('SQLite syntax error: incomplete SELECT statement');
      }
      var isDistinct = false;
      if (/^DISTINCT\s+/i.test(body)) {
        isDistinct = true;
        body = body.replace(/^DISTINCT\s+/i, '').trim();
      }

      // Split major clauses at depth 0 outside strings
      function findClause(str, regex) {
        var depth = 0, inS = false;
        for (var i = 0; i < str.length; i++) {
          var c = str[i];
          if (c === "'") {
            if (inS && str[i + 1] === "'") { i++; continue; }
            inS = !inS;
            continue;
          }
          if (!inS) {
            if (c === '(') depth++;
            else if (c === ')') depth--;
            else if (depth === 0 && (i === 0 || /[\s)]/.test(str[i - 1]))) {
              var sub = str.slice(i);
              var m = sub.match(regex);
              if (m) return { index: i, length: m[0].length };
            }
          }
        }
        return null;
      }

      var fromPos = findClause(body, /^FROM\b/i);
      if (!fromPos) {
        // Catch broken SELECT * or misspelled FROM (e.g. SELECT * FRM members)
        if (/^\*/.test(body) || /,\s*\*/.test(body)) {
          throw new Error('SQLite syntax error: SELECT * needs a valid FROM table_name clause');
        }
        // Constant SELECT like SELECT 1 + 1 or SELECT UPPER('hi')
        var cCols = splitTopLevelCommas(body);
        var cRow = {};
        var allowedKeywords = {
          AND: true, OR: true, IS: true, NOT: true, LIKE: true, IN: true,
          BETWEEN: true, CASE: true, WHEN: true, THEN: true, ELSE: true, END: true, AS: true
        };
        var allowedLiterals = {
          'NULL': true, 'TRUE': true, 'FALSE': true,
          CURRENT_DATE: true, CURRENT_TIME: true, CURRENT_TIMESTAMP: true
        };
        var cHeaders = cCols.map(function (c) {
          var trimmedCol = c.trim();
          if (!trimmedCol) throw new Error('SQLite syntax error: unexpected comma in SELECT list');
          var am = trimmedCol.match(/^([\s\S]+?)\s+AS\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?$/i);
          var exprPart = (am ? am[1] : trimmedCol).trim();
          var strippedStrs = exprPart.replace(/'(?:''|[^'])*'/g, "''");
          // Detect any pair of adjacent identifiers not joined by a valid SQL keyword (e.g. "avg_price FRM sales")
          var wordPairRe = /\b([A-Za-z_][A-Za-z0-9_]*)\s+([A-Za-z_][A-Za-z0-9_]*)\b/g;
          var wp;
          while ((wp = wordPairRe.exec(strippedStrs)) !== null) {
            var w1 = wp[1].toUpperCase();
            var w2 = wp[2].toUpperCase();
            if (!allowedKeywords[w1] && !allowedKeywords[w2]) {
              throw new Error('SQLite syntax error near "' + wp[2] + '" (check your FROM clause or commas)');
            }
            // Also advance from second word so "AS avg_price FRM" checks "avg_price FRM"
            wordPairRe.lastIndex = wp.index + wp[1].length + 1;
          }
          // Reject bare unknown column name with no FROM clause
          if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(strippedStrs) && !allowedLiterals[strippedStrs.toUpperCase()]) {
            throw new Error('no such column: ' + strippedStrs + ' (did you forget FROM table_name?)');
          }
          var label = am ? am[2] : trimmedCol;
          cRow[label] = evalSqlExpr(exprPart, {}, null, paramsState);
          return label;
        });
        return { type: 'select', columns: cHeaders, rows: [cRow] };
      }

      var selectPart = body.slice(0, fromPos.index).trim();
      var rest = body.slice(fromPos.index + fromPos.length).trim();
      if (!selectPart) {
        throw new Error('SQLite syntax error near "FROM": add columns or * after SELECT');
      }
      if (!rest) {
        throw new Error('SQLite syntax error: missing table name after FROM');
      }

      var limitClause = null, orderClause = null, havingClause = null, groupClause = null, whereClause = null;

      var limitPos = findClause(rest, /^LIMIT\b/i);
      if (limitPos) {
        limitClause = rest.slice(limitPos.index + limitPos.length).trim();
        rest = rest.slice(0, limitPos.index).trim();
      }
      var orderPos = findClause(rest, /^ORDER\s+BY\b/i);
      if (orderPos) {
        orderClause = rest.slice(orderPos.index + orderPos.length).trim();
        rest = rest.slice(0, orderPos.index).trim();
      }
      var havingPos = findClause(rest, /^HAVING\b/i);
      if (havingPos) {
        havingClause = rest.slice(havingPos.index + havingPos.length).trim();
        rest = rest.slice(0, havingPos.index).trim();
      }
      var groupPos = findClause(rest, /^GROUP\s+BY\b/i);
      if (groupPos) {
        groupClause = rest.slice(groupPos.index + groupPos.length).trim();
        rest = rest.slice(0, groupPos.index).trim();
      }
      var wherePos = findClause(rest, /^WHERE\b/i);
      if (wherePos) {
        whereClause = rest.slice(wherePos.index + wherePos.length).trim();
        rest = rest.slice(0, wherePos.index).trim();
      }

      // Parse FROM + JOINs
      var joinRegex = /\b(LEFT\s+(?:OUTER\s+)?JOIN|INNER\s+JOIN|JOIN)\b/ig;
      var joinMatches = [];
      var jm;
      while ((jm = joinRegex.exec(rest)) !== null) {
        joinMatches.push({ type: jm[1].toUpperCase().indexOf('LEFT') !== -1 ? 'LEFT' : 'INNER', index: jm.index, length: jm[0].length });
      }

      var baseFromStr = joinMatches.length ? rest.slice(0, joinMatches[0].index).trim() : rest.trim();
      var baseFromM = baseFromStr.match(/^["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?(?:\s+(?:AS\s+)?["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?)?$/i);
      if (!baseFromM) throw new Error('Invalid FROM clause: ' + baseFromStr);
      var baseTbl = findTable(baseFromM[1]);
      if (!baseTbl) throw new Error('no such table: ' + baseFromM[1]);
      var baseAlias = baseFromM[2] || baseTbl.name;

      var allSources = [{ table: baseTbl, alias: baseAlias }];
      var workingRows = baseTbl.rows.map(function (r) {
        var combined = {};
        baseTbl.columns.forEach(function (c) {
          combined[baseAlias + '.' + c.name] = r[c.name];
          combined[baseTbl.name + '.' + c.name] = r[c.name];
          combined[c.name] = r[c.name];
        });
        return combined;
      });

      for (var ji = 0; ji < joinMatches.length; ji++) {
        var jSegEnd = ji + 1 < joinMatches.length ? joinMatches[ji + 1].index : rest.length;
        var jSeg = rest.slice(joinMatches[ji].index + joinMatches[ji].length, jSegEnd).trim();
        var onMatch = jSeg.match(/^["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?(?:\s+(?:AS\s+)?["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?)?\s+ON\s+([\s\S]+)$/i);
        if (!onMatch) throw new Error('Invalid JOIN clause: ' + jSeg);
        var joinTbl = findTable(onMatch[1]);
        if (!joinTbl) throw new Error('no such table: ' + onMatch[1]);
        var joinAlias = onMatch[2] || joinTbl.name;
        var onExpr = onMatch[3].trim();
        allSources.push({ table: joinTbl, alias: joinAlias });

        var nextRows = [];
        workingRows.forEach(function (leftRow) {
          var matchedAny = false;
          joinTbl.rows.forEach(function (rightRow) {
            var merged = Object.assign({}, leftRow);
            joinTbl.columns.forEach(function (c) {
              merged[joinAlias + '.' + c.name] = rightRow[c.name];
              merged[joinTbl.name + '.' + c.name] = rightRow[c.name];
              if (!Object.prototype.hasOwnProperty.call(merged, c.name)) {
                merged[c.name] = rightRow[c.name];
              }
            });
            if (evalSqlExpr(onExpr, merged, null, null)) {
              matchedAny = true;
              nextRows.push(merged);
            }
          });
          if (!matchedAny && joinMatches[ji].type === 'LEFT') {
            var nullMerged = Object.assign({}, leftRow);
            joinTbl.columns.forEach(function (c) {
              nullMerged[joinAlias + '.' + c.name] = null;
              nullMerged[joinTbl.name + '.' + c.name] = null;
              if (!Object.prototype.hasOwnProperty.call(nullMerged, c.name)) {
                nullMerged[c.name] = null;
              }
            });
            nextRows.push(nullMerged);
          }
        });
        workingRows = nextRows;
      }

      // WHERE filter
      if (whereClause) {
        var whereStart = paramsState.index;
        workingRows = workingRows.filter(function (r) {
          var rp = { values: paramsState.values, index: whereStart };
          return Boolean(evalSqlExpr(whereClause, r, null, rp));
        });
      }

      // SELECT columns parsing
      var rawCols = splitTopLevelCommas(selectPart);
      var parsedCols = [];
      rawCols.forEach(function (rc) {
        var trimmedC = rc.trim();
        if (trimmedC === '*') {
          allSources.forEach(function (src) {
            src.table.columns.forEach(function (c) {
              parsedCols.push({ expr: src.alias + '.' + c.name, alias: c.name });
            });
          });
          return;
        }
        var tblStar = trimmedC.match(/^([A-Za-z_][A-Za-z0-9_]*)\.\*$/);
        if (tblStar) {
          var foundSrc = allSources.find(function (s) {
            return s.alias.toLowerCase() === tblStar[1].toLowerCase() || s.table.name.toLowerCase() === tblStar[1].toLowerCase();
          });
          if (foundSrc) {
            foundSrc.table.columns.forEach(function (c) {
              parsedCols.push({ expr: foundSrc.alias + '.' + c.name, alias: c.name });
            });
          }
          return;
        }
        var asMatch = trimmedC.match(/^([\s\S]+?)\s+AS\s+["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?$/i);
        if (asMatch) {
          parsedCols.push({ expr: asMatch[1].trim(), alias: asMatch[2].trim() });
        } else {
          var defaultAlias = trimmedC.indexOf('(') === -1 && trimmedC.indexOf('.') !== -1
            ? trimmedC.split('.').pop()
            : trimmedC;
          parsedCols.push({ expr: trimmedC, alias: defaultAlias });
        }
      });

      var isAggregateQuery = Boolean(groupClause) || parsedCols.some(function (c) { return hasAggregateCall(c.expr); });
      var resultRows = [];

      if (isAggregateQuery) {
        var groups = [];
        var groupMap = {};
        var groupExprs = groupClause ? splitTopLevelCommas(groupClause) : [];

        if (!groupExprs.length) {
          groups.push({ keyRow: workingRows[0] || {}, rows: workingRows });
        } else {
          workingRows.forEach(function (r) {
            var keyVals = groupExprs.map(function (ge) {
              // Support grouping by SELECT alias (e.g. GROUP BY sale_hour)
              var aliasedCol = parsedCols.find(function (pc) { return pc.alias.toLowerCase() === ge.trim().toLowerCase(); });
              return evalSqlExpr(aliasedCol ? aliasedCol.expr : ge, r, null, null);
            });
            var k = JSON.stringify(keyVals);
            if (!groupMap[k]) {
              groupMap[k] = { keyRow: r, rows: [] };
              groups.push(groupMap[k]);
            }
            groupMap[k].rows.push(r);
          });
        }

        groups.forEach(function (g) {
          var outRow = {};
          var evalContext = Object.assign({}, g.keyRow);
          parsedCols.forEach(function (pc) {
            var v = evalSqlExpr(pc.expr, g.keyRow, g.rows, null);
            outRow[pc.alias] = v;
            evalContext[pc.alias] = v;
          });
          if (havingClause) {
            if (!evalSqlExpr(havingClause, evalContext, g.rows, null)) return;
          }
          resultRows.push({ out: outRow, ctx: evalContext, group: g.rows });
        });
      } else {
        workingRows.forEach(function (r) {
          var outRow = {};
          var evalContext = Object.assign({}, r);
          parsedCols.forEach(function (pc) {
            var v = evalSqlExpr(pc.expr, r, null, null);
            outRow[pc.alias] = v;
            evalContext[pc.alias] = v;
          });
          resultRows.push({ out: outRow, ctx: evalContext, group: null });
        });
      }

      // DISTINCT
      if (isDistinct) {
        var seenOut = {};
        resultRows = resultRows.filter(function (item) {
          var k = JSON.stringify(item.out);
          if (seenOut[k]) return false;
          seenOut[k] = true;
          return true;
        });
      }

      // ORDER BY
      if (orderClause) {
        var orderTerms = splitTopLevelCommas(orderClause).map(function (t) {
          var desc = /\bDESC$/i.test(t.trim());
          var expr = t.trim().replace(/\s+(ASC|DESC)$/i, '').trim();
          return { expr: expr, dir: desc ? -1 : 1 };
        });
        resultRows.sort(function (a, b) {
          for (var oi = 0; oi < orderTerms.length; oi++) {
            var term = orderTerms[oi];
            var va = evalSqlExpr(term.expr, a.ctx, a.group, null);
            var vb = evalSqlExpr(term.expr, b.ctx, b.group, null);
            if (va === vb) continue;
            if (va === null || va === undefined) return 1;
            if (vb === null || vb === undefined) return -1;
            if (typeof va === 'number' && typeof vb === 'number') {
              return (va - vb) * term.dir;
            }
            return String(va).localeCompare(String(vb)) * term.dir;
          }
          return 0;
        });
      }

      // LIMIT
      if (limitClause) {
        var lim = parseInt(limitClause, 10);
        if (!isNaN(lim) && lim >= 0) {
          resultRows = resultRows.slice(0, lim);
        }
      }

      return {
        type: 'select',
        columns: parsedCols.map(function (c) { return c.alias; }),
        rows: resultRows.map(function (r) { return r.out; })
      };
    }

    function runScript(sql, params) {
      var stmts = splitSqlStatements(sql);
      var results = [];
      for (var i = 0; i < stmts.length; i++) {
        results.push(executeOne(stmts[i], i === stmts.length - 1 ? params : null));
      }
      return results;
    }

    function getSchemaSnapshot() {
      return Object.keys(tables).map(function (name) {
        var t = tables[name];
        return {
          name: t.name,
          columns: t.columns.map(function (c) { return c.name; }),
          rows: t.rows.slice()
        };
      });
    }

    return {
      executeOne: executeOne,
      runScript: runScript,
      getSchemaSnapshot: getSchemaSnapshot
    };
  }

  /* ========================================================================
     2. MINI PYTHON + SQLITE3 RUNNER (for SQLite Lessons 8–14)
     Executes beginner Python sqlite3 scripts against our real SQLite engine!
     ======================================================================== */

  function evalMiniPyExpr(exprStr, env, db, lastCursor) {
    var s = exprStr.trim();
    if (!s) return null;
    if (s === 'None') return null;
    if (s === 'True') return true;
    if (s === 'False') return false;
    if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);

    // f-string: f"..." or f'...'
    var fStrM = s.match(/^f(["'])([\s\S]*)\1$/);
    if (fStrM) {
      return fStrM[2].replace(/\{([^}]+)\}/g, function (_, inner) {
        var fmtMatch = inner.match(/^(.+?):\.(\d+)f$/);
        if (fmtMatch) {
          var v = evalMiniPyExpr(fmtMatch[1], env, db, lastCursor);
          return Number(v || 0).toFixed(Number(fmtMatch[2]));
        }
        var val = evalMiniPyExpr(inner, env, db, lastCursor);
        return val === null || val === undefined ? '' : String(val);
      });
    }

    // Plain string literal (single/double/triple)
    var triM = s.match(/^("""|''')([\s\S]*)\1$/);
    if (triM) return triM[2];
    if ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === "'" && s[s.length - 1] === "'")) {
      // Ensure it is one literal, not "a" + "b"
      var q = s[0];
      var escaped = false;
      var closedEarly = false;
      for (var qi = 1; qi < s.length - 1; qi++) {
        if (escaped) { escaped = false; continue; }
        if (s[qi] === '\\') { escaped = true; continue; }
        if (s[qi] === q) { closedEarly = true; break; }
      }
      if (!closedEarly) {
        return s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\'/g, "'").replace(/\\"/g, '"');
      }
    }

    // Python ternary: a if cond else b
    var ternIfIdx = findTopLevelPyWord(s, 'if');
    if (ternIfIdx > 0) {
      var afterIf = s.slice(ternIfIdx + 2);
      var ternElseRel = findTopLevelPyWord(afterIf, 'else');
      if (ternElseRel !== -1) {
        var trueExpr = s.slice(0, ternIfIdx).trim();
        var condExpr = afterIf.slice(0, ternElseRel).trim();
        var falseExpr = afterIf.slice(ternElseRel + 4).trim();
        return evalMiniPyExpr(condExpr, env, db, lastCursor)
          ? evalMiniPyExpr(trueExpr, env, db, lastCursor)
          : evalMiniPyExpr(falseExpr, env, db, lastCursor);
      }
    }

    // List comprehension: [expr for var in iterable]
    if (s[0] === '[' && s[s.length - 1] === ']') {
      var insideBracket = s.slice(1, -1).trim();
      var lcForIdx = findTopLevelPyWord(insideBracket, 'for');
      if (lcForIdx > 0) {
        var lcExpr = insideBracket.slice(0, lcForIdx).trim();
        var lcRest = insideBracket.slice(lcForIdx + 3).trim();
        var lcInM = lcRest.match(/^([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([\s\S]+)$/);
        if (lcInM) {
          var lcIter = evalMiniPyExpr(lcInM[2], env, db, lastCursor) || [];
          var lcOut = [];
          for (var lci = 0; lci < lcIter.length; lci++) {
            var lcEnv = Object.assign({}, env);
            lcEnv[lcInM[1]] = lcIter[lci];
            lcOut.push(evalMiniPyExpr(lcExpr, lcEnv, db, lastCursor));
          }
          return lcOut;
        }
      }
    }

    // Tuple or list literal: (...) or [...]
    if ((s[0] === '(' && s[s.length - 1] === ')') || (s[0] === '[' && s[s.length - 1] === ']')) {
      var innerItems = splitTopLevelCommas(s.slice(1, -1));
      if (s[0] === '(' && innerItems.length === 1 && s.indexOf(',') === -1) {
        return evalMiniPyExpr(innerItems[0], env, db, lastCursor);
      }
      return innerItems.map(function (it) { return evalMiniPyExpr(it, env, db, lastCursor); });
    }

    // Dict literal: {...}
    if (s[0] === '{' && s[s.length - 1] === '}') {
      var dictObj = {};
      var entries = splitTopLevelCommas(s.slice(1, -1));
      entries.forEach(function (ent) {
        var colon = ent.indexOf(':');
        if (colon !== -1) {
          var dk = evalMiniPyExpr(ent.slice(0, colon), env, db, lastCursor);
          var dv = evalMiniPyExpr(ent.slice(colon + 1), env, db, lastCursor);
          dictObj[dk] = dv;
        }
      });
      return dictObj;
    }

    // Logical or / and / not
    var pyOrIdx = findTopLevelPyWord(s, 'or');
    if (pyOrIdx !== -1) {
      return evalMiniPyExpr(s.slice(0, pyOrIdx), env, db, lastCursor) || evalMiniPyExpr(s.slice(pyOrIdx + 2), env, db, lastCursor);
    }
    var pyAndIdx = findTopLevelPyWord(s, 'and');
    if (pyAndIdx !== -1) {
      return evalMiniPyExpr(s.slice(0, pyAndIdx), env, db, lastCursor) && evalMiniPyExpr(s.slice(pyAndIdx + 3), env, db, lastCursor);
    }
    if (/^not\s+/.test(s)) {
      return !evalMiniPyExpr(s.slice(4), env, db, lastCursor);
    }

    // Comparisons (including 'is None' / 'is not None' / 'in')
    var isNotNoneMatch = s.match(/^(.+?)\s+is\s+not\s+None$/);
    if (isNotNoneMatch) {
      var innVal = evalMiniPyExpr(isNotNoneMatch[1], env, db, lastCursor);
      return innVal !== null && innVal !== undefined;
    }
    var isNoneMatch = s.match(/^(.+?)\s+is\s+None$/);
    if (isNoneMatch) {
      var inVal = evalMiniPyExpr(isNoneMatch[1], env, db, lastCursor);
      return inVal === null || inVal === undefined;
    }

    var ops = ['==', '!=', '<=', '>=', '<', '>'];
    for (var oi = 0; oi < ops.length; oi++) {
      var opIdx = findTopLevelOp(s, ops[oi]);
      if (opIdx !== -1) {
        var lc = evalMiniPyExpr(s.slice(0, opIdx), env, db, lastCursor);
        var rc = evalMiniPyExpr(s.slice(opIdx + ops[oi].length), env, db, lastCursor);
        if (ops[oi] === '==') return lc == rc;
        if (ops[oi] === '!=') return lc != rc;
        if (ops[oi] === '<=') return lc <= rc;
        if (ops[oi] === '>=') return lc >= rc;
        if (ops[oi] === '<') return lc < rc;
        if (ops[oi] === '>') return lc > rc;
      }
    }

    var pyInIdx = findTopLevelPyWord(s, 'in');
    if (pyInIdx !== -1) {
      var needleIn = evalMiniPyExpr(s.slice(0, pyInIdx), env, db, lastCursor);
      var hayIn = evalMiniPyExpr(s.slice(pyInIdx + 2), env, db, lastCursor);
      if (Array.isArray(hayIn)) return hayIn.indexOf(needleIn) !== -1;
      if (typeof hayIn === 'string') return hayIn.indexOf(String(needleIn)) !== -1;
      if (hayIn && typeof hayIn === 'object') return Object.prototype.hasOwnProperty.call(hayIn, needleIn);
      return false;
    }

    // Arithmetic: +, -, //, *, /
    var plusIdx = findTopLevelOp(s, '+');
    if (plusIdx !== -1) {
      var lp = evalMiniPyExpr(s.slice(0, plusIdx), env, db, lastCursor);
      var rp = evalMiniPyExpr(s.slice(plusIdx + 1), env, db, lastCursor);
      if (typeof lp === 'string' || typeof rp === 'string') return String(lp) + String(rp);
      return Number(lp) + Number(rp);
    }
    var minusIdx = findTopLevelOp(s, '-');
    if (minusIdx > 0) {
      return Number(evalMiniPyExpr(s.slice(0, minusIdx), env, db, lastCursor)) - Number(evalMiniPyExpr(s.slice(minusIdx + 1), env, db, lastCursor));
    }
    var floorDivIdx = findTopLevelOp(s, '//');
    if (floorDivIdx !== -1) {
      var fdL = Number(evalMiniPyExpr(s.slice(0, floorDivIdx), env, db, lastCursor));
      var fdR = Number(evalMiniPyExpr(s.slice(floorDivIdx + 2), env, db, lastCursor));
      return fdR === 0 ? 0 : Math.floor(fdL / fdR);
    }
    var mulIdx = findTopLevelOp(s, '*');
    if (mulIdx !== -1) {
      return Number(evalMiniPyExpr(s.slice(0, mulIdx), env, db, lastCursor)) * Number(evalMiniPyExpr(s.slice(mulIdx + 1), env, db, lastCursor));
    }
    var divIdx = findTopLevelOp(s, '/');
    if (divIdx !== -1) {
      var dvR = Number(evalMiniPyExpr(s.slice(divIdx + 1), env, db, lastCursor));
      return dvR === 0 ? 0 : Number(evalMiniPyExpr(s.slice(0, divIdx), env, db, lastCursor)) / dvR;
    }

    // Werkzeug password helpers & jsonify
    var gphM = s.match(/^generate_password_hash\(([\s\S]+)\)$/);
    if (gphM) {
      var rawPw = evalMiniPyExpr(gphM[1], env, db, lastCursor);
      return 'pbkdf2:sha256:' + String(rawPw === null || rawPw === undefined ? '' : rawPw);
    }
    var cphM = s.match(/^check_password_hash\(([\s\S]+)\)$/);
    if (cphM) {
      var cphArgs = splitTopLevelCommas(cphM[1]).map(function (a) { return evalMiniPyExpr(a, env, db, lastCursor); });
      var storedHash = String(cphArgs[0] || '');
      var candidatePw = String(cphArgs[1] || '');
      return storedHash === ('pbkdf2:sha256:' + candidatePw) || storedHash === ('scrypt:' + candidatePw);
    }
    var jsonifyM = s.match(/^jsonify\(([\s\S]+)\)$/);
    if (jsonifyM) {
      var jVal = evalMiniPyExpr(jsonifyM[1], env, db, lastCursor);
      return { __json: true, data: jVal, body: JSON.stringify(jVal) };
    }

    // String .join(generator or list): ", ".join(row["name"] for row in rows)
    var joinM = s.match(/^(["'][^"']*["'])\.join\(([\s\S]+)\)$/);
    if (joinM) {
      var sep = evalMiniPyExpr(joinM[1], env, db, lastCursor);
      var jInner = joinM[2].trim();
      var jForIdx = findTopLevelPyWord(jInner, 'for');
      if (jForIdx > 0) {
        var jExpr = jInner.slice(0, jForIdx).trim();
        var jRest = jInner.slice(jForIdx + 3).trim();
        var jInM = jRest.match(/^([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([\s\S]+)$/);
        if (jInM) {
          var jIter = evalMiniPyExpr(jInM[2], env, db, lastCursor) || [];
          var jOut = [];
          for (var ji2 = 0; ji2 < jIter.length; ji2++) {
            var jEnv = Object.assign({}, env);
            jEnv[jInM[1]] = jIter[ji2];
            var jVal2 = evalMiniPyExpr(jExpr, jEnv, db, lastCursor);
            jOut.push(jVal2 === null || jVal2 === undefined ? '' : String(jVal2));
          }
          return jOut.join(String(sep));
        }
      }
      var jList = evalMiniPyExpr(jInner, env, db, lastCursor) || [];
      return Array.isArray(jList) ? jList.map(function (v) { return v === null || v === undefined ? '' : String(v); }).join(String(sep)) : '';
    }

    // sum(generator or list)
    var sumM = s.match(/^sum\(([\s\S]+)\)$/);
    if (sumM) {
      var sumInner = sumM[1].trim();
      var sumForIdx = findTopLevelPyWord(sumInner, 'for');
      if (sumForIdx > 0) {
        var sumExpr = sumInner.slice(0, sumForIdx).trim();
        var sumRest = sumInner.slice(sumForIdx + 3).trim();
        var sumInM = sumRest.match(/^([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([\s\S]+)$/);
        if (sumInM) {
          var sIter = evalMiniPyExpr(sumInM[2], env, db, lastCursor) || [];
          var sTotal = 0;
          for (var si2 = 0; si2 < sIter.length; si2++) {
            var sEnv = Object.assign({}, env);
            sEnv[sumInM[1]] = sIter[si2];
            sTotal += Number(evalMiniPyExpr(sumExpr, sEnv, db, lastCursor) || 0);
          }
          return sTotal;
        }
      }
      var sumList = evalMiniPyExpr(sumInner, env, db, lastCursor) || [];
      return Array.isArray(sumList) ? sumList.reduce(function (a, b) { return a + Number(b || 0); }, 0) : 0;
    }

    // len(...) / int(...) / float(...) / str(...) / dict(...) / round(...)
    var builtinM = s.match(/^(len|int|float|str|dict|round)\(([\s\S]+)\)$/);
    if (builtinM) {
      var bArgs = splitTopLevelCommas(builtinM[2]).map(function (a) { return evalMiniPyExpr(a, env, db, lastCursor); });
      if (builtinM[1] === 'len') return bArgs[0] ? bArgs[0].length : 0;
      if (builtinM[1] === 'int') {
        var strInt = String(bArgs[0] === null || bArgs[0] === undefined ? '' : bArgs[0]).trim();
        if (!/^-?\d+$/.test(strInt)) throw new Error("ValueError: invalid literal for int(): '" + strInt + "'");
        return parseInt(strInt, 10);
      }
      if (builtinM[1] === 'float') return parseFloat(bArgs[0]);
      if (builtinM[1] === 'str') return String(bArgs[0]);
      if (builtinM[1] === 'dict') return Object.assign({}, bArgs[0]);
      if (builtinM[1] === 'round') return Number(bArgs[0]).toFixed(bArgs[1] || 0);
    }

    // get_connection() / conn.cursor()
    if (/^(?:get_connection|sqlite3\.connect)\([\s\S]*\)$/.test(s)) {
      return { __conn: true };
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*\.cursor\(\)$/.test(s)) {
      return { __cursor: true, __rows: [], rowcount: 0 };
    }

    // conn.execute(...).fetchall() / .fetchone() / .fetchone()[0]
    var execChain = s.match(/^([A-Za-z_][A-Za-z0-9_]*)\.execute\(([\s\S]+)\)\.(fetchall|fetchone)\(\)(?:\[(\d+|["'][^"']+["'])\])?$/);
    if (execChain) {
      var callArgs = splitTopLevelCommas(execChain[2]);
      var sqlText = evalMiniPyExpr(callArgs[0], env, db, lastCursor);
      var bindParams = callArgs[1] ? evalMiniPyExpr(callArgs[1], env, db, lastCursor) : [];
      var res = db.executeOne(String(sqlText), Array.isArray(bindParams) ? bindParams : [bindParams]);
      var rows = res.rows || [];
      if (execChain[3] === 'fetchone') {
        var firstRow = rows.length ? rows[0] : null;
        if (execChain[4] !== undefined && firstRow !== null) {
          var subKey = evalMiniPyExpr(execChain[4], env, db, lastCursor);
          if (typeof subKey === 'number') return Object.values(firstRow)[subKey];
          return firstRow[subKey];
        }
        return firstRow;
      }
      return rows;
    }

    // conn.execute(...) returning cursor-like object with rowcount & __rows
    var execBare = s.match(/^([A-Za-z_][A-Za-z0-9_]*)\.execute\(([\s\S]+)\)$/);
    if (execBare) {
      var bareArgs = splitTopLevelCommas(execBare[2]);
      var bareSql = evalMiniPyExpr(bareArgs[0], env, db, lastCursor);
      var bareParams = bareArgs[1] ? evalMiniPyExpr(bareArgs[1], env, db, lastCursor) : [];
      var bareRes = db.executeOne(String(bareSql), Array.isArray(bareParams) ? bareParams : [bareParams]);
      return { __cursor: true, __rows: bareRes.rows || [], rowcount: bareRes.affected !== undefined ? bareRes.affected : (bareRes.rows ? bareRes.rows.length : 0) };
    }

    // cursor.fetchall() / cursor.fetchone()
    var curFetch = s.match(/^([A-Za-z_][A-Za-z0-9_]*)\.(fetchall|fetchone)\(\)$/);
    if (curFetch && env[curFetch[1]] && env[curFetch[1]].__rows) {
      var cRows = env[curFetch[1]].__rows;
      return curFetch[2] === 'fetchone' ? (cRows[0] || null) : cRows;
    }

    // String methods: x.strip(), x.isdigit(), x.lower(), x.upper()
    var strMethM = s.match(/^([\s\S]+)\.(strip|isdigit|lower|upper)\(\)$/);
    if (strMethM) {
      var smTarget = evalMiniPyExpr(strMethM[1], env, db, lastCursor);
      var smStr = smTarget === null || smTarget === undefined ? '' : String(smTarget);
      if (strMethM[2] === 'strip') return smStr.trim();
      if (strMethM[2] === 'isdigit') return /^\d+$/.test(smStr);
      if (strMethM[2] === 'lower') return smStr.toLowerCase();
      if (strMethM[2] === 'upper') return smStr.toUpperCase();
    }

    // obj.get(key, default) with optional chained .strip() / .lower()
    var getM = s.match(/^([A-Za-z_][A-Za-z0-9_.]*)\.get\(([\s\S]+)\)(?:\.(strip|lower|upper)\(\))?$/);
    if (getM) {
      var targetObj = evalMiniPyExpr(getM[1], env, db, lastCursor) || {};
      var gArgs = splitTopLevelCommas(getM[2]).map(function (a) { return evalMiniPyExpr(a, env, db, lastCursor); });
      var got = targetObj[gArgs[0]];
      if (got === undefined && targetObj && typeof targetObj === 'object') {
        var lk = String(gArgs[0] || '').toLowerCase();
        var tKeys = Object.keys(targetObj);
        for (var tki = 0; tki < tKeys.length; tki++) {
          if (tKeys[tki].toLowerCase() === lk) { got = targetObj[tKeys[tki]]; break; }
        }
      }
      var out = (got === undefined || got === null) ? (gArgs[1] !== undefined ? gArgs[1] : null) : got;
      if (getM[3] === 'strip' && typeof out === 'string') return out.trim();
      if (getM[3] === 'lower' && typeof out === 'string') return out.toLowerCase();
      if (getM[3] === 'upper' && typeof out === 'string') return out.toUpperCase();
      return out;
    }

    // Chained index access: rows[0]["item_name"] or request.form["quantity"] or row["title"]
    var chainedIdxM = s.match(/^([A-Za-z_][A-Za-z0-9_.]*)\[([^\]]+)\]\[([^\]]+)\]$/);
    if (chainedIdxM) {
      var cBase = evalMiniPyExpr(chainedIdxM[1], env, db, lastCursor);
      var cKey1 = evalMiniPyExpr(chainedIdxM[2], env, db, lastCursor);
      var cKey2 = evalMiniPyExpr(chainedIdxM[3], env, db, lastCursor);
      var mid = cBase ? cBase[cKey1] : null;
      if (mid === null || mid === undefined) return null;
      if (typeof cKey2 === 'number' && !Array.isArray(mid) && typeof mid === 'object') return Object.values(mid)[cKey2];
      return mid[cKey2];
    }

    var idxM = s.match(/^([A-Za-z_][A-Za-z0-9_.]*)\[([^\]]+)\]$/);
    if (idxM) {
      var base = evalMiniPyExpr(idxM[1], env, db, lastCursor);
      var key = evalMiniPyExpr(idxM[2], env, db, lastCursor);
      if (base === null || base === undefined) throw new Error("TypeError: 'NoneType' object is not subscriptable");
      if (typeof key === 'number' && !Array.isArray(base) && typeof base === 'object') {
        var vals = Object.values(base);
        return vals[key];
      }
      if (!Object.prototype.hasOwnProperty.call(base, key)) {
        if (idxM[1] === 'request.form' || idxM[1] === 'request.args') {
          throw new Error("KeyError: '" + key + "'");
        }
        return null;
      }
      return base[key];
    }

    // Simple variable lookup
    if (Object.prototype.hasOwnProperty.call(env, s)) return env[s];

    // Dot lookup
    if (s.indexOf('.') !== -1) {
      var parts = s.split('.');
      var cur = env[parts[0]];
      for (var pi = 1; pi < parts.length; pi++) {
        if (cur === null || cur === undefined) return null;
        cur = cur[parts[pi]];
      }
      return cur;
    }

    return null;
  }

  function findTopLevelPyWord(str, word) {
    var depth = 0, inS = false, inD = false;
    var re = new RegExp('^' + word + '\\b');
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      if (c === "'" && !inD) { inS = !inS; continue; }
      if (c === '"' && !inS) { inD = !inD; continue; }
      if (!inS && !inD) {
        if (c === '(' || c === '[' || c === '{') depth++;
        else if (c === ')' || c === ']' || c === '}') depth--;
        else if (depth === 0 && (i === 0 || /[\s)]/.test(str[i - 1])) && re.test(str.slice(i))) {
          return i;
        }
      }
    }
    return -1;
  }

  function findTopLevelOp(str, op) {
    var depth = 0, inS = false, inD = false;
    for (var i = 0; i <= str.length - op.length; i++) {
      var c = str[i];
      if (c === "'" && !inD) { inS = !inS; continue; }
      if (c === '"' && !inS) { inD = !inD; continue; }
      if (!inS && !inD) {
        if (c === '(' || c === '[' || c === '{') depth++;
        else if (c === ')' || c === ']' || c === '}') depth--;
        else if (depth === 0 && str.slice(i, i + op.length) === op) {
          // Avoid matching '=' inside '==' or '!='
          if (op.length === 1 && (str[i - 1] === '=' || str[i - 1] === '!' || str[i - 1] === '<' || str[i - 1] === '>' || str[i + 1] === '=')) {
            continue;
          }
          return i;
        }
      }
    }
    return -1;
  }

  function runPythonSqlite(code, seedSql) {
    var db = createSqliteEngine();
    if (seedSql) {
      db.runScript(seedSql);
    }
    var logs = [];
    var selectTables = [];
    var env = {};

    // Normalize multi-line calls / triple-quoted strings into logical lines
    var logicalLines = [];
    var rawLines = code.split('\n');
    var buf = '';
    var parenDepth = 0;
    var inTriple = null;

    for (var i = 0; i < rawLines.length; i++) {
      var line = rawLines[i];
      var stripped = line.trim();
      if (!buf && (!stripped || stripped.startsWith('#'))) continue;
      buf = buf ? buf + '\n' + line : line;

      // Count triple quotes and parens
      for (var ci = 0; ci < line.length; ci++) {
        var tri = line.slice(ci, ci + 3);
        if ((tri === '"""' || tri === "'''") && (!inTriple || inTriple === tri)) {
          inTriple = inTriple ? null : tri;
          ci += 2;
          continue;
        }
        if (!inTriple) {
          if (line[ci] === '#') break;
          if (line[ci] === '(' || line[ci] === '[' || line[ci] === '{') parenDepth++;
          else if (line[ci] === ')' || line[ci] === ']' || line[ci] === '}') parenDepth--;
        }
      }
      if (!inTriple && parenDepth <= 0) {
        logicalLines.push(buf);
        buf = '';
        parenDepth = 0;
      }
    }
    if (buf.trim()) logicalLines.push(buf);

    function getIndent(l) {
      var m = l.match(/^(\s*)/);
      return m ? m[1].length : 0;
    }

    function execBlock(lines, start, minIndent) {
      var idx = start;
      while (idx < lines.length) {
        var raw = lines[idx];
        var indent = getIndent(raw);
        if (indent < minIndent) break;
        var st = raw.trim();

        if (/^(import |from |class |def |if __name__)/.test(st)) {
          idx++;
          continue;
        }
        if (/^with\s+/.test(st)) {
          // Execute indented body inside transaction
          db.executeOne('BEGIN');
          try {
            idx = execBlock(lines, idx + 1, indent + 1);
            db.executeOne('COMMIT');
          } catch (err) {
            db.executeOne('ROLLBACK');
            throw err;
          }
          continue;
        }
        if (/^try:/.test(st)) {
          var bodyEnd = idx + 1;
          while (bodyEnd < lines.length && getIndent(lines[bodyEnd]) > indent) bodyEnd++;
          var exceptStart = bodyEnd;
          var hasExcept = exceptStart < lines.length && /^except\b/.test(lines[exceptStart].trim()) && getIndent(lines[exceptStart]) === indent;
          var exceptEnd = exceptStart;
          if (hasExcept) {
            exceptEnd = exceptStart + 1;
            while (exceptEnd < lines.length && getIndent(lines[exceptEnd]) > indent) exceptEnd++;
          }
          try {
            execBlock(lines.slice(0, bodyEnd), idx + 1, indent + 1);
          } catch (err) {
            if (hasExcept) {
              var exM = lines[exceptStart].trim().match(/^except\s+.*as\s+([A-Za-z_][A-Za-z0-9_]*):/);
              if (exM) env[exM[1]] = err.message;
              execBlock(lines.slice(0, exceptEnd), exceptStart + 1, indent + 1);
            } else {
              throw err;
            }
          }
          idx = hasExcept ? exceptEnd : bodyEnd;
          continue;
        }

        // for var in iterable:
        var forM = st.match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([\s\S]+):$/);
        if (forM) {
          var iterVal = evalMiniPyExpr(forM[2], env, db, null) || [];
          var loopEnd = idx + 1;
          while (loopEnd < lines.length && getIndent(lines[loopEnd]) > indent) loopEnd++;
          var bodySlice = lines.slice(idx + 1, loopEnd);
          for (var li = 0; li < iterVal.length; li++) {
            env[forM[1]] = iterVal[li];
            execBlock(bodySlice, 0, indent + 1);
          }
          idx = loopEnd;
          continue;
        }

        // if cond:
        var ifM = st.match(/^if\s+([\s\S]+):$/);
        if (ifM) {
          var condVal = Boolean(evalMiniPyExpr(ifM[1], env, db, null));
          var ifEnd = idx + 1;
          while (ifEnd < lines.length && getIndent(lines[ifEnd]) > indent) ifEnd++;
          var hasElse = ifEnd < lines.length && /^else:$/.test(lines[ifEnd].trim()) && getIndent(lines[ifEnd]) === indent;
          var elseEnd = ifEnd;
          if (hasElse) {
            elseEnd = ifEnd + 1;
            while (elseEnd < lines.length && getIndent(lines[elseEnd]) > indent) elseEnd++;
          }
          if (condVal) {
            execBlock(lines.slice(idx + 1, ifEnd), 0, indent + 1);
          } else if (hasElse) {
            execBlock(lines.slice(ifEnd + 1, elseEnd), 0, indent + 1);
          }
          idx = hasElse ? elseEnd : ifEnd;
          continue;
        }

        // conn.commit() / conn.rollback() / conn.close() / conn.row_factory = ...
        if (/\.commit\(\)$/.test(st)) {
          db.executeOne('COMMIT');
          idx++;
          continue;
        }
        if (/\.rollback\(\)$/.test(st)) {
          db.executeOne('ROLLBACK');
          idx++;
          continue;
        }
        if (/\.close\(\)$/.test(st) || /\.row_factory\s*=/.test(st)) {
          idx++;
          continue;
        }

        // print(...)
        var printM = st.match(/^print\(([\s\S]*)\)$/);
        if (printM) {
          var pArgs = splitTopLevelCommas(printM[1]).map(function (a) {
            var v = evalMiniPyExpr(a, env, db, null);
            if (v && typeof v === 'object') return JSON.stringify(v);
            return v === null || v === undefined ? 'None' : String(v);
          });
          logs.push(pArgs.join(' '));
          idx++;
          continue;
        }

        // conn.execute(...) standalone
        var execOnly = st.match(/^[A-Za-z_][A-Za-z0-9_]*\.execute\(([\s\S]+)\)$/);
        if (execOnly) {
          var eArgs = splitTopLevelCommas(execOnly[1]);
          var eSql = evalMiniPyExpr(eArgs[0], env, db, null);
          var eParams = eArgs[1] ? evalMiniPyExpr(eArgs[1], env, db, null) : [];
          var eRes = db.executeOne(String(eSql), Array.isArray(eParams) ? eParams : [eParams]);
          if (eRes.type === 'select') selectTables.push(eRes);
          idx++;
          continue;
        }

        // Assignment: var = expr
        var eqPos = findTopLevelOp(st, '=');
        if (eqPos !== -1) {
          var lhs = st.slice(0, eqPos).trim();
          var rhs = st.slice(eqPos + 1).trim();
          if (/sqlite3\.connect\(/.test(rhs)) {
            env[lhs] = { __conn: true };
          } else if (/^[A-Za-z_][A-Za-z0-9_]*\.execute\(([\s\S]+)\)$/.test(rhs) && !/\.(fetchall|fetchone)\(\)$/.test(rhs)) {
            var m2 = rhs.match(/^[A-Za-z_][A-Za-z0-9_]*\.execute\(([\s\S]+)\)$/);
            var a2 = splitTopLevelCommas(m2[1]);
            var s2 = evalMiniPyExpr(a2[0], env, db, null);
            var p2 = a2[1] ? evalMiniPyExpr(a2[1], env, db, null) : [];
            var r2 = db.executeOne(String(s2), Array.isArray(p2) ? p2 : [p2]);
            if (r2.type === 'select') selectTables.push(r2);
            env[lhs] = { __rows: r2.rows || [] };
          } else {
            var val = evalMiniPyExpr(rhs, env, db, null);
            if (Array.isArray(val) && val.length && typeof val[0] === 'object' && val[0] !== null) {
              selectTables.push({
                type: 'select',
                columns: Object.keys(val[0]),
                rows: val
              });
            }
            env[lhs] = val;
          }
          idx++;
          continue;
        }

        idx++;
      }
      return idx;
    }

    try {
      execBlock(logicalLines, 0, 0);
      return {
        ok: true,
        logs: logs,
        tables: selectTables,
        schema: db.getSchemaSnapshot(),
        error: null
      };
    } catch (err) {
      return {
        ok: false,
        logs: logs,
        tables: selectTables,
        schema: db.getSchemaSnapshot(),
        error: err.message
      };
    }
  }

  /* ========================================================================
     3. REAL IN-BROWSER JINJA2 ENGINE
     Supports {{ }}, {% %}, {# #}, auto-escaping, |safe, |tojson, all syllabus
     filters, if/elif/else, for/else + loop.*, set, extends/block/super(),
     include, macros, url_for, get_flashed_messages, session.
     ======================================================================== */

  function renderJinja(templateStr, context, extraTemplates, flaskGlobals) {
    var partials = extraTemplates || {};
    var globals = flaskGlobals || {};
    var macros = {};

    // Handle {% extends "base.html" %}
    var extendsMatch = templateStr.match(/^\s*\{%\s*extends\s+["']([^"']+)["']\s*%\}/);
    if (extendsMatch) {
      var parentName = extendsMatch[1];
      var parentSrc = partials[parentName];
      if (!parentSrc) {
        throw new Error('TemplateNotFound: ' + parentName);
      }
      // Extract child blocks
      var childBlocks = {};
      var blockRe = /\{%\s*block\s+([A-Za-z_][A-Za-z0-9_]*)\s*%\}([\s\S]*?)\{%\s*endblock(?:\s+[A-Za-z_][A-Za-z0-9_]*)?\s*%\}/g;
      var bm;
      while ((bm = blockRe.exec(templateStr)) !== null) {
        childBlocks[bm[1]] = bm[2];
      }
      // Preserve child macro imports at top
      var childImports = '';
      var impRe = /\{%\s*from\s+["'][^"']+["']\s+import\s+[^%]+%\}/g;
      var im;
      while ((im = impRe.exec(templateStr)) !== null) {
        childImports += im[0] + '\n';
      }
      // Merge into parent blocks (supporting {{ super() }})
      var merged = parentSrc.replace(
        /\{%\s*block\s+([A-Za-z_][A-Za-z0-9_]*)\s*%\}([\s\S]*?)\{%\s*endblock(?:\s+[A-Za-z_][A-Za-z0-9_]*)?\s*%\}/g,
        function (_, bName, parentBody) {
          if (Object.prototype.hasOwnProperty.call(childBlocks, bName)) {
            return childBlocks[bName].replace(/\{\{\s*super\(\)\s*\}\}/g, parentBody);
          }
          return parentBody;
        }
      );
      templateStr = childImports + merged;
    }

    // Tokenize Jinja template into TEXT, EXPR, STMT (strip COMMENTS completely)
    var tokens = [];
    var tagRe = /(\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|\{#[\s\S]*?#\})/g;
    var lastIdx = 0;
    var m;
    while ((m = tagRe.exec(templateStr)) !== null) {
      if (m.index > lastIdx) {
        tokens.push({ type: 'TEXT', val: templateStr.slice(lastIdx, m.index) });
      }
      var raw = m[0];
      if (raw.startsWith('{#')) {
        // Jinja comment: completely removed
      } else if (raw.startsWith('{{')) {
        tokens.push({ type: 'EXPR', val: raw.slice(2, -2).trim() });
      } else if (raw.startsWith('{%')) {
        tokens.push({ type: 'STMT', val: raw.slice(2, -2).trim() });
      }
      lastIdx = tagRe.lastIndex;
    }
    if (lastIdx < templateStr.length) {
      tokens.push({ type: 'TEXT', val: templateStr.slice(lastIdx) });
    }

    function applyFilter(val, filterStr, scope) {
      var fm = filterStr.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)(?:\(([\s\S]*)\))?$/);
      if (!fm) return val;
      var name = fm[1];
      var args = fm[2] ? splitTopLevelCommas(fm[2]).map(function (a) { return evalJinjaExpr(a, scope).value; }) : [];

      if (name === 'safe') return { __safe: true, value: val === null || val === undefined ? '' : String(val) };
      if (name === 'tojson') {
        var jsonStr = JSON.stringify(val === undefined ? null : val)
          .replace(/</g, '\\u003c')
          .replace(/>/g, '\\u003e')
          .replace(/&/g, '\\u0026');
        return { __safe: true, value: jsonStr };
      }
      if (name === 'upper') return String(val === null || val === undefined ? '' : val).toUpperCase();
      if (name === 'lower') return String(val === null || val === undefined ? '' : val).toLowerCase();
      if (name === 'trim') return String(val === null || val === undefined ? '' : val).trim();
      if (name === 'title') {
        return String(val === null || val === undefined ? '' : val).replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      }
      if (name === 'length') {
        if (val === null || val === undefined) return 0;
        if (Array.isArray(val) || typeof val === 'string') return val.length;
        if (typeof val === 'object') return Object.keys(val).length;
        return 0;
      }
      if (name === 'default' || name === 'd') {
        var fallback = args[0] !== undefined ? args[0] : '';
        var boolMode = Boolean(args[1]);
        if (val === undefined) return fallback;
        if (boolMode && !val) return fallback;
        return val;
      }
      if (name === 'round') {
        var prec = args[0] !== undefined ? Number(args[0]) : 0;
        var factor = Math.pow(10, prec);
        return Math.round(Number(val) * factor) / factor;
      }
      if (name === 'replace') {
        return String(val === null || val === undefined ? '' : val).split(String(args[0])).join(String(args[1] || ''));
      }
      if (name === 'join') {
        return Array.isArray(val) ? val.join(args[0] !== undefined ? String(args[0]) : '') : String(val || '');
      }
      if (name === 'string') return val === null || val === undefined ? '' : String(val);
      if (name === 'int') return parseInt(val, 10) || 0;
      if (name === 'float') return parseFloat(val) || 0;
      if (name === 'format') {
        var fmtStr = String(val);
        var argIdx = 0;
        return fmtStr.replace(/%(?:\.(\d+))?([fds])/g, function (_, dec, spec) {
          var v = args[argIdx++];
          if (spec === 'f') return Number(v || 0).toFixed(dec !== undefined ? Number(dec) : 6);
          if (spec === 'd') return String(parseInt(v || 0, 10));
          return String(v === null || v === undefined ? '' : v);
        });
      }
      return val;
    }

    function splitFilters(expr) {
      var parts = [];
      var cur = '';
      var depth = 0, inS = false, inD = false;
      for (var i = 0; i < expr.length; i++) {
        var c = expr[i];
        if (c === "'" && !inD) { inS = !inS; cur += c; continue; }
        if (c === '"' && !inS) { inD = !inD; cur += c; continue; }
        if (!inS && !inD) {
          if (c === '(' || c === '[' || c === '{') depth++;
          else if (c === ')' || c === ']' || c === '}') depth--;
          else if (c === '|' && depth === 0) {
            parts.push(cur.trim());
            cur = '';
            continue;
          }
        }
        cur += c;
      }
      if (cur.trim()) parts.push(cur.trim());
      return parts;
    }

    function evalPrimaryJinja(rawExpr, scope) {
      var s = rawExpr.trim();
      if (!s) return undefined;
      if (s === 'true' || s === 'True') return true;
      if (s === 'false' || s === 'False') return false;
      if (s === 'none' || s === 'None') return null;
      if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);

      // String literal
      if ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === "'" && s[s.length - 1] === "'")) {
        var q = s[0], closedEarly = false, esc = false;
        for (var qi = 1; qi < s.length - 1; qi++) {
          if (esc) { esc = false; continue; }
          if (s[qi] === '\\') { esc = true; continue; }
          if (s[qi] === q) { closedEarly = true; break; }
        }
        if (!closedEarly) {
          return s.slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"');
        }
      }

      // Parenthesized expression
      if (s[0] === '(' && s[s.length - 1] === ')') {
        var d = 0, wrapsAll = true;
        for (var pi = 0; pi < s.length - 1; pi++) {
          if (s[pi] === '(') d++;
          else if (s[pi] === ')') d--;
          if (d === 0) { wrapsAll = false; break; }
        }
        if (wrapsAll) return evalJinjaExpr(s.slice(1, -1), scope).value;
      }

      // List literal
      if (s[0] === '[' && s[s.length - 1] === ']') {
        return splitTopLevelCommas(s.slice(1, -1)).map(function (it) { return evalJinjaExpr(it, scope).value; });
      }

      // Logical OR
      var orIdx = findTopLevelWord(s, 'or');
      if (orIdx !== -1) {
        return Boolean(evalJinjaExpr(s.slice(0, orIdx), scope).value) || Boolean(evalJinjaExpr(s.slice(orIdx + 2), scope).value);
      }

      // Logical AND
      var andIdx = findTopLevelWord(s, 'and');
      if (andIdx !== -1) {
        return Boolean(evalJinjaExpr(s.slice(0, andIdx), scope).value) && Boolean(evalJinjaExpr(s.slice(andIdx + 3), scope).value);
      }

      // Logical NOT
      if (/^not\s+/i.test(s)) {
        return !Boolean(evalJinjaExpr(s.replace(/^not\s+/i, ''), scope).value);
      }

      // Comparisons
      var cmpOps = ['==', '!=', '<=', '>=', '<', '>'];
      for (var ci = 0; ci < cmpOps.length; ci++) {
        var op = cmpOps[ci];
        var opIdx = findTopLevelOp(s, op);
        if (opIdx !== -1) {
          var l = evalJinjaExpr(s.slice(0, opIdx), scope).value;
          var r = evalJinjaExpr(s.slice(opIdx + op.length), scope).value;
          if (op === '==') return l == r;
          if (op === '!=') return l != r;
          if (op === '<=') return l <= r;
          if (op === '>=') return l >= r;
          if (op === '<') return l < r;
          if (op === '>') return l > r;
        }
      }

      // Membership: x in list
      var inIdx = findTopLevelWord(s, 'in');
      if (inIdx !== -1) {
        var needle = evalJinjaExpr(s.slice(0, inIdx), scope).value;
        var hay = evalJinjaExpr(s.slice(inIdx + 2), scope).value;
        if (Array.isArray(hay)) return hay.indexOf(needle) !== -1;
        if (typeof hay === 'string') return hay.indexOf(String(needle)) !== -1;
        if (hay && typeof hay === 'object') return Object.prototype.hasOwnProperty.call(hay, needle);
        return false;
      }

      // Arithmetic + - * /
      var addIdx = findTopLevelOp(s, '+');
      if (addIdx !== -1) {
        var la = evalJinjaExpr(s.slice(0, addIdx), scope).value;
        var ra = evalJinjaExpr(s.slice(addIdx + 1), scope).value;
        if (typeof la === 'string' || typeof ra === 'string') return String(la) + String(ra);
        return Number(la) + Number(ra);
      }
      var subIdx = findTopLevelOp(s, '-');
      if (subIdx > 0) {
        return Number(evalJinjaExpr(s.slice(0, subIdx), scope).value) - Number(evalJinjaExpr(s.slice(subIdx + 1), scope).value);
      }
      var mulIdx = findTopLevelOp(s, '*');
      if (mulIdx !== -1) {
        return Number(evalJinjaExpr(s.slice(0, mulIdx), scope).value) * Number(evalJinjaExpr(s.slice(mulIdx + 1), scope).value);
      }
      var divIdx = findTopLevelOp(s, '/');
      if (divIdx !== -1) {
        var denom = Number(evalJinjaExpr(s.slice(divIdx + 1), scope).value);
        return denom === 0 ? 0 : Number(evalJinjaExpr(s.slice(0, divIdx), scope).value) / denom;
      }

      // Filter chain (binds tighter than comparisons/logical/arithmetic ops in Jinja2)
      var filterChain = splitFilters(s);
      if (filterChain.length > 1) {
        var fVal = evalPrimaryJinja(filterChain[0], scope);
        var fSafe = false;
        if (fVal && typeof fVal === 'object' && fVal.__safe) {
          fSafe = true;
          fVal = fVal.value;
        }
        for (var fi = 1; fi < filterChain.length; fi++) {
          fVal = applyFilter(fVal, filterChain[fi], scope);
          if (fVal && typeof fVal === 'object' && fVal.__safe) {
            fSafe = true;
            fVal = fVal.value;
          }
        }
        return fSafe ? { __safe: true, value: fVal } : fVal;
      }

      // Function / Macro / Helper calls
      var callM = s.match(/^([A-Za-z_][A-Za-z0-9_.]*)\(([\s\S]*)\)$/);
      if (callM) {
        var fnPath = callM[1];
        var rawArgParts = callM[2].trim() ? splitTopLevelCommas(callM[2]) : [];
        var posArgs = [];
        var kwArgs = {};
        rawArgParts.forEach(function (ap) {
          var kwM = ap.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([\s\S]+)$/);
          if (kwM) kwArgs[kwM[1]] = evalJinjaExpr(kwM[2], scope).value;
          else posArgs.push(evalJinjaExpr(ap, scope).value);
        });

        if (fnPath === 'url_for') {
          if (typeof globals.url_for === 'function') return globals.url_for(posArgs[0], kwArgs);
          var ep = posArgs[0] || '';
          if (ep === 'static') return '/static/' + (kwArgs.filename || '');
          var qs = Object.keys(kwArgs).map(function (k) { return k + '=' + encodeURIComponent(kwArgs[k]); }).join('&');
          return '/' + ep + (qs ? '?' + qs : '');
        }
        if (fnPath === 'get_flashed_messages') {
          var flashes = globals.flashes || [];
          if (kwArgs.with_categories) return flashes.slice();
          return flashes.map(function (f) { return Array.isArray(f) ? f[1] : f; });
        }
        if (fnPath === 'range') {
          var arr = [];
          var start = posArgs.length > 1 ? Number(posArgs[0]) : 0;
          var end = posArgs.length > 1 ? Number(posArgs[1]) : Number(posArgs[0] || 0);
          for (var ri = start; ri < end; ri++) arr.push(ri);
          return arr;
        }
        if (macros[fnPath]) {
          var mac = macros[fnPath];
          var macScope = Object.assign({}, scope);
          mac.params.forEach(function (p, i) {
            if (Object.prototype.hasOwnProperty.call(kwArgs, p.name)) macScope[p.name] = kwArgs[p.name];
            else if (posArgs[i] !== undefined) macScope[p.name] = posArgs[i];
            else macScope[p.name] = p.defaultVal;
          });
          return { __safe: true, value: renderJinja(mac.body, macScope, partials, globals) };
        }
        // Object method call like session.get("role", "guest") or prices.items()
        var lastDot = fnPath.lastIndexOf('.');
        if (lastDot !== -1) {
          var objVal = evalPrimaryJinja(fnPath.slice(0, lastDot), scope);
          var meth = fnPath.slice(lastDot + 1);
          if (objVal && typeof objVal === 'object') {
            if (meth === 'get') {
              var k = posArgs[0];
              return Object.prototype.hasOwnProperty.call(objVal, k) && objVal[k] !== undefined
                ? objVal[k]
                : (posArgs[1] !== undefined ? posArgs[1] : null);
            }
            if (meth === 'items') {
              return Object.keys(objVal).map(function (k) { return [k, objVal[k]]; });
            }
            if (meth === 'values') return Object.values(objVal);
            if (meth === 'keys') return Object.keys(objVal);
            if (typeof objVal[meth] === 'function') return objVal[meth].apply(objVal, posArgs);
          }
        }
        return '';
      }

      // Variable + chained dot/bracket lookups: a.b["c"][0]
      var segs = [];
      var curSeg = '';
      for (var si = 0; si < s.length; si++) {
        var ch = s[si];
        if (ch === '.') {
          if (curSeg) segs.push({ kind: 'prop', val: curSeg });
          curSeg = '';
        } else if (ch === '[') {
          if (curSeg) segs.push({ kind: 'prop', val: curSeg });
          curSeg = '';
          var closeB = s.indexOf(']', si);
          var innerKey = evalJinjaExpr(s.slice(si + 1, closeB), scope).value;
          segs.push({ kind: 'idx', val: innerKey });
          si = closeB;
        } else {
          curSeg += ch;
        }
      }
      if (curSeg) segs.push({ kind: 'prop', val: curSeg });

      var cur = undefined;
      for (var kIdx = 0; kIdx < segs.length; kIdx++) {
        var seg = segs[kIdx];
        if (kIdx === 0) {
          if (seg.val === 'session') cur = globals.session || scope.session || {};
          else cur = scope[seg.val];
        } else {
          if (cur === null || cur === undefined) return undefined;
          cur = cur[seg.val];
        }
      }
      return cur;
    }

    function findTopLevelWord(str, word) {
      var depth = 0, inS = false, inD = false;
      var re = new RegExp('^' + word + '\\b', 'i');
      for (var i = 0; i < str.length; i++) {
        var c = str[i];
        if (c === "'" && !inD) { inS = !inS; continue; }
        if (c === '"' && !inS) { inD = !inD; continue; }
        if (!inS && !inD) {
          if (c === '(' || c === '[' || c === '{') depth++;
          else if (c === ')' || c === ']' || c === '}') depth--;
          else if (depth === 0 && (i === 0 || /\s|\)/.test(str[i - 1])) && re.test(str.slice(i))) {
            return i;
          }
        }
      }
      return -1;
    }

    function evalJinjaExpr(expr, scope) {
      var val = evalPrimaryJinja(expr, scope);
      if (val && typeof val === 'object' && val.__safe) {
        return { value: val.value, safe: true };
      }
      return { value: val, safe: false };
    }

    function parseAndRender(toks, start, stopTags, scope) {
      var out = '';
      var i = start;

      while (i < toks.length) {
        var tok = toks[i];
        if (tok.type === 'TEXT') {
          out += tok.val;
          i++;
          continue;
        }
        if (tok.type === 'EXPR') {
          var ev = evalJinjaExpr(tok.val, scope);
          if (ev.value !== undefined && ev.value !== null) {
            out += ev.safe ? String(ev.value) : escapeHtml(ev.value);
          }
          i++;
          continue;
        }
        if (tok.type === 'STMT') {
          var st = tok.val;
          var kw = st.split(/\s+/)[0];
          if (stopTags && stopTags.indexOf(kw) !== -1) {
            return { html: out, nextIndex: i, stopTag: kw, stopStmt: st };
          }

          // {% set x = expr %}
          var setM = st.match(/^set\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([\s\S]+)$/);
          if (setM) {
            scope[setM[1]] = evalJinjaExpr(setM[2], scope).value;
            i++;
            continue;
          }

          // {% include "partial.html" %}
          var incM = st.match(/^include\s+["']([^"']+)["']$/);
          if (incM) {
            var pSrc = partials[incM[1]];
            if (pSrc === undefined) throw new Error('TemplateNotFound: ' + incM[1]);
            out += renderJinja(pSrc, scope, partials, globals);
            i++;
            continue;
          }

          // {% from "macros.html" import name1, name2 %}
          var fromM = st.match(/^from\s+["']([^"']+)["']\s+import\s+(.+)$/);
          if (fromM) {
            var mFile = partials[fromM[1]];
            if (mFile === undefined) throw new Error('TemplateNotFound: ' + fromM[1]);
            var macDefRe = /\{%\s*macro\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*%\}([\s\S]*?)\{%\s*endmacro\s*%\}/g;
            var md;
            while ((md = macDefRe.exec(mFile)) !== null) {
              var mParams = md[2].trim() ? splitTopLevelCommas(md[2]).map(function (p) {
                var dp = p.split('=');
                return { name: dp[0].trim(), defaultVal: dp[1] ? evalJinjaExpr(dp[1], scope).value : undefined };
              }) : [];
              macros[md[1]] = { params: mParams, body: md[3] };
            }
            i++;
            continue;
          }

          // {% macro name(args) %} ... {% endmacro %}
          var macM = st.match(/^macro\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)$/);
          if (macM) {
            var macBodyToks = [];
            i++;
            while (i < toks.length && !(toks[i].type === 'STMT' && toks[i].val === 'endmacro')) {
              macBodyToks.push(toks[i]);
              i++;
            }
            i++; // skip endmacro
            var macBodyStr = macBodyToks.map(function (t) {
              if (t.type === 'TEXT') return t.val;
              if (t.type === 'EXPR') return '{{ ' + t.val + ' }}';
              return '{% ' + t.val + ' %}';
            }).join('');
            var paramsList = macM[2].trim() ? splitTopLevelCommas(macM[2]).map(function (p) {
              var dp = p.split('=');
              return { name: dp[0].trim(), defaultVal: dp[1] ? evalJinjaExpr(dp[1], scope).value : undefined };
            }) : [];
            macros[macM[1]] = { params: paramsList, body: macBodyStr };
            continue;
          }

          // {% with var = expr %} ... {% endwith %}
          var withM = st.match(/^with\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([\s\S]+)$/);
          if (withM) {
            var wScope = Object.assign({}, scope);
            wScope[withM[1]] = evalJinjaExpr(withM[2], scope).value;
            var wRes = parseAndRender(toks, i + 1, ['endwith'], wScope);
            out += wRes.html;
            i = wRes.nextIndex + 1;
            continue;
          }

          // {% if cond %} ... {% elif %} ... {% else %} ... {% endif %}
          if (kw === 'if') {
            var branches = [{ cond: st.slice(2).trim(), startIdx: i + 1 }];
            var scan = i + 1;
            var depth = 0;
            var endIfIdx = -1;
            while (scan < toks.length) {
              if (toks[scan].type === 'STMT') {
                var skw = toks[scan].val.split(/\s+/)[0];
                if (skw === 'if') depth++;
                else if (skw === 'endif') {
                  if (depth === 0) { endIfIdx = scan; break; }
                  depth--;
                } else if (depth === 0 && (skw === 'elif' || skw === 'else')) {
                  branches[branches.length - 1].endIdx = scan;
                  branches.push({
                    cond: skw === 'elif' ? toks[scan].val.slice(4).trim() : null,
                    startIdx: scan + 1
                  });
                }
              }
              scan++;
            }
            if (endIfIdx === -1) throw new Error('TemplateSyntaxError: Missing {% endif %}');
            branches[branches.length - 1].endIdx = endIfIdx;

            for (var bi = 0; bi < branches.length; bi++) {
              var br = branches[bi];
              if (br.cond === null || Boolean(evalJinjaExpr(br.cond, scope).value)) {
                out += parseAndRender(toks.slice(br.startIdx, br.endIdx), 0, null, scope).html;
                break;
              }
            }
            i = endIfIdx + 1;
            continue;
          }

          // {% for item in list %} ... {% else %} ... {% endfor %}
          if (kw === 'for') {
            var forM = st.match(/^for\s+([A-Za-z_][A-Za-z0-9_,\s]*)\s+in\s+([\s\S]+)$/);
            if (!forM) throw new Error('TemplateSyntaxError: Invalid for tag: ' + st);
            var loopVars = forM[1].split(',').map(function (v) { return v.trim(); });
            var iterable = evalJinjaExpr(forM[2], scope).value || [];
            if (!Array.isArray(iterable)) iterable = [];

            var fScan = i + 1, fDepth = 0, fElseIdx = -1, fEndIdx = -1;
            while (fScan < toks.length) {
              if (toks[fScan].type === 'STMT') {
                var fkw = toks[fScan].val.split(/\s+/)[0];
                if (fkw === 'for') fDepth++;
                else if (fkw === 'endfor') {
                  if (fDepth === 0) { fEndIdx = fScan; break; }
                  fDepth--;
                } else if (fkw === 'else' && fDepth === 0) {
                  fElseIdx = fScan;
                }
              }
              fScan++;
            }
            if (fEndIdx === -1) throw new Error('TemplateSyntaxError: Missing {% endfor %}');

            var bodySlice = toks.slice(i + 1, fElseIdx !== -1 ? fElseIdx : fEndIdx);
            var elseSlice = fElseIdx !== -1 ? toks.slice(fElseIdx + 1, fEndIdx) : null;

            if (iterable.length === 0) {
              if (elseSlice) {
                out += parseAndRender(elseSlice, 0, null, scope).html;
              }
            } else {
              for (var li = 0; li < iterable.length; li++) {
                var loopScope = Object.assign({}, scope);
                if (loopVars.length === 1) {
                  loopScope[loopVars[0]] = iterable[li];
                } else if (Array.isArray(iterable[li])) {
                  loopVars.forEach(function (lv, lvi) { loopScope[lv] = iterable[li][lvi]; });
                }
                loopScope.loop = {
                  index: li + 1,
                  index0: li,
                  first: li === 0,
                  last: li === iterable.length - 1,
                  length: iterable.length
                };
                out += parseAndRender(bodySlice, 0, null, loopScope).html;
              }
            }
            i = fEndIdx + 1;
            continue;
          }

          // Ignore standalone block/endblock tags if rendered directly
          if (kw === 'block' || kw === 'endblock') {
            i++;
            continue;
          }

          throw new Error('TemplateSyntaxError: Unknown tag "' + kw + '"');
        }
        i++;
      }

      return { html: out, nextIndex: i };
    }

    var rootScope = Object.assign({}, context || {});
    return parseAndRender(tokens, 0, null, rootScope).html;
  }

  /* ========================================================================
     4. INTERACTIVE FLASK ROUTE & REQUEST SIMULATOR
     Parses @app.route(...) and class-based add_url_rule(...), executes
     GET/POST requests with live session, flash, redirect, abort, SQLite,
     and Jinja2 render_template!
     ======================================================================== */

  function compileFlaskApp(pythonCode, templatesMap, seedSql) {
    var db = createSqliteEngine();
    if (seedSql) {
      var seedStr = Array.isArray(seedSql) ? seedSql.join('\n') : String(seedSql);
      db.runScript(seedStr);
    }

    var routes = [];
    var blueprintDefs = {};
    var blueprintRoutes = {};
    var registeredBlueprints = {};
    var errorHandlers = {};
    var functions = {};
    var moduleEnv = {};
    var sessionStore = {};
    var flashQueue = [];

    var lines = pythonCode.split('\n');
    var i = 0;

    function getIndent(l) {
      var m = l.match(/^(\s*)/);
      return m ? m[1].length : 0;
    }

    var pendingRoutes = [];
    var pendingErrorCode = null;
    while (i < lines.length) {
      var raw = lines[i];
      var st = raw.trim();
      var ind = getIndent(raw);

      if (!st || st.startsWith('#') || st.startsWith('import ') || st.startsWith('from ')) {
        i++;
        continue;
      }

      // bp = Blueprint("shop", __name__, url_prefix="/shop")
      var bpDefM = st.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*Blueprint\(\s*["']([^"']+)["']([^)]*)\)/);
      if (bpDefM) {
        var bpVar = bpDefM[1];
        var bpName = bpDefM[2];
        var prefM = bpDefM[3].match(/url_prefix\s*=\s*["']([^"']+)["']/);
        blueprintDefs[bpVar] = { name: bpName, prefix: prefM ? prefM[1].replace(/\/+$/, '') : '' };
        blueprintRoutes[bpVar] = blueprintRoutes[bpVar] || [];
        i++;
        continue;
      }

      // app.register_blueprint(shop_blueprint)
      var regBpM = st.match(/\.register_blueprint\(\s*([A-Za-z_][A-Za-z0-9_]*)/);
      if (regBpM) {
        registeredBlueprints[regBpM[1]] = true;
        i++;
        continue;
      }

      // @app.errorhandler(404)
      var errDec = st.match(/^@[A-Za-z_][A-Za-z0-9_]*\.errorhandler\(\s*(\d+)\s*\)/);
      if (errDec) {
        pendingErrorCode = parseInt(errDec[1], 10);
        i++;
        continue;
      }

      // @app.get("/path") / @bp.post("/path") / @app.route("/path", methods=[...])
      var shortDec = st.match(/^@([A-Za-z_][A-Za-z0-9_]*)\.(get|post|put|delete)\(\s*["']([^"']+)["']\s*\)/);
      if (shortDec) {
        pendingRoutes.push({ owner: shortDec[1], path: shortDec[3], methods: [shortDec[2].toUpperCase()] });
        i++;
        continue;
      }
      var routeDec = st.match(/^@([A-Za-z_][A-Za-z0-9_]*)\.route\(\s*["']([^"']+)["'](?:\s*,\s*methods\s*=\s*\[([^\]]+)\])?\s*\)/);
      if (routeDec) {
        var methods = routeDec[3]
          ? routeDec[3].split(',').map(function (m) { return m.replace(/["'\s]/g, '').toUpperCase(); })
          : ['GET'];
        pendingRoutes.push({ owner: routeDec[1], path: routeDec[2], methods: methods });
        i++;
        continue;
      }

      // add_url_rule("/path", "endpoint", self.handler, methods=[...])
      var urlRuleM = st.match(/\.add_url_rule\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*,\s*(?:self\.)?([A-Za-z_][A-Za-z0-9_]*)(?:\s*,\s*methods\s*=\s*\[([^\]]+)\])?\s*\)/);
      if (urlRuleM) {
        var rMethods = urlRuleM[4]
          ? urlRuleM[4].split(',').map(function (m) { return m.replace(/["'\s]/g, '').toUpperCase(); })
          : ['GET'];
        routes.push({ path: urlRuleM[1], endpoint: urlRuleM[2], fnName: urlRuleM[3], methods: rMethods });
        i++;
        continue;
      }

      // def func(args):
      var defM = st.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:$/);
      if (defM) {
        var fnName = defM[1];
        var params = defM[2].split(',').map(function (p) { return p.trim(); }).filter(function (p) { return p && p !== 'self'; });
        var bodyLines = [];
        i++;
        while (i < lines.length && (lines[i].trim() === '' || getIndent(lines[i]) > ind)) {
          bodyLines.push(lines[i]);
          i++;
        }
        functions[fnName] = { name: fnName, params: params, body: bodyLines, baseIndent: ind + 4 };
        bodyLines.forEach(function (bl) {
          var blRule = bl.trim().match(/\.add_url_rule\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*,\s*(?:self\.)?([A-Za-z_][A-Za-z0-9_]*)(?:\s*,\s*methods\s*=\s*\[([^\]]+)\])?\s*\)/);
          if (blRule) {
            var bMethods = blRule[4]
              ? blRule[4].split(',').map(function (m) { return m.replace(/["'\s]/g, '').toUpperCase(); })
              : ['GET'];
            routes.push({ path: blRule[1], endpoint: blRule[2], fnName: blRule[3], methods: bMethods });
          }
        });
        if (pendingErrorCode !== null) {
          errorHandlers[pendingErrorCode] = fnName;
          pendingErrorCode = null;
        }
        if (pendingRoutes.length) {
          pendingRoutes.forEach(function (pr) {
            if (blueprintDefs[pr.owner]) {
              blueprintRoutes[pr.owner] = blueprintRoutes[pr.owner] || [];
              blueprintRoutes[pr.owner].push({ path: pr.path, fnName: fnName, methods: pr.methods });
            } else {
              routes.push({ path: pr.path, endpoint: fnName, fnName: fnName, methods: pr.methods });
            }
          });
          pendingRoutes = [];
        }
        continue;
      }

      if (ind === 0 && !st.startsWith('class ') && !st.startsWith('if __name__') && !st.startsWith('app =')) {
        var eqI = findTopLevelOp(st, '=');
        if (eqI !== -1) {
          var varName = st.slice(0, eqI).trim();
          var rhsBuf = st.slice(eqI + 1).trim();
          var openCount = (rhsBuf.match(/[\[\{\(]/g) || []).length - (rhsBuf.match(/[\]\}\)]/g) || []).length;
          while (openCount > 0 && i + 1 < lines.length) {
            i++;
            rhsBuf += ' ' + lines[i].trim();
            openCount = (rhsBuf.match(/[\[\{\(]/g) || []).length - (rhsBuf.match(/[\]\}\)]/g) || []).length;
          }
          if (varName.indexOf('.') === -1) {
            try {
              moduleEnv[varName] = evalMiniPyExpr(rhsBuf, moduleEnv, db, null);
            } catch (_) {
              // ignore non-literal init statements
            }
          }
        }
      }

      i++;
    }

    // Mount registered Blueprint routes onto main routes table
    Object.keys(registeredBlueprints).forEach(function (bpVar) {
      var def = blueprintDefs[bpVar];
      var bpList = blueprintRoutes[bpVar] || [];
      if (!def) return;
      bpList.forEach(function (br) {
        var fullPath = (def.prefix + (br.path.startsWith('/') ? br.path : '/' + br.path)).replace(/\/+/g, '/');
        routes.push({
          path: fullPath,
          endpoint: def.name + '.' + br.fnName,
          fnName: br.fnName,
          methods: br.methods
        });
      });
    });

    function matchRoute(reqPath, method) {
      var cleanPath = reqPath.split('?')[0] || '/';
      if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;

      var matchedWrongMethod = null;
      for (var ri = 0; ri < routes.length; ri++) {
        var r = routes[ri];
        var paramNames = [];
        var paramTypes = [];
        var regexStr = '^' + r.path.replace(/<(?:(int|string):)?([A-Za-z_][A-Za-z0-9_]*)>/g, function (_, typ, pName) {
          paramNames.push(pName);
          paramTypes.push(typ || 'string');
          return typ === 'int' ? '(-?\\d+)' : '([^/]+)';
        }) + '$';
        var m = cleanPath.match(new RegExp(regexStr));
        if (m) {
          if (r.methods.indexOf(method.toUpperCase()) === -1) {
            matchedWrongMethod = { route: r, methodNotAllowed: true, params: {} };
            continue;
          }
          var extracted = {};
          paramNames.forEach(function (pn, idx) {
            extracted[pn] = paramTypes[idx] === 'int' ? parseInt(m[idx + 1], 10) : decodeURIComponent(m[idx + 1]);
          });
          return { route: r, methodNotAllowed: false, params: extracted };
        }
      }
      return matchedWrongMethod;
    }

    function buildUrlFor(endpoint, kwargs) {
      if (endpoint === 'static') return '/static/' + ((kwargs && kwargs.filename) || '');
      var found = routes.find(function (r) { return r.endpoint === endpoint || r.fnName === endpoint; });
      if (!found) return '/' + String(endpoint || '').replace(/\./g, '/');
      var url = found.path.replace(/<(?:(?:int|string):)?([A-Za-z_][A-Za-z0-9_]*)>/g, function (_, pn) {
        return kwargs && kwargs[pn] !== undefined ? encodeURIComponent(String(kwargs[pn])) : '';
      });
      return url;
    }

    function runErrorHandler(code, rawPath, reqMethod, fallbackHtml, fallbackText) {
      var handlerName = errorHandlers[code];
      if (handlerName && functions[handlerName]) {
        var errEnv = Object.assign({}, moduleEnv, { error: fallbackText, request: { method: reqMethod, args: {}, form: {}, headers: {} }, session: sessionStore });
        var errRes = executeFunctionBody(functions[handlerName], errEnv);
        if (errRes) {
          return {
            status: errRes.status || code,
            statusText: (errRes.status || code) + ' Error',
            path: rawPath,
            method: reqMethod,
            html: errRes.html || '',
            json: errRes.json || null,
            session: Object.assign({}, sessionStore),
            flashes: errRes.flashes || [],
            routes: routes.map(function (r) { return r.methods.join('/') + ' ' + r.path + ' -> ' + r.fnName; }),
            schema: db.getSchemaSnapshot()
          };
        }
      }
      return {
        status: code,
        statusText: fallbackText,
        path: rawPath,
        method: reqMethod,
        html: fallbackHtml,
        json: null,
        session: Object.assign({}, sessionStore),
        flashes: [],
        routes: routes.map(function (r) { return r.methods.join('/') + ' ' + r.path + ' -> ' + r.fnName; }),
        schema: db.getSchemaSnapshot()
      };
    }

    function executeFunctionBody(fn, localEnv) {
      var resultSignal = null;
      var continueSignal = false;

      function execFlaskBlock(blockLines, start, minIndent) {
        var idx = start;
        while (idx < blockLines.length && !resultSignal && !continueSignal) {
          var raw = blockLines[idx];
          var st = raw.trim();
          if (!st || st.startsWith('#')) { idx++; continue; }
          var ind = getIndent(raw);
          if (ind < minIndent) break;

          // Collect multi-line expression if parens/triple-quotes unclosed
          var fullSt = st;
          var pBal = (fullSt.match(/[\(\[\{]/g) || []).length - (fullSt.match(/[\)\]\}]/g) || []).length;
          while (pBal > 0 && idx + 1 < blockLines.length) {
            idx++;
            fullSt += ' ' + blockLines[idx].trim();
            pBal = (fullSt.match(/[\(\[\{]/g) || []).length - (fullSt.match(/[\)\]\}]/g) || []).length;
          }

          if (fullSt === 'continue') {
            continueSignal = true;
            return idx + 1;
          }
          if (fullSt === 'pass') {
            idx++;
            continue;
          }

          // with connection:
          if (/^with\s+/.test(fullSt) && fullSt.endsWith(':')) {
            var wEnd = idx + 1;
            while (wEnd < blockLines.length && (blockLines[wEnd].trim() === '' || getIndent(blockLines[wEnd]) > ind)) wEnd++;
            db.executeOne('BEGIN');
            try {
              execFlaskBlock(blockLines.slice(idx + 1, wEnd), 0, ind + 1);
              db.executeOne('COMMIT');
            } catch (wErr) {
              db.executeOne('ROLLBACK');
              throw wErr;
            }
            idx = wEnd;
            continue;
          }

          // for var in iterable:
          var forM = fullSt.match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([\s\S]+):$/);
          if (forM) {
            var iterItems = evalMiniPyExpr(forM[2], localEnv, db, null) || [];
            var fEnd = idx + 1;
            while (fEnd < blockLines.length && (blockLines[fEnd].trim() === '' || getIndent(blockLines[fEnd]) > ind)) fEnd++;
            var loopSlice = blockLines.slice(idx + 1, fEnd);
            for (var fi = 0; fi < iterItems.length && !resultSignal; fi++) {
              localEnv[forM[1]] = iterItems[fi];
              continueSignal = false;
              execFlaskBlock(loopSlice, 0, ind + 1);
            }
            continueSignal = false;
            idx = fEnd;
            continue;
          }

          // try / except
          if (fullSt === 'try:') {
            var tEnd = idx + 1;
            while (tEnd < blockLines.length && (blockLines[tEnd].trim() === '' || getIndent(blockLines[tEnd]) > ind)) tEnd++;
            var hasEx = tEnd < blockLines.length && /^except\b/.test(blockLines[tEnd].trim()) && getIndent(blockLines[tEnd]) === ind;
            var exEnd = tEnd;
            if (hasEx) {
              exEnd = tEnd + 1;
              while (exEnd < blockLines.length && (blockLines[exEnd].trim() === '' || getIndent(blockLines[exEnd]) > ind)) exEnd++;
            }
            try {
              execFlaskBlock(blockLines.slice(idx + 1, tEnd), 0, ind + 1);
            } catch (tErr) {
              if (hasEx) {
                execFlaskBlock(blockLines.slice(tEnd + 1, exEnd), 0, ind + 1);
              } else {
                throw tErr;
              }
            }
            idx = hasEx ? exEnd : tEnd;
            continue;
          }

          // if / elif / else
          if (/^if\s+([\s\S]+):$/.test(fullSt)) {
            var branches = [{ cond: fullSt.match(/^if\s+([\s\S]+):$/)[1], start: idx + 1 }];
            var sc = idx + 1;
            while (sc < blockLines.length) {
              var sRaw = blockLines[sc];
              var sTr = sRaw.trim();
              if (!sTr || sTr.startsWith('#')) { sc++; continue; }
              var sInd = getIndent(sRaw);
              if (sInd < ind) break;
              if (sInd === ind) {
                if (/^elif\s+([\s\S]+):$/.test(sTr)) {
                  branches[branches.length - 1].end = sc;
                  branches.push({ cond: sTr.match(/^elif\s+([\s\S]+):$/)[1], start: sc + 1 });
                } else if (/^else:$/.test(sTr)) {
                  branches[branches.length - 1].end = sc;
                  branches.push({ cond: null, start: sc + 1 });
                } else {
                  break;
                }
              }
              sc++;
            }
            branches[branches.length - 1].end = sc;
            for (var bi = 0; bi < branches.length; bi++) {
              var b = branches[bi];
              var ok = b.cond === null ? true : evalFlaskCondition(b.cond, localEnv, db);
              if (ok) {
                execFlaskBlock(blockLines.slice(b.start, b.end), 0, ind + 1);
                break;
              }
            }
            idx = sc;
            continue;
          }

          // abort(code)
          var abortM = fullSt.match(/^abort\((\d+)\)$/);
          if (abortM) {
            var code = parseInt(abortM[1], 10);
            resultSignal = { __abort: code };
            return idx;
          }

          // flash("msg") or flash("msg", "category")
          var flashM = fullSt.match(/^flash\(([\s\S]+)\)$/);
          if (flashM) {
            var fArgs = splitTopLevelCommas(flashM[1]).map(function (a) { return evalMiniPyExpr(a, localEnv, db, null); });
            flashQueue.push([fArgs[1] || 'message', String(fArgs[0] || '')]);
            idx++;
            continue;
          }

          // session.clear() / session.pop("key", None)
          if (fullSt === 'session.clear()') {
            Object.keys(sessionStore).forEach(function (k) { delete sessionStore[k]; });
            idx++;
            continue;
          }
          var sessPop = fullSt.match(/^session\.pop\(([\s\S]+)\)$/);
          if (sessPop) {
            var popArgs = splitTopLevelCommas(sessPop[1]).map(function (a) { return evalMiniPyExpr(a, localEnv, db, null); });
            delete sessionStore[popArgs[0]];
            idx++;
            continue;
          }

          // session["key"] = val
          var sessSet = fullSt.match(/^session\[([^\]]+)\]\s*=\s*([\s\S]+)$/);
          if (sessSet) {
            var sk = evalMiniPyExpr(sessSet[1], localEnv, db, null);
            var sv = evalMiniPyExpr(sessSet[2], localEnv, db, null);
            sessionStore[sk] = sv;
            idx++;
            continue;
          }

          // connection.commit() / connection.close() / connection.row_factory = ...
          if (/\.commit\(\)$/.test(fullSt)) {
            db.executeOne('COMMIT');
            idx++;
            continue;
          }
          if (/\.close\(\)$/.test(fullSt) || /\.row_factory\s*=/.test(fullSt)) {
            idx++;
            continue;
          }

          // list.append(...)
          var appM = fullSt.match(/^([A-Za-z_][A-Za-z0-9_]*)\.append\(([\s\S]+)\)$/);
          if (appM && Array.isArray(localEnv[appM[1]])) {
            localEnv[appM[1]].push(evalMiniPyExpr(appM[2], localEnv, db, null));
            idx++;
            continue;
          }

          // conn.execute(...) / connection.execute(...) / cursor.execute(...)
          var dbExecM = fullSt.match(/^([A-Za-z_][A-Za-z0-9_]*)\.execute\(([\s\S]+)\)$/);
          if (dbExecM) {
            var dArgs = splitTopLevelCommas(dbExecM[2]);
            var dSql = evalMiniPyExpr(dArgs[0], localEnv, db, null);
            var dParams = dArgs[1] ? evalMiniPyExpr(dArgs[1], localEnv, db, null) : [];
            var dRes = db.executeOne(String(dSql), Array.isArray(dParams) ? dParams : [dParams]);
            if (localEnv[dbExecM[1]] && typeof localEnv[dbExecM[1]] === 'object') {
              localEnv[dbExecM[1]].__rows = dRes.rows || [];
              localEnv[dbExecM[1]].rowcount = dRes.affected !== undefined ? dRes.affected : (dRes.rows ? dRes.rows.length : 0);
            }
            idx++;
            continue;
          }

          // Augmented assignment: x += 1
          var plusEqM = fullSt.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\+=\s*([\s\S]+)$/);
          if (plusEqM) {
            localEnv[plusEqM[1]] = Number(localEnv[plusEqM[1]] || 0) + Number(evalMiniPyExpr(plusEqM[2], localEnv, db, null) || 0);
            idx++;
            continue;
          }

          // return ...
          var retM = fullSt.match(/^return\s+([\s\S]+)$/);
          if (retM) {
            var retExpr = retM[1].trim();
            var redirM = retExpr.match(/^redirect\(([\s\S]+)\)$/);
            if (redirM) {
              var targetExpr = redirM[1].trim();
              var targetUrl = '/';
              var ufM = targetExpr.match(/^url_for\(([\s\S]+)\)$/);
              if (ufM) {
                var uParts = splitTopLevelCommas(ufM[1]);
                var epName = evalMiniPyExpr(uParts[0], localEnv, db, null);
                var kw = {};
                for (var ui = 1; ui < uParts.length; ui++) {
                  var eqU = uParts[ui].indexOf('=');
                  if (eqU !== -1) {
                    kw[uParts[ui].slice(0, eqU).trim()] = evalMiniPyExpr(uParts[ui].slice(eqU + 1), localEnv, db, null);
                  }
                }
                targetUrl = buildUrlFor(epName, kw);
              } else {
                targetUrl = String(evalMiniPyExpr(targetExpr, localEnv, db, null));
              }
              resultSignal = { status: 302, statusText: '302 Found', redirectTo: targetUrl, html: '', flashes: flashQueue.slice() };
              return idx;
            }

            var rtM = retExpr.match(/^render_template\(([\s\S]+)\)$/);
            if (rtM) {
              var rtParts = splitTopLevelCommas(rtM[1]);
              var tplName = evalMiniPyExpr(rtParts[0], localEnv, db, null);
              var tplCtx = {};
              for (var ti = 1; ti < rtParts.length; ti++) {
                var eqT = rtParts[ti].indexOf('=');
                if (eqT !== -1) {
                  tplCtx[rtParts[ti].slice(0, eqT).trim()] = evalMiniPyExpr(rtParts[ti].slice(eqT + 1), localEnv, db, null);
                }
              }
              var tplSrc = (templatesMap || {})[tplName];
              if (!tplSrc) {
                resultSignal = {
                  status: 500,
                  statusText: '500 TemplateNotFound',
                  html: '<h1>TemplateNotFound</h1><p>Could not find template <code>' + escapeHtml(tplName) + '</code>.</p>'
                };
                return idx;
              }
              var consumedFlashes = flashQueue.slice();
              flashQueue = [];
              var rendered = renderJinja(tplSrc, tplCtx, templatesMap, {
                url_for: buildUrlFor,
                flashes: consumedFlashes,
                session: sessionStore
              });
              resultSignal = { status: 200, statusText: '200 OK', html: rendered, flashes: consumedFlashes };
              return idx;
            }

            var tupleParts = splitTopLevelCommas(retExpr);
            var statusCode = 200;
            var bodyVal = evalMiniPyExpr(tupleParts[0], localEnv, db, null);
            if (tupleParts.length === 2 && /^\d{3}$/.test(tupleParts[1].trim())) {
              statusCode = parseInt(tupleParts[1].trim(), 10);
            }
            var flNow = flashQueue.slice();
            if (bodyVal && typeof bodyVal === 'object' && bodyVal.__json) {
              resultSignal = {
                status: statusCode,
                statusText: statusCode === 200 ? '200 OK' : statusCode + ' Response',
                html: bodyVal.body,
                json: bodyVal.data,
                contentType: 'application/json',
                flashes: flNow
              };
            } else {
              var htmlBody = String(bodyVal === null || bodyVal === undefined ? '' : bodyVal);
              resultSignal = {
                status: statusCode,
                statusText: statusCode === 200 ? '200 OK' : (statusCode === 404 ? '404 Not Found' : statusCode + ' Response'),
                html: htmlBody,
                json: null,
                flashes: flNow
              };
            }
            return idx;
          }

          // Assignment
          var eqPos = findTopLevelOp(fullSt, '=');
          if (eqPos !== -1) {
            var lhs = fullSt.slice(0, eqPos).trim();
            var rhs = fullSt.slice(eqPos + 1).trim();
            localEnv[lhs] = evalMiniPyExpr(rhs, localEnv, db, null);
            idx++;
            continue;
          }

          idx++;
        }
        return idx;
      }

      execFlaskBlock(fn.body, 0, fn.baseIndent);
      return resultSignal;
    }

    function handleRequest(method, rawPath, formData, depth, headers, noFollow) {
      var reqMethod = (method || 'GET').toUpperCase();
      var redirectDepth = depth || 0;
      var pathParts = (rawPath || '/').split('?');
      var cleanPath = pathParts[0] || '/';
      var queryArgs = {};
      if (pathParts[1]) {
        pathParts[1].split('&').forEach(function (pair) {
          if (!pair) return;
          var kv = pair.split('=');
          queryArgs[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
        });
      }

      var matched = matchRoute(cleanPath, reqMethod);
      if (!matched) {
        return runErrorHandler(
          404,
          rawPath,
          reqMethod,
          '<h1>404 Not Found</h1><p>No Flask route matched <code>' + escapeHtml(cleanPath) + '</code>.</p>',
          '404 Not Found'
        );
      }
      if (matched.methodNotAllowed) {
        return {
          status: 405,
          statusText: '405 Method Not Allowed',
          path: rawPath,
          method: reqMethod,
          html: '<h1>405 Method Not Allowed</h1><p>Route <code>' + escapeHtml(matched.route.path) + '</code> only allows: ' + matched.route.methods.join(', ') + '.</p>',
          json: null,
          session: Object.assign({}, sessionStore),
          flashes: [],
          routes: routes.map(function (r) { return r.methods.join('/') + ' ' + r.path + ' -> ' + r.fnName; }),
          schema: db.getSchemaSnapshot()
        };
      }

      var fn = functions[matched.route.fnName];
      if (!fn) {
        return {
          status: 500,
          statusText: '500 Internal Server Error',
          path: rawPath,
          method: reqMethod,
          html: '<h1>500 Error</h1><p>Handler function <code>' + escapeHtml(matched.route.fnName) + '</code> not found.</p>',
          json: null,
          session: Object.assign({}, sessionStore),
          flashes: [],
          routes: routes.map(function (r) { return r.methods.join('/') + ' ' + r.path + ' -> ' + r.fnName; }),
          schema: db.getSchemaSnapshot()
        };
      }

      var localEnv = Object.assign({}, moduleEnv, matched.params);
      localEnv.request = {
        method: reqMethod,
        args: queryArgs,
        form: formData || {},
        headers: headers || {}
      };
      localEnv.session = sessionStore;

      var resultSignal = null;
      try {
        resultSignal = executeFunctionBody(fn, localEnv);
      } catch (err) {
        return {
          status: 500,
          statusText: '500 Runtime Error',
          path: rawPath,
          method: reqMethod,
          html: '<h1>500 Error</h1><pre>' + escapeHtml(err.message) + '</pre>',
          json: null,
          session: Object.assign({}, sessionStore),
          flashes: flashQueue.slice(),
          routes: routes.map(function (r) { return r.methods.join('/') + ' ' + r.path + ' -> ' + r.fnName; }),
          schema: db.getSchemaSnapshot()
        };
      }

      if (resultSignal && resultSignal.__abort) {
        var ac = resultSignal.__abort;
        var aLabel = ac === 403 ? '403 Forbidden' : (ac === 404 ? '404 Not Found' : ac + ' Error');
        return runErrorHandler(
          ac,
          rawPath,
          reqMethod,
          '<h1>' + aLabel + '</h1><p>Access blocked by <code>abort(' + ac + ')</code>.</p>',
          aLabel
        );
      }

      if (!resultSignal) {
        resultSignal = { status: 200, statusText: '200 OK', html: '', json: null };
      }

      if (resultSignal.status === 302 && resultSignal.redirectTo && !noFollow && redirectDepth < 3) {
        var rawRedirect = resultSignal.redirectTo;
        var rawFlashes = (resultSignal.flashes || flashQueue).slice();
        var followed = handleRequest('GET', rawRedirect, {}, redirectDepth + 1, {}, false);
        followed.redirectedFrom = reqMethod + ' ' + rawPath + ' (302 -> ' + rawRedirect + ')';
        followed.redirectLocation = rawRedirect;
        if (!followed.flashes || !followed.flashes.length) followed.flashes = rawFlashes;
        return followed;
      }

      return {
        status: resultSignal.status,
        statusText: resultSignal.statusText,
        path: rawPath,
        method: reqMethod,
        html: resultSignal.html,
        json: resultSignal.json || null,
        contentType: resultSignal.contentType || 'text/html',
        redirectedTo: resultSignal.redirectTo || null,
        redirectLocation: resultSignal.redirectTo || null,
        session: Object.assign({}, sessionStore),
        flashes: resultSignal.flashes || flashQueue.slice(),
        routes: routes.map(function (r) { return r.methods.join('/') + ' ' + r.path + ' -> ' + r.fnName; }),
        schema: db.getSchemaSnapshot()
      };
    }

    function evalFlaskCondition(condStr, env, dbRef) {
      return Boolean(evalMiniPyExpr(condStr, env, dbRef, null));
    }

    return {
      request: function (method, path, form, headers, opts) {
        return handleRequest(method, path, form, 0, headers || {}, Boolean(opts && opts.noFollow));
      },
      queryDb: function (sql, params) {
        return db.executeOne(sql, params || []);
      },
      getRoutes: function () { return routes.slice(); },
      setSession: function (obj) {
        Object.keys(sessionStore).forEach(function (k) { delete sessionStore[k]; });
        Object.assign(sessionStore, obj || {});
      },
      getSession: function () { return Object.assign({}, sessionStore); },
      getSchema: function () { return db.getSchemaSnapshot(); }
    };
  }

  /* ========================================================================
     5. LIVE HTMX FRAGMENT SWAP SIMULATOR (10 Scenarios, Full Page Reloads: 0)
     Parses learner HTMX attributes from editor HTML and executes realistic
     DOM fragment swaps + Out-of-Band (hx-swap-oob) updates + Wire Inspector.
     ======================================================================== */

  function parseHtmxAttrs(code) {
    var src = String(code || '').replace(/<!--[\s\S]*?-->/g, '');
    function grab(name) {
      var m = src.match(new RegExp(name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i'));
      return m ? (m[1] !== undefined ? m[1] : m[2]) : null;
    }
    return {
      hxGet: grab('hx-get'),
      hxPost: grab('hx-post'),
      hxDelete: grab('hx-delete'),
      hxTarget: grab('hx-target'),
      hxSwap: grab('hx-swap'),
      hxTrigger: grab('hx-trigger'),
      hxConfirm: grab('hx-confirm'),
      hxHeaders: grab('hx-headers'),
      hasOob: /hx-swap-oob\s*=\s*["']true["']/i.test(src),
      raw: src
    };
  }

  function createHtmxSimulator(scenario, userCode) {
    var attrs = parseHtmxAttrs(userCode);
    var state = {
      scenario: scenario,
      fullPageReloads: 0,
      coins: 120,
      burgerStock: 12,
      pendingCount: 2,
      items: [
        { id: 1, name: 'Burger', shop: 'Canteen', price: 30, stock: 12 },
        { id: 2, name: 'Tea', shop: 'Canteen', price: 10, stock: 8 },
        { id: 3, name: 'Samosa', shop: 'Canteen', price: 15, stock: 20 },
        { id: 4, name: 'Notebook', shop: 'Stationary', price: 20, stock: 8 },
        { id: 5, name: 'Pen', shop: 'Stationary', price: 5, stock: 14 }
      ],
      requests: [
        { id: 4, vendor: 'canteen_vendor', label: 'Change Tea price -> 12 coins' },
        { id: 5, vendor: 'stat_vendor', label: 'Add Marker (18 coins)' }
      ],
      topups: [
        { id: 2, username: 'nadia', amount: 50 },
        { id: 3, username: 'tarik', amount: 80 }
      ],
      works: [
        { id: 1, title: 'Math Sheet Notes', category: 'Homework', reward: 25, status: 'open' },
        { id: 2, title: 'Club Poster Banner', category: 'Design', reward: 40, status: 'open' },
        { id: 3, title: 'Fix Python Loop', category: 'Coding', reward: 50, status: 'open' }
      ],
      activeFilter: 'All',
      searchQuery: '',
      feedbackText: 'Waiting for check...',
      csrfText: 'Ready',
      wireLog: [],
      lastSwappedIds: []
    };

    function validateConfig() {
      if (scenario === 'shop-buy-row') {
        var ok1 = attrs.hxPost === '/items/1/buy' && attrs.hxTarget === '#item-row-1' && attrs.hxSwap === 'outerHTML';
        return { ok: ok1, reason: ok1 ? 'Ready: click Buy Burger to swap only #item-row-1' : 'Add hx-post="/items/1/buy", hx-target="#item-row-1", and hx-swap="outerHTML"' };
      }
      if (scenario === 'shop-filter-tbody') {
        var ok2 = attrs.hxGet === '/shop/items?category=Canteen' && attrs.hxTarget === '#shop-table-body' && attrs.hxSwap === 'innerHTML';
        return { ok: ok2, reason: ok2 ? 'Ready: click Canteen Only to swap #shop-table-body' : 'Add hx-get="/shop/items?category=Canteen", hx-target="#shop-table-body", and hx-swap="innerHTML"' };
      }
      if (scenario === 'shop-live-search') {
        var ok3 = attrs.hxGet === '/shop/search' && attrs.hxTarget === '#shop-results' && /delay:\s*\d+ms/i.test(attrs.hxTrigger || '');
        return { ok: ok3, reason: ok3 ? 'Ready: type in the search box to filter live' : 'Add hx-get="/shop/search", hx-trigger="keyup changed delay:300ms", and hx-target="#shop-results"' };
      }
      if (scenario === 'admin-delete-row') {
        var ok4 = attrs.hxPost === '/admin/requests/4/reject' && Boolean(attrs.hxConfirm) && attrs.hxSwap === 'delete';
        return { ok: ok4, reason: ok4 ? 'Ready: click Reject to confirm & delete #req-row-4' : 'Add hx-post="/admin/requests/4/reject", hx-confirm="...", and hx-swap="delete"' };
      }
      if (scenario === 'shop-buy-oob') {
        var ok5 = /id\s*=\s*["']wallet-coins["']/i.test(attrs.raw) && attrs.hasOob;
        return { ok: ok5, reason: ok5 ? 'Ready: click Buy Burger to swap row + #wallet-coins OOB' : 'Include id="wallet-coins" and hx-swap-oob="true" in the server fragment' };
      }
      if (scenario === 'admin-approve-oob') {
        var ok6 = /id\s*=\s*["']pending-count["']/i.test(attrs.raw) && attrs.hasOob;
        return { ok: ok6, reason: ok6 ? 'Ready: click Approve to delete row + update #pending-count OOB' : 'Add hx-swap-oob="true" on #pending-count (and hx-post/hx-target/hx-swap="delete" on button)' };
      }
      if (scenario === 'works-board-live') {
        var ok7 = attrs.hxPost === '/works/create' && attrs.hxSwap === 'afterbegin' && attrs.hxGet === '/works/filter' && attrs.hxTarget === '#work-list';
        return { ok: ok7, reason: ok7 ? 'Ready: post a work or filter categories with 0 reloads' : 'Wire form with hx-post="/works/create" hx-target="#work-list" hx-swap="afterbegin" and select with hx-get="/works/filter"' };
      }
      if (scenario === 'analytics-htmx-filter') {
        var ok8 = attrs.hxGet === '/analytics/fragment' && attrs.hxTarget === '#analytics-panel' && /change/i.test(attrs.hxTrigger || '');
        return { ok: ok8, reason: ok8 ? 'Ready: switch shops to live-swap KPI cards & chart' : 'Add hx-get="/analytics/fragment", hx-target="#analytics-panel", and hx-trigger="change"' };
      }
      if (scenario === 'htmx-debug-target') {
        var ok9 = attrs.hxPost === '/shop/ping' && attrs.hxTarget === '#item-feedback';
        return { ok: ok9, reason: ok9 ? 'Ready: target matches #item-feedback cleanly' : 'Silent HTMX bug: hx-target="' + (attrs.hxTarget || 'missing') + '" does not match #item-feedback!' };
      }
      if (scenario === 'htmx-csrf-action') {
        var ok10 = attrs.hxPost === '/shop/secure-buy' && Boolean(attrs.hxHeaders) && /X-CSRF-Token/i.test(attrs.hxHeaders);
        return { ok: ok10, reason: ok10 ? 'Ready: X-CSRF-Token header attached via hx-headers' : 'Missing CSRF header! Add hx-headers=\'{"X-CSRF-Token": "tok_school_99"}\'' };
      }
      return { ok: true, reason: 'Ready' };
    }

    function trigger(action, payload) {
      var check = validateConfig();
      state.lastSwappedIds = [];
      if (!check.ok && scenario !== 'htmx-debug-target' && scenario !== 'htmx-csrf-action') {
        state.wireLog.unshift({
          method: 'BLOCKED',
          url: '(incomplete HTMX attributes)',
          status: 400,
          headers: { 'HX-Request': 'true' },
          fragment: '<!-- ' + check.reason + ' -->',
          swapped: []
        });
        return state;
      }

      if (scenario === 'shop-buy-row' && action === 'buy-burger') {
        if (state.burgerStock > 0) state.burgerStock -= 1;
        state.items[0].stock = state.burgerStock;
        var frag1 = '<tr id="item-row-1"><td>Burger</td><td>30 coins</td><td>' + state.burgerStock + ' left</td><td>Bought!</td></tr>';
        state.lastSwappedIds = ['item-row-1'];
        state.wireLog.unshift({ method: 'POST', url: '/items/1/buy', status: 200, headers: { 'HX-Request': 'true' }, fragment: frag1, swapped: ['#item-row-1 (outerHTML)'] });
      } else if (scenario === 'shop-filter-tbody' && action === 'filter-canteen') {
        state.activeFilter = state.activeFilter === 'Canteen' ? 'All' : 'Canteen';
        var filtered = state.activeFilter === 'Canteen' ? state.items.filter(function (x) { return x.shop === 'Canteen'; }) : state.items;
        var frag2 = filtered.map(function (x) { return '<tr><td>' + x.name + '</td><td>' + x.shop + '</td><td>' + x.price + 'c</td></tr>'; }).join('\n');
        state.lastSwappedIds = ['shop-table-body'];
        state.wireLog.unshift({ method: 'GET', url: '/shop/items?category=' + state.activeFilter, status: 200, headers: { 'HX-Request': 'true' }, fragment: frag2, swapped: ['#shop-table-body (innerHTML)'] });
      } else if (scenario === 'shop-live-search' && action === 'search') {
        state.searchQuery = String((payload && payload.q) || '');
        var qLow = state.searchQuery.toLowerCase();
        var matches = state.items.filter(function (x) { return !qLow || x.name.toLowerCase().indexOf(qLow) !== -1 || x.shop.toLowerCase().indexOf(qLow) !== -1; });
        var frag3 = matches.map(function (x) { return '<tr><td>' + x.name + '</td><td>' + x.shop + '</td><td>' + x.price + 'c</td></tr>'; }).join('\n') || '<tr><td colspan="3">No matching items</td></tr>';
        state.lastSwappedIds = ['shop-results'];
        state.wireLog.unshift({ method: 'GET', url: '/shop/search?q=' + encodeURIComponent(state.searchQuery), status: 200, headers: { 'HX-Request': 'true' }, fragment: frag3, swapped: ['#shop-results (innerHTML)'] });
      } else if (scenario === 'admin-delete-row' && action === 'reject-req') {
        var reqId = (payload && payload.id) || 4;
        state.requests = state.requests.filter(function (r) { return r.id !== reqId; });
        state.lastSwappedIds = ['req-row-' + reqId];
        state.wireLog.unshift({ method: 'POST', url: '/admin/requests/' + reqId + '/reject', status: 200, headers: { 'HX-Request': 'true' }, fragment: '<!-- 200 OK empty body + hx-swap="delete" -->', swapped: ['#req-row-' + reqId + ' (deleted)'] });
      } else if (scenario === 'shop-buy-oob' && action === 'buy-burger') {
        if (state.burgerStock > 0 && state.coins >= 30) {
          state.burgerStock -= 1;
          state.coins -= 30;
          state.items[0].stock = state.burgerStock;
        }
        var frag5 = '<tr id="item-row-1"><td>Burger</td><td>' + state.burgerStock + ' left</td></tr>\n<span id="wallet-coins" hx-swap-oob="true">' + state.coins + ' coins</span>';
        state.lastSwappedIds = ['item-row-1', 'wallet-coins'];
        state.wireLog.unshift({ method: 'POST', url: '/items/1/buy', status: 200, headers: { 'HX-Request': 'true' }, fragment: frag5, swapped: ['#item-row-1 (outerHTML)', '#wallet-coins (OOB)'] });
      } else if (scenario === 'admin-approve-oob' && action === 'approve-topup') {
        var tid = (payload && payload.id) || 2;
        state.topups = state.topups.filter(function (t) { return t.id !== tid; });
        state.pendingCount = state.topups.length;
        var frag6 = '<span id="pending-count" hx-swap-oob="true">' + state.pendingCount + '</span>';
        state.lastSwappedIds = ['pending-count'];
        state.wireLog.unshift({ method: 'POST', url: '/admin/topups/' + tid + '/approve', status: 200, headers: { 'HX-Request': 'true' }, fragment: frag6, swapped: ['#topup-row-' + tid + ' (deleted)', '#pending-count (OOB)'] });
      } else if (scenario === 'works-board-live') {
        if (action === 'post-work') {
          var title = String((payload && payload.title) || 'Lab Notes').trim() || 'Lab Notes';
          var cat = String((payload && payload.category) || 'Design');
          var newWork = { id: state.works.length + 10, title: title, category: cat, reward: 35, status: 'open' };
          state.works.unshift(newWork);
          var frag7a = '<div class="mini-work-card" id="work-' + newWork.id + '"><strong>' + escapeHtml(title) + '</strong> (' + escapeHtml(cat) + ' · 35c)</div>';
          state.lastSwappedIds = ['work-list'];
          state.wireLog.unshift({ method: 'POST', url: '/works/create', status: 200, headers: { 'HX-Request': 'true' }, fragment: frag7a, swapped: ['#work-list (afterbegin)'] });
        } else if (action === 'filter-works') {
          state.activeFilter = String((payload && payload.category) || 'All');
          var wFiltered = state.activeFilter === 'All' ? state.works : state.works.filter(function (w) { return w.category === state.activeFilter; });
          var frag7b = wFiltered.map(function (w) { return '<div class="mini-work-card">' + escapeHtml(w.title) + ' (' + w.category + ')</div>'; }).join('\n');
          state.lastSwappedIds = ['work-list'];
          state.wireLog.unshift({ method: 'GET', url: '/works/filter?category=' + encodeURIComponent(state.activeFilter), status: 200, headers: { 'HX-Request': 'true' }, fragment: frag7b, swapped: ['#work-list (innerHTML)'] });
        }
      } else if (scenario === 'analytics-htmx-filter' && action === 'filter-shop') {
        state.activeFilter = String((payload && payload.shop) || 'All');
        var rev = state.activeFilter === 'Canteen' ? 300 : (state.activeFilter === 'Stationary' ? 70 : 370);
        var orders = state.activeFilter === 'Canteen' ? 9 : (state.activeFilter === 'Stationary' ? 3 : 12);
        var frag8 = '<div class="kpi">Shop: ' + escapeHtml(state.activeFilter) + ' | Revenue: ' + rev + ' coins | Orders: ' + orders + '</div>';
        state.lastSwappedIds = ['analytics-panel'];
        state.wireLog.unshift({ method: 'GET', url: '/analytics/fragment?shop=' + encodeURIComponent(state.activeFilter), status: 200, headers: { 'HX-Request': 'true' }, fragment: frag8, swapped: ['#analytics-panel (innerHTML)'] });
      } else if (scenario === 'htmx-debug-target' && action === 'ping') {
        if (!check.ok) {
          state.wireLog.unshift({ method: 'POST', url: '/shop/ping', status: 200, headers: { 'HX-Request': 'true' }, fragment: '<span>In stock: 12 Burgers</span>\n<!-- WARNING: Target ' + (attrs.hxTarget || '(none)') + ' not found in DOM! -->', swapped: ['(0 elements matched!)'] });
        } else {
          state.feedbackText = 'In stock: 12 Burgers (swapped live!)';
          state.lastSwappedIds = ['item-feedback'];
          state.wireLog.unshift({ method: 'POST', url: '/shop/ping', status: 200, headers: { 'HX-Request': 'true' }, fragment: '<span>In stock: 12 Burgers (swapped live!)</span>', swapped: ['#item-feedback (innerHTML)'] });
        }
      } else if (scenario === 'htmx-csrf-action' && action === 'secure-buy') {
        if (!check.ok) {
          state.csrfText = '403 Forbidden: Missing X-CSRF-Token header!';
          state.wireLog.unshift({ method: 'POST', url: '/shop/secure-buy', status: 403, headers: { 'HX-Request': 'true' }, fragment: 'Invalid CSRF token', swapped: [] });
        } else {
          state.csrfText = '200 OK: Purchase verified with X-CSRF-Token!';
          state.lastSwappedIds = ['csrf-result'];
          state.wireLog.unshift({ method: 'POST', url: '/shop/secure-buy', status: 200, headers: { 'HX-Request': 'true', 'X-CSRF-Token': 'tok_school_99' }, fragment: '<span>Purchase verified safely!</span>', swapped: ['#csrf-result (innerHTML)'] });
        }
      }
      return state;
    }

    return {
      state: state,
      attrs: attrs,
      validateConfig: validateConfig,
      trigger: trigger
    };
  }

  window.StudySandbox = {
    createSqliteEngine: createSqliteEngine,
    runPythonSqlite: runPythonSqlite,
    renderJinja: renderJinja,
    compileFlaskApp: compileFlaskApp,
    createHtmxSimulator: createHtmxSimulator,
    escapeHtml: escapeHtml
  };
})();

(function (root) {
  'use strict';

  var SAFE_ID_RE = /^[a-z0-9-]+$/;
  var PERCENT_MILESTONES = [25, 50, 75, 100];

  function collectSections(curriculum) {
    if (!curriculum || !Array.isArray(curriculum.sections)) {
      return [];
    }
    return curriculum.sections;
  }

  function getValidStepIds(curriculum) {
    var set = {};
    var sections = collectSections(curriculum);
    for (var si = 0; si < sections.length; si++) {
      var topics = sections[si].topics || [];
      for (var ti = 0; ti < topics.length; ti++) {
        var subs = topics[ti].subtopics || [];
        for (var subi = 0; subi < subs.length; subi++) {
          var steps = subs[subi].steps || [];
          for (var sti = 0; sti < steps.length; sti++) {
            var id = steps[sti] && steps[sti].id;
            if (typeof id === 'string' && SAFE_ID_RE.test(id)) {
              set[id] = true;
            }
          }
        }
      }
    }
    return set;
  }

  function computeProgressStats(curriculum, completedSteps) {
    var doneMap = completedSteps && typeof completedSteps === 'object' ? completedSteps : {};
    var sections = collectSections(curriculum);
    var total = 0;
    var done = 0;
    var sectionStats = [];

    for (var si = 0; si < sections.length; si++) {
      var sec = sections[si];
      var secTotal = 0;
      var secDone = 0;
      var topics = sec.topics || [];
      for (var ti = 0; ti < topics.length; ti++) {
        var subs = topics[ti].subtopics || [];
        for (var subi = 0; subi < subs.length; subi++) {
          var steps = subs[subi].steps || [];
          for (var sti = 0; sti < steps.length; sti++) {
            var st = steps[sti];
            if (!st || !st.id) continue;
            secTotal += 1;
            total += 1;
            if (doneMap[st.id]) {
              secDone += 1;
              done += 1;
            }
          }
        }
      }
      sectionStats.push({
        id: sec.id,
        title: sec.title || sec.id,
        shortTitle: sec.shortTitle || sec.title || sec.id,
        done: secDone,
        total: secTotal,
        percent: secTotal > 0 ? Math.round((secDone / secTotal) * 100) : 0
      });
    }

    var percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      done: done,
      total: total,
      percent: percent,
      sections: sectionStats
    };
  }

  function serializeProgressTxt(curriculum, completedSteps) {
    var doneMap = completedSteps && typeof completedSteps === 'object' ? completedSteps : {};
    var stats = computeProgressStats(curriculum, doneMap);
    var sections = collectSections(curriculum);
    var lines = [
      '# Zero to Flask — Study Progress',
      '# Manual Edit Guide: change [ ] to [x] (or [x] to [ ]) on any step line, save this file, and reload the app.',
      '# Overall: ' + stats.done + '/' + stats.total + ' (' + stats.percent + '%)',
      ''
    ];

    for (var si = 0; si < sections.length; si++) {
      var sec = sections[si];
      var secStat = stats.sections[si] || { done: 0, total: 0 };
      lines.push('## ' + (sec.title || sec.id) + ' (' + secStat.done + '/' + secStat.total + ')');
      var topics = sec.topics || [];
      for (var ti = 0; ti < topics.length; ti++) {
        var subs = topics[ti].subtopics || [];
        for (var subi = 0; subi < subs.length; subi++) {
          var steps = subs[subi].steps || [];
          for (var sti = 0; sti < steps.length; sti++) {
            var st = steps[sti];
            if (!st || !st.id) continue;
            var mark = doneMap[st.id] ? 'x' : ' ';
            var cleanTitle = String(st.title || '').replace(/[\r\n]+/g, ' ').trim();
            lines.push('[' + mark + '] ' + st.id + ' | ' + cleanTitle);
          }
        }
      }
      lines.push('');
    }

    return lines.join('\n');
  }

  function parseProgressTxt(rawText, validIdsObj) {
    var completedSteps = {};
    var validLineCount = 0;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return { completedSteps: completedSteps, completedCount: 0, validLineCount: 0 };
    }

    var hasAllowlist = validIdsObj && typeof validIdsObj === 'object' && Object.keys(validIdsObj).length > 0;
    var lines = rawText.split(/\r?\n/);

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line || line.charAt(0) === '#') {
        continue;
      }

      var id = null;
      var isDone = false;

      // Primary checklist syntax: [x] step-id | Optional title   OR   [ ] step-id
      var boxMatch = line.match(/^\[([^\]]*)\]\s+([a-z0-9-]+)(?:\s*\|.*)?$/i);
      if (boxMatch) {
        var boxVal = boxMatch[1].trim().toLowerCase();
        id = boxMatch[2].trim().toLowerCase();
        isDone = boxVal === 'x' || boxVal === '✓' || boxVal === '✔' || boxVal === 'done' || boxVal === '1' || boxVal === 'yes' || boxVal === 'true';
      } else {
        // Forgiving key-value syntax: step-id: done   OR   step-id = true
        var kvMatch = line.match(/^([a-z0-9-]+)\s*[:=]\s*([a-z0-9✓✔]+)(?:\s*\|.*)?$/i);
        if (kvMatch) {
          id = kvMatch[1].trim().toLowerCase();
          var val = kvMatch[2].trim().toLowerCase();
          isDone = val === 'x' || val === '✓' || val === '✔' || val === 'done' || val === 'complete' || val === 'completed' || val === 'true' || val === 'yes' || val === '1';
        }
      }

      if (!id || id.length > 64 || !SAFE_ID_RE.test(id)) {
        continue;
      }
      if (hasAllowlist && !validIdsObj[id]) {
        continue;
      }

      validLineCount += 1;
      if (isDone) {
        completedSteps[id] = true;
      }
    }

    return {
      completedSteps: completedSteps,
      completedCount: Object.keys(completedSteps).length,
      validLineCount: validLineCount
    };
  }

  function sanitizeCompletedMap(rawMap, validIdsObj) {
    var out = {};
    if (!rawMap || typeof rawMap !== 'object') {
      return out;
    }
    var hasAllowlist = validIdsObj && typeof validIdsObj === 'object' && Object.keys(validIdsObj).length > 0;
    var keys = Object.keys(rawMap);
    for (var i = 0; i < keys.length; i++) {
      var k = String(keys[i]).trim().toLowerCase();
      if (!rawMap[keys[i]]) continue;
      if (!k || k.length > 64 || !SAFE_ID_RE.test(k)) continue;
      if (hasAllowlist && !validIdsObj[k]) continue;
      out[k] = true;
    }
    return out;
  }

  function getReachedMilestoneKeys(stats) {
    var keys = {};
    if (!stats || stats.total <= 0) return keys;
    if (stats.done >= 1) {
      keys['first'] = true;
    }
    for (var i = 0; i < PERCENT_MILESTONES.length; i++) {
      var pct = PERCENT_MILESTONES[i];
      if (stats.percent >= pct && (pct < 100 || stats.done === stats.total)) {
        keys['pct-' + pct] = true;
      }
    }
    var secs = stats.sections || [];
    for (var s = 0; s < secs.length; s++) {
      if (secs[s].total > 0 && secs[s].done === secs[s].total) {
        keys['sec-' + secs[s].id] = true;
      }
    }
    return keys;
  }

  function detectNewMilestone(prevStats, nextStats, celebratedMap) {
    if (!nextStats || nextStats.total <= 0) return null;
    if (prevStats && nextStats.done <= prevStats.done) return null;

    var celebrated = celebratedMap && typeof celebratedMap === 'object' ? celebratedMap : {};

    // Highest priority: 100% full completion!
    if (nextStats.done === nextStats.total && !celebrated['pct-100']) {
      return {
        key: 'pct-100',
        type: 'grand',
        percent: 100,
        done: nextStats.done,
        total: nextStats.total
      };
    }

    // Next priority: major overall percentage milestones (75%, 50%, 25%)
    for (var pi = PERCENT_MILESTONES.length - 1; pi >= 0; pi--) {
      var targetPct = PERCENT_MILESTONES[pi];
      if (targetPct === 100) continue;
      var pctKey = 'pct-' + targetPct;
      var prevPct = prevStats ? prevStats.percent : 0;
      if (nextStats.percent >= targetPct && prevPct < targetPct && !celebrated[pctKey]) {
        return {
          key: pctKey,
          type: 'percent',
          percent: targetPct,
          done: nextStats.done,
          total: nextStats.total
        };
      }
    }

    // Next priority: any section just reached 100%
    var nextSecs = nextStats.sections || [];
    var prevSecs = (prevStats && prevStats.sections) || [];
    for (var si = 0; si < nextSecs.length; si++) {
      var ns = nextSecs[si];
      var ps = prevSecs[si] || { done: 0, total: ns.total };
      var secKey = 'sec-' + ns.id;
      if (ns.total > 0 && ns.done === ns.total && ps.done < ns.total && !celebrated[secKey]) {
        return {
          key: secKey,
          type: 'section',
          sectionId: ns.id,
          sectionTitle: ns.shortTitle || ns.title,
          done: ns.done,
          total: ns.total,
          overallPercent: nextStats.percent
        };
      }
    }

    // Welcoming first step milestone
    var prevDone = prevStats ? prevStats.done : 0;
    if (nextStats.done >= 1 && prevDone === 0 && !celebrated['first']) {
      return {
        key: 'first',
        type: 'first',
        done: nextStats.done,
        total: nextStats.total,
        overallPercent: nextStats.percent
      };
    }

    return null;
  }

  var api = {
    PERCENT_MILESTONES: PERCENT_MILESTONES,
    getValidStepIds: getValidStepIds,
    computeProgressStats: computeProgressStats,
    serializeProgressTxt: serializeProgressTxt,
    parseProgressTxt: parseProgressTxt,
    sanitizeCompletedMap: sanitizeCompletedMap,
    getReachedMilestoneKeys: getReachedMilestoneKeys,
    detectNewMilestone: detectNewMilestone
  };

  if (root && typeof root === 'object') {
    root.StudyProgressTxt = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

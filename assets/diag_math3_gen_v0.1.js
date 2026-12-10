/* 3학년 수학 자동 진단 · 개념별 문제 만들기 v0.1 (2026-12-09)
   - 개념(concepts_math_v0.9.js의 id)마다 숫자를 바꾼 4지선다 문제를 만듭니다.
   - 계산 문제는 정답을 코드로 계산하고, chk(검산식)를 따로 두어 시험 스크립트가 다시 확인합니다.
   - AI 예시·교사 검토 전입니다. */
(function (root) {
  'use strict';
  var rnd = Math.random;
  function R(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // 받침 있는 수인지(조사 고르기): 2,4,5,9로 끝나면 받침 없음
  function hasB(n) {
    n = Math.abs(Math.round(n)); if (n === 0) return true;
    var d = n % 10; if (d) return !(d === 2 || d === 4 || d === 5 || d === 9);
    return true; // 십·백·천·만 모두 받침
  }
  function eun(n) { return n + (hasB(n) ? '은' : '는'); }
  function gwa(n) { return n + (hasB(n) ? '과' : '와'); }
  function fr(b, a) { return b + '분의 ' + a; } // 분모 b, 분자 a
  function fill(ans, wrongs, near) {
    // ans: 문자열, wrongs: 후보 오답 배열, near: 모자랄 때 오답을 더 만드는 함수
    var out = [], seen = {}; seen[ans] = 1;
    wrongs.forEach(function (w) { w = String(w); if (!seen[w] && out.length < 3 && w.indexOf('NaN') < 0 && w.indexOf('-') !== 0) { seen[w] = 1; out.push(w); } });
    var guard = 0;
    while (out.length < 3 && near && guard++ < 50) { var w = String(near()); if (!seen[w] && w.indexOf('-') !== 0) { seen[w] = 1; out.push(w); } }
    return shuffle([ans].concat(out));
  }
  function numQ(q, ans, wrongs, unit, chk, extra) {
    unit = unit || '';
    var s = function (x) { return x + unit; };
    var o = {
      q: q, a: s(ans),
      choices: fill(s(ans), wrongs.map(s), function () { var d = pick([-2, -1, 1, 2, 10, -10]); return s(ans + d <= 0 ? ans + 3 : ans + d); }),
      chk: chk
    };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  function textQ(q, ans, wrongs, extra) {
    var o = { q: q, a: ans, choices: fill(ans, wrongs) };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  // 숫자 자리 교환 등 흔한 실수
  function swapDigits(n) { var s = String(n).split(''); if (s.length < 2) return n + 1; var t = s[s.length - 1]; s[s.length - 1] = s[s.length - 2]; s[s.length - 2] = t; return Number(s.join('')); }
  function noCarryAdd(a, b) { // 받아올림을 잊은 덧셈
    var r = 0, p = 1; while (a > 0 || b > 0) { r += ((a % 10 + b % 10) % 10) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; } return r;
  }
  function bigMinusSmall(a, b) { // 자리마다 큰 수에서 작은 수를 뺀 실수
    var r = 0, p = 1; while (a > 0 || b > 0) { r += Math.abs(a % 10 - b % 10) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; } return r;
  }
  function carries(a, b) { var c = 0; while (a > 0 || b > 0) { if (a % 10 + b % 10 + c >= 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; }
  function borrows(a, b) { while (b > 0) { if (a % 10 < b % 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; }
  function round10(n) { return Math.round(n / 10) * 10; }
  function round100(n) { return Math.round(n / 100) * 100; }

  // 아날로그 시계 그림(SVG)
  function clockSVG(h, m) {
    var cx = 60, cy = 60, s = '<svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="시계">';
    s += '<circle cx="60" cy="60" r="56" fill="#fff" stroke="#334" stroke-width="3"/>';
    for (var i = 1; i <= 12; i++) {
      var ang = (i * 30 - 90) * Math.PI / 180;
      s += '<text x="' + (cx + 44 * Math.cos(ang)).toFixed(1) + '" y="' + (cy + 44 * Math.sin(ang) + 5).toFixed(1) + '" font-size="13" text-anchor="middle" fill="#223">' + i + '</text>';
    }
    var ma = (m * 6 - 90) * Math.PI / 180, ha = (((h % 12) + m / 60) * 30 - 90) * Math.PI / 180;
    s += '<line x1="60" y1="60" x2="' + (cx + 38 * Math.cos(ma)).toFixed(1) + '" y2="' + (cy + 38 * Math.sin(ma)).toFixed(1) + '" stroke="#1d6fd8" stroke-width="3" stroke-linecap="round"/>';
    s += '<line x1="60" y1="60" x2="' + (cx + 25 * Math.cos(ha)).toFixed(1) + '" y2="' + (cy + 25 * Math.sin(ha)).toFixed(1) + '" stroke="#d33" stroke-width="5" stroke-linecap="round"/>';
    s += '<circle cx="60" cy="60" r="3" fill="#223"/></svg>';
    return s;
  }
  function hm(h, m) { return (h ? h + '시간 ' : '') + m + '분'; }

  var G = {};
  // ───── 1학년
  G.c01 = function () { var n = R(3, 9); return numQ('<span class="dots">' + new Array(n + 1).join('● ') + '</span><br>점은 모두 몇 개일까요?', n, [n - 1, n + 1, n + 2], '', n + '==' + n); };
  G.c03 = function () { var n = R(2, 8), up = rnd() < 0.5; var a = up ? n + 1 : n - 1; return numQ(n + (up ? '보다 1 큰 수는?' : '보다 1 작은 수는?'), a, [up ? n - 1 : n + 1, n, up ? n + 2 : n - 2], '', a + '==' + n + (up ? '+1' : '-1')); };
  G.c04 = function () { var t = R(4, 9), p = R(1, t - 1); return numQ(eun(t) + ' ' + gwa(p) + ' □(으)로 가를 수 있어요. □에 알맞은 수는?', t - p, [t + p, t - p + 1, t - p - 1, t], '', (t - p) + '+' + p + '==' + t); };
  G.c05 = function () { var a = R(1, 7), b = R(1, 9 - a); return numQ(a + ' + ' + b + ' = ?', a + b, [a + b + 1, a + b - 1, Math.abs(a - b)], '', (a + b) + '==' + a + '+' + b); };
  G.c06 = function () { var a = R(4, 9), b = R(1, a - 1); return numQ(a + ' − ' + b + ' = ?', a - b, [a + b, a - b + 1, a - b - 1], '', (a - b) + '==' + a + '-' + b); };
  G.c07 = function () { var t = R(2, 9), o = R(1, 9); while (o === t) o = R(1, 9); var n = 10 * t + o; return numQ('10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 모두 몇 개일까요?', n, [10 * o + t, t + o, n + 10], '개', n + '==10*' + t + '+' + o); };
  G.c09 = function () { var d = R(2, 9), o = R(1, 9); while (o === d) o = R(1, 9); var n = 10 * d + o; return numQ(n + '에서 숫자 ' + d + '은(는) 얼마를 나타낼까요?', d * 10, [d, d * 100, o * 10], '', (d * 10) + '==Math.floor(' + n + '/10)*10'); };
  G.c11 = function () { var a, b; do { a = R(11, 78); b = R(11, 88 - a); } while (carries(a, b) || b < 10); return numQ(a + ' + ' + b + ' = ?', a + b, [a + b + 10, a + b - 1, a + b + 1], '', (a + b) + '==' + a + '+' + b); };
  G.c12 = function () { var a, b; do { a = R(35, 99); b = R(11, a - 10); } while (borrows(a, b)); return numQ(a + ' − ' + b + ' = ?', a - b, [a + b > 99 ? a - b + 10 : a + b, a - b - 10, a - b + 1], '', (a - b) + '==' + a + '-' + b); };
  G.c13 = function () { var a = R(1, 9); return numQ(a + ' + □ = 10에서 □는?', 10 - a, [10 + a > 15 ? 9 - a + 2 : 10 + a, 11 - a, 9 - a], '', (10 - a) + '+' + a + '==10'); };
  G.c14 = function () { var a = R(1, 9); return numQ('10 − ' + a + ' = ?', 10 - a, [11 - a, 9 - a, a], '', (10 - a) + '==10-' + a); };
  G.c15 = function () { var a = R(3, 9), b = R(11 - a, 9); return numQ(a + ' + ' + b + ' = ?', a + b, [a + b - 1, a + b + 1, (a + b) % 10], '', (a + b) + '==' + a + '+' + b); };
  G.c16 = function () { var o = R(1, 7), y = R(o + 1, 9), a = 10 + o; return numQ(a + ' − ' + y + ' = ?', a - y, [y - o, a - y + 1, a - y - 1], '', (a - y) + '==' + a + '-' + y); };
  G.c133 = function () {
    var cols = shuffle([['빨간 줄', '#e33'], ['파란 줄', '#27d'], ['초록 줄', '#2a5']]).slice(0, 2), l1 = R(3, 9), l2 = R(3, 9); while (l1 === l2) l2 = R(3, 9);
    var longer = rnd() < 0.5, bar = function (c, l) { return '<div class="bar" style="background:' + c[1] + ';width:' + (l * 9) + '%"></div>'; };
    var ans = (longer ? (l1 > l2) : (l1 < l2)) ? cols[0][0] : cols[1][0];
    return textQ(bar(cols[0], l1) + bar(cols[1], l2) + (longer ? '더 긴 줄은 무엇일까요?' : '더 짧은 줄은 무엇일까요?'), ans, [cols[0][0], cols[1][0], '길이가 같아요']);
  };
  G.c139 = function () { var st = pick([2, 5, 10]), s0 = st * R(1, 4), seq = [s0, s0 + st, s0 + 2 * st]; var a = s0 + 3 * st; return numQ(seq.join(', ') + ' 다음에 올 수는?', a, [a + 1, a - 1, a + st], '', a + '==' + seq[2] + '+' + st); };
  G.c142 = function () { var h = R(1, 12); return textQ(clockSVG(h, 0) + '<br>시계가 가리키는 시각은?', h + '시', [(h % 12 + 1) + '시', (h === 1 ? 12 : h - 1) + '시', '12시 ' + (h * 5 % 60 || 5) + '분']); };
  G.c143 = function () { var h = R(1, 11); return textQ(clockSVG(h, 30) + '<br>시계가 가리키는 시각은?', h + '시 30분', [(h + 1) + '시 30분', h + '시 6분', (h + 1) + '시']); };
  G.c78 = function () {
    var p = pick([['음료수 캔', '둥근기둥 모양'], ['축구공', '공 모양'], ['선물 상자', '상자 모양'], ['휴지 심', '둥근기둥 모양'], ['주사위', '상자 모양'], ['구슬', '공 모양'], ['북', '둥근기둥 모양'], ['우유갑', '상자 모양']]);
    return textQ(p[0] + '은(는) 어떤 모양일까요?', p[1], ['상자 모양', '둥근기둥 모양', '공 모양']);
  };
  G.c79 = function () {
    var p = pick([['뾰족한 곳이 3군데 있는 모양은?', '△'], ['뾰족한 곳이 4군데 있는 모양은?', '□'], ['뾰족한 곳이 없고 둥근 모양은?', '○']]);
    return textQ(p[0], p[1], ['□', '△', '○']);
  };
  // ───── 2학년
  G.c18 = function () { var a = R(1, 9), b = R(0, 9), c = R(1, 9); var n = 100 * a + 10 * b + c; return numQ('100이 ' + a + '개, 10이 ' + b + '개, 1이 ' + c + '개이면 얼마일까요?', n, [100 * c + 10 * b + a, a + b + c, 100 * a + c], '', n + '==100*' + a + '+10*' + b + '+' + c); };
  G.c20 = function () { var a, b; do { a = R(15, 79); b = R(12, 98 - a); } while (a % 10 + b % 10 < 10 || b < 10); return numQ(a + ' + ' + b + ' = ?', a + b, [noCarryAdd(a, b), a + b + 10, a + b - 1], '', (a + b) + '==' + a + '+' + b); };
  G.c21 = function () { var a, b; do { a = R(31, 95); b = R(12, a - 5); } while (a % 10 >= b % 10 || b < 10); return numQ(a + ' − ' + b + ' = ?', a - b, [bigMinusSmall(a, b), a - b + 10, a - b - 1], '', (a - b) + '==' + a + '-' + b); };
  G.c23 = function () { var k = R(2, 5), m = R(2, 6); return numQ(k + '개씩 ' + m + '묶음은 모두 몇 개일까요?', k * m, [k + m, k * m + k, k * m - k], '개', (k * m) + '==' + k + '*' + m); };
  G.c24 = function () { var a = R(2, 9), n = R(3, 5); var s = []; for (var i = 0; i < n; i++) s.push(a); return textQ(s.join(' + ') + '을(를) 곱셈식으로 나타내면?', a + ' × ' + n, [a + ' × ' + (n + 1), a + ' + ' + n, (a + 1) + ' × ' + n]); };
  G.c25 = function () { var a = R(1, 9), b = R(0, 9), c = R(0, 9), d = R(1, 9); if (b && c) (rnd() < 0.5 ? (b = 0) : (c = 0)); var n = 1000 * a + 100 * b + 10 * c + d; var parts = ['1000이 ' + a + '개']; if (b) parts.push('100이 ' + b + '개'); if (c) parts.push('10이 ' + c + '개'); parts.push('1이 ' + d + '개'); var noZero = Number(String(a) + (b || '') + (c || '') + d); return numQ(parts.join(', ') + '이면 얼마일까요?', n, [noZero, n + 100, n - 1 > 999 ? n + 10 : n + 1000], '', n + '==1000*' + a + '+100*' + b + '+10*' + c + '+' + d); };
  function times(set) { return function () { var a = pick(set), b = R(2, 9); var p = a * b; return numQ(a + ' × ' + b + ' = ?', p, [p + a, p - a, a + b], '', p + '==' + a + '*' + b); }; }
  G.c27 = times([2, 5]); G.c28 = times([3, 4, 6]); G.c152 = times([7, 8, 9]);
  G.c103 = function () { var n = R(3, 15); return numQ('1cm가 ' + n + '번이면 몇 cm일까요?', n, [n + 1, n * 10, n - 1], 'cm', n + '==' + n + '*1'); };
  G.c104 = function () { var n = R(1, 5); return rnd() < 0.5 ? numQ(n + 'm는 몇 cm일까요?', 100 * n, [10 * n, 1000 * n, n], 'cm', (100 * n) + '==100*' + n) : numQ((100 * n) + 'cm는 몇 m일까요?', n, [10 * n, 100 * n, n + 1], 'm', n + '==' + (100 * n) + '/100'); };
  G.c105 = function () { var a = R(1, 4), b = R(5, 95); var n = 100 * a + b; return numQ(a + 'm ' + b + 'cm는 몇 cm일까요?', n, [Number(String(a) + String(b)) === n ? a * 1000 + b : Number(String(a) + String(b)), a + b, n + 10], 'cm', n + '==100*' + a + '+' + b); };
  G.c107 = function () { var h = R(1, 11), k = R(1, 11); return textQ(clockSVG(h, 5 * k) + '<br>긴바늘(파란색)이 숫자 ' + k + '을(를) 가리키고 있어요. 몇 분일까요?', (5 * k) + '분', [k + '분', (5 * k + 5) + '분', (10 * k) + '분'], { chk: (5 * k) + '==5*' + k }); };
  G.c108 = function () { var t = pick([0, 1, 2]); if (t === 0) { var n = R(1, 3); return numQ(n + '시간은 몇 분일까요?', 60 * n, [100 * n, 10 * n, 60 * n + 10], '분', (60 * n) + '==60*' + n); } if (t === 1) { var m = R(1, 5) * 10; return textQ((60 + m) + '분은 몇 시간 몇 분일까요?', hm(1, m), [hm(1, 60 + m - 100 > 0 ? 60 + m - 100 : m + 10), hm(0, 60 + m), hm(2, m)], { chk: (60 + m) + '==60+' + m }); } return textQ('1시간과 60분은 어떤 관계일까요?', '같아요', ['1시간이 더 길어요', '60분이 더 길어요']); };
  G.c113 = function () { var a = R(2, 6), b = R(2, 6), c = R(2, 6); var byColor = rnd() < 0.5; var ans = byColor ? a + c : a + b; return numQ('빨간 공 ' + a + '개, 파란 공 ' + b + '개, 빨간 블록 ' + c + '개가 있어요. ' + (byColor ? '색깔로 나누면 빨간색은 몇 개일까요?' : '모양으로 나누면 공은 몇 개일까요?'), ans, [a, a + b + c, byColor ? a + b : a + c], '개', ans + '==' + (byColor ? a + '+' + c : a + '+' + b)); };
  G.c114 = function () { var f = shuffle(['사과', '배', '포도', '귤']).slice(0, 3), n = [R(2, 7), R(2, 7), R(2, 7)]; var s = n[0] + n[1] + n[2]; return numQ('<table class="tb"><tr><th>과일</th>' + f.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>학생 수</th>' + n.map(function (x) { return '<td>' + x + '명</td>'; }).join('') + '</tr></table>좋아하는 과일을 조사한 표예요. 조사한 학생은 모두 몇 명일까요?', s, [s + 1, s - 1, Math.max.apply(null, n)], '명', s + '==' + n.join('+')); };
  G.c115 = function () {
    var f = shuffle(['사과', '배', '포도', '귤']).slice(0, 3), n = shuffle([2, 3, 5]);
    var rows = f.map(function (x, i) { return '<tr><th>' + x + '</th><td class="g">' + new Array(n[i] + 1).join('○') + '</td></tr>'; }).join('');
    var most = rnd() < 0.5, idx = n.indexOf(most ? 5 : 2);
    return textQ('<table class="tb">' + rows + '</table>좋아하는 과일을 ○로 나타낸 그래프예요. 가장 ' + (most ? '많은' : '적은') + ' 학생이 좋아하는 과일은?', f[idx], f.concat(['알 수 없어요']));
  };
  G.c144 = function () { var p = pick([['곧은 선 3개로 둘러싸인 도형은?', '삼각형'], ['곧은 선 4개로 둘러싸인 도형은?', '사각형'], ['어느 쪽에서 보아도 똑같이 동그란 도형은?', '원'], ['꼭짓점이 하나도 없는 도형은?', '원']]); return textQ(p[0], p[1], ['삼각형', '사각형', '원', '오각형']); };
  G.c145 = function () { var sh = pick([['삼각형', 3], ['사각형', 4], ['오각형', 5]]), part = pick(['변', '꼭짓점']); return numQ(sh[0] + '의 ' + part + '은 몇 개일까요?', sh[1], [sh[1] + 1, sh[1] - 1, sh[1] * 2], '개', sh[1] + '==' + sh[1]); };
  // ───── 3학년 1학기
  G.c30 = function () { var a, b; do { a = R(105, 789); b = R(105, 989 - a); } while (!carries(a, b) || b < 100 || a + b > 999); return numQ(a + ' + ' + b + ' = ?', a + b, [noCarryAdd(a, b), a + b + 100, a + b - 10], '', (a + b) + '==' + a + '+' + b); };
  G.c31 = function () { var a, b; do { a = R(302, 985); b = R(105, a - 50); } while (!borrows(a, b) || b < 100); return numQ(a + ' − ' + b + ' = ?', a - b, [bigMinusSmall(a, b), a - b + 100, a - b + 10], '', (a - b) + '==' + a + '-' + b); };
  G.c158 = function () { var a, b; do { a = R(111, 777); b = R(111, 888 - a); } while (carries(a, b) || b < 100); return numQ(a + ' + ' + b + ' = ?', a + b, [a + b + 100, a + b + 10, a + b - 1], '', (a + b) + '==' + a + '+' + b); };
  G.c159 = function () { var a, b; do { a = R(345, 999); b = R(111, a - 100); } while (borrows(a, b)); return numQ(a + ' − ' + b + ' = ?', a - b, [a - b - 100, a - b + 10, a - b + 1], '', (a - b) + '==' + a + '-' + b); };
  function est100(op) { return function () { var a, b; do { a = R(110, 890); b = R(110, 890); } while (Math.abs(a % 100 - 50) < 10 || Math.abs(b % 100 - 50) < 10 || (op < 0 && round100(a) <= round100(b)) || (op > 0 && round100(a) + round100(b) > 1000)); var ra = round100(a), rb = round100(b), ans = op > 0 ? ra + rb : ra - rb; return numQ(a + '과(와) ' + b + '을(를) 각각 가까운 몇백으로 어림해 ' + (op > 0 ? '더하면' : '빼면') + ' 약 얼마일까요?', ans, [ans + 100, ans - 100 > 0 ? ans - 100 : ans + 200, op > 0 ? a + b : a - b], '', ans + '==' + ra + (op > 0 ? '+' : '-') + rb, { pre: '약 ' }); }; }
  G.c160 = est100(1); G.c161 = est100(-1);
  G.c32 = function () { var n = R(2, 6), k = R(2, 9); var t = n * k; var thing = pick(['사탕', '구슬', '딱지', '색종이']); return numQ(thing + ' ' + t + '개를 ' + n + '명이 똑같이 나누면 한 명이 몇 개씩 가질까요?', k, [t - n, k + 1, n], '개', k + '*' + n + '==' + t); };
  G.c33 = function () { var b = R(2, 9), q = R(2, 9); return numQ((b * q) + ' ÷ ' + b + ' = ?', q, [q + 1, q - 1, b * q - b], '', q + '*' + b + '==' + (b * q)); };
  G.c34 = function () { var a = R(2, 9), b = R(2, 9); return numQ((a * 10) + ' × ' + b + ' = ?', a * b * 10, [a * b, a * b * 100, a * 10 + b], '', (a * b * 10) + '==' + (a * 10) + '*' + b); };
  G.c164 = function () { var t = R(1, 4), o = R(1, 4), m = R(2, 4); while (t * m > 9 || o * m > 9) { t = R(1, 3); o = R(1, 3); m = R(2, 3); } var n = 10 * t + o; return numQ(n + ' × ' + m + ' = ?', n * m, [n * m + 10, n * m - 1, n + m], '', (n * m) + '==' + n + '*' + m); };
  G.c35 = function () { var n, m; do { n = R(13, 49); m = R(3, 9); } while ((n % 10) * m < 10 || n % 10 === 0); var p = n * m; var noCarry = (Math.floor(n / 10) * m) * 10 + ((n % 10) * m) % 10; return numQ(n + ' × ' + m + ' = ?', p, [noCarry, p + 10, p - m], '', p + '==' + n + '*' + m); };
  G.c165 = function () { var a, m; do { a = R(21, 89); m = R(2, 6); } while (a % 10 === 5 || a % 10 === 0); var r = round10(a); return numQ(a + '을(를) 가까운 몇십으로 어림해 ' + m + '을(를) 곱하면 약 얼마일까요?', r * m, [a * m, r * m + 10 * m, r + m], '', (r * m) + '==' + r + '*' + m, { pre: '약 ' }); };
  G.c162 = function () { var k = R(2, 6), m = R(2, 8); return numQ('사탕 ' + (k * m) + '개를 ' + k + '개씩 묶으면 몇 묶음일까요?', m, [m + 1, k * m - k, k], '묶음', m + '*' + k + '==' + (k * m)); };
  G.c163 = function () { var a = R(2, 9), b = R(2, 9); while (a === b) b = R(2, 9); var c = a * b; return numQ(a + ' × ' + b + ' = ' + c + '일 때, ' + c + ' ÷ ' + a + ' = ?', b, [a, c - a, b + 1], '', b + '*' + a + '==' + c); };
  G.c36 = function () { var n = R(3, 8), m = R(1, n - 1); var thing = pick(['피자', '케이크', '색종이', '초콜릿']); var w = [fr(m, n), fr(n, n - m), fr(n + m, m)]; if (n - m === m) w[1] = fr(n, m + 1); return textQ(thing + '을(를) ' + n + '조각으로 똑같이 나눈 것 중 ' + m + '조각은 전체의 얼마일까요?', fr(n, m), w); };
  G.c37 = function () { var d = R(4, 9), a = R(1, d - 1), b = R(1, d - 1); while (a === b) b = R(1, d - 1); var big = Math.max(a, b); return textQ(fr(d, a) + '과(와) ' + fr(d, b) + ' 중 더 큰 분수는?', fr(d, big), [fr(d, Math.min(a, b)), '크기가 같아요'], { chk: big + '>' + Math.min(a, b) }); };
  G.c38 = function () { var n = R(2, 9); return textQ('0.1이 ' + n + '개이면 얼마일까요?', '0.' + n, [String(n), n + '.1', '0.0' + n], { chk: '(' + n + '*0.1).toFixed(1)=="0.' + n + '"' }); };
  G.c81 = function () { var p = pick([['직사각형에는 직각이 몇 개 있을까요?', '4개'], ['정사각형에는 직각이 몇 개 있을까요?', '4개'], ['직각삼각형에는 직각이 몇 개 있을까요?', '1개'], ['시계가 3시를 가리킬 때 두 바늘이 이루는 각은?', '직각']]); var w = p[1] === '직각' ? ['직각보다 작은 각', '직각보다 큰 각'] : ['1개', '2개', '3개', '4개']; return textQ(p[0], p[1], w); };
  G.c110 = function () { if (rnd() < 0.5) { var n = R(1, 5); return numQ(n + '분은 몇 초일까요?', 60 * n, [100 * n, 10 * n, 60 * n + 10], '초', (60 * n) + '==60*' + n); } var s = R(1, 5) * 10; return numQ('1분 ' + s + '초는 몇 초일까요?', 60 + s, [100 + s, 1 + s, 60 + s + 10], '초', (60 + s) + '==60+' + s); };
  G.c166 = function () { var h = R(1, 3), m1 = R(2, 5) * 10, m2 = R(1, 5) * 10; while (m1 + m2 < 60) m2 += 10; var tot = h * 60 + m1 + m2; var H = Math.floor(tot / 60), M = tot % 60; return textQ(hm(h, m1) + '에 ' + m2 + '분을 더하면 몇 시간 몇 분일까요?', hm(H, M), [hm(h, m1 + m2), hm(H, M + 40), hm(H + 1, M)], { chk: (H * 60 + M) + '==' + (h * 60) + '+' + m1 + '+' + m2 }); };
  G.c167 = function () { var h = R(2, 4), m1 = R(0, 3) * 10, m2 = R(2, 5) * 10; while (m2 <= m1) m2 += 10; var tot = h * 60 + m1 - m2; var H = Math.floor(tot / 60), M = tot % 60; return textQ(hm(h, m1) + '에서 ' + m2 + '분을 빼면 몇 시간 몇 분일까요?', hm(H, M), [hm(h, m2 - m1), hm(H, M + 40 >= 100 ? M + 10 : M + 40), hm(h - 1, m2 - m1)], { chk: (H * 60 + M) + '==' + (h * 60) + '+' + m1 + '-' + m2 }); };
  G.c168 = function () { var h = R(1, 11), m = R(13, 59), s = R(1, 59); while (s === m || s === h) s = R(1, 59); var p = function (x) { return (x < 10 ? '0' : '') + x; }; return textQ('<span class="digital">' + h + ':' + p(m) + ':' + p(s) + '</span><br>디지털시계가 나타내는 시각은?', h + '시 ' + m + '분 ' + s + '초', [h + '시 ' + s + '분 ' + m + '초', m + '시 ' + h + '분 ' + s + '초', h + '시 ' + m + '분']); };
  G.c169 = function () { if (rnd() < 0.5) { var n = R(2, 15); return numQ(n + 'cm는 몇 mm일까요?', 10 * n, [n, 100 * n, n + 10], 'mm', (10 * n) + '==10*' + n); } var a = R(1, 9), b = R(1, 9); return numQ(a + 'cm ' + b + 'mm는 몇 mm일까요?', 10 * a + b, [a + b, 100 * a + b, 10 * b + a], 'mm', (10 * a + b) + '==10*' + a + '+' + b); };
  G.c170 = function () { if (rnd() < 0.5) { var n = R(2, 9); return numQ(n + 'km는 몇 m일까요?', 1000 * n, [100 * n, 10 * n, 10000 * n], 'm', (1000 * n) + '==1000*' + n); } var a = R(1, 5), b = R(1, 9) * 100; return numQ(a + 'km ' + b + 'm는 몇 m일까요?', 1000 * a + b, [100 * a + b, a + b, 1000 * a + b / 10], 'm', (1000 * a + b) + '==1000*' + a + '+' + b); };
  G.c173 = function () { var p = pick([['양쪽으로 끝없이 늘인 곧은 선은?', '직선'], ['두 점을 곧게 이은 선(끝이 두 개)은?', '선분'], ['한 점에서 시작해 한쪽으로만 끝없이 늘인 곧은 선은?', '반직선']]); return textQ(p[0], p[1], ['직선', '선분', '반직선', '곡선']); };
  G.c175 = function () { var p = pick([['직각보다 작은 각은?', '예각'], ['직각보다 크고 두 직각보다 작은 각은?', '둔각'], ['종이를 반듯하게 두 번 접었을 때 생기는 각은?', '직각']]); return textQ(p[0], p[1], ['예각', '직각', '둔각']); };
  G.c176 = function () { var p = pick([['네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형은?', '정사각형', ['직사각형', '사다리꼴', '삼각형']], ['네 각이 모두 직각인 사각형을 무엇이라고 할까요?', '직사각형', ['정사각형만', '마름모', '삼각형']], ['정사각형은 직사각형이라고 할 수 있을까요?', '네, 할 수 있어요', ['아니요, 할 수 없어요', '알 수 없어요']]]); return textQ(p[0], p[1], p[2]); };
  G.c177 = function () { var p = pick([['한 각이 직각인 삼각형은?', '직각삼각형'], ['세 각이 모두 예각인 삼각형은?', '예각삼각형'], ['한 각이 둔각인 삼각형은?', '둔각삼각형']]); return textQ(p[0], p[1], ['직각삼각형', '예각삼각형', '둔각삼각형']); };
  G.c178 = function () { var p = pick([['마주 보는 한 쌍의 변만 평행한 사각형은?', '사다리꼴'], ['마주 보는 두 쌍의 변이 모두 평행한 사각형은?', '평행사변형']]); return textQ(p[0], p[1], ['사다리꼴', '평행사변형', '삼각형']); };
  G.c179 = function () { var p = pick([['네 변의 길이가 모두 같은 사각형은?', '마름모', ['사다리꼴', '직각삼각형', '오각형']], ['마름모의 네 변의 길이는 어떨까요?', '모두 같아요', ['모두 달라요', '두 변만 같아요']]]); return textQ(p[0], p[1], p[2]); };
  G.c180 = function () { var t = pick(['진', '가', '대']), d = R(3, 8), s, a; if (t === '진') { a = R(1, d - 1); s = fr(d, a); } else if (t === '가') { a = R(d + 1, 2 * d); s = fr(d, a); } else { s = gwa(R(1, 3)) + ' ' + fr(d, R(1, d - 1)); } return textQ(s + '은(는) 어떤 분수일까요?', t + '분수', ['진분수', '가분수', '대분수']); };
  G.c181 = function () { var d = R(2, 9); var ok = fr(d, 1); var w = [fr(d, 2 + R(0, Math.max(0, d - 3))), fr(1, d), fr(d, d + 1)].filter(function (x) { return x !== ok; }); return textQ('다음 중 단위분수(분자가 1인 분수)는?', ok, w); };
  G.c182 = function () { var a = R(2, 8), b = R(2, 9); while (a === b) b = R(2, 9); var big = Math.min(a, b); return textQ(fr(a, 1) + '과(와) ' + fr(b, 1) + ' 중 더 큰 분수는?', fr(big, 1), [fr(Math.max(a, b), 1), '크기가 같아요'], { chk: '1/' + big + '>1/' + Math.max(a, b) }); };
  G.c183 = function () { var n = R(1, 9); return textQ(fr(10, n) + '을(를) 소수로 나타내면?', '0.' + n, [String(n), '1.' + n, '0.0' + n], { chk: '(' + n + '/10).toFixed(1)=="0.' + n + '"' }); };
  G.c184 = function () { var a = R(1, 9), b = R(1, 9); while (a === b) b = R(1, 9); var w = rnd() < 0.5 ? 0 : R(1, 3); var A = w + '.' + a, B = w + '.' + b; return textQ(A + '과(와) ' + B + ' 중 더 큰 수는?', a > b ? A : B, [a > b ? B : A, '크기가 같아요'], { chk: (a > b ? A : B) + '>' + (a > b ? B : A) }); };
  G.c185 = function () { var d = R(3, 8), b = R(1, d - 1), a = R(1, 3); var n = a * d + b; return numQ(gwa(a) + ' ' + fr(d, b) + '을(를) 가분수로 바꾸면 분자는?', n, [a + b, a * b + d, n - 1], '', n + '==' + a + '*' + d + '+' + b); };
  G.c186 = function () { var d = R(3, 8), q = R(1, 3), r = R(1, d - 1); var n = q * d + r; return numQ(fr(d, n) + '을(를) 대분수로 바꾸면 분수 부분의 분자는?', r, [q, n - d * q + 1, d - r === r ? r + 2 : d - r], '', r + '==' + n + '%' + d); };
  // ───── 3학년 2학기
  G.c40 = function () { var a = R(12, 49), b = R(12, 39); var p = a * b; var only1 = a * (b % 10) + a * Math.floor(b / 10); return numQ(a + ' × ' + b + ' = ?', p, [only1, p + 10, p - a], '', p + '==' + a + '*' + b); };
  G.c41 = function () { var b = R(2, 4), q = R(1, Math.floor(9 / b)); var a = b * q * 10; return numQ(a + ' ÷ ' + b + ' = ?', q * 10, [q, q * 100, q * 10 + b], '', (q * 10) + '*' + b + '==' + a); };
  G.c42 = function () { var b = R(3, 9), q = R(2, 9), r = R(1, b - 1); var a = b * q + r; var s = function (Q, Rr) { return '몫 ' + Q + ', 나머지 ' + Rr; }; return textQ(a + ' ÷ ' + b + '의 몫과 나머지는?', s(q, r), [s(q - 1, r + b), s(q + 1, r), s(q, r + 1 < b ? r + 1 : r - 1)], { chk: q + '*' + b + '+' + r + '==' + a + '&&' + r + '<' + b }); };
  G.c43 = function () { var b = R(2, 6), q; do { q = R(11, Math.floor(99 / b)); } while (q % 10 === 0); var a = b * q; return numQ(a + ' ÷ ' + b + ' = ?', q, [q + 1, q - 1, q + 10], '', q + '*' + b + '==' + a); };
  G.c45 = function () { var d = R(2, 6), k = R(2, 6), a = rnd() < 0.5 ? 1 : R(2, d - 1 > 1 ? d - 1 : 2); if (a >= d) a = 1; var n = d * k; return numQ(n + '의 ' + fr(d, a) + '은(는) 얼마일까요?', a * k, [k * d, n - a * k === a * k ? a * k + 1 : n - a * k, a * k + 1], '', (a * k) + '==' + n + '/' + d + '*' + a); };
  G.c111 = function () { var t = pick([0, 1, 2]); if (t === 0) { var n = R(1, 5); return numQ(n + 'L는 몇 mL일까요?', 1000 * n, [100 * n, 10 * n, 10000 * n], 'mL', (1000 * n) + '==1000*' + n); } if (t === 1) { var a = R(1, 3), b = R(1, 9) * 100; return numQ(a + 'L ' + b + 'mL는 몇 mL일까요?', 1000 * a + b, [100 * a + b, a + b, 1000 * a + b / 10], 'mL', (1000 * a + b) + '==1000*' + a + '+' + b); } var m = R(2, 5); return numQ((1000 * m) + 'mL는 몇 L일까요?', m, [m * 10, m * 100, m * 1000], 'L', m + '==' + (1000 * m) + '/1000'); };
  G.c112 = function () { var a = R(1, 5), b = R(1, 9) * 100 + (rnd() < 0.5 ? 50 : 0); return numQ(a + 'kg ' + b + 'g은 몇 g일까요?', 1000 * a + b, [100 * a + b, a + b, 1000 * a + b / 10], 'g', (1000 * a + b) + '==1000*' + a + '+' + b); };
  function pg(a, b) { return '<span class="pg">' + new Array(a + 1).join('<b class="big">●</b>') + new Array(b + 1).join('<b class="sm">●</b>') + '</span>'; }
  G.c116 = function () { var a = R(1, 4), b = R(1, 9); var n = 10 * a + b; return numQ('<span class="pg">큰 그림 <b class="big">●</b> 1개는 10명, 작은 그림 <b class="sm">●</b> 1개는 1명이에요.</span><br>' + pg(a, b) + '<br>모두 몇 명일까요?', n, [a + b, 10 * b + a, n + 10], '명', n + '==10*' + a + '+' + b); };
  G.c187 = function () { var a, m; do { a = R(111, 433); m = R(2, 3); } while (String(a).split('').some(function (d) { return d * m > 9; })); return numQ(a + ' × ' + m + ' = ?', a * m, [a * m + 100, a * m + 10, a + m], '', (a * m) + '==' + a + '*' + m); };
  G.c188 = function () { var a, m; do { a = R(112, 329); m = R(2, 4); } while (!String(a).split('').some(function (d) { return d * m > 9; }) || a * m > 999); var p = a * m; var nc = 0, pw = 1, x = a; while (x > 0) { nc += ((x % 10) * m % 10) * pw; x = Math.floor(x / 10); pw *= 10; } return numQ(a + ' × ' + m + ' = ?', p, [nc === p ? p + 100 : nc, p + 10, p - m], '', p + '==' + a + '*' + m); };
  G.c189 = function () { var a, m; do { a = R(110, 480); m = R(2, 4); } while (Math.abs(a % 100 - 50) < 10 || round100(a) * m > 1500); var r = round100(a); return numQ(a + '을(를) 가까운 몇백으로 어림해 ' + m + '을(를) 곱하면 약 얼마일까요?', r * m, [a * m, r * m + 100, r + m], '', (r * m) + '==' + r + '*' + m, { pre: '약 ' }); };
  G.c190 = function () { var m = R(2, 4), q = R(1, Math.floor(9 / m)), r = q * m * 10, a; do { a = r + R(-4, 4); } while (a === r || a % 10 === 5); return numQ(a + '을(를) 가까운 몇십으로 어림해 ' + m + '(으)로 나누면 약 얼마일까요?', r / m, [r * m, r / m + 10, r], '', (r / m) + '*' + m + '==' + r, { pre: '약 ' }); };
  G.c191 = function () { var d = R(3, 6), a = R(d + 1, 2 * d + 2), b = R(d + 1, 2 * d + 2); while (a === b) b = R(d + 1, 2 * d + 2); var big = Math.max(a, b); return textQ(fr(d, a) + '과(와) ' + fr(d, b) + ' 중 더 큰 분수는?', fr(d, big), [fr(d, Math.min(a, b)), '크기가 같아요'], { chk: big + '>' + Math.min(a, b) }); };
  function cmp(unitBig, unitSmall, k) { return function () { var m = pick([300, 500, 800, 1200, 1500, 2000]); var big = m > 1000; return textQ('1' + unitBig + '과(와) ' + m + unitSmall + ' 중 더 ' + k + ' 것은?', big ? m + unitSmall : '1' + unitBig, [big ? '1' + unitBig : m + unitSmall, '같아요'], { chk: (big ? m + '>1000' : '1000>' + m) }); }; }
  G.c192 = cmp('L', 'mL', '많은'); G.c195 = cmp('kg', 'g', '무거운');
  function addsub(unitBig, unitSmall, op, thing) { return function () { var a = R(1, 3), b = R(1, 6) * 100, c = R(1, 3) * 100 + (op < 0 ? 0 : 0); if (op < 0 && c > b) c = b - 100 > 0 ? b - 100 : 100; if (op < 0 && c >= b) b = c + 100; var tot = 1000 * a + b + op * c; return numQ(thing + ' ' + a + unitBig + ' ' + b + unitSmall + (op > 0 ? '에 ' : '에서 ') + c + unitSmall + (op > 0 ? '을(를) 더하면' : '을(를) 빼면') + ' 몇 ' + unitSmall + '일까요?', tot, [a + b + op * c, 1000 * a + b, 100 * a + b + op * c], unitSmall, tot + '==1000*' + a + '+' + b + (op > 0 ? '+' : '-') + c); }; }
  G.c193 = addsub('L', 'mL', 1, '물'); G.c194 = addsub('L', 'mL', -1, '물'); G.c196 = addsub('kg', 'g', 1, '쌀'); G.c197 = addsub('kg', 'g', -1, '쌀');
  G.c198 = function () { var n = R(1, 5); return numQ(n + 't은 몇 kg일까요?', 1000 * n, [100 * n, 10 * n, 10000 * n], 'kg', (1000 * n) + '==1000*' + n); };
  G.c199 = function () { var a = R(1, 4), b = R(1, 9); var n = 10 * a + b; var s = function (x, y) { return '큰 그림 ' + x + '개, 작은 그림 ' + y + '개'; }; return textQ('큰 그림 1개는 10명, 작은 그림 1개는 1명이에요. ' + n + '명을 그림그래프로 나타내려면?', s(a, b), [s(b, a), s(0, n), s(a + 1, b)], { chk: n + '==10*' + a + '+' + b }); };
  G.c200 = function () { var a1 = R(2, 4), b1 = R(0, 9), a2 = R(1, a1 - 1), b2 = R(0, 9); var x = 10 * a1 + b1, y = 10 * a2 + b2; return numQ('<span class="pg">큰 그림 <b class="big">●</b> 1개는 10명, 작은 그림 <b class="sm">●</b> 1개는 1명이에요.</span><br>가: ' + pg(a1, b1) + '<br>나: ' + pg(a2, b2) + '<br>가와 나는 몇 명 차이 날까요?', x - y, [(a1 + b1) - (a2 + b2) > 0 && (a1 + b1) - (a2 + b2) !== x - y ? (a1 + b1) - (a2 + b2) : x - y + 10, x - y + 1, x + y], '명', (x - y) + '==' + x + '-' + y); };
  G.c201 = function () { var r = R(2, 9); return numQ('원의 중심에서 원 위의 한 점까지의 길이가 ' + r + 'cm예요. 원의 중심에서 원 위의 다른 점까지는 몇 cm일까요?', r, [2 * r, r + 1, r - 1], 'cm', r + '==' + r); };
  G.c202 = function () { var r = R(2, 9); return numQ('반지름이 ' + r + 'cm인 원의 지름은 몇 cm일까요?', 2 * r, [r, r + 2, 4 * r], 'cm', (2 * r) + '==2*' + r); };
  G.c203 = function () { var r = R(2, 9); return numQ('지름이 ' + (2 * r) + 'cm인 원의 반지름은 몇 cm일까요?', r, [4 * r, 2 * r, r + 1], 'cm', r + '==' + (2 * r) + '/2'); };
  G.c204 = function () { var r = R(2, 9); return rnd() < 0.5 ? numQ('반지름이 ' + r + 'cm인 원을 그리려면 컴퍼스를 몇 cm 벌려야 할까요?', r, [2 * r, r + 1, r - 1], 'cm', r + '==' + r) : numQ('지름이 ' + (2 * r) + 'cm인 원을 그리려면 컴퍼스를 몇 cm 벌려야 할까요?', r, [2 * r, r + 1, r - 1], 'cm', r + '==' + (2 * r) + '/2'); };

  // '약' 붙은 어림 문제는 보기 앞에 '약'을 붙입니다.
  // '을(를)·은(는)·과(와)·이(가)·(으)로'를 앞 글자 받침에 맞게 고칩니다.
  var UNIT_B = { L: false, mL: false, cm: false, mm: false, m: false, km: false, kg: true, g: true, t: true };
  function batchimOf(prev) {
    var m = prev.match(/(\d+(?:\.\d+)?)$/); if (m) { var t = m[1]; if (t.indexOf('.') >= 0) { var d = +t.slice(-1); return d ? !(d === 2 || d === 4 || d === 5 || d === 9) : true; } return { b: hasB(+t), rieul: /[178]$/.test(t) && +t % 10 !== 0 }; }
    m = prev.match(/(mL|cm|mm|km|kg|L|m|g|t)$/); if (m) return UNIT_B[m[1]];
    var c = prev.charCodeAt(prev.length - 1); if (c >= 0xAC00 && c <= 0xD7A3) { var j = (c - 0xAC00) % 28; return { b: j !== 0, rieul: j === 8 }; }
    return true;
  }
  function josaFix(q) {
    return q.replace(/([^\s<>()]+?)(을\(를\)|은\(는\)|과\(와\)|이\(가\)|\(으\)로)/g, function (all, w, j) {
      var r = batchimOf(w), b = typeof r === 'object' ? r.b : r, rieul = typeof r === 'object' && r.rieul;
      var pair = { '을(를)': ['을', '를'], '은(는)': ['은', '는'], '과(와)': ['과', '와'], '이(가)': ['이', '가'], '(으)로': ['으로', '로'] }[j];
      if (j === '(으)로') return w + (b && !rieul ? '으로' : '로');
      return w + (b ? pair[0] : pair[1]);
    });
  }
  var gen = {};
  Object.keys(G).forEach(function (id) {
    gen[id] = function () {
      var o = G[id]();
      if (o.pre) { o.a = o.pre + o.a; o.choices = o.choices.map(function (c) { return o.pre + c; }); delete o.pre; }
      o.q = josaFix(o.q);
      return o;
    };
  });
  root.URIAI_DIAG_GEN = gen;
  root.URIAI_DIAG_UTIL = { clockSVG: clockSVG, R: R, pick: pick, shuffle: shuffle, fill: fill, numQ: numQ, textQ: textQ, eun: eun, gwa: gwa, fr: fr, hasB: hasB, josaFix: josaFix };
})(typeof window !== 'undefined' ? window : globalThis);

/* Publication filtering for pubs.html.
 * Reads data-year / data-role / data-ccf attributes on each .pub-item and
 * builds the chip toolbar inside #pub-filters automatically. No toolbar
 * maintenance is needed when papers are added; only the data attributes on
 * the .pub-item need to be set (see the comment in src/pubs.jemdoc).
 */
(function () {
  'use strict';

  var root = document.getElementById('layout-content');
  var toolbar = document.getElementById('pub-filters');
  if (!root || !toolbar) return;

  var items = Array.prototype.slice.call(root.querySelectorAll('.pub-item'));
  if (!items.length) return;

  var emptyMsg = document.getElementById('pub-empty');
  var state = { role: 'all', year: 'all', ccf: 'all' };

  /* Dimensions. Choices marked {dynamic: true} are derived from the items;
   * the fixed role list always shows all four roles so the reserved
   * "Corresponding Author" chip is visible (disabled while it has 0 papers). */
  var DIMS = [
    { dim: 'role', label: 'Contribution',
      choices: [
        { value: 'all', label: 'All' },
        { value: 'first', label: 'First Author' },
        { value: 'cofirst', label: 'Co-first Author' },
        { value: 'corr', label: 'Corresponding Author' }
      ] },
    { dim: 'year', label: 'Year', dynamic: true },
    { dim: 'ccf', label: 'CCF',
      choices: [
        { value: 'all', label: 'All' },
        { value: 'a', label: 'CCF-A' },
        { value: 'b', label: 'CCF-B' },
        { value: 'none', label: 'No CCF tag' }
      ] }
  ];

  function itemValue(item, dim) {
    var v = item.getAttribute('data-' + dim);
    if (dim === 'ccf') return v || 'none';
    return v; /* may be null (role absent = plain co-author) */
  }

  function matches(item, dim, value) {
    if (value === 'all') return true;
    return itemValue(item, dim) === value;
  }

  /* Number of items that would match this chip, combined with the current
   * selection of the other dimensions (AND logic). */
  function countFor(dim, value) {
    var n = 0;
    for (var i = 0; i < items.length; i++) {
      var ok = true;
      for (var d in state) {
        if (!state.hasOwnProperty(d)) continue;
        ok = ok && matches(items[i], d, d === dim ? value : state[d]);
        if (!ok) break;
      }
      if (ok) n++;
    }
    return n;
  }

  function yearChoices() {
    var seen = {};
    for (var i = 0; i < items.length; i++) {
      var y = itemValue(items[i], 'year');
      if (y) seen[y] = true;
    }
    var ys = Object.keys(seen).sort(function (a, b) {
      return parseInt(b, 10) - parseInt(a, 10);
    });
    var out = [{ value: 'all', label: 'All' }];
    for (var j = 0; j < ys.length; j++) out.push({ value: ys[j], label: ys[j] });
    return out;
  }

  function buildChip(dim, choice, active, count) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'pub-chip' + (active ? ' is-active' : '');
    chip.setAttribute('data-dim', dim);
    chip.setAttribute('data-value', choice.value);
    chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    chip.disabled = count === 0 && !active;
    chip.appendChild(document.createTextNode(choice.label));
    var n = document.createElement('span');
    n.className = 'pub-chip-count';
    n.appendChild(document.createTextNode(' (' + count + ')'));
    chip.appendChild(n);
    return chip;
  }

  function buildToolbar() {
    toolbar.innerHTML = '';
    for (var i = 0; i < DIMS.length; i++) {
      var spec = DIMS[i];
      var choices = spec.dynamic ? yearChoices() : spec.choices;

      var row = document.createElement('div');
      row.className = 'pub-filter-row';

      var label = document.createElement('span');
      label.className = 'pub-filter-label';
      label.appendChild(document.createTextNode(spec.label + ':'));

      var group = document.createElement('div');
      group.className = 'pub-filter-group';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', spec.label);

      for (var j = 0; j < choices.length; j++) {
        var active = state[spec.dim] === choices[j].value;
        group.appendChild(buildChip(spec.dim, choices[j], active, countFor(spec.dim, choices[j].value)));
      }
      row.appendChild(label);
      row.appendChild(group);
      toolbar.appendChild(row);
    }
  }

  function apply() {
    var visibleYears = {};
    var visible = 0;
    for (var i = 0; i < items.length; i++) {
      var show = matches(items[i], 'role', state.role) &&
                 matches(items[i], 'year', state.year) &&
                 matches(items[i], 'ccf', state.ccf);
      items[i].classList.toggle('is-hidden', !show);
      if (show) {
        visible++;
        var y = itemValue(items[i], 'year');
        if (y) visibleYears[y] = true;
      }
    }

    /* Hide year headings that no longer have any visible paper beneath them. */
    var heads = root.querySelectorAll('h2');
    for (var h = 0; h < heads.length; h++) {
      var yh = heads[h].textContent.replace(/\s+/g, '');
      heads[h].classList.toggle('is-hidden', !visibleYears[yh]);
    }

    if (emptyMsg) emptyMsg.hidden = visible !== 0;
    buildToolbar();
  }

  toolbar.addEventListener('click', function (e) {
    var chip = e.target;
    while (chip && chip !== toolbar && !(chip.tagName === 'BUTTON' && chip.className.indexOf('pub-chip') === 0)) {
      chip = chip.parentNode;
    }
    if (!chip || chip === toolbar || chip.disabled) return;
    state[chip.getAttribute('data-dim')] = chip.getAttribute('data-value');
    apply();
    /* Keep keyboard focus on the chip the user just activated. */
    var same = toolbar.querySelector('button[data-dim="' + chip.getAttribute('data-dim') +
                                      '"][data-value="' + chip.getAttribute('data-value') + '"]');
    if (same) same.focus();
  });

  apply();
})();

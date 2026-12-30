// Links the names in a README's "Person" columns to those people in the family tree (/tree/).
//
// The README has each person's record number in the GEDCOM file as a hidden comment after the name, so it needs no
// links of its own and stays usable in its own repo:
//   | Person | ... |
//   | Amaterasu <!-- I196 --> (860 BC) | ... |
//
// Run it once the README is on the page. With localsite's loadMarkdown, that's the callback:
//   <script src="/wiki/js/person-links.js"></script>
//   loadMarkdown('/some-fork/README.md', 'readmeDiv', '_parent', undefined, function () {
//     linkPeople('readmeDiv', { ged: 'https://raw.githubusercontent.com/owner/some-fork/main/Family.ged' });
//   });
// The menu above the family tree runs it too, for the pages in tree/menu/menu.json that have a "ged".
//
// readme:  the element the README is in, or its id
// ged:     the GEDCOM file, as the tree's #ged= takes it: a full web address, or one of our own names (Heijns4)
// columns: the headings of the columns with names, by default only "Person"
// tree:    the address of the tree's page, by default /tree/
// Gives the number of names linked. Names that are links already, or have no number, stay as they are.

(function () {
  var RECORD = /^\s*((?!F\d)[A-Z]{0,4}\d+)\s*$/i; // I196, not a family's F84 or a remark

  window.linkPeople = function (readme, options) {
    var root = typeof readme === 'string' ? document.getElementById(readme) : readme;
    var ged = options && options.ged;
    if (!root || !ged) return 0;
    var columns = (options.columns || ['Person']).map(function (name) { return name.toLowerCase(); });
    var tree = (options.tree || '/tree/') + '#ged=' + ged.replace(/%(?!20)|[&,]/g, encodeURIComponent) + '&person=';
    var count = 0;
    root.querySelectorAll('table').forEach(function (table) {
      if (!table.rows.length) return;
      var wanted = Array.prototype.map.call(table.rows[0].cells, function (cell) {
        return columns.indexOf(cell.textContent.trim().toLowerCase()) >= 0;
      });
      Array.prototype.slice.call(table.rows, 1).forEach(function (row) {
        Array.prototype.forEach.call(row.cells, function (cell, i) {
          if (wanted[i]) count += linkCell(cell, tree);
        });
      });
    });
    return count;
  };

  // The name is what comes before the comment, after any earlier one in the same cell.
  function linkCell(cell, tree) {
    var name = [], count = 0;
    Array.prototype.slice.call(cell.childNodes).forEach(function (node) {
      if (node.nodeType !== Node.COMMENT_NODE) return name.push(node);
      var record = RECORD.exec(node.data);
      if (record && linkName(name, tree + record[1] + '&view=tree')) count++;
      name = [];
    });
    return count;
  }

  function linkName(nodes, href) {
    var text = nodes.map(function (node) { return node.textContent; }).join('');
    var linked = nodes.some(function (node) { return node.nodeType === Node.ELEMENT_NODE && (node.matches('a') || node.querySelector('a')); });
    if (linked || !text.trim()) return false;
    var link = document.createElement('a');
    link.href = href;
    link.title = 'See ' + text.trim() + ' in the family tree';
    nodes[0].parentNode.insertBefore(link, nodes[0]);
    nodes.forEach(function (node) { link.appendChild(node); });
    // The spaces around the name aren't part of the link.
    var first = link.firstChild, last = link.lastChild;
    if (first.nodeType === Node.TEXT_NODE && /^\s/.test(first.data)) { link.before(' '); first.data = first.data.trimStart(); }
    if (last.nodeType === Node.TEXT_NODE && /\s$/.test(last.data)) { link.after(' '); last.data = last.data.trimEnd(); }
    return true;
  }
})();

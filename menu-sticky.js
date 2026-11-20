/* Wrap the left menu in a sticky inner box on desktop so it stays visible
 * while scrolling long pages. On narrow screens the menu stays inline and
 * this script leaves the markup untouched. */
(function () {
  var menu = document.getElementById('layout-menu');
  if (!menu) return;

  var desktop = window.matchMedia('(min-width: 769px)');

  function wrap() {
    if (!desktop.matches || menu.querySelector('.menu-sticky-inner')) return;
    var inner = document.createElement('div');
    inner.className = 'menu-sticky-inner';
    while (menu.firstChild) inner.appendChild(menu.firstChild);
    menu.appendChild(inner);
    menu.classList.add('menu-sticky');
  }

  function unwrap() {
    var inner = menu.querySelector('.menu-sticky-inner');
    if (!inner) return;
    while (inner.firstChild) menu.insertBefore(inner.firstChild, inner);
    menu.removeChild(inner);
    menu.classList.remove('menu-sticky');
  }

  wrap();

  if (desktop.addEventListener) {
    desktop.addEventListener('change', function () {
      if (desktop.matches) wrap();
      else unwrap();
    });
  }
})();

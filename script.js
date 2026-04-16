/**
 * prototipo-delivery-b/script.js — Variante B (A/B)
 * Lógica funcional sin cambios, solo adaptación a nuevo HTML/CSS.
 */

(function () {
  'use strict';

  var RESTAURANTES = [
    { id: 'r1', nombre: 'Pizzería Napoli', categoria: 'pizza', img: './assets/rest-r1.svg' },
    { id: 'r2', nombre: 'Sushi Roll', categoria: 'asiatica', img: './assets/rest-r2.svg' },
    { id: 'r3', nombre: 'Burger Norte', categoria: 'hamburguesas', img: './assets/rest-r3.svg' },
    { id: 'r4', nombre: 'Mamma Mia Express', categoria: 'pizza', img: './assets/rest-r4.svg' }
  ];

  var MENU = {
    r1: [
      { id: 'm1', nombre: 'Margarita', precio: 8.5, img: './assets/dish-m1.svg' },
      { id: 'm2', nombre: 'Cuatro quesos', precio: 10.9, img: './assets/dish-m2.svg' }
    ],
    r2: [
      { id: 'm3', nombre: 'Menú maki (12 pzs)', precio: 14.0, img: './assets/dish-m3.svg' },
      { id: 'm4', nombre: 'Yakisoba', precio: 9.5, img: './assets/dish-m4.svg' }
    ],
    r3: [
      { id: 'm5', nombre: 'Clásica + patatas', precio: 11.0, img: './assets/dish-m5.svg' },
      { id: 'm6', nombre: 'Veggie', precio: 10.5, img: './assets/dish-m6.svg' }
    ],
    r4: [
      { id: 'm7', nombre: 'Calzone', precio: 9.0, img: './assets/dish-m7.svg' },
      { id: 'm8', nombre: 'Prosciutto', precio: 11.5, img: './assets/dish-m8.svg' }
    ]
  };

  var restauranteActual = null;
  var pedido = [];
  var filtroActual = 'todas';

  var elBuscarRest = document.getElementById('buscar-rest');
  var elFiltros = document.querySelector('.filtros');
  var elListaRest = document.getElementById('lista-restaurantes');
  var elStepRest = document.getElementById('step-restaurante');
  var elStepProd = document.getElementById('step-productos');
  var elStepRes = document.getElementById('step-resumen');
  var elStepConf = document.getElementById('step-confirmacion');
  var elTituloRest = document.getElementById('titulo-restaurante');
  var elListaPlatos = document.getElementById('lista-platos');
  var elListaResumen = document.getElementById('lista-resumen');
  var elResumenVacio = document.getElementById('resumen-vacio');
  var elTotal = document.getElementById('total-delivery');
  var elMsgConfirm = document.getElementById('msg-confirm');
  var elCartCount = document.getElementById('cart-count');
  var elCartTotalPreview = document.getElementById('cart-total-preview');
  var elProgressBar = document.getElementById('progress-bar');
  var elCartFloat = document.getElementById('btn-carrito');
  var elLogoHome = document.getElementById('logo-home');

  function mostrarSoloPanel(panel) {
    var panels = [elStepRest, elStepProd, elStepRes, elStepConf];
    for (var i = 0; i < panels.length; i++) {
      var p = panels[i];
      var on = p === panel;
      p.classList.toggle('active', on);
      p.hidden = !on;
    }
    actualizarIndicadoresPasos(panel);
    actualizarProgressBar(panel);
  }

  function actualizarProgressBar(panel) {
    var width = '33%';
    if (panel === elStepProd) width = '66%';
    if (panel === elStepRes || panel === elStepConf) width = '100%';
    if (elProgressBar) elProgressBar.style.width = width;
  }

  function actualizarIndicadoresPasos(panel) {
    var n = '0';
    if (panel === elStepRest) n = '1';
    if (panel === elStepProd) n = '2';
    if (panel === elStepRes || panel === elStepConf) n = '3';

    var indicadores = document.querySelectorAll('[data-step-indicator]');
    for (var i = 0; i < indicadores.length; i++) {
      var el = indicadores[i];
      var step = el.getAttribute('data-step-indicator');
      el.classList.toggle('active', step === n);
    }
  }

  function filtrarRestaurantes() {
    var busqueda = elBuscarRest ? elBuscarRest.value.toLowerCase() : '';
    elListaRest.innerHTML = '';
    for (var i = 0; i < RESTAURANTES.length; i++) {
      var r = RESTAURANTES[i];
      var matchFiltro = filtroActual === 'todas' || r.categoria === filtroActual;
      var matchBusqueda = busqueda === '' || r.nombre.toLowerCase().indexOf(busqueda) !== -1;
      if (!matchFiltro || !matchBusqueda) continue;
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card-rest';
      btn.setAttribute('data-rest', r.id);
      btn.innerHTML =
        '<span class="card-rest__media"><img src="' +
        r.img +
        '" width="100" height="100" alt="" loading="lazy"></span>' +
        '<span class="card-rest__body"><strong>' +
        escapeHtml(r.nombre) +
        '</strong><span class="tag">' +
        escapeHtml(r.categoria) +
        '</span></span>';
      li.appendChild(btn);
      elListaRest.appendChild(li);
    }
  }

  function escapeHtml(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function abrirMenu(restId) {
    restauranteActual = restId;
    var r = null;
    for (var i = 0; i < RESTAURANTES.length; i++) {
      if (RESTAURANTES[i].id === restId) {
        r = RESTAURANTES[i];
        break;
      }
    }
    elTituloRest.textContent = r ? r.nombre : 'Menú';
    var platos = MENU[restId] || [];
    elListaPlatos.innerHTML = '';
    for (var j = 0; j < platos.length; j++) {
      var pl = platos[j];
      var li = document.createElement('li');
      li.className = 'plato-row';
      li.innerHTML =
        '<img class="plato-thumb" src="' +
        pl.img +
        '" width="64" height="64" alt="">' +
        '<div class="plato-info"><span class="plato-nombre">' +
        escapeHtml(pl.nombre) +
        '</span></div>' +
        '<span class="plato-precio">' +
        formatEuros(pl.precio) +
        '</span>' +
        '<button type="button" class="btn-mini" data-add-plato="' +
        pl.id +
        '" data-nombre="' +
        escapeAttr(pl.nombre) +
        '" data-precio="' +
        pl.precio +
        '" data-img="' +
        escapeAttr(pl.img) +
        '">+</button>';
      elListaPlatos.appendChild(li);
    }
    mostrarSoloPanel(elStepProd);
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;');
  }

  function lineaPedido(idPlato) {
    for (var i = 0; i < pedido.length; i++) {
      if (pedido[i].idPlato === idPlato) return pedido[i];
    }
    return null;
  }

  function agregarPlato(idPlato, nombre, precio, img) {
    var linea = lineaPedido(idPlato);
    if (linea) {
      linea.cantidad += 1;
    } else {
      pedido.push({
        idPlato: idPlato,
        nombre: nombre,
        precioUnit: precio,
        cantidad: 1,
        img: img
      });
    }
    actualizarCartPreview();
    mostrarFeedbackProducto(nombre);
    animarBotonMas(idPlato);
    pulsarCartFloat();
  }

  function mostrarFeedbackProducto(nombre) {
    var existing = document.querySelector('.btn-added-feedback');
    if (existing) existing.remove();
    var feedback = document.createElement('div');
    feedback.className = 'btn-added-feedback';
    feedback.textContent = '¡' + nombre + ' añadido!';
    document.body.appendChild(feedback);
    setTimeout(function () {
      if (feedback.parentNode) feedback.remove();
    }, 1000);
  }

  function animarBotonMas(idPlato) {
    var btn = document.querySelector('[data-add-plato="' + idPlato + '"]');
    if (btn) {
      btn.classList.remove('bounce');
      void btn.offsetWidth;
      btn.classList.add('bounce');
    }
  }

  function pulsarCartFloat() {
    if (elCartFloat) {
      elCartFloat.classList.remove('pulse');
      void elCartFloat.offsetWidth;
      elCartFloat.classList.add('pulse');
    }
  }

  function totalPedido() {
    var t = 0;
    for (var i = 0; i < pedido.length; i++) {
      t += pedido[i].precioUnit * pedido[i].cantidad;
    }
    return t;
  }

  function cantidadTotal() {
    var c = 0;
    for (var i = 0; i < pedido.length; i++) {
      c += pedido[i].cantidad;
    }
    return c;
  }

  function formatEuros(n) {
    return Number(n).toFixed(2).replace('.', ',') + ' €';
  }

  function actualizarCartPreview() {
    if (elCartCount) elCartCount.textContent = cantidadTotal();
    if (elCartTotalPreview) elCartTotalPreview.textContent = formatEuros(totalPedido());
  }

  function pintarResumen() {
    elListaResumen.innerHTML = '';
    if (pedido.length === 0) {
      elResumenVacio.hidden = false;
    } else {
      elResumenVacio.hidden = true;
    }
    for (var i = 0; i < pedido.length; i++) {
      var l = pedido[i];
      var li = document.createElement('li');
      li.className = 'resumen-line';
      li.setAttribute('data-resumen-index', i);
      li.innerHTML =
        '<img class="resumen-thumb" src="' +
        l.img +
        '" width="48" height="48" alt="">' +
        '<span class="resumen-nombre">' +
        escapeHtml(l.nombre) +
        '</span>' +
        '<button type="button" class="btn-qty btn-qty-minus" data-action="remove" data-index="' + i + '">−</button>' +
        '<span class="qty-display">' + l.cantidad + '</span>' +
        '<button type="button" class="btn-qty btn-qty-plus" data-action="add" data-index="' + i + '">+</button>' +
        '<span class="resumen-precio">' +
        formatEuros(l.precioUnit * l.cantidad) +
        '</span>';
      elListaResumen.appendChild(li);
    }
    elTotal.textContent = formatEuros(totalPedido());
  }

  function cambiarCantidad(index, delta) {
    if (pedido[index]) {
      pedido[index].cantidad += delta;
      if (pedido[index].cantidad <= 0) {
        pedido.splice(index, 1);
      }
    }
    actualizarCartPreview();
    pintarResumen();
  }

  function configurarFiltros() {
    var chips = document.querySelectorAll('.filter-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        var self = this;
        for (var j = 0; j < chips.length; j++) {
          chips[j].classList.toggle('active', chips[j] === self);
        }
        filtroActual = self.getAttribute('data-filter');
        filtrarRestaurantes();
      });
    }
  }

  elListaRest.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-rest]');
    if (!btn) return;
    abrirMenu(btn.getAttribute('data-rest'));
  });

  if (elBuscarRest) {
    elBuscarRest.addEventListener('input', filtrarRestaurantes);
  }

  elFiltros.addEventListener('click', function (e) {
    var chip = e.target.closest('.filter-chip');
    if (!chip) return;
    var chips = document.querySelectorAll('.filter-chip');
    for (var j = 0; j < chips.length; j++) {
      chips[j].classList.toggle('active', chips[j] === chip);
    }
    filtroActual = chip.getAttribute('data-filter');
    filtrarRestaurantes();
  });

  elListaPlatos.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add-plato]');
    if (!b) return;
    var id = b.getAttribute('data-add-plato');
    var nombre = b.getAttribute('data-nombre');
    var precio = parseFloat(b.getAttribute('data-precio'), 10);
    var imgPlato = b.getAttribute('data-img') || '';
    agregarPlato(id, nombre, precio, imgPlato);
  });

  elListaResumen.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn-qty');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var index = parseInt(btn.getAttribute('data-index'), 10);
    if (action === 'add') {
      cambiarCantidad(index, 1);
    } else if (action === 'remove') {
      cambiarCantidad(index, -1);
    }
  });

  if (elLogoHome) {
    elLogoHome.addEventListener('click', function (e) {
      e.preventDefault();
      restauranteActual = null;
      mostrarSoloPanel(elStepRest);
    });
  }

  document.getElementById('btn-volver-rest').addEventListener('click', function () {
    mostrarSoloPanel(elStepRest);
  });

  document.getElementById('btn-carrito').addEventListener('click', function () {
    pintarResumen();
    mostrarSoloPanel(elStepRes);
  });

  document.getElementById('btn-seguir-comprando').addEventListener('click', function () {
    if (restauranteActual) abrirMenu(restauranteActual);
    else mostrarSoloPanel(elStepRest);
  });

  document.getElementById('btn-comprar').addEventListener('click', function () {
    if (pedido.length === 0) {
      alert('Añada al menos un plato antes de confirmar.');
      return;
    }
    var nombreRest = '';
    for (var i = 0; i < RESTAURANTES.length; i++) {
      if (RESTAURANTES[i].id === restauranteActual) {
        nombreRest = RESTAURANTES[i].nombre;
        break;
      }
    }
    elMsgConfirm.textContent =
      'Su pedido en ' +
      nombreRest +
      ' por ' +
      formatEuros(totalPedido()) +
      ' está en preparación. Tiempo aproximado: 35 minutos.';
    pedido = [];
    pintarResumen();
    actualizarCartPreview();
    mostrarSoloPanel(elStepConf);
  });

  document.getElementById('btn-nuevo').addEventListener('click', function () {
    restauranteActual = null;
    pedido = [];
    actualizarCartPreview();
    mostrarSoloPanel(elStepRest);
  });

  configurarFiltros();
  filtrarRestaurantes();
})();

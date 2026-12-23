/* Dulce Gracia · datos de partida de la tienda.
   Se usan la primera vez que arranca el servidor (después todo se cambia desde el panel /admin)
   y también como vista previa cuando la web se abre sin servidor.
   Los teléfonos, emails y direcciones son de ejemplo: cámbialos en el panel, en Ajustes. */
(function (d) {
  if (typeof module !== 'undefined' && module.exports) module.exports = d;
  else window.ALMIBAR_DATOS = d;
})({
  alergenos: ['gluten', 'huevo', 'lácteos', 'frutos de cáscara', 'cacahuetes', 'soja', 'sésamo',
    'sulfitos', 'apio', 'mostaza', 'altramuces', 'pescado', 'crustáceos', 'moluscos'],

  categorias: [
    { id: 'tartas', nombre: 'Tartas', texto: 'Enteras, para compartir y presumir.', color: 'rojo' },
    { id: 'dulces', nombre: 'Dulces y cajas', texto: 'Cupcakes, galletas y caprichos para regalar.', color: 'amarillo' },
    { id: 'ingredientes', nombre: 'Ingredientes', texto: 'Lo mismo que usamos en el obrador.', color: 'azul' },
    { id: 'utensilios', nombre: 'Utensilios', texto: 'Moldes, mangas y todo para hornear en casa.', color: 'menta' }
  ],

  productos: [
    { id: 'tarta-queso', cat: 'tartas', nombre: 'Tarta de queso al horno', destacado: true,
      desc: 'Cremosa por dentro, tostada por fuera. Nuestra receta de siempre con queso fresco y un toque de limón.',
      variantes: [{ n: '6 raciones', p: 28 }, { n: '10 raciones', p: 36 }],
      alergenos: ['gluten', 'huevo', 'lácteos'], ilus: { t: 'tarta', a: '#ffe08a', b: '#f2b134', c: '#c9761d' }, activo: true },
    { id: 'tarta-tres-chocolates', cat: 'tartas', nombre: 'Tres chocolates', destacado: true,
      desc: 'Tres capas suaves: chocolate negro, con leche y blanco, sobre base de galleta.',
      variantes: [{ n: '6 raciones', p: 26 }, { n: '10 raciones', p: 39 }],
      alergenos: ['gluten', 'huevo', 'lácteos', 'soja'], ilus: { t: 'tarta', a: '#fff3dc', b: '#a86a3d', c: '#4a2618' }, activo: true },
    { id: 'tarta-zanahoria', cat: 'tartas', nombre: 'Carrot cake', destacado: false,
      desc: 'Bizcocho especiado de zanahoria y nueces con frosting de queso.',
      variantes: [{ n: '6 raciones', p: 25 }, { n: '10 raciones', p: 37 }],
      alergenos: ['gluten', 'huevo', 'lácteos', 'frutos de cáscara'], ilus: { t: 'tarta', a: '#fffaf0', b: '#e07b2a', c: '#8a4b1f' }, activo: true },
    { id: 'tarta-limon', cat: 'tartas', nombre: 'Limón y merengue', destacado: false,
      desc: 'Crema de limón ácida y merengue tostado al soplete. Fresca como ella sola.',
      variantes: [{ n: '6 raciones', p: 23 }, { n: '10 raciones', p: 34 }],
      alergenos: ['gluten', 'huevo', 'lácteos'], ilus: { t: 'tarta', a: '#ffffff', b: '#b8913a', c: '#e8a91c' }, activo: true },
    { id: 'victoria-sponge', cat: 'tartas', nombre: 'Victoria sponge', destacado: true,
      desc: 'El clásico de la merienda inglesa: dos bizcochos de mantequilla con mermelada de frambuesa y nata montada.',
      variantes: [{ n: '6 raciones', p: 25 }, { n: '10 raciones', p: 37 }],
      alergenos: ['gluten', 'huevo', 'lácteos'], ilus: { t: 'tarta', a: '#ffffff', b: '#f3d9a4', c: '#7a2531' }, activo: true },
    { id: 'scones', cat: 'dulces', nombre: 'Scones con nata y mermelada', destacado: true,
      desc: 'Recién horneados, con un tarrito de nata espesa y otro de mermelada de fresa. Para un té a las cinco en casa.',
      variantes: [{ n: 'Caja de 4', p: 10 }, { n: 'Caja de 8', p: 19 }],
      alergenos: ['gluten', 'huevo', 'lácteos'], ilus: { t: 'galleta', a: '#e8c48a', b: '#7a2531', c: '#faf6ec' }, activo: true },
    { id: 'eclairs', cat: 'dulces', nombre: 'Éclairs surtidos', destacado: true,
      desc: 'Pasta choux rellena de crema pastelera de vainilla, chocolate, café y pistacho, con su glaseado brillante.',
      variantes: [{ n: 'Caja de 4', p: 14 }, { n: 'Caja de 8', p: 26 }],
      alergenos: ['gluten', 'huevo', 'lácteos', 'frutos de cáscara'], ilus: { t: 'macaron', a: '#c9d9a8', b: '#5a3020', c: '#e8c48a' }, activo: true },
    { id: 'tartaletas-frutas', cat: 'dulces', nombre: 'Tartaletas de frutas', destacado: false,
      desc: 'Masa sablée crujiente, crema pastelera y fruta fresca de temporada con un brillo de gelatina.',
      variantes: [{ n: 'Caja de 4', p: 11 }, { n: 'Caja de 8', p: 20 }],
      alergenos: ['gluten', 'huevo', 'lácteos'], ilus: { t: 'cupcake', a: '#7a2531', b: '#e8c48a', c: '#4d6f96' }, activo: true },
    { id: 'cupcakes-6', cat: 'dulces', nombre: 'Caja de 6 cupcakes', destacado: true,
      desc: 'Vainilla, chocolate, red velvet, limón, oreo y pistacho. Uno de cada.',
      variantes: [{ n: 'Caja de 6', p: 19 }, { n: 'Caja de 12', p: 36 }],
      alergenos: ['gluten', 'huevo', 'lácteos', 'frutos de cáscara', 'soja'], ilus: { t: 'cupcake', a: '#4d6f96', b: '#1f4d3a', c: '#7a2531' }, activo: true },
    { id: 'galletas-decoradas', cat: 'dulces', nombre: 'Galletas decoradas', destacado: false,
      desc: 'De mantequilla, decoradas a mano con glasa. Dinos la temática y la letra que quieres.',
      variantes: [{ n: '6 galletas', p: 12 }, { n: '12 galletas', p: 22 }],
      alergenos: ['gluten', 'huevo', 'lácteos'], ilus: { t: 'galleta', a: '#f2c27b', b: '#1f4d3a', c: '#b8913a' }, activo: true },
    { id: 'macarons-12', cat: 'dulces', nombre: 'Caja de 12 macarons', destacado: true,
      desc: 'Pistacho, frambuesa, caramelo salado, limón, chocolate y vainilla.',
      variantes: [{ n: 'Caja de 12', p: 20 }],
      alergenos: ['huevo', 'lácteos', 'frutos de cáscara'], ilus: { t: 'macaron', a: '#4d6f96', b: '#b8913a', c: '#7a2531' }, activo: true },
    { id: 'cookies-xl', cat: 'dulces', nombre: 'Cookies XL', destacado: false,
      desc: 'Gorditas, blanditas por dentro y con trozos grandes de chocolate.',
      variantes: [{ n: 'Pack de 4', p: 14 }, { n: 'Pack de 8', p: 26 }],
      alergenos: ['gluten', 'huevo', 'lácteos', 'soja'], ilus: { t: 'galleta', a: '#d9a05b', b: '#4a2618', c: '#4a2618' }, activo: true },
    { id: 'fondant-blanco', cat: 'ingredientes', nombre: 'Fondant blanco 1 kg', destacado: false,
      desc: 'Elástico, no se agrieta y se colorea fácil. El que usamos para las tartas de pisos.',
      variantes: [{ n: '1 kg', p: 8.5 }],
      alergenos: [], ilus: { t: 'bolsa', a: '#ffffff', b: '#1f4d3a', c: '#b8913a' }, activo: true },
    { id: 'chocolate-70', cat: 'ingredientes', nombre: 'Chocolate de cobertura 70 %', destacado: true,
      desc: 'En pepitas, para fundir, templar y hacer ganache con brillo.',
      variantes: [{ n: '500 g', p: 9.9 }, { n: '1 kg', p: 18.5 }],
      alergenos: ['soja', 'lácteos'], ilus: { t: 'tableta', a: '#4a2618', b: '#7a2531', c: '#b8913a' }, activo: true },
    { id: 'sprinkles', cat: 'ingredientes', nombre: 'Sprinkles arcoíris', destacado: false,
      desc: 'Fideos de azúcar de colores para que todo parezca una fiesta.',
      variantes: [{ n: 'Bote 100 g', p: 3.9 }],
      alergenos: [], ilus: { t: 'bote', a: '#7a2531', b: '#b8913a', c: '#1f4d3a' }, activo: true },
    { id: 'colorantes-gel', cat: 'ingredientes', nombre: 'Colorantes en gel (6)', destacado: false,
      desc: 'Muy concentrados: una gota basta. Rojo, amarillo, azul, verde, negro y rosa.',
      variantes: [{ n: 'Pack de 6', p: 12 }],
      alergenos: [], ilus: { t: 'bote', a: '#4d6f96', b: '#1f4d3a', c: '#7a2531' }, activo: true },
    { id: 'harina-reposteria', cat: 'ingredientes', nombre: 'Harina de repostería', destacado: false,
      desc: 'Harina floja, ideal para bizcochos esponjosos.',
      variantes: [{ n: '1 kg', p: 2.8 }],
      alergenos: ['gluten'], ilus: { t: 'bolsa', a: '#fff3dc', b: '#7a2531', c: '#1f4d3a' }, activo: true },
    { id: 'molde-22', cat: 'utensilios', nombre: 'Molde desmontable 22 cm', destacado: false,
      desc: 'Antiadherente y con cierre que no gotea. Perfecto para tartas de queso.',
      variantes: [{ n: '22 cm', p: 14 }, { n: '26 cm', p: 16.5 }],
      alergenos: [], ilus: { t: 'molde', a: '#c8ccd6', b: '#1f4d3a', c: '#b8913a' }, activo: true },
    { id: 'kit-mangas', cat: 'utensilios', nombre: 'Kit de mangas y boquillas', destacado: true,
      desc: '20 mangas desechables y 8 boquillas de acero para rizos, estrellas y pétalos.',
      variantes: [{ n: 'Kit', p: 11.5 }],
      alergenos: [], ilus: { t: 'manga', a: '#b8913a', b: '#1f4d3a', c: '#7a2531' }, activo: true },
    { id: 'plato-giratorio', cat: 'utensilios', nombre: 'Plato giratorio', destacado: false,
      desc: 'Para alisar la crema de las tartas en un momento. Gira suave y no se mueve.',
      variantes: [{ n: '28 cm', p: 19 }],
      alergenos: [], ilus: { t: 'giratorio', a: '#ffffff', b: '#4d6f96', c: '#1f4d3a' }, activo: true }
  ],

  servicios: [
    { id: 'mesa-dulce', nombre: 'Mesa dulce', desde: 200, unidad: 'evento', color: 'amarillo',
      texto: 'Una mesa llena de dulces a juego con tu fiesta: tarta, cupcakes, galletas, piruletas y cartelería.',
      incluye: ['Diseño a juego con la temática', 'Montaje y recogida en Granada', 'Desde 25 invitados'], activo: true },
    { id: 'cumple-infantil', nombre: 'Cumpleaños infantil', desde: 95, unidad: 'fiesta', color: 'rojo',
      texto: 'Tarta temática, caja de chuches personalizada para cada peque y galletas con su nombre.',
      incluye: ['Tarta del personaje favorito', 'Bolsitas para los invitados', 'Opciones sin gluten'], activo: true },
    { id: 'bodas', nombre: 'Bodas', desde: 450, unidad: 'boda', color: 'azul',
      texto: 'Tarta de varios pisos, prueba de sabores y mesa dulce para después del banquete.',
      incluye: ['Cata de sabores para dos', 'Tarta de 2 a 5 pisos', 'Entrega y montaje en la finca'], activo: true },
    { id: 'comuniones', nombre: 'Comuniones y bautizos', desde: 150, unidad: 'celebración', color: 'menta',
      texto: 'Tartas y detalles dulces con el nombre y la fecha, para la mesa y para regalar.',
      incluye: ['Tarta personalizada', 'Galletas recuerdo con nombre', 'Cajitas para los invitados'], activo: true },
    { id: 'empresa', nombre: 'Eventos de empresa', desde: 120, unidad: 'evento', color: 'amarillo',
      texto: 'Desayunos, coffee breaks y galletas con vuestro logo para presentaciones y aniversarios.',
      incluye: ['Galletas y cupcakes con logo', 'Factura para empresa', 'Entrega a primera hora'], activo: true },
    { id: 'talleres', nombre: 'Talleres de repostería', desde: 35, unidad: 'persona', color: 'rojo',
      texto: 'Aprende a decorar galletas o cupcakes en el obrador. También a domicilio para despedidas y cumples.',
      incluye: ['Material e ingredientes', 'Te llevas lo que hagas', 'Grupos de 4 a 12 personas'], activo: true }
  ],

  tarta: {
    tamanos: [
      { id: 'mini', n: 'Mini', raciones: '6 raciones', p: 30, pisos: 1 },
      { id: 'mediana', n: 'Mediana', raciones: '12 raciones', p: 54, pisos: 1 },
      { id: 'grande', n: 'Grande', raciones: '20 raciones', p: 95, pisos: 2 },
      { id: 'fiesta', n: 'Fiestón', raciones: '35 raciones', p: 180, pisos: 3 }
    ],
    bizcochos: [
      { id: 'vainilla', n: 'Vainilla', p: 0, color: '#ffe8a8' },
      { id: 'chocolate', n: 'Chocolate', p: 0, color: '#7a4428' },
      { id: 'red-velvet', n: 'Red velvet', p: 4, color: '#c8312b' },
      { id: 'zanahoria', n: 'Zanahoria', p: 4, color: '#e0913e' },
      { id: 'limon', n: 'Limón', p: 0, color: '#fff0a0' },
      { id: 'earl-grey', n: 'Té Earl Grey', p: 4, color: '#d9c7a4' }
    ],
    rellenos: [
      { id: 'mantequilla', n: 'Crema de mantequilla', p: 0, color: '#f6ecd6' },
      { id: 'choco-belga', n: 'Chocolate belga', p: 3, color: '#5b3a2c' },
      { id: 'frutos-rojos', n: 'Frutos rojos', p: 3, color: '#b8424f' },
      { id: 'pastelera', n: 'Crema pastelera', p: 3, color: '#f3d98e' },
      { id: 'praline', n: 'Praliné de avellana', p: 3, color: '#a7744a' },
      { id: 'lemon-curd', n: 'Crema de limón', p: 3, color: '#f2dc6b' }
    ],
    coberturas: [
      { id: 'blanco', n: 'Blanco nata', color: '#f7f1e6' },
      { id: 'rosa', n: 'Rosa empolvado', color: '#e8c4bb' },
      { id: 'pistacho', n: 'Pistacho', color: '#cdd6b0' },
      { id: 'salvia', n: 'Salvia', color: '#a8b59c' },
      { id: 'porcelana', n: 'Azul porcelana', color: '#b7c5d3' },
      { id: 'caramelo', n: 'Caramelo', color: '#c99668' },
      { id: 'chocolate', n: 'Chocolate', color: '#5b3a2c' }
    ],
    extras: [
      { id: 'topper', n: 'Topper con nombre', p: 8 },
      { id: 'figuras', n: 'Flores y perlas de fondant', p: 15 },
      { id: 'sprinkles', n: 'Lluvia de sprinkles', p: 3 },
      { id: 'goteo', n: 'Goteo de chocolate', p: 5 },
      { id: 'velas', n: 'Velas', p: 3 }
    ]
  },

  ajustes: {
    pedidosAbiertos: true,
    avisoCerrado: 'Estamos de vacaciones: volvemos a aceptar pedidos muy pronto.',
    envio: { activo: true, precio: 6, gratisDesde: 60, zona: 'Granada capital y área metropolitana' },
    recogida: 'En el obrador, de martes a sábado de 10:00 a 14:00 y de 17:00 a 20:30.',
    antelacion: { normal: 1, tarta: 4 },
    diasSemanaCerrado: [0, 1],
    diasCerrados: ['2026-12-25', '2027-01-01', '2027-01-06'],
    textos: {
      heroTitulo: 'Repostería con acento francés e inglés',
      heroSub: 'Un obrador en Granada inspirado en las pâtisseries de París y los salones de té de Londres: tartas por encargo, macarons, scones, ingredientes y fiestas enteras. Todo hecho a mano.',
      cinta: 'Hecho a mano en Granada · Macarons · Scones con nata y mermelada · Éclairs · Tartas a medida · Meriendas a la inglesa para fiestas',
      nosotros: 'Dulce Gracia nace de dos maneras de entender la repostería: la francesa, precisa y elegante, de los macarons, los éclairs y la crema pastelera; y la inglesa, hogareña y generosa, de los scones, la Victoria sponge y el té de las cinco. En nuestro obrador de Granada las juntamos. Hacemos cada tarta por encargo, sin prisas y con ingredientes de verdad: mantequilla, huevos camperos y chocolate del bueno. También vendemos lo que usamos, para que hornees en casa como nosotros.'
    },
    contacto: {
      negocio: 'Dulce Gracia Repostería',
      telefono: '600 000 000',
      whatsapp: '34600000000',
      email: 'hola@dulcegracia.example',
      direccion: 'Calle de ejemplo 12, 18001 Granada',
      horario: 'Martes a sábado · 10:00–14:00 y 17:00–20:30',
      instagram: 'https://www.instagram.com/'
    },
    legal: { titular: '', nif: '', domicilio: '', registro: '' },
    faq: [
      { p: '¿Con cuánta antelación tengo que pedir?', r: 'Los productos de la tienda, con 1 día. Las tartas a medida, con 4 días. Para bodas y mesas dulces, cuanto antes mejor: escríbenos y miramos la fecha.' },
      { p: '¿Hacéis tartas sin gluten o sin lactosa?', r: 'Sí, bajo pedido. Trabajamos en un obrador donde también hay gluten, así que no podemos garantizar que no haya trazas. Si la alergia es grave, cuéntanoslo antes.' },
      { p: '¿Cómo pago?', r: 'Ahora mismo pagas al recoger o al recibir el pedido, en efectivo o con tarjeta. Para celebraciones grandes pedimos una señal cuando confirmamos el presupuesto.' },
      { p: '¿Llevan las tartas a domicilio?', r: 'Sí, en Granada capital y área metropolitana. El precio del envío aparece en la cesta antes de confirmar.' },
      { p: '¿Puedo cambiar o anular un pedido?', r: 'Sí, hasta 48 horas antes de la entrega. Después ya hemos comprado los ingredientes y empezado a hornear.' }
    ],
    email: {
      activo: false, host: '', puerto: 465, seguro: true, usuario: '', clave: '',
      remitente: '', destino: '', confirmarCliente: true
    }
  }
});

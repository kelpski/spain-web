import type { enItaly } from "./en-italy";
/** Spanish for the Italian website. */
export const esItaly: typeof enItaly = {
  skip: "Ir al contenido", menu: "Menú", close: "Cerrar", enquire: "Escríbanos", home: "Inicio",
  search: {
    area: "Lugar", allAreas: "Todos los lugares", where: "Dónde", everywhere: "Toda Italia", allOf: (place) => `${place}: todas las zonas`, type: "Tipo de casa", allTypes: "Cualquier tipo", maxPrice: "Precio máximo", noMax: "Cualquier precio", submit: "Ver casas", showMe: "Muéstreme", anyKind: "cualquier tipo de casa", in: "en", upTo: "hasta", anyPrice: "cualquier precio",
    filters: "Filtros", more: "Más filtros", clear: "Borrar todos los filtros", sort: "Ordenar por", grid: "Lista", map: "Mapa", any: "Indiferente", from: "Desde", to: "Hasta",
    price: "Precio", beds: "Dormitorios", baths: "Baños", living: "Superficie habitable (m²)", land: "Terreno (hectáreas)", condition: "Estado", features: "Servicios", lifestyle: "Entorno", region: "Región",
    show: (n) => (n === 1 ? "Ver 1 casa" : `Ver ${n} casas`), results: (n) => (n === 1 ? "1 casa" : `${n} casas`),
    empty: "Todavía no hay ninguna casa que cumpla todo eso.", emptyHelp: "Si quita uno de estos filtros, aparecen casas:", emptyNone: "Quitar un solo filtro no basta. Borre los filtros o cuéntenos qué busca y preguntaremos a las agencias con las que trabajamos.",
    similar: "Casas parecidas a lo que busca", tell: "Cuéntenos qué busca",
  },
  property: {
    onRequest: "Precio a consultar", featured: "Destacada", reserved: "Reservada", sold: "Vendida", beds: "dormitorios", bed: "dormitorio", baths: "baños", bath: "baño", nBeds: (n) => (n === 1 ? "1 dormitorio" : `${n} dormitorios`), nBaths: (n) => (n === 1 ? "1 baño" : `${n} baños`), ofLand: (x) => `${x} de terreno`,
    photos: (n) => `Ver las ${n} fotos`, share: "Compartir", copied: "Enlace copiado", reference: "Referencia", about: "Sobre esta casa", specs: "La casa", features: "Qué tiene",
    costs: "Gastos anuales", media: "Planos, vídeo y documentos", location: "Ubicación", approx: "El círculo muestra la zona, no la casa exacta. La agencia facilita la dirección cuando se organiza una visita.",
    nearby: "Cerca", similar: "Casas similares", back: "Volver a los resultados", enquire: "Preguntar por esta casa",
    soldNote: "Esta casa se ha vendido. Estas casas similares están disponibles ahora.", reservedNote: "Esta casa está reservada: un comprador se ha comprometido, pero la venta no se ha completado. Aun así, puede mostrar su interés.",
  },
  form: {
    name: "Nombre completo", email: "Correo electrónico", phone: "Número de teléfono", optional: "opcional", message: "Mensaje", contactBy: "¿Cómo prefiere que le contactemos?", preferredArea: "Zona preferida", budget: "Presupuesto",
    timeframe: "¿Cuándo le gustaría comprar?", noPreference: "Sin preferencia", location: "¿Dónde está la propiedad?", askingPrice: "Precio solicitado", extra: "¿Algo más que debamos saber?",
    marketing: "Envíenme casas nuevas y guías de compra. Puedo darme de baja en cualquier momento.", privacy: "Usamos sus datos para responder a esta consulta y, si hace falta, presentarle a la agencia local.", privacyLink: "Lea nuestra política de privacidad",
    sending: "Enviando…", failed: "Su mensaje no se ha enviado. Compruebe la conexión e inténtelo de nuevo.", check: "Revise los campos marcados.",
    thanks: "Gracias, hemos recibido su consulta", thanksText: (email) => `Hemos enviado una confirmación a ${email}. Una persona leerá su mensaje y le responderá.`, another: "Enviar otra consulta",
  },
  areas: { homes: (n) => (n === 1 ? "1 casa en venta" : `${n} casas en venta`) },
  guides: { read: (n) => `${n} min de lectura`, updated: "Actualizado", contents: "En esta guía", related: "Siga leyendo" },
  notFound: { title: "No encontramos esa página", text: "Puede que la dirección haya cambiado o que la página ya no exista." },
};

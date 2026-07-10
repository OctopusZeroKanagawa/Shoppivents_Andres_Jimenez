import { getData, saveData } from "./storage.js";

function migrarCiudadesLegacy() {
  if (getData("ciudades").length > 0) return;

  const eventos = getData("eventos");
  const nombresUnicos = [
    ...new Set(
      eventos
        .filter((evento) => typeof evento.ciudad === "string" && evento.ciudad)
        .map((evento) => evento.ciudad),
    ),
  ];

  if (nombresUnicos.length === 0) return;

  const ciudadesMigradas = nombresUnicos.map((nombre, index) => ({
    id: Date.now() + index,
    codigo: nombre.slice(0, 3).toUpperCase(),
    nombre,
  }));

  saveData("ciudades", ciudadesMigradas);

  const eventosMigrados = eventos.map((evento) => {
    if (typeof evento.ciudad !== "string") return evento;

    const ciudad = ciudadesMigradas.find(
      (item) => item.nombre === evento.ciudad,
    );
    const { ciudad: _legacy, ...resto } = evento;

    return { ...resto, ciudadId: ciudad ? ciudad.id : null };
  });

  saveData("eventos", eventosMigrados);
}

export function seedData() {
  migrarCiudadesLegacy();

  if (getData("ciudades").length === 0) {
    saveData("ciudades", [
      { id: 1, codigo: "BOG", nombre: "Bogotá" },
      { id: 2, codigo: "BAQ", nombre: "Barranquilla" },
      { id: 3, codigo: "MED", nombre: "Medellín" },
      { id: 4, codigo: "BGA", nombre: "Bucaramanga" },
    ]);
  }

  if (getData("categorias").length === 0) {
    saveData("categorias", [
      {
        id: 1,
        nombre: "Rock",
        descripcion: "Conciertos de bandas y solistas de rock.",
      },
      {
        id: 2,
        nombre: "Pop",
        descripcion:
          "Espectáculos de artistas pop nacionales e internacionales.",
      },
      {
        id: 3,
        nombre: "Urbano",
        descripcion: "Reggaetón, trap y música urbana en general.",
      },
      {
        id: 4,
        nombre: "Vallenato",
        descripcion: "Conciertos de música vallenata y popular.",
      },
    ]);
  }

  if (getData("eventos").length === 0) {
    saveData("eventos", [
      {
        id: 1,
        codigo: "EVT001",
        nombre: "Rock al Parque",
        categoriaId: 1,
        precio: 85000,
        fecha: "2026-08-15",
        hora: "18:00",
        ciudadId: 1,
        imagen: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3",
        descripcion: "El festival de rock más grande de la ciudad.",
      },
      {
        id: 2,
        codigo: "EVT002",
        nombre: "Noche Vallenata",
        categoriaId: 4,
        precio: 120000,
        fecha: "2026-09-02",
        hora: "20:00",
        ciudadId: 2,
        imagen: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f",
        descripcion: "Una noche llena de acordeón y tradición.",
      },
      {
        id: 3,
        codigo: "EVT003",
        nombre: "Urban Fest",
        categoriaId: 3,
        precio: 150000,
        fecha: "2026-07-25",
        hora: "19:30",
        ciudadId: 3,
        imagen: "https://images.unsplash.com/photo-1459749411177-04a8eb5aad5e",
        descripcion: "Los artistas urbanos más escuchados del momento.",
      },
      {
        id: 4,
        codigo: "EVT004",
        nombre: "Pop Live Session",
        categoriaId: 2,
        precio: 95000,
        fecha: "2026-08-30",
        hora: "19:00",
        ciudadId: 4,
        imagen: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4",
        descripcion: "Una experiencia pop en vivo para toda la familia.",
      },
    ]);
  }

  if (getData("ventas").length === 0) {
    saveData("ventas", [
      {
        id: 1,
        fecha: "2026-07-01T14:30:00.000Z",
        cliente: {
          identificacion: "123456789",
          nombre: "Laura Pérez",
          direccion: "Calle 10 # 20-30",
          telefono: "3001234567",
          email: "laura@mail.com",
        },
        ciudad: "Bogotá",
        items: [
          {
            id: 1,
            nombre: "Rock al Parque",
            precio: 85000,
            cantidad: 1,
            subtotal: 85000,
          },
        ],
        total: 85000,
      },
      {
        id: 2,
        fecha: "2026-06-20T10:00:00.000Z",
        cliente: {
          identificacion: "987654321",
          nombre: "Carlos Ramírez",
          direccion: "Carrera 5 # 8-12",
          telefono: "3009876543",
          email: "carlos@mail.com",
        },
        ciudad: "Barranquilla",
        items: [
          {
            id: 2,
            nombre: "Noche Vallenata",
            precio: 120000,
            cantidad: 2,
            subtotal: 240000,
          },
        ],
        total: 240000,
      },
    ]);
  }
}

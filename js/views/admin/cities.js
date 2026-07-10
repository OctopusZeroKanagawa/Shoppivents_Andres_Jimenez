import { getCities, createCity, updateCity, deleteCity, getEvents } from "../../handlers/adminHandlers.js";
import { openModal, closeModal } from "../../components/modal.js";
import { showToast } from "../../components/toast.js";
import "../../components/creationMenu.js";

class CitiesView extends HTMLElement {
    connectedCallback() {
        this.busqueda = "";
        this.render();
        this.addEventListener("open-create", () => this.abrirFormulario());
    }

    render() {
        const eventos = getEvents();
        const ciudades = getCities().filter((ciudad) =>
            ciudad.nombre.toLowerCase().includes(this.busqueda.toLowerCase())
        );
        const stats = this.calcularEstadisticas(getCities(), eventos);

        this.innerHTML = `
        <article id="create-overview">
            <h2>Administración de ciudades</h2>
            <creation-menu label="+ Crear ciudad"></creation-menu>
            <p>Vista general de todas las ciudades donde opera la plataforma.</p>
        </article>

        <div id="management-container">
            <div id="filter-container">
                <input id="city-search" placeholder="Buscar ciudades..." value="${this.busqueda}">
                <div id="management-buttons">
                    <button type="button">Todas las ciudades</button>
                </div>
            </div>

            <div id="management-list">
                <ul>
                    <li class="list-header">
                        <span>Código</span>
                        <span>Nombre</span>
                        <span>Eventos</span>
                        <span>Acciones</span>
                    </li>
                    ${ciudades.length ? ciudades.map((ciudad) => this.filaCiudad(ciudad, eventos)).join("") : `<li class="empty-state">No se encontraron ciudades.</li>`}
                </ul>
            </div>
        </div>

        <div id="performance-container">
            <div class="performance-stats">
                <p class="icon">🏙️</p>
                <div class="performance-text">
                    <p>TOTAL CIUDADES</p>
                    <p>${stats.total}</p>
                </div>
            </div>
            <div class="performance-stats">
                <p class="icon">🔥</p>
                <div class="performance-text">
                    <p>CIUDAD CON MÁS EVENTOS</p>
                    <p>${stats.masUsada}</p>
                </div>
            </div>
            <div class="performance-stats">
                <p class="icon">🎫</p>
                <div class="performance-text">
                    <p>EVENTOS ASOCIADOS</p>
                    <p>${stats.eventosAsociados}</p>
                </div>
            </div>
        </div>`;

        this.initializeEvents();
    }

    filaCiudad(ciudad, eventos) {
        const cantidadEventos = eventos.filter((evento) => evento.ciudadId === ciudad.id).length;

        return `
        <li data-id="${ciudad.id}">
            <span data-label="Código">${ciudad.codigo}</span>
            <span data-label="Nombre">${ciudad.nombre}</span>
            <span data-label="Eventos">${cantidadEventos}</span>
            <span data-label="Acciones" class="list-actions">
                <button class="edit-btn" type="button">Editar</button>
                <button class="delete-btn" type="button">Eliminar</button>
            </span>
        </li>`;
    }

    initializeEvents() {
        this.querySelector("#city-search").addEventListener("input", (event) => {
            this.busqueda = event.target.value;
            this.render();

            const buscador = this.querySelector("#city-search");
            buscador.focus();
            buscador.setSelectionRange(buscador.value.length, buscador.value.length);
        });

        this.querySelectorAll(".edit-btn").forEach((boton) => {
            boton.addEventListener("click", (event) => {
                const id = Number(event.target.closest("li").dataset.id);
                const ciudad = getCities().find((item) => item.id === id);
                this.abrirFormulario(ciudad);
            });
        });

        this.querySelectorAll(".delete-btn").forEach((boton) => {
            boton.addEventListener("click", (event) => {
                const id = Number(event.target.closest("li").dataset.id);
                this.eliminarCiudad(id);
            });
        });
    }

    abrirFormulario(ciudad = null) {
        const esEdicion = Boolean(ciudad);

        openModal(`
        <form id="city-form">
            <h3>${esEdicion ? "Editar ciudad" : "Crear ciudad"}</h3>
            <label>
                Código
                <input type="text" id="city-code" required value="${esEdicion ? ciudad.codigo : ""}">
            </label>
            <label>
                Nombre
                <input type="text" id="city-name" required value="${esEdicion ? ciudad.nombre : ""}">
            </label>
            <button type="submit">${esEdicion ? "Guardar cambios" : "Crear ciudad"}</button>
        </form>`);

        document.querySelector("#city-form").addEventListener("submit", (event) => {
            event.preventDefault();

            const codigo = document.querySelector("#city-code").value.trim().toUpperCase();
            const nombre = document.querySelector("#city-name").value.trim();

            if (esEdicion) {
                updateCity(ciudad.id, { codigo, nombre });
                showToast("Ciudad actualizada correctamente", "success");
            } else {
                createCity({ codigo, nombre });
                showToast("Ciudad creada correctamente", "success");
            }

            closeModal();
            this.render();
        });
    }

    eliminarCiudad(id) {
        const eventosAsociados = getEvents().filter((evento) => evento.ciudadId === id).length;

        if (eventosAsociados > 0) {
            showToast("No puedes eliminar una ciudad con eventos asociados", "error");
            return;
        }

        if (window.confirm("¿Deseas eliminar esta ciudad?")) {
            deleteCity(id);
            showToast("Ciudad eliminada correctamente", "success");
            this.render();
        }
    }

    calcularEstadisticas(ciudades, eventos) {
        const conteos = ciudades.map((ciudad) => ({
            nombre: ciudad.nombre,
            cantidad: eventos.filter((evento) => evento.ciudadId === ciudad.id).length
        }));

        const masUsada = [...conteos].sort((a, b) => b.cantidad - a.cantidad)[0];

        return {
            total: ciudades.length,
            masUsada: masUsada && masUsada.cantidad > 0 ? masUsada.nombre : "Sin datos",
            eventosAsociados: eventos.length
        };
    }
}

customElements.define("cities-view", CitiesView);

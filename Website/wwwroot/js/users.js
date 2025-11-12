class ResultsAPI {
    constructor() {
        this.baseURL = '' //;'/cliente/muestra/GetAll'; // Replace with your actual API URL
        this.currentPage = 1;
        this.pageSize = 5;
        this.totalResults = 0;
        this.isLoading = false;
    }

    async fetchResults(filters = {}, page = 1) {
        try {
            const params = new URLSearchParams({
                page: page,
                limit: this.pageSize,
                ...filters
            });

            const response = await fetch(`${this.baseURL}/admin/user/GetAll?${params}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'/*,
                    'Authorization': `Bearer ${this.getAuthToken()}` // Add auth if needed*/
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();


            return {
                success: data.success,
                data: data.results || [],
                total: data.total || 0,
                page: data.page || 1,
                totalPages: data.totalPages || 1,
                error: data.error || ''
            };
        } catch (error) {
            console.error('API Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    getAuthToken() {
        return localStorage.getItem('authToken') || '';
    }

    
}

const resultsAPI = new ResultsAPI();

function showLoading() {
    const tableContent = document.getElementById('tableContent');
    tableContent.innerHTML = `
                <div class="loading-container">
                    <div class="loading-spinner"></div>
                    <div class="loading-text">Cargando resultados...</div>
                </div>
            `;
}

function showError(message) {
    const tableContent = document.getElementById('tableContent');
    tableContent.innerHTML = `
                <div class="error-container">
                    <svg class="error-icon" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="15" y1="9" x2="9" y2="15"/>
                        <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    <div class="error-title">Error al cargar resultados</div>
                    <div class="error-message">${message}</div>
                    <button class="retry-button" onclick="loadResults()">Reintentar</button>
                </div>
            `;
}

function showEmpty() {
    const tableContent = document.getElementById('tableContent');
    tableContent.innerHTML = `
                <div class="empty-container">
                    <svg class="empty-icon" viewBox="0 0 24 24">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14,2 14,8 20,8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10,9 9,9 8,9"/>
                    </svg>
                    <div class="empty-title">No se encontraron resultados</div>
                    <div class="empty-message">Intenta ajustar los filtros de búsqueda o verifica que existan resultados para los criterios seleccionados.</div>
                </div>
            `;
}

function getStatusClass(status) {
    switch (status.toLowerCase()) {
        case 'liberado': return 'status-liberado';
        case 'pendiente': return 'status-pendiente';
        case 'en proceso': return 'status-proceso';
        default: return 'status-pendiente';
    }
}

function renderResults(results, pagination) {


    const tableContent = document.getElementById('tableContent');

    if (results.length === 0) {
        showEmpty();
        return;
    }

    const tableHTML = `
                <div class="table-container">
                    <div class="table-wrapper">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Username</th>
                                    <th>Phone number</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${results.map(result => `
                                    <tr>
                                       
                                        <td>${result.name}</td>
                                        <td>${result.userName}</td>
                                        <td>${result.phoneNumber}</td>
                                        <td>
                                            <button class="button" onclick="viewDetail(${result.id})">
                                                Ver Detalle
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                ${renderPagination(pagination)}
            `;

    tableContent.innerHTML = tableHTML;
}

function renderPagination(pagination) {
    const { page, totalPages, total } = pagination;
    const startItem = ((page - 1) * resultsAPI.pageSize) + 1;
    const endItem = Math.min(page * resultsAPI.pageSize, total);

    let paginationButtons = '';

    paginationButtons += `
                <button class="pagination-button" ${page <= 1 ? 'disabled' : ''} onclick="changePage(${page - 1})">
                    <svg class="icon" viewBox="0 0 24 24">
                        <polyline points="15,18 9,12 15,6"/>
                    </svg>
                </button>
            `;

    const startPage = Math.max(1, page - 2);
    const endPage = Math.min(totalPages, page + 2);

    for (let i = startPage; i <= endPage; i++) {
        paginationButtons += `
                    <button class="pagination-button ${i === page ? 'active' : ''}" onclick="changePage(${i})">
                        ${i}
                    </button>
                `;
    }

    paginationButtons += `
                <button class="pagination-button" ${page >= totalPages ? 'disabled' : ''} onclick="changePage(${page + 1})">
                    <svg class="icon" viewBox="0 0 24 24">
                        <polyline points="9,18 15,12 9,6"/>
                    </svg>
                </button>
            `;

    return `
                <div class="pagination">
                    <div class="pagination-info">
                        Mostrando ${startItem} a ${endItem} de ${total}
                    </div>
                    <div class="pagination-controls">
                        ${paginationButtons}
                    </div>
                </div>
            `;
}

async function loadResults(page = 1) {
    if (resultsAPI.isLoading) return;

    resultsAPI.isLoading = true;
    showLoading();

    const filters = getFilters();

    const response = await resultsAPI.fetchResults(filters, page);

    resultsAPI.isLoading = false;

    console.log("response", response);


    if (response.success) {
        resultsAPI.currentPage = response.page;
        resultsAPI.totalResults = response.total;
        renderResults(response.data, {
            page: response.page,
            totalPages: response.totalPages,
            total: response.total
        });
    } else {
        showError(response.error || 'Error desconocido al cargar los resultados');
    }
}

function getFilters() {

    /*var medico = null;

    if (document.getElementById('ddlMedico') != null) {
        medico = document.getElementById('ddlMedico').value;
    }


    return {
        fechaDesde: document.getElementById('fechaDesde').value,
        fechaHasta: document.getElementById('fechaHasta').value,
        codigo: document.getElementById('codigo').value,
        paciente: document.getElementById('paciente').value,
        medico: medico
    };*/
    return null;
}

async function handleSearch() {
    if (resultsAPI.isLoading) return;

    const searchButton = document.getElementById('searchButton');
    const searchIcon = document.getElementById('searchIcon');
    const searchSpinner = document.getElementById('searchSpinner');
    const searchText = document.getElementById('searchText');

    searchButton.disabled = true;
    searchIcon.style.display = 'none';
    searchSpinner.style.display = 'inline-block';
    searchText.textContent = 'Buscando...';

    try {
        await loadResults(1);
    } finally {
        searchButton.disabled = false;
        searchIcon.style.display = 'inline-block';
        searchSpinner.style.display = 'none';
        searchText.textContent = 'Buscar';
    }
}

function changePage(page) {
    if (page < 1 || page > Math.ceil(resultsAPI.totalResults / resultsAPI.pageSize)) return;
    loadResults(page);
}

function viewDetail(resultId) {
    localStorage.setItem('selectedResultId', resultId);
    window.location.href = '/Cliente/Muestra/Detalle?idMuestra=' + resultId;
}

function logout() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
        localStorage.removeItem('authToken');
        window.location.href = 'index.html';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    loadResults();

    const inputs = document.querySelectorAll('.input');
    inputs.forEach(input => {
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    });
});

/*
setInterval(() => {
    if (!resultsAPI.isLoading) {
        loadResults(resultsAPI.currentPage);
    }
}, 30000);*/
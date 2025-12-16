// Sistema de almacenamiento con API
const API_URL = 'api.php';

const Storage = {
    // Cache local de reservas
    reservasCache: [],

    // Obtener todas las reservas desde la API
    getReservas: async () => {
        try {
            const response = await fetch(`${API_URL}?action=getAll`);
            const result = await response.json();

            if (result.success) {
                Storage.reservasCache = result.data;
                return result.data;
            } else {
                console.error('Error al obtener reservas:', result.message);
                return [];
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            return [];
        }
    },

    // Agregar nueva reserva
    addReserva: async (reserva) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'create',
                    ...reserva
                })
            });

            const result = await response.json();

            // Verificar si no está autorizado
            if (response.status === 401 || result.redirect) {
                if (typeof App !== 'undefined' && App.showAlert) {
                    await App.showAlert('Sesión expirada. Por favor inicia sesión nuevamente.', 'info');
                }
                window.location.href = 'login.html';
                return;
            }

            if (result.success) {
                // Actualizar cache
                await Storage.getReservas();
                return result.data;
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Error al crear reserva:', error);
            throw error;
        }
    },

    // Actualizar reserva existente
    updateReserva: async (id, updates) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'update',
                    id: id,
                    ...updates
                })
            });

            const result = await response.json();

            // Verificar si no está autorizado
            if (response.status === 401 || result.redirect) {
                if (typeof App !== 'undefined' && App.showAlert) {
                    await App.showAlert('Sesión expirada. Por favor inicia sesión nuevamente.', 'info');
                }
                window.location.href = 'login.html';
                return;
            }

            if (result.success) {
                // Actualizar cache
                await Storage.getReservas();
                return true;
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Error al actualizar reserva:', error);
            throw error;
        }
    },

    // Eliminar reserva
    deleteReserva: async (id) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'delete',
                    id: id
                })
            });

            const result = await response.json();

            // Verificar si no está autorizado
            if (response.status === 401 || result.redirect) {
                if (typeof App !== 'undefined' && App.showAlert) {
                    await App.showAlert('Sesión expirada. Por favor inicia sesión nuevamente.', 'info');
                }
                window.location.href = 'login.html';
                return;
            }

            if (result.success) {
                // Actualizar cache
                await Storage.getReservas();
                return true;
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Error al eliminar reserva:', error);
            throw error;
        }
    }
};

// Configuración de salas
const SALAS = ['Sala General', 'Sala 1', 'Sala 2'];

// Estado de la aplicación
const App = {
    currentWeekStart: null, // Fecha de inicio de la semana actual
    selectedDate: null,
    currentReservaId: null,
    isEditMode: false,
    currentUser: null,
    currentFilter: 'all', // 'all', 'week', 'month', 'range'
    filterStartDate: null,
    filterEndDate: null,
    selectedSala: 'Sala General', // Sala actualmente seleccionada en el calendario

    // Funciones de modales personalizados
    showConfirm: (message) => {
        return new Promise((resolve) => {
            const modal = document.getElementById('modalConfirm');
            const messageEl = document.getElementById('confirmMessage');
            const acceptBtn = document.getElementById('confirmAccept');
            const cancelBtn = document.getElementById('confirmCancel');

            messageEl.textContent = message;
            modal.classList.remove('hidden');

            const handleAccept = () => {
                modal.classList.add('hidden');
                acceptBtn.removeEventListener('click', handleAccept);
                cancelBtn.removeEventListener('click', handleCancel);
                resolve(true);
            };

            const handleCancel = () => {
                modal.classList.add('hidden');
                acceptBtn.removeEventListener('click', handleAccept);
                cancelBtn.removeEventListener('click', handleCancel);
                resolve(false);
            };

            acceptBtn.addEventListener('click', handleAccept);
            cancelBtn.addEventListener('click', handleCancel);
        });
    },

    showAlert: (message, type = 'success') => {
        return new Promise((resolve) => {
            const modal = document.getElementById('modalAlert');
            const titleEl = document.getElementById('alertTitle');
            const messageEl = document.getElementById('alertMessage');
            const iconEl = document.getElementById('alertIcon');
            const okBtn = document.getElementById('alertOk');

            // Configurar según el tipo
            if (type === 'success') {
                titleEl.textContent = 'Éxito';
                iconEl.className = 'flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center';
                iconEl.innerHTML = `
                    <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                `;
            } else if (type === 'error') {
                titleEl.textContent = 'Error';
                iconEl.className = 'flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center';
                iconEl.innerHTML = `
                    <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                `;
            } else if (type === 'info') {
                titleEl.textContent = 'Información';
                iconEl.className = 'flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center';
                iconEl.innerHTML = `
                    <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                `;
            }

            messageEl.textContent = message;
            modal.classList.remove('hidden');

            const handleOk = () => {
                modal.classList.add('hidden');
                okBtn.removeEventListener('click', handleOk);
                resolve();
            };

            okBtn.addEventListener('click', handleOk);
        });
    },

    init: async () => {
        // Obtener el inicio de la semana actual (domingo)
        const today = new Date();
        const dayOfWeek = today.getDay();
        App.currentWeekStart = new Date(today);
        App.currentWeekStart.setDate(today.getDate() - dayOfWeek);
        App.currentWeekStart.setHours(0, 0, 0, 0);

        // Verificar sesión
        await App.checkAuth();

        App.setupEventListeners();
        App.showCalendar();

        // Re-renderizar al cambiar tamaño de ventana (debounced)
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                App.renderCalendar();
            }, 300);
        });
    },

    checkAuth: async () => {
        // VALIDACIÓN LOCAL (para pruebas)
        const isLoggedIn = sessionStorage.getItem('admin_logged_in');
        const userData = sessionStorage.getItem('admin_user');

        if (isLoggedIn === 'true' && userData) {
            App.currentUser = JSON.parse(userData);
        } else {
            App.currentUser = null;
        }
    },

    showCalendar: () => {
        const calendarioPage = document.getElementById('calendarioPage');
        if (calendarioPage) {
            calendarioPage.classList.remove('hidden');
        }
        App.renderCalendar();
    },

    logout: async () => {
        const confirmed = await App.showConfirm('¿Estás seguro de que deseas cerrar sesión?');
        if (!confirmed) {
            return;
        }

        // LOGOUT LOCAL (para pruebas)
        sessionStorage.removeItem('admin_logged_in');
        sessionStorage.removeItem('admin_user');
        App.currentUser = null;

        await App.showAlert('Sesión cerrada exitosamente', 'success');
        window.location.href = 'index.html';
    },

    setupEventListeners: () => {
        // Admin - redirigir a admin.html
        const adminBtn = document.getElementById('adminBtn');
        if (adminBtn) {
            adminBtn.addEventListener('click', () => {
                window.location.href = 'admin.html';
            });
        }

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                App.logout();
            });
        }

        const backToCalendar = document.getElementById('backToCalendar');
        if (backToCalendar) {
            backToCalendar.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }

        // Navegación del calendario
        const prevWeekBtn = document.getElementById('prevWeek');
        if (prevWeekBtn) {
            prevWeekBtn.addEventListener('click', () => {
                App.currentWeekStart.setDate(App.currentWeekStart.getDate() - 7);
                App.renderCalendar();
            });
        }

        const nextWeekBtn = document.getElementById('nextWeek');
        if (nextWeekBtn) {
            nextWeekBtn.addEventListener('click', () => {
                App.currentWeekStart.setDate(App.currentWeekStart.getDate() + 7);
                App.renderCalendar();
            });
        }

        const todayBtn = document.getElementById('todayBtn');
        if (todayBtn) {
            todayBtn.addEventListener('click', () => {
                const today = new Date();
                const dayOfWeek = today.getDay();
                App.currentWeekStart = new Date(today);
                App.currentWeekStart.setDate(today.getDate() - dayOfWeek);
                App.currentWeekStart.setHours(0, 0, 0, 0);
                App.renderCalendar();
            });
        }

        // Selectores de sala (botones)
        const salaBtns = document.querySelectorAll('.sala-btn');
        if (salaBtns.length > 0) {
            salaBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const sala = e.target.getAttribute('data-sala');
                    App.selectedSala = sala;

                    // Actualizar botones activos
                    document.querySelectorAll('.sala-btn').forEach(b => b.classList.remove('sala-btn-active'));
                    e.target.classList.add('sala-btn-active');

                    App.renderCalendar();
                });
            });
        }

        // Modal reserva
        const closeModalBtn = document.querySelector('.close');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                document.getElementById('modalReserva').classList.add('hidden');
            });
        }

        // Cerrar modal al tocar fuera (solo en móvil)
        const modalReserva = document.getElementById('modalReserva');
        if (modalReserva) {
            modalReserva.addEventListener('click', (e) => {
                if (e.target.id === 'modalReserva') {
                    document.getElementById('modalReserva').classList.add('hidden');
                }
            });
        }

        // Modal CRUD
        const nuevaReservaBtn = document.getElementById('nuevaReservaBtn');
        if (nuevaReservaBtn) {
            nuevaReservaBtn.addEventListener('click', () => {
                App.openCrudModal();
            });
        }

        const closeCrudBtns = document.querySelectorAll('.close-crud');
        if (closeCrudBtns.length > 0) {
            closeCrudBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    document.getElementById('modalCrudReserva').classList.add('hidden');
                });
            });
        }

        const formCrudReserva = document.getElementById('formCrudReserva');
        if (formCrudReserva) {
            formCrudReserva.addEventListener('submit', (e) => {
                e.preventDefault();
                App.handleSaveReserva();
            });
        }

        // Filtros de reservas
        const filterAll = document.getElementById('filterAll');
        if (filterAll) {
            filterAll.addEventListener('click', () => {
                App.currentFilter = 'all';
                App.renderAdminPanel();
            });
        }

        const filterWeek = document.getElementById('filterWeek');
        if (filterWeek) {
            filterWeek.addEventListener('click', () => {
                App.currentFilter = 'week';
                App.renderAdminPanel();
            });
        }

        const filterMonth = document.getElementById('filterMonth');
        if (filterMonth) {
            filterMonth.addEventListener('click', () => {
                App.currentFilter = 'month';
                App.renderAdminPanel();
            });
        }

        const filterRange = document.getElementById('filterRange');
        if (filterRange) {
            filterRange.addEventListener('click', () => {
                App.currentFilter = 'range';
                App.renderAdminPanel();
            });
        }

        const applyRangeFilter = document.getElementById('applyRangeFilter');
        if (applyRangeFilter) {
            applyRangeFilter.addEventListener('click', () => {
                const startDate = document.getElementById('filterStartDate').value;
                const endDate = document.getElementById('filterEndDate').value;

                if (!startDate || !endDate) {
                    App.showAlert('Por favor selecciona ambas fechas', 'error');
                    return;
                }

                if (startDate > endDate) {
                    App.showAlert('La fecha de inicio debe ser anterior a la fecha de fin', 'error');
                    return;
                }

                App.filterStartDate = startDate;
                App.filterEndDate = endDate;
                App.currentFilter = 'range';
                App.renderAdminPanel();
            });
        }

        const clearFilter = document.getElementById('clearFilter');
        if (clearFilter) {
            clearFilter.addEventListener('click', () => {
                App.currentFilter = 'all';
                App.filterStartDate = null;
                App.filterEndDate = null;
                document.getElementById('filterStartDate').value = '';
                document.getElementById('filterEndDate').value = '';
                App.renderAdminPanel();
            });
        }
    },

    renderCalendar: async () => {
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                           'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

        // Horario del calendario (6 AM a 8 PM)
        const horaInicio = 6;
        const horaFin = 20;

        // Determinar cuántos días mostrar según el ancho de pantalla
        const isMobile = window.innerWidth < 640;
        const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;
        const numDays = isMobile ? 3 : (isTablet ? 5 : 7);

        // Calcular los días a mostrar
        const weekDays = [];
        let startDay = new Date(App.currentWeekStart);

        // En móvil, centrar en el día actual si está en la semana
        if (isMobile) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const weekEnd = new Date(App.currentWeekStart);
            weekEnd.setDate(App.currentWeekStart.getDate() + 6);

            if (today >= App.currentWeekStart && today <= weekEnd) {
                // Centrar en hoy, mostrando 1 día antes y 1 después
                startDay = new Date(today);
                startDay.setDate(today.getDate() - 1);
            }
        }

        for (let i = 0; i < numDays; i++) {
            const day = new Date(startDay);
            day.setDate(startDay.getDate() + i);
            weekDays.push(day);
        }

        // Actualizar el título de la semana
        const firstDay = weekDays[0];
        const lastDay = weekDays[weekDays.length - 1];

        // Título más corto en móvil
        const currentWeekEl = document.getElementById('currentWeek');
        if (currentWeekEl) {
            if (isMobile && numDays === 1) {
                currentWeekEl.textContent =
                    `${firstDay.getDate()} ${monthNames[firstDay.getMonth()]} ${firstDay.getFullYear()}`;
            } else {
                currentWeekEl.textContent =
                    `${firstDay.getDate()} ${monthNames[firstDay.getMonth()]} - ${lastDay.getDate()} ${monthNames[lastDay.getMonth()]} ${lastDay.getFullYear()}`;
            }
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dayNames = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
        const pixelsPerHour = isMobile ? 80 : 60; // Más alto en móvil para mejor toque
        const dayMinWidth = isMobile ? '160px' : (isTablet ? '140px' : '120px');

        // Row de headers fijos
        let calendarHTML = `
            <!-- Headers fijos -->
            <div class="flex sticky top-0 z-50 bg-white shadow-sm">
                <!-- Esquina vacía -->
                <div class="flex-shrink-0 w-20 h-20 border-r border-b border-gray-200 bg-gray-50"></div>

                <!-- Headers de días -->
                <div class="flex-1 flex overflow-hidden">`;

        weekDays.forEach((day, index) => {
            const isToday = day.toDateString() === today.toDateString();
            const dayOfWeek = day.getDay();
            const headerSize = isMobile ? 'text-sm' : 'text-xs';
            const dateSize = isMobile ? 'text-3xl' : 'text-2xl';
            const headerPadding = isMobile ? 'p-3' : 'p-2';

            calendarHTML += `
                <div class="flex-1 h-20 border-r border-b ${isToday ? 'border-primary-400 border-r-[3px] border-b-[3px]' : 'border-gray-200'} ${headerPadding} ${isToday ? 'bg-gradient-to-b from-primary-100 to-primary-50' : 'bg-gray-50'}" style="min-width: ${dayMinWidth};">
                    <div class="${headerSize} ${isToday ? 'text-primary-700 font-bold' : 'text-gray-600 font-semibold'}">${dayNames[dayOfWeek]}</div>
                    <div class="${dateSize} font-bold ${isToday ? 'text-primary-600' : 'text-gray-800'} mt-1 ${isToday ? 'flex items-center justify-center' : ''}">
                        ${isToday ? `<span class="bg-primary-600 text-white rounded-full ${isMobile ? 'w-12 h-12' : 'w-10 h-10'} flex items-center justify-center shadow-lg ring-2 ring-primary-300">${day.getDate()}</span>` : day.getDate()}
                    </div>
                </div>`;
        });

        calendarHTML += `
                </div>
            </div>

            <!-- Área de scroll -->
            <div class="flex overflow-x-auto">
                <!-- Columna de horas (sticky left) -->
                <div class="flex-shrink-0 w-20 border-r border-gray-200 bg-white sticky left-0 z-40">`;

        // Horas del día (6 AM a 8 PM)
        for (let hour = horaInicio; hour <= horaFin; hour++) {
            calendarHTML += `
                <div class="border-b border-gray-200 flex items-start justify-end pr-2 pt-1 text-xs text-gray-500 font-medium bg-white" style="height: ${pixelsPerHour}px;">
                    ${String(hour).padStart(2, '0')}:00
                </div>
            `;
        }

        calendarHTML += `</div>`;

        // Columnas de días
        calendarHTML += `<div class="flex-1 flex">`;

        const todasLasReservas = await Storage.getReservas();

        weekDays.forEach((day, index) => {
            const isToday = day.toDateString() === today.toDateString();
            const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;

            const reservas = todasLasReservas.filter(r => r.fecha === dateStr && r.sala === App.selectedSala);

            const totalHoras = horaFin - horaInicio + 1;

            calendarHTML += `
                <div class="flex-1 border-r ${isToday ? 'border-primary-400 border-r-[3px]' : 'border-gray-200'} relative ${isToday ? 'bg-gradient-to-b from-primary-50/40 to-primary-50/20' : ''}"
                     style="min-width: ${dayMinWidth}; ${isToday ? 'box-shadow: inset 0 0 20px rgba(193, 0, 0, 0.08), 0 0 15px rgba(193, 0, 0, 0.15);' : ''}">
                    <!-- Grid de horas -->
                    <div class="relative" style="height: ${totalHoras * pixelsPerHour}px;">
            `;

            // Líneas de horas
            for (let hour = horaInicio; hour <= horaFin; hour++) {
                const offset = hour - horaInicio;
                calendarHTML += `
                    <div class="absolute left-0 right-0 border-b border-gray-100" style="top: ${offset * pixelsPerHour}px; height: ${pixelsPerHour}px;">
                    </div>
                `;
            }

            // Colores vibrantes para las reservas
            const pastelColors = [
                { bg: 'bg-gradient-to-br from-pink-400 to-pink-300', border: 'border-l-pink-600', text: 'text-pink-900', shadow: 'shadow-pink-200' },
                { bg: 'bg-gradient-to-br from-blue-400 to-blue-300', border: 'border-l-blue-600', text: 'text-blue-900', shadow: 'shadow-blue-200' },
                { bg: 'bg-gradient-to-br from-green-400 to-green-300', border: 'border-l-green-600', text: 'text-green-900', shadow: 'shadow-green-200' },
                { bg: 'bg-gradient-to-br from-yellow-400 to-yellow-300', border: 'border-l-yellow-600', text: 'text-yellow-900', shadow: 'shadow-yellow-200' },
                { bg: 'bg-gradient-to-br from-purple-400 to-purple-300', border: 'border-l-purple-600', text: 'text-purple-900', shadow: 'shadow-purple-200' },
                { bg: 'bg-gradient-to-br from-orange-400 to-orange-300', border: 'border-l-orange-600', text: 'text-orange-900', shadow: 'shadow-orange-200' },
                { bg: 'bg-gradient-to-br from-teal-400 to-teal-300', border: 'border-l-teal-600', text: 'text-teal-900', shadow: 'shadow-teal-200' },
                { bg: 'bg-gradient-to-br from-indigo-400 to-indigo-300', border: 'border-l-indigo-600', text: 'text-indigo-900', shadow: 'shadow-indigo-200' },
            ];

            // Bloques de reservas
            reservas.forEach((reserva, idx) => {
                const [startHour, startMinute] = reserva.horaInicio.split(':').map(Number);
                const [endHour, endMinute] = reserva.horaFin.split(':').map(Number);

                const startMinutes = startHour * 60 + startMinute;
                const endMinutes = endHour * 60 + endMinute;
                const duration = endMinutes - startMinutes;

                // Calcular posición relativa a horaInicio (6 AM)
                const horaInicioMinutos = horaInicio * 60;
                const topPosition = ((startMinutes - horaInicioMinutos) / 60) * pixelsPerHour;
                const height = (duration / 60) * pixelsPerHour;

                const color = pastelColors[idx % pastelColors.length];
                const eventPadding = isMobile ? 'p-3' : 'p-2';
                const eventTextSize = isMobile ? 'text-sm' : 'text-xs';
                const minEventHeight = isMobile ? 60 : 40;

                calendarHTML += `
                    <div class="absolute left-1 right-1 ${color.bg} ${color.border} border-l-4 rounded-xl shadow-lg ${color.shadow} hover:shadow-xl transition-all duration-300 cursor-pointer ${eventPadding} overflow-hidden hover:scale-105 backdrop-blur-sm"
                         style="top: ${topPosition}px; height: ${Math.max(height, minEventHeight)}px; z-index: ${10 + idx};"
                         onclick="App.openReservaDetail('${reserva.id}')">
                        <div class="${color.text} ${eventTextSize}">
                            <div class="font-bold truncate">${reserva.nombre}</div>
                            <div class="${eventTextSize} mt-0.5 flex items-center gap-1">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                ${reserva.horaInicio}-${reserva.horaFin}
                            </div>
                            ${height > (isMobile ? 80 : 50) ? `<div class="${eventTextSize} mt-1 truncate opacity-75">${reserva.motivo}</div>` : ''}
                        </div>
                    </div>
                `;
            });

            calendarHTML += `
                    </div>
                </div>
            `;
        });

        calendarHTML += `</div>`;

        // Línea roja de hora actual (solo si está dentro del rango visible)
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();

        if (currentHour >= horaInicio && currentHour <= horaFin) {
            const currentMinutes = currentHour * 60 + currentMinute;
            const horaInicioMinutos = horaInicio * 60;
            const currentPosition = ((currentMinutes - horaInicioMinutos) / 60) * pixelsPerHour + 80; // +80 por el header

            calendarHTML += `
                <div class="absolute left-0 right-0 flex items-center pointer-events-none" style="top: ${currentPosition}px; z-index: 30;">
                    <div class="w-20 flex justify-end pr-2">
                        <span class="text-xs font-bold text-white bg-red-500 px-2 py-0.5 rounded-full shadow-md">${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}</span>
                    </div>
                    <div class="flex-1 h-0.5 bg-red-500 shadow-lg"></div>
                    <div class="w-2 h-2 bg-red-500 rounded-full shadow-lg -ml-1"></div>
                </div>
            `;
        }

        calendarHTML += `</div>`;

        const weekCalendarEl = document.getElementById('weekCalendar');
        if (!weekCalendarEl) return; // Si no existe el elemento, salir

        weekCalendarEl.innerHTML = calendarHTML;

        // Auto scroll a la hora actual y centrar en el día actual
        setTimeout(() => {
            const container = document.getElementById('weekCalendar');
            if (!container) return;
            const now = new Date();
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();

            // Scroll vertical a la hora actual (relativo a horaInicio)
            if (currentHour >= horaInicio && currentHour <= horaFin) {
                const currentMinutes = currentHour * 60 + currentMinute;
                const horaInicioMinutos = horaInicio * 60;
                const verticalPosition = ((currentMinutes - horaInicioMinutos) / 60) * pixelsPerHour - 150;
                container.scrollTop = Math.max(0, verticalPosition);
            } else {
                // Si estamos fuera del horario, scroll al inicio
                container.scrollTop = 0;
            }

            // Scroll horizontal al día actual
            const todayIndex = weekDays.findIndex(day =>
                day.toDateString() === today.toDateString()
            );

            if (todayIndex !== -1 && !isMobile) {
                const dayWidth = parseInt(dayMinWidth); // min-width de cada columna de día
                const hourColumnWidth = 80; // ancho de la columna de horas
                const containerWidth = container.clientWidth;
                const scrollLeft = hourColumnWidth + (dayWidth * todayIndex) - (containerWidth / 2) + (dayWidth / 2);
                container.scrollLeft = Math.max(0, scrollLeft);
            }
        }, 100);
    },

    openReservaDetail: async (reservaId) => {
        const todasLasReservas = await Storage.getReservas();
        const reserva = todasLasReservas.find(r => r.id === reservaId);

        if (!reserva) {
            await App.showAlert('No se pudo encontrar la reserva', 'error');
            return;
        }

        const [year, month, day] = reserva.fecha.split('-');
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                           'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

        document.getElementById('modalTitle').textContent = 'Detalles de la Reserva';

        const reservaHTML = `
            <div class="space-y-3 sm:space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-3 sm:p-4 border-2 border-purple-200 shadow-md">
                        <div class="flex items-center gap-2 mb-2">
                            <div class="bg-purple-500 p-2 rounded-lg">
                                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                            </div>
                            <span class="text-xs font-medium text-purple-700 uppercase tracking-wide">Nombre</span>
                        </div>
                        <p class="text-base sm:text-lg font-bold text-purple-900">${reserva.nombre}</p>
                    </div>

                    <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-3 sm:p-4 border-2 border-blue-200 shadow-md">
                        <div class="flex items-center gap-2 mb-2">
                            <div class="bg-blue-500 p-2 rounded-lg">
                                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                                </svg>
                            </div>
                            <span class="text-xs font-medium text-blue-700 uppercase tracking-wide">Sala</span>
                        </div>
                        <p class="text-base sm:text-lg font-bold text-blue-900">${reserva.sala}</p>
                    </div>

                    <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-3 sm:p-4 border-2 border-green-200 shadow-md">
                        <div class="flex items-center gap-2 mb-2">
                            <div class="bg-green-500 p-2 rounded-lg">
                                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                </svg>
                            </div>
                            <span class="text-xs font-medium text-green-700 uppercase tracking-wide">Fecha</span>
                        </div>
                        <p class="text-base sm:text-lg font-bold text-green-900">${day} de ${monthNames[parseInt(month) - 1]}, ${year}</p>
                    </div>

                    <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-3 sm:p-4 border-2 border-orange-200 shadow-md">
                        <div class="flex items-center gap-2 mb-2">
                            <div class="bg-orange-500 p-2 rounded-lg">
                                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                            <span class="text-xs font-medium text-orange-700 uppercase tracking-wide">Horario</span>
                        </div>
                        <p class="text-base sm:text-lg font-bold text-orange-900">${reserva.horaInicio} - ${reserva.horaFin}</p>
                    </div>
                </div>

                <div class="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-3 sm:p-4 border-2 border-pink-200 shadow-md">
                    <div class="flex items-center gap-2 mb-3">
                        <div class="bg-pink-500 p-2 rounded-lg">
                            <svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                        </div>
                        <span class="text-xs font-medium text-pink-700 uppercase tracking-wide">Motivo de la Reunión</span>
                    </div>
                    <p class="text-sm sm:text-base text-pink-900 leading-relaxed font-medium">${reserva.motivo}</p>
                </div>
            </div>
        `;

        document.getElementById('reservasDelDia').innerHTML = reservaHTML;
        document.getElementById('modalReserva').classList.remove('hidden');
    },


    // Funciones de filtrado
    filterReservas: (reservas) => {
        let filtered = [...reservas];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (App.currentFilter === 'week') {
            // Filtrar por esta semana (domingo a sábado)
            const dayOfWeek = today.getDay();
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - dayOfWeek);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            weekEnd.setHours(23, 59, 59, 999);

            filtered = reservas.filter(r => {
                const fecha = new Date(r.fecha + 'T00:00:00');
                return fecha >= weekStart && fecha <= weekEnd;
            });
        } else if (App.currentFilter === 'month') {
            // Filtrar por este mes
            const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
            const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

            filtered = reservas.filter(r => {
                const fecha = new Date(r.fecha + 'T00:00:00');
                return fecha >= monthStart && fecha <= monthEnd;
            });
        } else if (App.currentFilter === 'range' && App.filterStartDate && App.filterEndDate) {
            // Filtrar por rango de fechas
            const start = new Date(App.filterStartDate + 'T00:00:00');
            const end = new Date(App.filterEndDate + 'T23:59:59');

            filtered = reservas.filter(r => {
                const fecha = new Date(r.fecha + 'T00:00:00');
                return fecha >= start && fecha <= end;
            });
        }

        return filtered;
    },

    updateFilterUI: (filteredCount, totalCount) => {
        const resultsEl = document.getElementById('filterResults');
        const clearBtn = document.getElementById('clearFilter');

        if (App.currentFilter === 'all') {
            resultsEl.textContent = `Mostrando todas las reservas (${totalCount})`;
            clearBtn.classList.add('hidden');
        } else {
            resultsEl.textContent = `Mostrando ${filteredCount} de ${totalCount} reservas`;
            clearBtn.classList.remove('hidden');
        }

        // Actualizar botones activos
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('filter-btn-active');
        });

        const activeBtn = document.getElementById(`filter${App.currentFilter.charAt(0).toUpperCase() + App.currentFilter.slice(1)}`);
        if (activeBtn) {
            activeBtn.classList.add('filter-btn-active');
        }

        // Mostrar/ocultar selector de rango
        const rangeSelector = document.getElementById('rangeSelector');
        if (App.currentFilter === 'range') {
            rangeSelector.classList.remove('hidden');
        } else {
            rangeSelector.classList.add('hidden');
        }
    },

    renderAdminPanel: async () => {
        const allReservas = await Storage.getReservas();
        const filtered = App.filterReservas(allReservas);

        document.getElementById('todasReservas').innerHTML = App.renderReservasList(filtered);
        App.updateFilterUI(filtered.length, allReservas.length);
    },

    renderReservasList: (reservas) => {
        if (reservas.length === 0) {
            return '<p class="text-gray-500 text-center py-8 text-lg">No hay reservas que coincidan con los filtros</p>';
        }

        const salaColors = {
            'Sala General': { bg: 'from-purple-100 to-purple-200', border: 'border-purple-300', badge: 'from-purple-500 to-purple-600', icon: 'text-purple-600' },
            'Sala 1': { bg: 'from-blue-100 to-blue-200', border: 'border-blue-300', badge: 'from-blue-500 to-blue-600', icon: 'text-blue-600' },
            'Sala 2': { bg: 'from-green-100 to-green-200', border: 'border-green-300', badge: 'from-green-500 to-green-600', icon: 'text-green-600' }
        };

        let html = '<div class="space-y-3">';
        reservas.forEach(reserva => {
            const colors = salaColors[reserva.sala] || salaColors['Sala General'];
            html += `
                <div class="border-2 ${colors.border} rounded-xl p-4 bg-gradient-to-br ${colors.bg} hover:shadow-lg transition-all transform hover:scale-[1.02]">
                    <div class="flex justify-between items-start mb-3">
                        <div class="flex-1">
                            <div class="flex items-center gap-2 mb-2">
                                <p class="font-bold text-gray-900 text-base">${reserva.nombre}</p>
                                <span class="text-xs font-bold px-3 py-1 rounded-full bg-gradient-to-r ${colors.badge} text-white shadow-md">${reserva.sala}</span>
                            </div>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div class="flex items-center gap-2 bg-white/60 p-2 rounded-lg">
                            <svg class="w-4 h-4 ${colors.icon}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            <p class="text-sm text-gray-800"><strong>Fecha:</strong> ${reserva.fecha}</p>
                        </div>
                        <div class="flex items-center gap-2 bg-white/60 p-2 rounded-lg">
                            <svg class="w-4 h-4 ${colors.icon}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <p class="text-sm text-gray-800"><strong>Horario:</strong> ${reserva.horaInicio} - ${reserva.horaFin}</p>
                        </div>
                    </div>
                    <p class="text-sm text-gray-800 bg-white/60 p-3 rounded-lg mb-3"><strong>Motivo:</strong> ${reserva.motivo}</p>
                    <div class="flex gap-2">
                        <button onclick="App.editReserva('${reserva.id}')"
                                class="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2.5 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md font-medium flex items-center justify-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                            Editar
                        </button>
                        <button onclick="App.deleteReserva('${reserva.id}')"
                                class="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2.5 rounded-lg hover:from-red-700 hover:to-red-800 transition-all shadow-md font-medium flex items-center justify-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                            Eliminar
                        </button>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        return html;
    },


    openCrudModal: async (reservaId = null) => {
        App.isEditMode = !!reservaId;
        App.currentReservaId = reservaId;

        if (App.isEditMode) {
            // Modo editar
            const reservas = await Storage.getReservas();
            const reserva = reservas.find(r => r.id === reservaId);
            document.getElementById('crudModalTitle').textContent = 'Editar Reserva';
            document.getElementById('crudNombre').value = reserva.nombre;
            document.getElementById('crudSala').value = reserva.sala;
            document.getElementById('crudFecha').value = reserva.fecha;
            document.getElementById('crudHoraInicio').value = reserva.horaInicio;
            document.getElementById('crudHoraFin').value = reserva.horaFin;
            document.getElementById('crudMotivo').value = reserva.motivo;
        } else {
            // Modo crear
            document.getElementById('crudModalTitle').textContent = 'Nueva Reserva';
            document.getElementById('formCrudReserva').reset();

            // Establecer fecha y sala actuales por defecto
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('crudFecha').value = today;
            document.getElementById('crudSala').value = App.selectedSala;
        }

        document.getElementById('modalCrudReserva').classList.remove('hidden');
    },

    handleSaveReserva: async () => {
        const nombre = document.getElementById('crudNombre').value;
        const sala = document.getElementById('crudSala').value;
        const fecha = document.getElementById('crudFecha').value;
        const horaInicio = document.getElementById('crudHoraInicio').value;
        const horaFin = document.getElementById('crudHoraFin').value;
        const motivo = document.getElementById('crudMotivo').value;

        try {
            if (App.isEditMode) {
                // Actualizar reserva existente
                await Storage.updateReserva(App.currentReservaId, {
                    nombre,
                    sala,
                    fecha,
                    horaInicio,
                    horaFin,
                    motivo
                });
                await App.showAlert('Reserva actualizada exitosamente', 'success');
            } else {
                // Crear nueva reserva
                const nuevaReserva = {
                    nombre,
                    sala,
                    fecha,
                    horaInicio,
                    horaFin,
                    motivo
                };
                await Storage.addReserva(nuevaReserva);
                await App.showAlert('Reserva creada exitosamente', 'success');
            }

            document.getElementById('modalCrudReserva').classList.add('hidden');
            await App.renderAdminPanel();
            await App.renderCalendar();
        } catch (error) {
            await App.showAlert('Error al guardar la reserva: ' + error.message, 'error');
        }
    },

    editReserva: (reservaId) => {
        App.openCrudModal(reservaId);
    },

    deleteReserva: async (reservaId) => {
        const reservas = await Storage.getReservas();
        const reserva = reservas.find(r => r.id === reservaId);

        const confirmed = await App.showConfirm(`¿Estás seguro de que deseas eliminar la reserva de ${reserva.nombre} para el ${reserva.fecha}?`);
        if (confirmed) {
            try {
                await Storage.deleteReserva(reservaId);
                await App.showAlert('Reserva eliminada exitosamente', 'success');
                await App.renderAdminPanel();
                await App.renderCalendar();
            } catch (error) {
                await App.showAlert('Error al eliminar la reserva: ' + error.message, 'error');
            }
        }
    }
};

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

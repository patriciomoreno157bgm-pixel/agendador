document.addEventListener('DOMContentLoaded', () => {
    const datePicker = document.getElementById('date-picker');
    const slotsGrid = document.getElementById('slots-grid');
    const bookingForm = document.getElementById('booking-form');
    const submitBtn = document.getElementById('submit-btn');
    const fullNameInput = document.getElementById('full-name');

    const WHATSAPP_NUMBER = "543815934058";
    let selectedSlot = null;

    // Set Min Date to Today
    const today = new Date().toISOString().split('T')[0];
    datePicker.setAttribute('min', today);

    // Validate date selection (Mon-Fri)
    datePicker.addEventListener('change', (e) => {
        const date = new Date(e.target.value);
        const day = date.getUTCDay(); // 0 is Sunday, 6 is Saturday

        if (day === 0 || day === 6) {
            alert('Por favor, selecciona un día de lunes a viernes.');
            datePicker.value = '';
            slotsGrid.innerHTML = '<p class="placeholder-text">Por favor, selecciona una fecha válida (Lunes a Viernes).</p>';
            updateSubmitButton();
            return;
        }

        generateSlots(date);
    });

    function generateSlots(date) {
        slotsGrid.innerHTML = '';
        selectedSlot = null;

        const sections = [
            { label: 'Turno Mañana (08:30 - 11:30)', slots: ['08:30', '09:30', '10:30'] },
            { label: 'Turno Tarde (14:00 - 17:00)', slots: ['14:00', '15:00', '16:00'] },
            { label: 'Turno Noche (18:00 - 21:30)', slots: ['18:00', '19:00', '20:00'] }
        ];

        sections.forEach(section => {
            const label = document.createElement('div');
            label.className = 'slot-group-label';
            label.textContent = section.label;
            slotsGrid.appendChild(label);

            section.slots.forEach(time => {
                // Check if time is already passed if it is today
                if (isTimePassed(date, time)) return;

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'slot-btn';
                btn.textContent = time;
                btn.addEventListener('click', () => selectSlot(btn, time));
                slotsGrid.appendChild(btn);
            });
        });

        if (slotsGrid.querySelectorAll('.slot-btn').length === 0) {
            slotsGrid.innerHTML = '<p class="placeholder-text">No hay turnos disponibles para esta fecha.</p>';
        }

        updateSubmitButton();
    }

    function isTimePassed(selectedDate, timeStr) {
        const now = new Date();
        const [hours, minutes] = timeStr.split(':').map(Number);
        const slotDate = new Date(selectedDate);
        slotDate.setUTCHours(hours + 3, minutes, 0); // Correcting for timezone if needed, but let's compare logically

        // Simplified comparison for local time
        const todayStr = now.toISOString().split('T')[0];
        const selectedDateStr = selectedDate.toISOString().split('T')[0];

        if (selectedDateStr === todayStr) {
            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();
            if (hours < currentHours || (hours === currentHours && minutes <= currentMinutes)) {
                return true;
            }
        }
        return false;
    }

    function selectSlot(btn, time) {
        // Deselect previous
        const prevSelected = slotsGrid.querySelector('.slot-btn.selected');
        if (prevSelected) prevSelected.classList.remove('selected');

        // Select current
        btn.classList.add('selected');
        selectedSlot = time;
        updateSubmitButton();
    }

    function updateSubmitButton() {
        submitBtn.disabled = !(fullNameInput.value.trim() !== '' && datePicker.value && selectedSlot);
    }

    fullNameInput.addEventListener('input', updateSubmitButton);

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = fullNameInput.value;
        const date = datePicker.value;
        const time = selectedSlot;

        // Format Message
        const message = `Hola! Quisiera agendar un turno.%0A%0A*Información del Cliente:*%0A- Nombre: ${encodeURIComponent(name)}%0A%0A*Detalles del Turno:*%0A- Fecha: ${date}%0A- Hora: ${time}`;

        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

        window.open(url, '_blank');
    });
});

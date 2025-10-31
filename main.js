// Variables globales
let selectedDay = null;
let selectedReservation = null;
let reservations = {
    'lundi': [],
    'mardi': [],
    'mercredi': [],
    'jeudi': [],
    'vendredi': []
};

// Quand la page charge
window.onload = function() {
    setupEvents();
    showReservations();
};

// Configurer les événements 
function setupEvents() {
    // Boutons du formulaire
    document.getElementById('cancel-btn').onclick = closeForm;
    document.getElementById('delete-btn').onclick = deleteReservation;
    document.getElementById('reservation-form-data').onsubmit = saveReservation;

    // Clic sur les jours du calendrier
    let days = document.getElementsByClassName('day');
    for (let i = 0; i < days.length; i++) {
        days[i].onclick = function() {
            selectedDay = this.getAttribute('data-date');
            selectedReservation = null;
            openForm();
        };
    }
}

// Afficher les réservations existantes
function showReservations() {
    let days = document.getElementsByClassName('day');
    
    for (let i = 0; i < days.length; i++) {
        let day = days[i];
        let dayName = day.getAttribute('data-date');
        
        // Supprimer les anciennes réservations
        let oldReservations = day.getElementsByClassName('reservation');
        while (oldReservations[0]) {
            oldReservations[0].remove();
        }
        
        // Ajouter les nouvelles réservations
        if (reservations[dayName]) {
            for (let j = 0; j < reservations[dayName].length; j++) {
                let reservation = reservations[dayName][j];
                let reservationElement = createReservation(reservation);
                day.appendChild(reservationElement);
            }
        }
    }
}

// Créer un élément réservation
function createReservation(reservation) {
    let div = document.createElement('div');
    div.className = 'reservation ' + reservation.type;
    div.setAttribute('data-id', reservation.id);
    
    div.innerHTML = reservation.clientName + ' - ' + 
                    reservation.startTime + ' à ' + reservation.endTime;
    
    div.onclick = function(event) {
        event.stopPropagation();
        selectedDay = reservation.day;
        selectedReservation = reservation.id;
        openForm();
    };
    
    return div;
}

// Ouvrir le formulaire
function openForm() {
    let form = document.getElementById('reservation-form');
    let formTitle = document.getElementById('form-title');
    let deleteBtn = document.getElementById('delete-btn');
    
    if (selectedReservation) {
        formTitle.textContent = 'Modifier la Réservation';
        deleteBtn.style.display = 'block';
        fillForm();
    } else {
        formTitle.textContent = 'Nouvelle Réservation';
        deleteBtn.style.display = 'none';
        resetForm();
    }
    
    form.style.display = 'flex';
}

// Fermer le formulaire
function closeForm() {
    document.getElementById('reservation-form').style.display = 'none';
    selectedReservation = null;
    resetForm();
}

// Vider le formulaire
function resetForm() {
    document.getElementById('reservation-form-data').reset();
}

// Remplir le formulaire avec les données d'une réservation
function fillForm() {
    let reservation = findReservation(selectedDay, selectedReservation);
    
    if (reservation) {
        document.getElementById('client-name').value = reservation.clientName;
        document.getElementById('start-time').value = reservation.startTime;
        document.getElementById('end-time').value = reservation.endTime;
        document.getElementById('people-count').value = reservation.peopleCount;
        document.getElementById('reservation-type').value = reservation.type;
    }
}

// Trouver une réservation
function findReservation(day, id) {
    if (reservations[day]) {
        for (let i = 0; i < reservations[day].length; i++) {
            if (reservations[day][i].id === id) {
                return reservations[day][i];
            }
        }
    }
    return null;
}

// Sauvegarder une réservation
function saveReservation(event) {
    event.preventDefault();
    
    let clientName = document.getElementById('client-name').value;
    let startTime = document.getElementById('start-time').value;
    let endTime = document.getElementById('end-time').value;
    let peopleCount = document.getElementById('people-count').value;
    let type = document.getElementById('reservation-type').value;
    
    if (!clientName || !startTime || !endTime || !peopleCount) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    let reservation = {
        id: selectedReservation || Date.now().toString(),
        clientName: clientName,
        startTime: startTime,
        endTime: endTime,
        peopleCount: parseInt(peopleCount),
        type: type,
        day: selectedDay
    };
    
    if (selectedReservation) {
        // Modifier une réservation existante
        updateReservation(reservation);
    } else {
        // Ajouter une nouvelle réservation
        addReservation(reservation);
    }
    
    showReservations();
    closeForm();
}

// Ajouter une réservation
function addReservation(reservation) {
    if (!reservations[selectedDay]) {
        reservations[selectedDay] = [];
    }
    reservations[selectedDay].push(reservation);
}

// Modifier une réservation
function updateReservation(reservation) {
    if (reservations[selectedDay]) {
        for (let i = 0; i < reservations[selectedDay].length; i++) {
            if (reservations[selectedDay][i].id === selectedReservation) {
                reservations[selectedDay][i] = reservation;
                break;
            }
        }
    }
}

// Supprimer une réservation
function deleteReservation() {
    if (selectedReservation && selectedDay) {
        if (confirm("Etes-vous sur de vouloir supprimer cette reservation ?")) {
            if (reservations[selectedDay]) {
                let newReservations = [];
                for (let i = 0; i < reservations[selectedDay].length; i++) {
                    if (reservations[selectedDay][i].id !== selectedReservation) {
                        newReservations.push(reservations[selectedDay][i]);
                    }
                }
                reservations[selectedDay] = newReservations;
            }
            showReservations();
            closeForm();
        }
    }
}
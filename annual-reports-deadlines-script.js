// State Annual Report Data
const statesData = [
    { name: 'Alabama', deadline: 'April 15', fee: '$50-$100' },
    { name: 'Alaska', deadline: 'January 2', fee: '$100-$200' },
    { name: 'Arizona', deadline: 'Anniversary Date', fee: '$45-$85' },
    { name: 'Arkansas', deadline: 'May 1', fee: '$150' },
    { name: 'California', deadline: 'Anniversary Date', fee: '$20-$800' },
    { name: 'Colorado', deadline: 'Anniversary Date', fee: '$10' },
    { name: 'Connecticut', deadline: 'Anniversary Date', fee: '$80-$150' },
    { name: 'Delaware', deadline: 'March 1', fee: '$50-$300' },
    { name: 'Florida', deadline: 'May 1', fee: '$138.75' },
    { name: 'Georgia', deadline: 'April 1', fee: '$50' },
    { name: 'Hawaii', deadline: 'Anniversary Date', fee: '$15' },
    { name: 'Idaho', deadline: 'Anniversary Date', fee: '$0' },
    { name: 'Illinois', deadline: 'Anniversary Date', fee: '$75-$300' },
    { name: 'Indiana', deadline: 'Anniversary Date', fee: '$30-$50' },
    { name: 'Iowa', deadline: 'April 1', fee: '$60' },
    { name: 'Kansas', deadline: 'April 15', fee: '$50-$150' },
    { name: 'Kentucky', deadline: 'June 30', fee: '$15' },
    { name: 'Louisiana', deadline: 'Anniversary Date', fee: '$30-$110' },
    { name: 'Maine', deadline: 'June 1', fee: '$85' },
    { name: 'Maryland', deadline: 'April 15', fee: '$300' },
    { name: 'Massachusetts', deadline: 'Anniversary Date', fee: '$125' },
    { name: 'Michigan', deadline: 'May 15', fee: '$25' },
    { name: 'Minnesota', deadline: 'December 31', fee: '$0' },
    { name: 'Mississippi', deadline: 'April 15', fee: '$25' },
    { name: 'Missouri', deadline: 'Anniversary Date', fee: '$0' },
    { name: 'Montana', deadline: 'April 15', fee: '$20' },
    { name: 'Nebraska', deadline: 'April 1', fee: '$10-$26' },
    { name: 'Nevada', deadline: 'Anniversary Date', fee: '$150-$500' },
    { name: 'New Hampshire', deadline: 'April 1', fee: '$100' },
    { name: 'New Jersey', deadline: 'Anniversary Date', fee: '$50-$75' },
    { name: 'New Mexico', deadline: 'Anniversary Date', fee: '$0' },
    { name: 'New York', deadline: 'Anniversary Date', fee: '$9-$4,500' },
    { name: 'North Carolina', deadline: 'April 15', fee: '$200' },
    { name: 'North Dakota', deadline: 'November 15', fee: '$50' },
    { name: 'Ohio', deadline: 'Anniversary Date', fee: '$0' },
    { name: 'Oklahoma', deadline: 'Anniversary Date', fee: '$25' },
    { name: 'Oregon', deadline: 'Anniversary Date', fee: '$100' },
    { name: 'Pennsylvania', deadline: 'Anniversary Date', fee: '$70' },
    { name: 'Rhode Island', deadline: 'Anniversary Date', fee: '$50' },
    { name: 'South Carolina', deadline: 'Anniversary Date', fee: '$0' },
    { name: 'South Dakota', deadline: 'Anniversary Date', fee: '$50' },
    { name: 'Tennessee', deadline: 'April 1', fee: '$20-$300' },
    { name: 'Texas', deadline: 'May 15', fee: '$0-$300' },
    { name: 'Utah', deadline: 'Anniversary Date', fee: '$18-$20' },
    { name: 'Vermont', deadline: 'Anniversary Date', fee: '$35' },
    { name: 'Virginia', deadline: 'Anniversary Date', fee: '$50' },
    { name: 'Washington', deadline: 'Anniversary Date', fee: '$60-$71' },
    { name: 'West Virginia', deadline: 'July 1', fee: '$25' },
    { name: 'Wisconsin', deadline: 'Anniversary Date', fee: '$25' },
    { name: 'Wyoming', deadline: 'Anniversary Date', fee: '$60' },
    { name: 'District of Columbia', deadline: 'April 1', fee: '$300' }
];

// Function to create state cards
function createStateCards() {
    const statesGrid = document.getElementById('statesGrid');
    
    statesData.forEach(state => {
        const stateCard = document.createElement('div');
        stateCard.className = 'state-card';
        stateCard.setAttribute('data-state', state.name.toLowerCase());
        
        stateCard.innerHTML = `
            <h3 class="state-name">${state.name}</h3>
            <p class="state-deadline"><strong>Deadline:</strong> ${state.deadline}</p>
            <p class="state-fee"><strong>Fee:</strong> ${state.fee}</p>
        `;
        
        statesGrid.appendChild(stateCard);
    });
}

// Function to filter states based on search
function filterStates() {
    const searchInput = document.getElementById('stateSearch');
    const searchTerm = searchInput.value.toLowerCase();
    const stateCards = document.querySelectorAll('.state-card');
    let visibleCount = 0;
    
    stateCards.forEach(card => {
        const stateName = card.getAttribute('data-state');
        
        if (stateName.includes(searchTerm)) {
            card.classList.remove('hidden');
            visibleCount++;
        } else {
            card.classList.add('hidden');
        }
    });
    
    // Show/hide no results message
    let noResultsMsg = document.querySelector('.no-results');
    
    if (visibleCount === 0) {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.className = 'no-results';
            noResultsMsg.textContent = 'No states found matching your search.';
            document.getElementById('statesGrid').appendChild(noResultsMsg);
        }
    } else {
        if (noResultsMsg) {
            noResultsMsg.remove();
        }
    }
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    createStateCards();
    
    // Add search functionality
    const searchInput = document.getElementById('stateSearch');
    searchInput.addEventListener('input', filterStates);
});

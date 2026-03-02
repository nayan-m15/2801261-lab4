
const countryInput = document.getElementById('country-input');
const searchBtn = document.getElementById('search-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const countryInfo = document.getElementById('country-info');
const borderingCountries = document.getElementById('bordering-countries');
const errorMessage = document.getElementById('error-message');


function showElement(element) {
    element.classList.remove('hidden');
}

function hideElement(element) {
    element.classList.add('hidden');
}


function clearResults() {
    countryInfo.innerHTML = '';
    borderingCountries.innerHTML = '';
    hideElement(errorMessage);
}


function formatPopulation(population) {
    return population.toLocaleString();
}


function showError(message) {
    errorMessage.textContent = message;
    showElement(errorMessage);
}


async function fetchBorderingCountries(borderCodes) {
    if (!borderCodes || borderCodes.length === 0) {
        return [];
    }

    try {
        const borderPromises = borderCodes.map(code => 
            fetch(`https://restcountries.com/v3.1/alpha/${code}`)
                .then(res => res.json())
                .then(data => data[0])
        );
        
        return await Promise.all(borderPromises);
    } catch (error) {
        console.error('Error fetching bordering countries:', error);
        return [];
    }
}


function displayBorderingCountries(borderCountries) {
    if (!borderCountries || borderCountries.length === 0) {
        borderingCountries.innerHTML = '<p class="no-borders">No bordering countries</p>';
        return;
    }

    let bordersHTML = '<h2>Bordering Countries</h3>';
    
    borderCountries.forEach(country => {
        bordersHTML += `
            <div class="border-card">
                <img src="${country.flags.svg}" alt="${country.name.common} flag" class="border-flag">
                <p class="border-name">${country.name.common}</p>
            </div>
        `;
    });
    
    borderingCountries.innerHTML = bordersHTML;
}


async function searchCountry(countryName) {
    
    if (!countryName || countryName.trim() === '') {
        showError('Please enter a country name');
        return;
    }

    
    showElement(loadingSpinner);
    clearResults();

    try {
        
        const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName.trim())}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Country not found. Please check the spelling and try again.');
            } else {
                throw new Error('Failed to fetch country data. Please try again later.');
            }
        }

        const data = await response.json();
        const country = data[0]; 

        
        countryInfo.innerHTML = `
            <h2>${country.name.common}</h2>
            <div class="country-details">
                <img src="${country.flags.svg}" alt="${country.name.common} flag" class="country-flag">
                <div class="country-info-text">
                    <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'N/A'}</p>
                    <p><strong>Population:</strong> ${formatPopulation(country.population)}</p>
                    <p><strong>Region:</strong> ${country.region}</p>
                </div>
            </div>
        `;

        
        if (country.borders && country.borders.length > 0) {
            const borderCountries = await fetchBorderingCountries(country.borders);
            displayBorderingCountries(borderCountries);
        } else {
            displayBorderingCountries([]);
        }

    } catch (error) {
        showError(error.message);
        countryInfo.innerHTML = '';
        borderingCountries.innerHTML = '';
    } finally {
       
        hideElement(loadingSpinner);
    }
}


searchBtn.addEventListener('click', () => {
    searchCountry(countryInput.value);
});

countryInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        searchCountry(countryInput.value);
    }
});


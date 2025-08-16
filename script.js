// DOM Elements
const userContainer = document.getElementById('user-container');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');
const noResultsElement = document.getElementById('no-results');
const searchInput = document.getElementById('search');
const cityFilter = document.getElementById('city-filter');
const companyFilter = document.getElementById('company-filter');
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// State
let users = [];
let darkMode = localStorage.getItem('darkMode') === 'true';

// Initialize theme
function initTheme() {
    if (darkMode) {
        body.classList.add('dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        body.classList.remove('dark');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

// Toggle theme
themeToggle.addEventListener('click', () => {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', darkMode.toString());
    initTheme();
});

// Generate avatar initials
function getAvatarInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

// Generate random color class
function getRandomColorClass() {
    const colors = [
        'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 
        'bg-blue-500', 'bg-teal-500', 'bg-amber-500'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Fetch user data
async function fetchUsers() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) throw new Error('Failed to load data');
        users = await response.json();
        
        // Simulate loading delay
        setTimeout(() => {
            displayUsers(users);
            populateFilters();
            loadingElement.style.display = 'none';
        }, 1000);
        
    } catch (err) {
        loadingElement.style.display = 'none';
        errorElement.classList.remove('hidden');
        document.getElementById('error-message').textContent = `Error: ${err.message}`;
    }
}

// Display users
function displayUsers(usersToShow) {
    userContainer.innerHTML = '';
    
    if (usersToShow.length === 0) {
        noResultsElement.classList.remove('hidden');
        return;
    } else {
        noResultsElement.classList.add('hidden');
    }
    
    usersToShow.forEach(user => {
        const colorClass = getRandomColorClass();
        
        const card = document.createElement('div');
        card.className = 'user-card';
        card.innerHTML = `
            <div class="p-6">
                <div class="flex flex-col items-center text-center mb-6">
                    <div class="avatar rounded-full mb-4 ${colorClass}">
                        ${getAvatarInitials(user.name)}
                    </div>
                    <h3 class="text-xl font-bold mb-1">${user.name}</h3>
                    <p class="text-indigo-600 dark:text-indigo-400">@${user.username}</p>
                </div>
                
                <div class="space-y-4">
                    <div class="user-detail">
                        <i class="fas fa-envelope text-indigo-600 dark:text-indigo-400 mt-1"></i>
                        <div>
                            <span class="text-label">Email</span>
                            <p class="text-value">${user.email}</p>
                        </div>
                    </div>
                    
                    <div class="user-detail">
                        <i class="fas fa-building text-indigo-600 dark:text-indigo-400 mt-1"></i>
                        <div>
                            <span class="text-label">Company</span>
                            <p class="text-value">${user.company.name}</p>
                        </div>
                    </div>
                    
                    <div class="user-detail">
                        <i class="fas fa-map-marker-alt text-indigo-600 dark:text-indigo-400 mt-1"></i>
                        <div>
                            <span class="text-label">Location</span>
                            <p class="text-value">${user.address.city}</p>
                        </div>
                    </div>
                </div>
                
                <div class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button class="view-btn">
                        <i class="fas fa-chevron-down mr-2"></i>View Details
                    </button>
                    
                    <div class="hidden-details mt-4 space-y-4">
                        <div class="user-detail">
                            <i class="fas fa-phone text-indigo-600 dark:text-indigo-400 mt-1"></i>
                            <div>
                                <span class="text-label">Phone</span>
                                <p class="text-value">${user.phone}</p>
                            </div>
                        </div>
                        
                        <div class="user-detail">
                            <i class="fas fa-globe text-indigo-600 dark:text-indigo-400 mt-1"></i>
                            <div>
                                <span class="text-label">Website</span>
                                <a href="https://${user.website}" class="text-indigo-600 dark:text-indigo-400 hover:underline">${user.website}</a>
                            </div>
                        </div>
                        
                        <div class="user-detail">
                            <i class="fas fa-map-marked-alt text-indigo-600 dark:text-indigo-400 mt-1"></i>
                            <div>
                                <span class="text-label">Address</span>
                                <p class="text-value">${user.address.street}, ${user.address.suite}</p>
                                <p class="text-value">${user.address.zipcode}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        userContainer.appendChild(card);
        
        // Add toggle functionality
        const viewBtn = card.querySelector('.view-btn');
        const details = card.querySelector('.hidden-details');
        
        viewBtn.addEventListener('click', () => {
            if (details.style.display === 'block') {
                details.style.display = 'none';
                viewBtn.innerHTML = '<i class="fas fa-chevron-down mr-2"></i>View Details';
            } else {
                details.style.display = 'block';
                viewBtn.innerHTML = '<i class="fas fa-chevron-up mr-2"></i>Hide Details';
            }
        });
    });
}

// Populate filters
function populateFilters() {
    // Get unique cities and companies
    const cities = [...new Set(users.map(user => user.address.city))];
    const companies = [...new Set(users.map(user => user.company.name))];
    
    // Add to city filter
    cities.forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        cityFilter.appendChild(option);
    });
    
    // Add to company filter
    companies.forEach(company => {
        const option = document.createElement('option');
        option.value = company;
        option.textContent = company;
        companyFilter.appendChild(option);
    });
}

// Filter functionality
function filterUsers() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCity = cityFilter.value;
    const selectedCompany = companyFilter.value;
    
    const filtered = users.filter(user => {
        const nameMatch = user.name.toLowerCase().includes(searchTerm) || 
                        user.username.toLowerCase().includes(searchTerm);
        const cityMatch = selectedCity ? user.address.city === selectedCity : true;
        const companyMatch = selectedCompany ? user.company.name === selectedCompany : true;
        
        return nameMatch && cityMatch && companyMatch;
    });
    
    displayUsers(filtered);
}

// Event listeners
searchInput.addEventListener('input', filterUsers);
cityFilter.addEventListener('change', filterUsers);
companyFilter.addEventListener('change', filterUsers);

// Initialize
initTheme();
fetchUsers();
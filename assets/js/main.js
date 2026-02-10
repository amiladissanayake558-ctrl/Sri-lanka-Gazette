document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 20) {
                navbar.classList.add('shadow-md');
                navbar.classList.replace('bg-white/70', 'bg-white/90');
            } else {
                navbar.classList.remove('shadow-md');
                navbar.classList.replace('bg-white/90', 'bg-white/70');
            }
        }
    });

    // --- JSON Loading Logic ---
    const jobsContainer = document.getElementById('jobs-container'); // jobs.html container (List view)
    const indexJobContainer = document.getElementById('job-container'); // index.html container (Grid view)
    const loadingEl = document.getElementById('loading');
    const jobCount = document.getElementById('job-count');

    // Fetch Jobs Data
    fetch('assets/data/jobs.json')
        .then(response => response.json())
        .then(jobs => {
            if (loadingEl) loadingEl.style.display = 'none';

            // Check which page we are on
            if (indexJobContainer) {
                renderLatestJobs(jobs, indexJobContainer);
            }
            if (jobsContainer) {
                renderAllJobs(jobs, jobsContainer);
                initializeFilters();
            }
        })
        .catch(error => {
            console.error('Error loading jobs:', error);
            if (loadingEl) loadingEl.innerHTML = '<p class="text-red-500">Failed to load jobs. Please try again later.</p>';
        });

    function renderLatestJobs(jobs, container) {
        // Show first 3 jobs
        const latestJobs = jobs.slice(0, 3);

        latestJobs.forEach(job => {
            const card = document.createElement('article');
            card.className = 'group bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300';
            card.innerHTML = `
                <div class="flex items-start justify-between mb-4">
                    <div class="w-12 h-12 rounded-lg bg-${job.color || 'blue'}-50 flex items-center justify-center text-${job.color || 'blue'}-600 text-xl font-bold">
                        <i class="${job.icon || 'fas fa-briefcase'}"></i>
                    </div>
                    ${job.badge ? `<span class="bg-${job.badge === 'HOT' ? 'yellow' : 'green'}-100 text-${job.badge === 'HOT' ? 'yellow' : 'green'}-700 text-xs font-bold px-2 py-1 rounded">${job.badge}</span>` : ''}
                </div>
                <h3 class="text-xl font-bold text-slate-900 mb-2 group-hover:text-${job.color || 'blue'}-600 transition">${job.title}</h3>
                <p class="text-slate-500 text-sm mb-4">${job.ministry}</p>
                <div class="flex flex-wrap gap-2 mb-6">
                    <span class="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded font-medium"><i class="fas fa-map-marker-alt mr-1"></i> ${job.location}</span>
                    <span class="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded font-medium"><i class="fas fa-clock mr-1"></i> ${job.type}</span>
                </div>
                <div class="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span class="text-slate-400 text-xs font-medium">Posted ${job.posted}</span>
                    <a href="#" class="text-${job.color || 'blue'}-600 font-semibold text-sm hover:underline">Apply Now</a>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function renderAllJobs(jobs, container) {
        // Update count
        if (jobCount) jobCount.innerText = jobs.length;

        jobs.forEach(job => {
            const card = document.createElement('article');
            card.className = 'job-card bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg hover:shadow-blue-500/5 transition duration-300 flex flex-col md:flex-row gap-6 items-start md:items-center';
            card.setAttribute('data-category', job.category);
            card.setAttribute('data-location', job.location.toLowerCase());

            card.innerHTML = `
                <div class="w-16 h-16 rounded-xl bg-${job.color || 'blue'}-50 flex shrink-0 items-center justify-center text-${job.color || 'blue'}-600 text-2xl font-bold">
                    <i class="${job.icon || 'fas fa-briefcase'}"></i>
                </div>
                <div class="flex-grow">
                    <div class="flex flex-wrap items-center gap-2 mb-1">
                        <h3 class="text-xl font-bold text-slate-900 hover:text-${job.color || 'blue'}-600 transition cursor-pointer">${job.title}</h3>
                        ${job.badge ? `<span class="bg-${job.badge === 'HOT' ? 'yellow' : 'green'}-100 text-${job.badge === 'HOT' ? 'yellow' : 'green'}-700 text-xs font-bold px-2 py-0.5 rounded">${job.badge}</span>` : ''}
                    </div>
                    <p class="text-slate-500 mb-3">${job.ministry}</p>
                    <div class="flex flex-wrap gap-3">
                        <span class="flex items-center text-sm text-slate-500"><i class="fas fa-map-marker-alt mr-1.5 text-slate-400"></i> ${job.location}</span>
                        <span class="flex items-center text-sm text-slate-500"><i class="fas fa-clock mr-1.5 text-slate-400"></i> ${job.type}</span>
                        <span class="flex items-center text-sm text-slate-500"><i class="fas fa-money-bill-wave mr-1.5 text-slate-400"></i> ${job.salary || 'Negotiable'}</span>
                    </div>
                </div>
                <div class="shrink-0 flex flex-col items-end gap-2 w-full md:w-auto">
                    <button class="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition shadow-sm shadow-blue-500/30">Apply Now</button>
                    <span class="text-xs text-slate-400 font-medium">${job.posted}</span>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function initializeFilters() {
        const clearFiltersBtn = document.getElementById('clear-filters');
        const applyFiltersBtn = document.getElementById('apply-filters');
        const checkboxes = document.querySelectorAll('.filter-checkbox');

        function filterJobs() {
            const jobCards = document.querySelectorAll('.job-card'); // Re-select dynamically created cards

            const catInputs = document.querySelectorAll('.filter-group[data-filter-type="category"] input:checked');
            const locInputs = document.querySelectorAll('.filter-group[data-filter-type="location"] input:checked');

            const selectedCategories = Array.from(catInputs).map(cb => cb.value);
            const selectedLocations = Array.from(locInputs).map(cb => cb.value);

            let visibleCount = 0;

            jobCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                const cardLocation = card.getAttribute('data-location');

                const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(cardCategory);
                const matchesLocation = selectedLocations.length === 0 || selectedLocations.includes(cardLocation);

                if (matchesCategory && matchesLocation) {
                    card.style.display = 'flex';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            if (jobCount) {
                jobCount.innerText = visibleCount;
            }
        }

        if (checkboxes.length > 0) {
            checkboxes.forEach(cb => {
                cb.addEventListener('change', filterJobs);
            });

            if (clearFiltersBtn) {
                clearFiltersBtn.addEventListener('click', () => {
                    checkboxes.forEach(cb => cb.checked = false);
                    filterJobs();
                });
            }

            if (applyFiltersBtn) {
                applyFiltersBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    filterJobs();
                });
            }
        }
    }
});

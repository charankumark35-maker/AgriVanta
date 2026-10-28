/**
 * AgriVanta — AI Crop Recommendation Engine (Frontend)
 * Handles form submission, API calls, and dynamic result card rendering.
 */
(function () {
  'use strict';

  // ==================== INITIALIZATION ====================
  document.addEventListener('DOMContentLoaded', () => {
    initForm();
    initTempSlider();
    initFarmingChips();
    initNavAuth();
  });

  // ==================== NAV AUTH STATE ====================
  function initNavAuth() {
    const btn = document.getElementById('navAuthBtn');
    const user = window.AgriAPI?.getUser();
    if (btn && user) {
      btn.innerHTML = `<i class="fas fa-user-circle"></i> ${user.name?.split(' ')[0] || 'Dashboard'}`;
      btn.href = 'index.html';
    }
  }

  // ==================== TEMPERATURE SLIDER ====================
  function initTempSlider() {
    const slider = document.getElementById('tempSlider');
    const numInput = document.getElementById('temperature');
    if (!slider || !numInput) return;

    function updateSliderTrack() {
      const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
      const hue = 120 - (pct * 1.2); // green(120) → red(0)
      slider.style.setProperty('--fill', `${pct}%`);
      slider.style.setProperty('--track-color', `hsl(${hue}, 70%, 45%)`);
    }

    slider.addEventListener('input', () => {
      numInput.value = slider.value;
      updateSliderTrack();
    });

    numInput.addEventListener('input', () => {
      const v = Math.min(50, Math.max(5, parseInt(numInput.value) || 28));
      slider.value = v;
      numInput.value = v;
      updateSliderTrack();
    });

    updateSliderTrack();
  }

  // ==================== FARMING TYPE CHIPS ====================
  function initFarmingChips() {
    const chips = document.querySelectorAll('.farming-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  }

  // ==================== FORM HANDLING ====================
  function initForm() {
    const form = document.getElementById('cropForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validate required fields
      const soilType = document.getElementById('soilType').value;
      const location = document.getElementById('location').value.trim();
      const season = document.getElementById('season').value;
      const waterAvail = document.getElementById('waterAvail').value;
      const temperature = parseFloat(document.getElementById('temperature').value) || 28;
      const farmSize = parseFloat(document.getElementById('farmSize').value) || 2;
      const farmingType = document.querySelector('input[name="farmingType"]:checked')?.value || 'conventional';

      if (!soilType || !location || !season || !waterAvail) {
        showFormError('Please fill in all required fields (Soil Type, Location, Season, Water Availability).');
        return;
      }

      // Show loading state
      setLoading(true);

      try {
        const payload = {
          soil_type: soilType,
          location: location,
          season: season,
          water_availability: waterAvail,
          temperature_c: temperature,
          farm_size_acres: farmSize,
          farming_type: farmingType
        };

        const data = await AgriAPI.request('/smart-farming/crop-recommendations', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        renderResults(data, payload);

      } catch (err) {
        showFormError(err.message || 'Failed to get recommendations. Please check if the backend is running.');
      } finally {
        setLoading(false);
      }
    });

    form.addEventListener('reset', () => {
      setTimeout(() => {
        document.getElementById('temperature').value = 28;
        document.getElementById('tempSlider').value = 28;
        document.querySelectorAll('.farming-chip').forEach(c => c.classList.remove('active'));
        document.querySelector('.farming-chip').classList.add('active');
        document.getElementById('resultsSection').style.display = 'none';
        initTempSlider();
      }, 50);
    });
  }

  function showFormError(msg) {
    // Create temporary error toast
    const existing = document.querySelector('.form-error-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'form-error-toast';
    toast.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${msg}`;
    document.querySelector('.form-actions')?.prepend(toast);

    setTimeout(() => toast.remove(), 6000);
  }

  function setLoading(loading) {
    const btn = document.getElementById('submitBtn');
    if (!btn) return;
    const content = btn.querySelector('.btn-content');
    const loader = btn.querySelector('.btn-loading');

    if (loading) {
      btn.disabled = true;
      content.style.display = 'none';
      loader.style.display = 'flex';
    } else {
      btn.disabled = false;
      content.style.display = 'flex';
      loader.style.display = 'none';
    }
  }

  // ==================== RENDER RESULTS ====================
  function renderResults(data, inputs) {
    const section = document.getElementById('resultsSection');
    section.style.display = 'block';

    // Summary text
    document.getElementById('resultsSummary').textContent =
      `${data.recommended_crops?.length || 0} crops recommended for ${inputs.soil_type} soil in ${inputs.location} — ${inputs.season}`;
    document.getElementById('metaId').innerHTML =
      `<i class="fas fa-fingerprint"></i> Analysis #${data.recommendation_id || '—'}`;

    // Input summary cards
    renderInputSummary(inputs);

    // Crop cards
    renderCropCards(data.recommended_crops || []);

    // Expert notice
    const noticeText = document.getElementById('noticeText');
    if (noticeText) {
      noticeText.textContent = data.expert_notice ||
        'Consult your local Krishi Vigyan Kendra (KVK) for site-specific validation.';
    }

    // Scroll to results
    setTimeout(() => {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  }

  function renderInputSummary(inputs) {
    const container = document.getElementById('inputSummary');
    const items = [
      { icon: 'fa-mountain', label: 'Soil Type', value: inputs.soil_type },
      { icon: 'fa-map-marker-alt', label: 'Location', value: inputs.location },
      { icon: 'fa-calendar-alt', label: 'Season', value: inputs.season },
      { icon: 'fa-tint', label: 'Water', value: inputs.water_availability },
      { icon: 'fa-temperature-half', label: 'Temperature', value: `${inputs.temperature_c}°C` },
      { icon: 'fa-leaf', label: 'Farming', value: inputs.farming_type?.charAt(0).toUpperCase() + inputs.farming_type?.slice(1) }
    ];

    container.innerHTML = items.map(item => `
      <div class="summary-chip">
        <i class="fas ${item.icon}"></i>
        <div>
          <span class="chip-label">${item.label}</span>
          <span class="chip-value">${item.value}</span>
        </div>
      </div>
    `).join('');
  }

  function renderCropCards(crops) {
    const container = document.getElementById('cropCards');

    if (!crops.length) {
      container.innerHTML = `
        <div class="no-results">
          <i class="fas fa-search"></i>
          <h3>No Matching Crops Found</h3>
          <p>Try adjusting your soil type or season to see recommendations.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = crops.map((crop, index) => {
      const scoreColor = crop.suitability_score >= 85 ? 'score-high' :
                         crop.suitability_score >= 70 ? 'score-medium' : 'score-low';
      const rank = index + 1;
      const rankLabel = rank === 1 ? '🏆 Top Pick' : rank === 2 ? '⭐ Runner Up' : `#${rank}`;
      const categoryIcon = getCategoryIcon(crop.category);

      return `
        <div class="crop-card" style="animation-delay: ${index * 0.12}s">
          <!-- Card Header -->
          <div class="card-header">
            <div class="card-rank ${rank <= 2 ? 'rank-top' : ''}">${rankLabel}</div>
            <div class="suitability-ring ${scoreColor}">
              <svg viewBox="0 0 36 36">
                <path class="ring-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                <path class="ring-fill" stroke-dasharray="${crop.suitability_score}, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
              </svg>
              <span class="ring-text">${crop.suitability_score}%</span>
            </div>
          </div>

          <!-- Crop Info -->
          <div class="card-body">
            <div class="crop-category"><i class="fas ${categoryIcon}"></i> ${crop.category}</div>
            <h3 class="crop-name">${crop.crop_name}</h3>
            <p class="crop-rationale">${crop.rationale}</p>

            <!-- Quick Stats -->
            <div class="crop-stats">
              <div class="stat-box">
                <i class="fas fa-clock"></i>
                <div>
                  <span class="stat-label">Duration</span>
                  <span class="stat-value">${crop.expected_duration_days}</span>
                </div>
              </div>
              <div class="stat-box">
                <i class="fas fa-tint"></i>
                <div>
                  <span class="stat-label">Water Demand</span>
                  <span class="stat-value">${crop.water_demand}</span>
                </div>
              </div>
              ${crop.expected_yield ? `
              <div class="stat-box yield-box">
                <i class="fas fa-chart-bar"></i>
                <div>
                  <span class="stat-label">Expected Yield</span>
                  <span class="stat-value">${crop.expected_yield}</span>
                </div>
              </div>` : ''}
            </div>

            <!-- Expandable Sections -->
            <div class="card-sections">

              <!-- Best Practices -->
              <div class="expand-section">
                <button class="expand-toggle" onclick="toggleSection(this)">
                  <span><i class="fas fa-lightbulb"></i> Best Practices</span>
                  <i class="fas fa-chevron-down toggle-icon"></i>
                </button>
                <div class="expand-content">
                  <ul class="practice-list">
                    ${crop.recommended_practices.map(p => `<li><i class="fas fa-check-circle"></i> ${p}</li>`).join('')}
                  </ul>
                </div>
              </div>

              <!-- Fertilizer Schedule -->
              ${crop.fertilizer_schedule?.length ? `
              <div class="expand-section">
                <button class="expand-toggle" onclick="toggleSection(this)">
                  <span><i class="fas fa-flask"></i> Fertilizer Schedule</span>
                  <i class="fas fa-chevron-down toggle-icon"></i>
                </button>
                <div class="expand-content">
                  <ul class="fertilizer-list">
                    ${crop.fertilizer_schedule.map((f, i) => `
                      <li>
                        <div class="fert-step">${i + 1}</div>
                        <span>${f}</span>
                      </li>
                    `).join('')}
                  </ul>
                </div>
              </div>` : ''}

              <!-- Farming Instructions -->
              ${crop.farming_instructions?.length ? `
              <div class="expand-section">
                <button class="expand-toggle" onclick="toggleSection(this)">
                  <span><i class="fas fa-list-ol"></i> Step-by-Step Growing Guide</span>
                  <i class="fas fa-chevron-down toggle-icon"></i>
                </button>
                <div class="expand-content">
                  <ol class="instruction-list">
                    ${crop.farming_instructions.map(inst => `<li>${inst.replace(/^Step \d+:\s*/i, '')}</li>`).join('')}
                  </ol>
                </div>
              </div>` : ''}

            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function getCategoryIcon(category) {
    const cat = category.toLowerCase();
    if (cat.includes('cereal')) return 'fa-wheat-awn';
    if (cat.includes('pulse')) return 'fa-circle';
    if (cat.includes('oilseed')) return 'fa-droplet';
    if (cat.includes('vegetable')) return 'fa-carrot';
    if (cat.includes('fruit')) return 'fa-apple-whole';
    if (cat.includes('spice')) return 'fa-pepper-hot';
    if (cat.includes('fiber') || cat.includes('cotton') || cat.includes('cash')) return 'fa-money-bill-trend-up';
    if (cat.includes('millet')) return 'fa-seedling';
    if (cat.includes('sugar')) return 'fa-candy-cane';
    if (cat.includes('feed')) return 'fa-wheat-awn';
    return 'fa-leaf';
  }

  // ==================== SECTION TOGGLE ====================
  window.toggleSection = function (btn) {
    const section = btn.closest('.expand-section');
    const content = section.querySelector('.expand-content');
    const icon = btn.querySelector('.toggle-icon');

    section.classList.toggle('open');

    if (section.classList.contains('open')) {
      content.style.maxHeight = content.scrollHeight + 'px';
      icon.style.transform = 'rotate(180deg)';
    } else {
      content.style.maxHeight = '0';
      icon.style.transform = 'rotate(0deg)';
    }
  };

  // ==================== SCROLL TO FORM ====================
  window.scrollToForm = function () {
    document.getElementById('formSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

})();

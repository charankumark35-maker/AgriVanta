/**
 * AgriVanta Authentication Module
 * Handles login, registration, form validation, and dashboard redirection.
 */

(function() {
  'use strict';

  // ==================== UTILITY FUNCTIONS ====================

  function showAlert(message, type = 'error') {
    const alertBox = document.getElementById('authAlert');
    const alertMsg = document.getElementById('alertMessage');
    if (!alertBox || !alertMsg) return;

    alertMsg.textContent = message;
    alertBox.className = 'auth-alert' + (type === 'success' ? ' success' : '');
    alertBox.style.display = 'flex';

    // Auto-dismiss after 8 seconds
    clearTimeout(alertBox._timer);
    alertBox._timer = setTimeout(() => {
      alertBox.style.display = 'none';
    }, 8000);
  }

  function hideAlert() {
    const alertBox = document.getElementById('authAlert');
    if (alertBox) alertBox.style.display = 'none';
  }

  function setFieldError(fieldId, message) {
    const el = document.getElementById(fieldId);
    if (el) {
      el.textContent = message;
      // Also add error class to the nearest input
      const group = el.closest('.form-group');
      if (group) {
        const input = group.querySelector('input, select');
        if (input) input.classList.toggle('error', !!message);
      }
    }
  }

  function clearFieldErrors() {
    document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    document.querySelectorAll('input.error').forEach(el => el.classList.remove('error'));
  }

  function setInputValid(input) {
    input.classList.remove('error');
    input.classList.add('valid');
  }

  function setLoading(btnId, loading) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.btn-loader');
    const arrow = btn.querySelector('.btn-arrow');

    if (loading) {
      btn.disabled = true;
      if (text) text.style.display = 'none';
      if (loader) loader.style.display = 'inline-flex';
      if (arrow) arrow.style.display = 'none';
    } else {
      btn.disabled = false;
      if (text) text.style.display = 'inline-flex';
      if (loader) loader.style.display = 'none';
      if (arrow) arrow.style.display = 'inline';
    }
  }

  // ==================== VALIDATION HELPERS ====================

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));
  }

  function getPasswordStrength(password) {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { level: 'weak', text: 'Weak', class: 'weak' };
    if (score <= 2) return { level: 'fair', text: 'Fair', class: 'fair' };
    if (score <= 3) return { level: 'good', text: 'Good', class: 'good' };
    return { level: 'strong', text: 'Strong', class: 'strong' };
  }

  // ==================== DASHBOARD REDIRECTION ====================

  function getDashboardUrl(role) {
    // Role-based dashboard redirection
    switch (role) {
      case 'admin':
        return 'index.html#admin-dashboard';
      case 'customer':
        return 'index.html#marketplace';
      case 'farmer':
      default:
        return 'index.html#smart-farming';
    }
  }

  function redirectToDashboard(user) {
    const role = user?.role || 'farmer';
    const url = getDashboardUrl(role);
    window.location.href = url;
  }

  // Check if user is already logged in
  function checkExistingSession() {
    const token = AgriAPI.getToken();
    const user = AgriAPI.getUser();
    if (token && user) {
      redirectToDashboard(user);
    }
  }

  // ==================== LOGIN PAGE LOGIC ====================

  function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    checkExistingSession();

    // Tab switching (Email / Phone)
    const tabBtns = document.querySelectorAll('.tab-btn');
    const emailGroup = document.getElementById('emailGroup');
    const phoneGroup = document.getElementById('phoneGroup');
    let loginMethod = 'email';

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loginMethod = btn.dataset.tab;

        if (loginMethod === 'email') {
          emailGroup.style.display = 'flex';
          phoneGroup.style.display = 'none';
        } else {
          emailGroup.style.display = 'none';
          phoneGroup.style.display = 'flex';
        }

        hideAlert();
        clearFieldErrors();
      });
    });

    // Live validation
    const emailInput = document.getElementById('loginEmail');
    const phoneInput = document.getElementById('loginPhone');
    const passwordInput = document.getElementById('loginPassword');

    if (emailInput) {
      emailInput.addEventListener('blur', () => {
        if (emailInput.value && !isValidEmail(emailInput.value)) {
          setFieldError('emailError', 'Please enter a valid email address');
        } else {
          setFieldError('emailError', '');
          if (emailInput.value) setInputValid(emailInput);
        }
      });
    }

    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
      });
      phoneInput.addEventListener('blur', () => {
        if (phoneInput.value && !isValidPhone(phoneInput.value)) {
          setFieldError('phoneError', 'Please enter a valid 10-digit mobile number');
        } else {
          setFieldError('phoneError', '');
          if (phoneInput.value) setInputValid(phoneInput);
        }
      });
    }

    // Form submission
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert();
      clearFieldErrors();

      const password = passwordInput.value.trim();
      let hasError = false;

      // Validate based on login method
      if (loginMethod === 'email') {
        const email = emailInput.value.trim();
        if (!email) {
          setFieldError('emailError', 'Email is required');
          hasError = true;
        } else if (!isValidEmail(email)) {
          setFieldError('emailError', 'Please enter a valid email address');
          hasError = true;
        }
      } else {
        const phone = phoneInput.value.trim();
        if (!phone) {
          setFieldError('phoneError', 'Phone number is required');
          hasError = true;
        } else if (!isValidPhone(phone)) {
          setFieldError('phoneError', 'Please enter a valid 10-digit mobile number');
          hasError = true;
        }
      }

      if (!password) {
        setFieldError('passwordError', 'Password is required');
        hasError = true;
      }

      if (hasError) {
        loginForm.classList.add('shake');
        setTimeout(() => loginForm.classList.remove('shake'), 500);
        return;
      }

      // Submit login
      setLoading('loginBtn', true);

      try {
        const payload = { password };

        if (loginMethod === 'email') {
          payload.email = emailInput.value.trim();
        } else {
          payload.phone = phoneInput.value.trim();
        }

        const data = await AgriAPI.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        if (data.access_token) {
          AgriAPI.setToken(data.access_token);
          AgriAPI.setUser(data.user);

          showAlert('Login successful! Redirecting...', 'success');

          setTimeout(() => {
            redirectToDashboard(data.user);
          }, 1000);
        }
      } catch (err) {
        showAlert(err.message || 'Login failed. Please check your credentials.');
        loginForm.classList.add('shake');
        setTimeout(() => loginForm.classList.remove('shake'), 500);
      } finally {
        setLoading('loginBtn', false);
      }
    });
  }

  // ==================== REGISTRATION PAGE LOGIC ====================

  let currentStep = 1;
  let selectedRole = 'farmer';

  function initRegisterPage() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    checkExistingSession();

    // Role selection
    const roleCards = document.querySelectorAll('.role-card');
    roleCards.forEach(card => {
      card.addEventListener('click', () => {
        roleCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        selectedRole = card.dataset.role;

        // Show/hide farmer-specific fields
        const farmSizeGroup = document.getElementById('farmSizeGroup');
        const cropsGroup = document.getElementById('cropsGroup');
        const step2Label = document.querySelector('.progress-step[data-step="2"] span');

        if (selectedRole === 'customer') {
          if (farmSizeGroup) farmSizeGroup.style.display = 'none';
          if (cropsGroup) cropsGroup.style.display = 'none';
          if (step2Label) step2Label.textContent = 'Preferences';
        } else {
          if (farmSizeGroup) farmSizeGroup.style.display = 'flex';
          if (cropsGroup) cropsGroup.style.display = 'block';
          if (step2Label) step2Label.textContent = 'Farm Details';
        }
      });
    });

    // Crop chip selection
    const cropChips = document.querySelectorAll('.crop-chip');
    cropChips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        // Don't prevent default - let checkbox toggle
        setTimeout(() => {
          const checkbox = chip.querySelector('input[type="checkbox"]');
          chip.classList.toggle('selected', checkbox.checked);
        }, 0);
      });
    });

    // Phone input - digits only
    const phoneInput = document.getElementById('regPhone');
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
      });
    }

    // Password strength indicator
    const passwordInput = document.getElementById('regPassword');
    if (passwordInput) {
      passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strengthFill = document.getElementById('strengthFill');
        const strengthText = document.getElementById('strengthText');

        if (!password) {
          strengthFill.className = 'strength-fill';
          strengthText.textContent = 'Enter a password';
          return;
        }

        const strength = getPasswordStrength(password);
        strengthFill.className = 'strength-fill ' + strength.class;
        strengthText.textContent = strength.text;
      });
    }

    // Confirm password validation
    const confirmInput = document.getElementById('regConfirmPassword');
    if (confirmInput) {
      confirmInput.addEventListener('blur', () => {
        if (confirmInput.value && confirmInput.value !== passwordInput.value) {
          setFieldError('confirmPasswordError', 'Passwords do not match');
        } else {
          setFieldError('confirmPasswordError', '');
          if (confirmInput.value) setInputValid(confirmInput);
        }
      });
    }

    // Live field validations
    const nameInput = document.getElementById('regName');
    const emailInput = document.getElementById('regEmail');
    const locationInput = document.getElementById('regLocation');

    if (nameInput) {
      nameInput.addEventListener('blur', () => {
        if (nameInput.value.trim().length < 2) {
          setFieldError('nameError', 'Name must be at least 2 characters');
        } else {
          setFieldError('nameError', '');
          setInputValid(nameInput);
        }
      });
    }

    if (emailInput) {
      emailInput.addEventListener('blur', () => {
        if (emailInput.value && !isValidEmail(emailInput.value)) {
          setFieldError('regEmailError', 'Please enter a valid email address');
        } else {
          setFieldError('regEmailError', '');
          if (emailInput.value) setInputValid(emailInput);
        }
      });
    }

    if (phoneInput) {
      phoneInput.addEventListener('blur', () => {
        if (phoneInput.value && !isValidPhone(phoneInput.value)) {
          setFieldError('regPhoneError', 'Please enter a valid 10-digit mobile number');
        } else {
          setFieldError('regPhoneError', '');
          if (phoneInput.value) setInputValid(phoneInput);
        }
      });
    }

    // Form submission
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert();
      clearFieldErrors();

      // Validate Step 3 (Password)
      const password = passwordInput.value;
      const confirmPassword = confirmInput.value;
      const agreeTerms = document.getElementById('agreeTerms');
      let hasError = false;

      if (!password || password.length < 6) {
        setFieldError('regPasswordError', 'Password must be at least 6 characters');
        hasError = true;
      }

      if (password !== confirmPassword) {
        setFieldError('confirmPasswordError', 'Passwords do not match');
        hasError = true;
      }

      if (agreeTerms && !agreeTerms.checked) {
        setFieldError('termsError', 'You must agree to the terms to continue');
        hasError = true;
      }

      if (hasError) {
        registerForm.classList.add('shake');
        setTimeout(() => registerForm.classList.remove('shake'), 500);
        return;
      }

      // Gather all form data
      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const phone = document.getElementById('regPhone').value.trim();
      const location = document.getElementById('regLocation').value.trim();
      const farmSize = document.getElementById('regFarmSize')?.value || '';

      // Gather selected crops
      const selectedCrops = [];
      document.querySelectorAll('.crop-chip input[type="checkbox"]:checked').forEach(cb => {
        selectedCrops.push(cb.value);
      });
      const otherCrops = document.getElementById('regCropsOther')?.value.trim();
      if (otherCrops) {
        selectedCrops.push(...otherCrops.split(',').map(c => c.trim()).filter(c => c));
      }
      const mainCrops = selectedCrops.join(', ');

      setLoading('registerBtn', true);

      try {
        const payload = {
          name,
          email,
          password,
          phone: phone || null,
          location: location || null,
          role: selectedRole,
          farm_size: farmSize || null,
          main_crops: mainCrops || null
        };

        const data = await AgriAPI.request('/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        if (data.access_token) {
          AgriAPI.setToken(data.access_token);
          AgriAPI.setUser(data.user);

          // Show success modal
          const modal = document.getElementById('successModal');
          const successMsg = document.getElementById('successMessage');
          if (modal) {
            modal.style.display = 'flex';
            if (successMsg) {
              const roleName = selectedRole === 'farmer' ? 'Farmer' : 'Customer';
              successMsg.textContent = `Welcome, ${name}! Your ${roleName} account is ready.`;
            }

            // Countdown and redirect
            let countdown = 3;
            const countdownEl = document.getElementById('redirectCountdown');
            const timer = setInterval(() => {
              countdown--;
              if (countdownEl) countdownEl.textContent = countdown;
              if (countdown <= 0) {
                clearInterval(timer);
                redirectToDashboard(data.user);
              }
            }, 1000);
          }
        }
      } catch (err) {
        showAlert(err.message || 'Registration failed. Please try again.');
        registerForm.classList.add('shake');
        setTimeout(() => registerForm.classList.remove('shake'), 500);
      } finally {
        setLoading('registerBtn', false);
      }
    });
  }

  // ==================== MULTI-STEP NAVIGATION ====================

  window.goToStep = function(step) {
    // Validate current step before moving forward
    if (step > currentStep) {
      if (!validateStep(currentStep)) {
        return;
      }
    }

    // For customers, skip farm details (step 2) content is hidden but step still shows
    currentStep = step;

    // Update progress indicators
    document.querySelectorAll('.progress-step').forEach(s => {
      const stepNum = parseInt(s.dataset.step);
      s.classList.remove('active', 'completed');
      if (stepNum === step) s.classList.add('active');
      if (stepNum < step) s.classList.add('completed');
    });

    // Update progress lines
    const lines = document.querySelectorAll('.progress-line');
    lines.forEach((line, index) => {
      line.classList.toggle('completed', index + 1 < step);
    });

    // Show active step
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
    const targetStep = document.getElementById('step' + step);
    if (targetStep) targetStep.classList.add('active');
  };

  function validateStep(step) {
    clearFieldErrors();
    hideAlert();

    if (step === 1) {
      const name = document.getElementById('regName')?.value.trim();
      const email = document.getElementById('regEmail')?.value.trim();
      const phone = document.getElementById('regPhone')?.value.trim();
      const location = document.getElementById('regLocation')?.value.trim();
      let valid = true;

      if (!name || name.length < 2) {
        setFieldError('nameError', 'Full name is required (min 2 characters)');
        valid = false;
      }

      if (!email) {
        setFieldError('regEmailError', 'Email address is required');
        valid = false;
      } else if (!isValidEmail(email)) {
        setFieldError('regEmailError', 'Please enter a valid email address');
        valid = false;
      }

      if (!phone) {
        setFieldError('regPhoneError', 'Mobile number is required');
        valid = false;
      } else if (!isValidPhone(phone)) {
        setFieldError('regPhoneError', 'Please enter a valid 10-digit mobile number');
        valid = false;
      }

      if (!location || location.length < 2) {
        setFieldError('locationError', 'Location is required');
        valid = false;
      }

      if (!valid) {
        const form = document.getElementById('step1');
        if (form) {
          form.classList.add('shake');
          setTimeout(() => form.classList.remove('shake'), 500);
        }
      }

      return valid;
    }

    if (step === 2) {
      // Farm details are optional, always valid
      return true;
    }

    return true;
  }

  // ==================== PASSWORD TOGGLE ====================

  window.togglePassword = function(inputId, button) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const icon = button.querySelector('i');
    if (input.type === 'password') {
      input.type = 'text';
      icon.classList.remove('fa-eye');
      icon.classList.add('fa-eye-slash');
    } else {
      input.type = 'password';
      icon.classList.remove('fa-eye-slash');
      icon.classList.add('fa-eye');
    }
  };

  // ==================== INITIALIZATION ====================

  document.addEventListener('DOMContentLoaded', () => {
    initLoginPage();
    initRegisterPage();
  });

})();

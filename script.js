document.addEventListener('DOMContentLoaded', () => {
    
    const btnGoogle = document.getElementById('btn-google');
    const btnApple = document.getElementById('btn-apple');
    
    // Email form elements
    const emailForm = document.getElementById('email-form');
    const emailInput = document.getElementById('email-input');
    const btnEmail = document.getElementById('btn-email');
    
    const authSection = document.getElementById('auth-section');
    const verificationSection = document.getElementById('verification-section');
    const btnBack = document.getElementById('btn-back');
    const btnVerify = document.getElementById('btn-verify');
    
    // Auto-advance code inputs
    const codeBoxes = document.querySelectorAll('.code-box');
    
    codeBoxes.forEach((box, index) => {
        box.addEventListener('input', (e) => {
            // Move to next input block if there's a value and next box exists
            if (e.target.value.length === 1 && index < codeBoxes.length - 1) {
                codeBoxes[index + 1].focus();
            }
        });

        box.addEventListener('keydown', (e) => {
            // Move back to previous box on backspace if current is empty
            if (e.key === 'Backspace' && e.target.value.length === 0 && index > 0) {
                codeBoxes[index - 1].focus();
            }
        });
    });

    const providerSection = document.getElementById('provider-section');
    const providerTitle = document.getElementById('provider-title');
    const btnProviderSubmit = document.getElementById('btn-provider-submit');
    const btnBackProvider = document.getElementById('btn-back-provider');
    const providerForm = document.getElementById('provider-form');
    const providerEmailInput = document.getElementById('provider-email-input');

    // Helper to transition to verification step directly
    const showVerification = (provider) => {
        authSection.style.display = 'none';
        providerSection.style.display = 'none';
        verificationSection.style.display = 'block';
        codeBoxes[0].focus();
    };

    // Helper to show provider email step
    const showProviderEmail = (provider) => {
        authSection.style.display = 'none';
        providerSection.style.display = 'block';
        
        providerTitle.innerText = `Iniciar sesión con ${provider}`;
        providerEmailInput.value = '';
        providerEmailInput.focus();
        
        if (provider === 'Google') {
            btnProviderSubmit.style.backgroundColor = '#1a73e8';
        } else if (provider === 'Apple') {
            btnProviderSubmit.style.backgroundColor = '#000000';
        }
    };

    // Go back from Verification
    btnBack.addEventListener('click', () => {
        verificationSection.style.display = 'none';
        authSection.style.display = 'block';
        codeBoxes.forEach(box => box.value = '');
    });

    // Go back from Provider
    btnBackProvider.addEventListener('click', () => {
        providerSection.style.display = 'none';
        authSection.style.display = 'block';
    });

    // Simulate login actions via Email
    emailForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (emailInput.value.trim() !== '') {
            const originalText = btnEmail.innerHTML;
            btnEmail.innerHTML = 'Enviando...';
            btnEmail.style.opacity = '0.7';
            setTimeout(() => {
                btnEmail.innerHTML = originalText;
                btnEmail.style.opacity = '1';
                showVerification('Email');
            }, 800);
        }
    });

    // Simulate login actions via external providers
    btnGoogle.addEventListener('click', () => {
        showProviderEmail('Google');
    });

    btnApple.addEventListener('click', () => {
        showProviderEmail('Apple');
    });

    // Provider Form Submit
    providerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (providerEmailInput.value.trim() !== '') {
            const originalText = btnProviderSubmit.innerHTML;
            btnProviderSubmit.innerHTML = 'Verificando...';
            btnProviderSubmit.style.opacity = '0.7';
            setTimeout(() => {
                btnProviderSubmit.innerHTML = originalText;
                btnProviderSubmit.style.opacity = '1';
                showVerification('Provider');
            }, 800);
        }
    });

    // Go back configuration
    btnBack.addEventListener('click', () => {
        verificationSection.style.display = 'none';
        authSection.style.display = 'block';
        // Clear inputs on back
        codeBoxes.forEach(box => box.value = '');
    });

    // Final Verification click
    btnVerify.addEventListener('click', () => {
        // Collect code
        const code = Array.from(codeBoxes).map(b => b.value).join('');
        if(code.length === 5) {
            btnVerify.innerText = 'Verificando...';
            setTimeout(() => {
                alert('¡Código validado exitosamente!');
                // Redirect user to the real ChatGen page that the user provided
                window.location.href = 'chatgen_app/index.html';
            }, 1000);
        } else {
            alert('Por favor ingresa los 5 dígitos.');
        }
    });

});

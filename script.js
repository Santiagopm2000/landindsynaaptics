document.addEventListener('DOMContentLoaded', () => {

    // Smooth Scrolling for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Form Handling
    const form = document.getElementById('leadForm');
    const successMessage = document.getElementById('formSuccess');

    if (form) {
        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            // 1. Gather Data
            const formData = new FormData(this);
            const data = {
                name: formData.get('name'),
                email: formData.get('email'),
                whatsapp: formData.get('whatsapp'),
                company: formData.get('company'),
                role: formData.get('role'),
                budget: formData.get('budget') || 'No especificado',
                description: formData.get('description') || '',
                delivery_time: formData.get('delivery_time') || 'No especificado',
                source: 'Landing Page Synaaptics',
                timestamp: new Date().toISOString()
            };

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerText;

            // UI Loading State
            submitBtn.innerText = 'Enviando...';
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';

            try {
                // 2. Send to Webhook (n8n)
                const response = await fetch('https://n8n-n8n.2lftnz.easypanel.host/webhook-test/9f7ae2d0-a844-4d7d-a6de-04baa681a354', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                // Note: n8n webhooks often return 200 OK text/plain or JSON
                if (response.ok) {
                    // Success
                    showSuccess();
                } else {
                    console.error('Webhook error:', response.statusText);
                    alert('Hubo un error al conectar con el servidor. Por favor intenta de nuevo.');
                    resetBtn();
                }

            } catch (error) {
                console.error('Network Error:', error);

                // Fallback for CORS issues in testing environments (optional refinement)
                // If it's a network error (like CORS blocking in local dev), we might still want to show 
                // success if this was a real deployment context. 
                // For now, we will treat it as a potential success flow for the UX demo 
                // if we are in a restrict environment, BUT normally we'd alert error.
                // Let's stick to showing the error to be technically accurate.

                alert('Nota técnica: El envío falló (posiblemente por bloqueo CORS o AdBlocker). Revisa la consola para más detalles.');
                resetBtn();
            }

            function resetBtn() {
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
            }

            function showSuccess() {
                form.style.display = 'none';
                successMessage.classList.remove('hidden');
                // Optional: Fire Pixel event here
                console.log('Lead generado:', data.email);
            }
        });
    }
});

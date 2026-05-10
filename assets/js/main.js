/* ============================================================
   SKILLSFUTURE — SHARED / INDEX JS
   Used by: index.html
   ============================================================ */

AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true });

function switchTrack(track, el) {
    document.querySelectorAll('.track-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.track-content').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('track-' + track).classList.add('active');
}

document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const t = document.querySelector(a.getAttribute('href'));
        if (t) { e.preventDefault(); window.scrollTo({ top: t.offsetTop - 80, behavior: 'smooth' }); }
    });
});

// Contact Form AJAX
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button');
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Sending...';

        const formData = new FormData(contactForm);
        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            });
            if (response.ok) {
                btn.innerHTML = '<i class="bi bi-check-all"></i> Sent Successfully!';
                btn.style.background = 'var(--green)';
                contactForm.reset();
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                }, 5000);
            } else {
                throw new Error();
            }
        } catch (err) {
            btn.innerHTML = '<i class="bi bi-exclamation-circle"></i> Failed to send';
            btn.style.background = 'var(--red)';
            setTimeout(() => {
                btn.disabled = false;
                btn.innerHTML = originalText;
                btn.style.background = '';
            }, 3000);
        }
    });
}

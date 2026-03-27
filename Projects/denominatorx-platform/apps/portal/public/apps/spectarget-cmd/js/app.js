// MaxTarget — App Logic (theme switching, navigation, shared utilities)

(function() {
  // Theme switching
  const html = document.documentElement;

  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      html.setAttribute('data-theme', theme);
      localStorage.setItem('maxtarget-theme', theme);
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Restore saved theme
  const savedTheme = localStorage.getItem('maxtarget-theme');
  if (savedTheme) {
    html.setAttribute('data-theme', savedTheme);
    const btn = document.querySelector(`.theme-btn[data-theme="${savedTheme}"]`);
    if (btn) {
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }
  }

  // Nav active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Update scan time
  const scanEl = document.getElementById('hud-scan');
  if (scanEl) {
    const updateScan = () => {
      const now = new Date();
      scanEl.textContent = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    updateScan();
    setInterval(updateScan, 1000);
  }
})();

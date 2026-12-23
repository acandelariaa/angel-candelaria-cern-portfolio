{
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  // Theme: opens dark, remembers the visitor's choice
  const label = () => $('mode').setAttribute('aria-label', `Switch to ${root.dataset.mode === 'light' ? 'dark' : 'light'} theme`);
  $('mode').addEventListener('click', () => {
    root.dataset.mode = root.dataset.mode === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('mode', root.dataset.mode); } catch (e) {}
    label();
  });
  label();

  // Charts and certificates open larger
  document.querySelectorAll('.zoom').forEach(b => {
    const img = b.querySelector('img');
    b.setAttribute('aria-label', 'Enlarge: ' + img.alt);
    b.addEventListener('click', () => { $('dlg-i').src = img.src; $('dlg-i').alt = img.alt; $('dlg').showModal(); });
  });
  $('dlg-x').addEventListener('click', () => $('dlg').close());
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });
}

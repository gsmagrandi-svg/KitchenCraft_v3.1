var hoverLabel = document.getElementById('flag-hover-label');
document.querySelectorAll('.flag-hotspot[data-lang-btn]').forEach(function (btn) {
  var code = btn.getAttribute('data-lang-btn');
  function showLabel() {
    if (!hoverLabel) return;
    hoverLabel.textContent = t0.flagLabel[code];
    hoverLabel.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr');
    hoverLabel.classList.add('is-visible');
  }
  function hideLabel() {
    if (!hoverLabel) return;
    hoverLabel.classList.remove('is-visible');
  }
  btn.addEventListener('mouseenter', showLabel);
  btn.addEventListener('mouseleave', hideLabel);
  btn.addEventListener('focus', showLabel);
  btn.addEventListener('blur', hideLabel);
  btn.addEventListener('click', function () {
    window.KCStorage.set('kc_lang', code);
    window.location.href = './index.html?lang=' + code;
  });
});
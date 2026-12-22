const toggle=document.querySelector('#theme');
function theme(mode){document.documentElement.dataset.theme=mode;toggle.textContent=mode==='dark'?'☼':'☾';toggle.setAttribute('aria-label',`Switch to ${mode==='dark'?'light':'dark'} mode`);try{localStorage.setItem('viva-atlas-theme',mode)}catch{}}
try{theme(localStorage.getItem('viva-atlas-theme')||'dark')}catch{theme('dark')}
toggle.onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');

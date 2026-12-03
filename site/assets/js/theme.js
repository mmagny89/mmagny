// Thème clair / sombre mémorisé, année du pied de page.
const root=document.documentElement;
const mode=()=>root.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
const boutons=document.querySelectorAll('[data-theme-toggle]');
const etat=()=>boutons.forEach(b=>b.setAttribute('aria-pressed',mode()==='dark'));
etat();
boutons.forEach(b=>b.addEventListener('click',()=>{
    const next=mode()==='dark'?'light':'dark';
    root.dataset.theme=next;
    try{localStorage.setItem('theme',next)}catch(e){}
    etat();
}));
const y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();

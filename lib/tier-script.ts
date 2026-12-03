/**
 * Script exécuté dans <head> avant le premier affichage (pas de saut visuel) :
 * 1. fixe data-tier sur <html> (c = complète, l = légère, t = texte), conception 6.4 ;
 * 2. décide de l'ouverture « anomalie isolée » (data-opening = full | short), conception 5.1 :
 *    accueil ou page de facette, première visite de la session, sans ancre, ni niveau texte ni mouvement réduit.
 * Gardé court et sans dépendance.
 */
export const TIER_SCRIPT = `(function(){try{var d=document.documentElement,s=null,t='c',w=window,rm=w.matchMedia('(prefers-reduced-motion: reduce)').matches;try{s=localStorage.getItem('tier')}catch(e){}
if(s==='c'||s==='l'||s==='t'){t=s}else{s=null;var n=navigator,c=n.connection||{},m=n.deviceMemory,h=n.hardwareConcurrency,e=c.effectiveType;
if(c.saveData||e==='slow-2g'||e==='2g'){t='t'}
else if(typeof WebGL2RenderingContext==='undefined'||(m&&m<=2)||(h&&h<=2)||e==='3g'||rm||(innerWidth<768&&!(m>=4))){t='l'}}
d.dataset.tier=t;d.dataset.tierSource=s?'user':'auto';
var p=location.pathname.replace(/\\/+$/,'')||'/',o=null;try{o=sessionStorage.getItem('opening')}catch(e){}
if(!o&&!location.hash&&t!=='t'&&!rm&&!navigator.webdriver&&(p==='/'||/^(\\/en)?(\\/(voir|view)\\/[a-z-]+)?$/.test(p))){d.dataset.opening=t==='c'?'full':'short'}}catch(e){}})();`;

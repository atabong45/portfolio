/**
 * Script exécuté dans <head> avant le premier affichage : fixe data-tier sur <html> (c = complète, l = légère, t = texte).
 * Règles : conception, section 6.4. Gardé volontairement court (< 1 Ko) et sans dépendance.
 */
export const TIER_SCRIPT = `(function(){try{var d=document.documentElement,s=null,t='c';try{s=localStorage.getItem('tier')}catch(e){}
if(s==='c'||s==='l'||s==='t'){t=s}else{s=null;var n=navigator,c=n.connection||{},m=n.deviceMemory,h=n.hardwareConcurrency,e=c.effectiveType;
if(c.saveData||e==='slow-2g'||e==='2g'){t='t'}
else if(typeof WebGL2RenderingContext==='undefined'||(m&&m<=2)||(h&&h<=2)||e==='3g'||matchMedia('(prefers-reduced-motion: reduce)').matches||(innerWidth<768&&!(m>=4))){t='l'}}
d.dataset.tier=t;d.dataset.tierSource=s?'user':'auto'}catch(e){}})();`;

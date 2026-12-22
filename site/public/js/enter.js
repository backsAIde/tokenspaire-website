// Before the first paint (plain, not deferred): the hero's entrance waits for motion.js, the moment guard waits
// for the moment loader. Both fall back by themselves if a script is late. A file, so the CSP needs no inline script.
document.documentElement.classList.add('m-enter', 'mo-js');
setTimeout(function () { document.documentElement.classList.add('m-enter-done'); }, 700);
setTimeout(function () { document.documentElement.classList.add('mo-safe'); }, 2500);

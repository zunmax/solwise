/** Where the visitor's theme choice is kept in this browser. */
export const THEME_STORAGE_KEY = "solwise:theme";
/** `storage` events reach only other tabs, so a change in this tab announces itself with this event. */
export const THEME_CHANGE_EVENT = "solwise:theme-change";

/**
 * Runs in the page head before the first paint, so a page never flashes the other theme. It sets `data-theme` on
 * <html> to "light" or "dark" from the saved choice, or the device's setting when there is none, and sets it again
 * whenever the choice or the device's setting changes. Every dark style keys off this attribute. */
export const THEME_SCRIPT = `(function(){var k=${JSON.stringify(THEME_STORAGE_KEY)},m=matchMedia("(prefers-color-scheme: dark)");function a(){var c=null;try{c=localStorage.getItem(k)}catch(e){}document.documentElement.dataset.theme=c==="dark"||(c!=="light"&&m.matches)?"dark":"light"}a();m.addEventListener("change",a);addEventListener(${JSON.stringify(THEME_CHANGE_EVENT)},a);addEventListener("storage",function(e){if(e.key===k)a()})})()`;

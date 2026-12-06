'use strict';

const config = require( './config/menu.json' );
const msg = ( key ) => mw.msg( 'icc-' + key );
const el = ( tag, cls, label ) => {
	const node = document.createElement( tag );
	if ( cls ) { node.className = 'icc-' + cls; }
	if ( label ) { node.textContent = label; }
	return node;
};
function link( url, label, target ) {
	const a = el( 'a', '', label );
	a.href = url;
	if ( target === '_blank' ) {
		a.target = target;
		a.rel = 'noopener noreferrer';
	}
	return a;
}
function logo( data ) {
	const img = el( 'img' );
	img.src = mw.config.get( 'wgExtensionAssetsPath' ) + '/CaroYCuervoTheme/assets/' + data.image;
	img.alt = data.alt;
	return img;
}
function button( label ) {
	const btn = el( 'button', '', label );
	btn.type = 'button';
	return btn;
}
function menu( items, home, mobile ) {
	const list = el( 'ul' );
	for ( const item of items ) {
		const li = el( 'li' );
		const url = item.path === '@wiki' ? home : new URL( item.path, config.portal ).href;
		const a = link( url, item.label, item.target );
		li.append( a );
		if ( item.children ) {
			const toggle = button( '▾' );
			toggle.setAttribute( 'aria-label', item.label );
			const sub = menu( item.children, home, mobile );
			const open = ( value ) => {
				sub.hidden = !value;
				toggle.setAttribute( 'aria-expanded', String( value ) );
			};
			open( false );
			toggle.onclick = () => open( sub.hidden );
			li.onpointerenter = ( e ) => { if ( !mobile.matches && e.pointerType === 'mouse' ) { open( true ); } };
			li.onpointerleave = () => { if ( !li.contains( document.activeElement ) ) { open( false ); } };
			a.onfocus = () => { if ( !mobile.matches ) { open( true ); } };
			li.addEventListener( 'focusout', ( e ) => { if ( !li.contains( e.relatedTarget ) ) { open( false ); } } );
			li.addEventListener( 'keydown', ( e ) => {
				if ( e.key === 'Escape' && !sub.hidden ) {
					e.stopPropagation();
					open( false );
					toggle.focus();
				}
			} );
			li.append( toggle, sub );
		}
		list.append( li );
	}
	return list;
}
function accessibility() {
	const panel = el( 'aside', 'access' );
	const contrast = button( msg( 'contrast' ) );
	const smaller = button( 'A−' );
	const larger = button( 'A+' );
	smaller.setAttribute( 'aria-label', msg( 'smaller' ) );
	larger.setAttribute( 'aria-label', msg( 'larger' ) );
	let prefs = {};
	try { prefs = JSON.parse( localStorage.getItem( 'icc-display' ) ) || {}; } catch ( e ) {}
	const apply = () => {
		document.documentElement.classList.toggle( 'icc-contrast', prefs.contrast === true );
		contrast.setAttribute( 'aria-pressed', String( prefs.contrast === true ) );
		const size = Math.min( 150, Math.max( 85, Number( prefs.size ) || 100 ) );
		prefs.size = size;
		document.documentElement.style.setProperty( '--icc-size', size + '%' );
		document.documentElement.classList.toggle( 'icc-resized', size !== 100 );
		try { localStorage.setItem( 'icc-display', JSON.stringify( prefs ) ); } catch ( e ) {}
	};
	contrast.onclick = () => { prefs.contrast = !prefs.contrast; apply(); };
	smaller.onclick = () => { prefs.size -= 5; apply(); };
	larger.onclick = () => { prefs.size += 5; apply(); };
	apply();
	panel.append( contrast, smaller, larger );
	document.body.append( panel );
}
function init() {
	const header = document.querySelector( '.vector-header' );
	const original = header && header.querySelector( 'a.mw-logo' );
	const main = document.querySelector( '#content' );
	if ( !original || !main || document.querySelector( '.icc-gov' ) ) { return; }
	const gov = el( 'div', 'gov' );
	const g = config.government;
	const brand = link( g.url, '', '_blank' );
	brand.append( logo( g ) );
	const skip = link( '#content', msg( 'skip' ) );
	skip.className = 'icc-skip';
	main.tabIndex = -1;
	gov.append( skip, brand, link( g.url, g.label, '_blank' ) );
	const home = original.href;
	const logos = el( 'div', 'logos' );
	for ( const data of config.logos ) {
		const a = link( config.logoDestination === '@wiki' ? home : config.logoDestination );
		a.append( logo( data ) );
		logos.append( a );
	}
	original.replaceWith( logos );
	const mobile = matchMedia( '(max-width: 991px)' );
	const nav = el( 'nav', 'nav' );
	nav.setAttribute( 'aria-label', msg( 'nav' ) );
	const toggle = button( '☰  ' + msg( 'menu' ) );
	const list = menu( config.items, home, mobile );
	list.id = 'icc-main-menu';
	toggle.setAttribute( 'aria-controls', list.id );
	const expand = ( value ) => {
		list.hidden = !value;
		toggle.setAttribute( 'aria-expanded', String( value ) );
	};
	toggle.onclick = () => expand( list.hidden );
	const resize = () => { toggle.hidden = !mobile.matches; expand( !mobile.matches ); };
	mobile.addEventListener( 'change', resize );
	resize();
	nav.append( toggle, list );
	const wrapper = header.closest( '.vector-header-container' ) || header;
	wrapper.before( gov );
	wrapper.after( nav );
	header.classList.add( 'icc-header' );
	const input = header.querySelector( 'input[name="search"]' );
	if ( input ) { input.placeholder = msg( 'search' ); }
	accessibility();
}
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init, { once: true } );
} else { init(); }

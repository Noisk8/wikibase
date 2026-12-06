( function () {
	'use strict';
	if ( document.querySelector( '.icc-tools-header' ) ) {
		return;
	}
	const script = document.currentScript;
	const assetBase = script && script.src ? new URL( '.', script.src ).href : '';
	const style = document.createElement( 'link' );
	style.rel = 'stylesheet';
	style.href = assetBase + 'icc-tools-header.css';
	document.head.appendChild( style );

	const host = window.location.hostname || 'localhost';
	const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
	const wiki = protocol + '//' + host + ':8080';
	const query = protocol + '//' + host + ':8834';
	const navItems = [
		[ 'Wikibase', wiki + '/' ],
		[ 'Consultas SPARQL', query + '/' ],
		[ 'QuickStatements', wiki + '/tools/quickstatements/' ],
		[ 'Crear elemento', wiki + '/wiki/Special:NewItem' ],
		[ 'Crear propiedad', wiki + '/wiki/Special:NewProperty' ]
	];
	const el = ( tag, cls, text ) => {
		const node = document.createElement( tag );
		if ( cls ) { node.className = cls; }
		if ( text ) { node.textContent = text; }
		return node;
	};
	const link = ( href, text ) => {
		const node = el( 'a', '', text );
		node.href = href;
		return node;
	};
	const header = el( 'header', 'icc-tools-header' );
	const gov = el( 'div', 'icc-tools-gov' );
	const govLink = link( 'https://www.gov.co/', 'Ir a Gov.co' );
	govLink.setAttribute( 'aria-label', 'Gobierno de Colombia, Gov.co' );
	const govLogo = el( 'img' );
	govLogo.src = assetBase + 'gov-co.png';
	govLogo.alt = 'Gobierno de Colombia';
	govLink.prepend( govLogo );
	gov.append( govLink );

	const brand = el( 'div', 'icc-tools-brand' );
	const brandLink = link( 'https://www.caroycuervo.gov.co/', 'Instituto Caro y Cuervo' );
	brandLink.className = 'icc-tools-logo';
	const iccLogo = el( 'img' );
	iccLogo.src = assetBase + 'icc.png';
	iccLogo.alt = 'Instituto Caro y Cuervo';
	brandLink.prepend( iccLogo );
	const title = el( 'div', 'icc-tools-title', 'Wikibase WMCO' );
	const subtitle = el( 'div', 'icc-tools-subtitle', 'Instituto Caro y Cuervo' );
	const titleGroup = el( 'div', 'icc-tools-title-group' );
	titleGroup.append( title, subtitle );
	brand.append( brandLink, titleGroup );

	const nav = el( 'nav', 'icc-tools-nav' );
	nav.setAttribute( 'aria-label', 'Navegación de Wikibase WMCO' );
	const list = el( 'ul', 'icc-tools-menu' );
	for ( const [ label, href ] of navItems ) {
		const item = el( 'li' );
		item.append( link( href, label ) );
		list.append( item );
	}
	const search = el( 'li', 'icc-tools-search' );
	search.append( link( wiki + '/wiki/Special:Search', 'Buscar en Wikibase' ) );
	list.append( search );
	nav.append( list );
	header.append( gov, brand, nav );
	const insert = () => {
		if ( !document.body || document.querySelector( '.icc-tools-header' ) ) { return; }
		document.body.prepend( header );
	};
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', insert, { once: true } );
	} else {
		insert();
	}
}() );

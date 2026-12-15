/* 
 * Author: Steven
 * Purpose: Creating Buildings 
 */
create table if not exists buildings (
	id text primary key, --'bldg-cs', never changes
	code text,
	name	text not null,
	kind	text not null check (kind in
			('academic','service','housing','atheletics','landmark','parking','poi')),
	poi_type	text check (poi_type in
				('dining','restroom','transit','bike','ev','atm','grocery','pharmacy',
                   'health','bank','fuel','shopping','library','post','park','fitness','other')),
	host_id	text refrences buildings(id), -- a place inside another building
	pixel_x	numeric,			--position on the campuus map image
	pixel_y	numeric,
	lat	double precision,		--GPS, for off campus pkaces
	lng	double precision,
	source	text not null,			--where them data came from
	source_ref	text,
	verified	boolean not null deafult false,
	notes	text
);

/* 
 * Purpose: Possibly do the floors here or have it in its own?
 */

create	index buildings_code_idx on buildings (code); --room search looks up by code

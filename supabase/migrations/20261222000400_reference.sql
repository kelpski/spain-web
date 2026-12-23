insert into public.sites (id, name, country, reference_prefix, is_live) values
  ('spain', 'Buy Property in Spain', 'Spain', 'ES', true),
  ('italy', 'Buy Property in Italy', 'Italy', 'IT', false);
insert into public.site_domains (host, site_id, is_primary) values
  ('buypropertyinspain.eu', 'spain', true), ('www.buypropertyinspain.eu', 'spain', false);

insert into public.site_settings (site_id, key, value, is_public) values
  ('spain', 'contact', '{"email":"info@buypropertyinspain.eu","phone":"+371 2827 2328","whatsapp":"+371 2827 2328","person_name":"","person_role":"","person_bio":"","person_photo":null}', true),
  ('spain', 'social', '{"accounts":[{"label":"Property in Mallorca","url":"https://www.instagram.com/propertyinmallorca/"},{"label":"Property in Barcelona","url":"https://www.instagram.com/propertyinbarcelona/"}]}', true),
  ('spain', 'company', '{"legal_name":"","registration":"","vat":"","address":""}', true),
  ('spain', 'navigation', '{"header":[{"label":"Properties","href":"/properties/"},{"label":"Areas","href":"/areas/"},{"label":"How it works","href":"/how-it-works/"},{"label":"Guides","href":"/blog/"},{"label":"About","href":"/about-us/"},{"label":"Contact","href":"/contact-us/"}],"sister_url":"","sister_label":"Buy Property in Italy"}', true),
  ('spain', 'sharing', '{"title":"Buy Property in Spain","description":"Homes in Mallorca chosen with trusted local agencies, and one person to guide you from first question to viewing.","image":null}', true),
  ('spain', 'notifications', '{"notify_email":"","from_email":"","reply_to":""}', false),
  ('spain', 'retention', '{"enquiry_months":""}', false),
  ('spain', 'analytics', '{"dashboard_url":""}', false),
  ('italy', 'contact', '{}', true), ('italy', 'notifications', '{}', false), ('italy', 'retention', '{}', false), ('italy', 'analytics', '{}', false);

insert into public.features (slug, name, is_filter, sort) values
  ('pool','Swimming pool',true,1),('sea-view','Sea view',true,2),('terrace','Terrace',true,3),('parking','Parking',true,4),('lift','Lift',true,5),
  ('balcony','Balcony',false,6),('air-conditioning','Air conditioning',false,7),('heating','Heating',false,8),('private-garden','Private garden',false,9),
  ('shared-garden','Shared garden',false,10),('storage','Storage room',false,11),('garage','Garage',false,12),('outdoor-kitchen','Outdoor kitchen',false,13),
  ('fireplace','Fireplace',false,14),('gated','Gated community',false,15);

insert into public.lifestyles (site_id, slug, name, description, sort) values
  ('spain','by-the-sea','By the sea','Beachfront homes, coastal apartments and properties with sea views.',1),
  ('spain','in-the-city','In the city','Urban apartments, penthouses and centrally located homes.',2),
  ('spain','in-the-countryside','In the countryside','Traditional fincas, rural retreats and spacious country properties.',3),
  ('spain','new-developments','New developments','Contemporary developments and newly built properties.',4);

insert into public.regions (site_id, slug, name, lat, lng, sort) values
  ('spain','mallorca','Mallorca',39.62,2.98,1),('spain','barcelona','Barcelona',41.39,2.17,2),('spain','madrid','Madrid',40.42,-3.70,3);
insert into public.areas (site_id, region_id, slug, name, lat, lng, sort)
  select 'spain', r.id, a.slug, a.name, a.lat, a.lng, a.sort from public.regions r,
  (values ('palma','Palma',39.571,2.650,1),('son-vida','Son Vida',39.593,2.596,2),('illetas','Illetas',39.536,2.588,3),('portals-nous','Portals Nous',39.533,2.568,4),
          ('santa-ponsa','Santa Ponsa',39.508,2.478,5),('port-dandratx','Port d''Andratx',39.544,2.386,6),('soller','Sóller',39.767,2.715,7),('pollenca','Pollença',39.877,3.016,8)) a(slug,name,lat,lng,sort)
  where r.slug = 'mallorca';
insert into public.guide_categories (site_id, slug, name, sort) values
  ('spain','buying','Buying process',1),('spain','areas','Choosing an area',2),('spain','costs-tax','Costs and tax',3);

-- Legacy URL inventory (sitemap.xml, 89 URLs, read 22 December 2026). Old foreign-language URLs (/ru/ /fr/ /zh/ /ar/ /sv/ /sr/ /tr/)
-- use the same slugs; the application maps them to /en/ first and then applies these rules, so visitors take a single hop.
insert into public.redirects (site_id, source, target, status_code, match, note)
select 'spain', s, t, case when t is null then 410 else 301 end, m, n from (values
  ('/en/home/','/en/','exact','Old homepage'),
  ('/en/sell-my-property/','/en/sell/','exact','Renamed'),
  ('/en/greece/',null,'prefix','Greece removed'),
  ('/en/portugal/',null,'prefix','Portugal removed'),
  ('/en/mallorca/apartment-in-riga/',null,'exact','Riga removed'),
  ('/en/mallorca/wonderful-apartment-in-riga/',null,'exact','Riga removed'),
  ('/en/mallorca/son-vida-property-in-mallorca/','/en/mallorca/son-vida/','exact','Old listing'),
  ('/en/mallorca/puerto-portals-property-in-mallorca/','/en/mallorca/portals-nous/','exact','Old listing'),
  ('/en/mallorca/santa-ponsa-2/','/en/mallorca/santa-ponsa/','exact','Old listing'),
  ('/en/mallorca/illetes-property/','/en/mallorca/illetas/','exact','Old listing'),
  ('/en/mallorca/illetas-2/','/en/mallorca/illetas/','exact','Old listing'),
  ('/en/mallorca/modern-apartment-in-illetas/','/en/mallorca/illetas/','exact','Old listing'),
  ('/en/mallorca/cas-catalana/','/en/mallorca/illetas/','exact','Old listing'),
  ('/en/mallorca/cas-catalailletas/','/en/mallorca/illetas/','exact','Old listing'),
  ('/en/mallorca/palma-de-mallorca/','/en/mallorca/palma/','exact','Old listing'),
  ('/en/mallorca/paseo-maritimo-property/','/en/mallorca/palma/','exact','Old listing'),
  ('/en/mallorca/bonanovagenova/','/en/mallorca/palma/','exact','Old listing'),
  ('/en/mallorca/apartment-in-ciudad-jardin/','/en/mallorca/palma/','exact','Old listing'),
  ('/en/mallorca/sea-view-apartment-in-ciudad-jardin/','/en/mallorca/palma/','exact','Old listing'),
  ('/en/mallorca/son-roqueta-mallorca/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/buy-a-house-in-puig-de-ros-mallorca/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/cala-pi-villa/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/calvia-sol-de-mallorca/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/calvia/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/marratxi/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/palmanova-1/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/son-veri-nou-apartment/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/south-west-mallorca/','/en/mallorca/','exact','Old listing'),
  ('/en/mallorca/villa-in-cala-vinyes/','/en/mallorca/','exact','Old listing'),
  ('/en/barcelona/castelldefels/','/en/barcelona/','exact','Old Barcelona listing'),
  ('/en/barcelona/ciudad-diagonal/','/en/barcelona/','exact','Old Barcelona listing'),
  ('/en/barcelona/empuria-brava/','/en/barcelona/','exact','Old Barcelona listing'),
  ('/en/barcelona/les-corts/','/en/barcelona/','exact','Old Barcelona listing'),
  ('/en/barcelona/pedralbes/','/en/barcelona/','exact','Old Barcelona listing'),
  ('/en/barcelona/marbella/','/en/properties/','exact','Old Marbella listing'),
  ('/en/barcelona/east-of-marbella/','/en/properties/','exact','Old Marbella listing'),
  ('/en/barcelona/la-alqueria/','/en/properties/','exact','Old Marbella listing'),
  ('/en/barcelona/new-golden-mile/','/en/properties/','exact','Old Marbella listing'),
  ('/en/barcelona/nueva-andalucia/','/en/properties/','exact','Old Marbella listing'),
  ('/en/barcelona/riviera-de-la-quinta/','/en/properties/','exact','Old Marbella listing'),
  ('/en/barcelona/3-bedroom-apartment-with-large-solarium-in-san-miguel-de-salinas/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/3-bedroom-apartments-with-private-garden-in-los-balcones-torrevieja/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/3-bedroom-apartments-with-private-solarium-in-los-balcones-torrevieja/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/3-bedroom-ground-floor-apartment-in-san-miguel-de-salinas/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/apartment-with-private-solarium-in-vistabella-golf/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/apartments-with-private-solarium-in-los-balcones-torrevieja/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/ground-floor-apartment-in-los-balcones-torrevieja/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/key-ready-luxury-3-bedroom-villa-in-lomas-de-cabo-roig/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/luxury-villa-500-meters-from-the-beach-in-campoamor/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/luxury-villa-benissa-fanadix/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/modern-4-bedroom-villa-in-villamartin/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/modern-townhouse-in-villamartin/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/private-villa-with-pool-and-basement-in-los-balcones-torrevieja/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/townhouse-with-3-bedrooms-in-villamartin/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/barcelona/villa-with-private-pool-in-la-finca-golf/','/en/properties/','exact','Old Costa Blanca listing'),
  ('/en/blog/buy-a-property-to-qualify-for-the-golden-visa/','/en/blog/','exact','Golden Visa content retired'),
  ('/en/blog/emi-electronic-money-institution-for-acquisition-in-european-union-lithuania/','/en/blog/','exact','Unrelated'),
  ('/en/blog/golf-courses-in-mallorca/','/en/blog/','exact','Not rewritten'),
  ('/en/blog/how-to-make-an-overseas-move-to-spain/','/en/blog/','exact','Not rewritten'),
  ('/en/blog/move-to-spain-and-portugal/','/en/blog/','exact','Not rewritten'),
  ('/en/blog/places-to-visit-when-you-buy-property-in-barcelona/','/en/barcelona/','exact','Not rewritten'),
  ('/en/blog/real-estate-taxation-direct-taxes/','/en/blog/','exact','Point at the tax guide once it is reviewed and published'),
  ('/en/blog/real-estate-taxation-in-spain-indirect-taxes/','/en/blog/','exact','Point at the tax guide once it is reviewed and published'),
  ('/en/blog/real-estate-taxation-in-spain-other-applicable-taxes/','/en/blog/','exact','Point at the tax guide once it is reviewed and published'),
  ('/en/blog/real-estate-taxation-in-spain-other-legal-advantages/','/en/blog/','exact','Point at the tax guide once it is reviewed and published'),
  ('/en/blog/spanish-real-estate/','/en/blog/','exact','Not rewritten')
) v(s, t, m, n);
insert into public.redirects (site_id, source, target, status_code, note) values
  ('spain','/ig/mallorca/','/en/mallorca/?utm_source=instagram&utm_medium=social&utm_campaign=propertyinmallorca',302,'Link for the @propertyinmallorca bio'),
  ('spain','/ig/barcelona/','/en/barcelona/?utm_source=instagram&utm_medium=social&utm_campaign=propertyinbarcelona',302,'Link for the @propertyinbarcelona bio');

-- The Spanish website gets everything the Italian one has: the map, the same menu, four languages and the details of a country home.
-- Additive: no column or row is removed, and what staff have written stays.

-- Land, outbuildings and practical details suit a finca as well as a farmhouse.
alter table public.properties drop constraint properties_italian_details;
comment on column public.properties.land_area is 'Always square metres. The websites show larger plots, and accept land in the search, in hectares.';
update public.features set site_ids = array_append(site_ids, 'spain')
  where slug in ('wine-cellar','exposed-beams','guest-house','countryside-view','stables') and not 'spain' = any(site_ids);

-- ───────────── Places on the map ─────────────
comment on column public.regions.istat_code is 'Official code of the region. Italy: ISTAT region. Spain: INE province; the Balearics are Mallorca 07, Menorca 71 and Ibiza 72.';
comment on column public.areas.municipality_codes is 'Which pieces of the map make up the area. Spain: INE municipalities, with the neighbourhoods of Barcelona and the districts of Madrid added.';
update public.regions r set istat_code = v.code from (values ('mallorca','07'),('barcelona','08'),('madrid','28')) v(slug, code) where r.site_id = 'spain' and r.slug = v.slug and r.istat_code is null;
insert into public.regions (site_id, slug, name, istat_code, lat, lng, sort) values
  ('spain','a-coruna','A Coruña','15',43.16,-8.48,4),
  ('spain','alava','Álava','01',42.84,-2.76,5),
  ('spain','albacete','Albacete','02',38.72,-1.89,6),
  ('spain','alicante','Alicante','03',38.36,-0.44,7),
  ('spain','almeria','Almería','04',37.30,-2.39,8),
  ('spain','asturias','Asturias','33',43.27,-5.84,9),
  ('spain','avila','Ávila','05',40.63,-4.95,10),
  ('spain','badajoz','Badajoz','06',38.70,-5.98,11),
  ('spain','biscay','Biscay','48',43.24,-2.93,12),
  ('spain','burgos','Burgos','09',42.33,-3.59,13),
  ('spain','caceres','Cáceres','10',39.76,-6.24,14),
  ('spain','cadiz','Cádiz','11',36.53,-5.76,15),
  ('spain','cantabria','Cantabria','39',43.14,-3.99,16),
  ('spain','castellon','Castellón','12',40.25,-0.16,17),
  ('spain','ciudad-real','Ciudad Real','13',38.96,-3.84,18),
  ('spain','cordoba','Córdoba','14',37.96,-4.79,19),
  ('spain','cuenca','Cuenca','16',39.94,-2.15,20),
  ('spain','gipuzkoa','Gipuzkoa','20',43.16,-2.16,21),
  ('spain','girona','Girona','17',42.07,2.52,22),
  ('spain','granada','Granada','18',37.39,-3.27,23),
  ('spain','guadalajara','Guadalajara','19',40.74,-2.54,24),
  ('spain','huelva','Huelva','21',37.50,-6.82,25),
  ('spain','huesca','Huesca','22',42.13,-0.08,26),
  ('spain','ibiza','Ibiza','72',38.98,1.42,27),
  ('spain','jaen','Jaén','23',37.95,-3.36,28),
  ('spain','la-rioja','La Rioja','26',42.28,-2.41,29),
  ('spain','las-palmas','Las Palmas','35',28.40,-14.16,30),
  ('spain','leon','León','24',42.63,-5.90,31),
  ('spain','lleida','Lleida','25',42.07,1.09,32),
  ('spain','lugo','Lugo','27',43.04,-7.41,33),
  ('spain','malaga','Málaga','29',36.80,-4.68,34),
  ('spain','menorca','Menorca','71',39.94,4.07,35),
  ('spain','murcia','Murcia','30',38.06,-1.52,36),
  ('spain','navarre','Navarre','31',42.61,-1.61,37),
  ('spain','ourense','Ourense','32',42.19,-7.54,38),
  ('spain','palencia','Palencia','34',42.41,-4.46,39),
  ('spain','pontevedra','Pontevedra','36',42.37,-8.40,40),
  ('spain','salamanca','Salamanca','37',40.77,-6.01,41),
  ('spain','segovia','Segovia','40',41.11,-3.96,42),
  ('spain','seville','Seville','41',37.52,-5.60,43),
  ('spain','soria','Soria','42',41.60,-2.66,44),
  ('spain','tarragona','Tarragona','43',41.05,0.91,45),
  ('spain','tenerife','Tenerife','38',28.29,-16.52,46),
  ('spain','teruel','Teruel','44',40.60,-0.76,47),
  ('spain','toledo','Toledo','45',39.78,-4.16,48),
  ('spain','valencia','Valencia','46',39.33,-0.78,49),
  ('spain','valladolid','Valladolid','47',41.70,-4.68,50),
  ('spain','zamora','Zamora','49',41.69,-6.13,51),
  ('spain','zaragoza','Zaragoza','50',41.84,-0.89,52)
on conflict do nothing;
update public.areas a set municipality_codes = string_to_array(v.codes, ' ') from public.regions r, (values
  ('mallorca','palma','07040a'),
  ('mallorca','son-vida','07040b'),
  ('mallorca','illetas','07011a'),
  ('mallorca','portals-nous','07011b'),
  ('mallorca','santa-ponsa','07011d'),
  ('mallorca','port-dandratx','07005'),
  ('mallorca','soller','07061 07025 07018'),
  ('mallorca','pollenca','07042'),
  ('barcelona','eixample','0801905 0801906 0801907 0801908 0801909 0801910'),
  ('barcelona','old-town','0801901 0801902 0801903 0801904'),
  ('barcelona','gracia','0801928 0801929 0801930 0801931 0801932'),
  ('barcelona','sarria-sant-gervasi','0801922 0801923 0801924 0801925 0801926 0801927'),
  ('barcelona','poblenou','0801966 0801967 0801968 0801969 0801971'),
  ('madrid','salamanca','2807904'),
  ('madrid','chamberi','2807907'),
  ('madrid','retiro','2807903'),
  ('madrid','centro','2807901')
) v(region, slug, codes) where r.site_id = 'spain' and r.slug = v.region and a.region_id = r.id and a.slug = v.slug and a.municipality_codes = '{}';

-- ───────────── Languages, menu and sharing ─────────────
update public.sites set published_locales = array['en','es','fr','ru'] where id = 'spain';
-- The new menu, unless staff have already made their own.
update public.site_settings set value = jsonb_set(value, '{header}', '[{"label":"Homes","href":"/properties/"},{"label":"Locations","href":"/areas/"},{"label":"Sell my property","href":"/sell/"},{"label":"About us","href":"/about-us/"},{"label":"Blog","href":"/blog/"},{"label":"Contact us","href":"/contact-us/"}]')
where site_id = 'spain' and key = 'navigation'
  and value -> 'header' = '[{"label":"Properties","href":"/properties/"},{"label":"Areas","href":"/areas/"},{"label":"How it works","href":"/how-it-works/"},{"label":"Guides","href":"/blog/"},{"label":"About","href":"/about-us/"},{"label":"Contact","href":"/contact-us/"}]'::jsonb;
update public.site_settings set value = jsonb_set(value, '{description}', '"Homes for sale in Barcelona, Madrid and Mallorca, found with local agencies and explained by one person from first question to viewing."')
where site_id = 'spain' and key = 'sharing' and value ->> 'description' = 'Homes in Mallorca chosen with trusted local agencies, and one person to guide you from first question to viewing.';

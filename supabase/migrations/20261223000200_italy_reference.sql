-- Italy: starting settings and places. Every region of the country is ready; staff switch on the ones where homes are available.
insert into public.site_settings (site_id, key, value, is_public) values
  ('italy', 'social', '{"accounts":[]}', true),
  ('italy', 'company', '{"legal_name":"","registration":"","vat":"","address":""}', true),
  ('italy', 'navigation', '{"header":[{"label":"Homes","href":"/properties/"},{"label":"Areas","href":"/areas/"},{"label":"How it works","href":"/how-it-works/"},{"label":"Guides","href":"/blog/"}],"sister_url":"","sister_label":"Buy Property in Spain"}', true),
  ('italy', 'sharing', '{"title":"Buy Property in Italy","description":"Homes for sale in Italy, starting in Tuscany, found with local agencies and explained by one person from first question to viewing.","image":null}', true);
update public.site_settings set value = '{"email":"","phone":"","whatsapp":"","person_name":"","person_role":"","person_bio":"","person_photo":null}' where site_id = 'italy' and key = 'contact' and value = '{}';
update public.site_settings set value = '{"notify_email":"","from_email":"","reply_to":""}' where site_id = 'italy' and key = 'notifications' and value = '{}';

insert into public.lifestyles (site_id, slug, name, description, sort) values
  ('italy','open-countryside','In open countryside','Farmhouses and villas with land around them.',1),
  ('italy','hill-towns','In a hill town or village','Houses with neighbours, a square and a bar within walking distance.',2),
  ('italy','in-the-city','In the city','Apartments and town houses where you can live without a car.',3),
  ('italy','near-the-sea','Near the sea','Homes within reach of the beach.',4);
insert into public.guide_categories (site_id, slug, name, sort) values
  ('italy','choosing-an-area','Choosing an area',1),('italy','viewing-homes','Viewing homes',2),('italy','buying-process','Buying process',3),('italy','costs-and-tax','Costs and tax',4);

insert into public.regions (site_id, slug, name, istat_code, lat, lng, sort) values
  ('italy','tuscany','Tuscany','09',43.45,11.15,1),
  ('italy','umbria','Umbria','10',42.95,12.55,2),
  ('italy','marche','Marche','11',43.35,13.15,3),
  ('italy','lazio','Lazio','12',41.95,12.75,4),
  ('italy','liguria','Liguria','07',44.38,8.75,5),
  ('italy','emilia-romagna','Emilia-Romagna','08',44.55,11,6),
  ('italy','piedmont','Piedmont','01',45.05,7.95,7),
  ('italy','aosta-valley','Aosta Valley','02',45.73,7.37,8),
  ('italy','lombardy','Lombardy','03',45.6,9.8,9),
  ('italy','trentino-south-tyrol','Trentino-South Tyrol','04',46.4,11.3,10),
  ('italy','veneto','Veneto','05',45.6,11.85,11),
  ('italy','friuli-venezia-giulia','Friuli Venezia Giulia','06',46.15,13.05,12),
  ('italy','abruzzo','Abruzzo','13',42.2,13.85,13),
  ('italy','molise','Molise','14',41.68,14.6,14),
  ('italy','campania','Campania','15',40.85,14.85,15),
  ('italy','puglia','Puglia','16',40.95,16.7,16),
  ('italy','basilicata','Basilicata','17',40.5,16.05,17),
  ('italy','calabria','Calabria','18',39.1,16.45,18),
  ('italy','sicily','Sicily','19',37.6,14.15,19),
  ('italy','sardinia','Sardinia','20',40.1,9.05,20);

insert into public.areas (site_id, region_id, slug, name, summary, lat, lng, sort, municipality_codes)
  select 'italy', r.id, a.slug, a.name, a.summary, a.lat, a.lng, a.sort, string_to_array(a.codes, ' ') from public.regions r,
  (values
    ('florence','Florence','The city of the Renaissance, and the villa-dotted hills around it.',43.86,11.33,1,'048001 048002 048004 048005 048006 048008 048010 048011 048012 048013 048014 048015 048017 048018 048019 048020 048022 048024 048025 048026 048027 048028 048030 048031 048032 048033 048035 048036 048037 048039 048041 048043 048044 048046 048049 048050 048052 048053'),
    ('chianti','Chianti','Vineyards, oak woods and stone farmhouses between Florence and Siena.',43.5,11.32,2,'048021 048038 048054 052005 052006 052013 052023'),
    ('siena-and-the-crete-senesi','Siena and the Crete Senesi','A brick-built city above bare clay hills.',43.27,11.36,3,'052002 052003 052004 052010 052012 052016 052017 052018 052019 052022 052025 052026 052028 052032 052034'),
    ('val-dorcia','Val d''Orcia','Open wheat hills and small hill towns south of Siena.',43.02,11.62,4,'052007 052021 052024 052030 052037'),
    ('lucca','Lucca','A walled city on the plain, with mountains to the north.',43.98,10.5,5,'046001 046002 046003 046004 046006 046007 046008 046009 046010 046011 046014 046015 046017 046019 046020 046021 046022 046023 046025 046026 046027 046031 046034 046035 046036 046037'),
    ('versilia-and-the-coast','Versilia and the coast','Long sandy beaches below the Apuan Alps, then south to Livorno and Elba.',43.93,10.24,6,'045003 045010 045011 046005 046013 046018 046024 046028 046030 046033 049001 049002 049003 049004 049005 049006 049007 049008 049009 049010 049011 049012 049013 049014 049017 049018 049019 049020 049021'),
    ('pisa-and-the-pisan-hills','Pisa and the Pisan hills','Quiet farming country from the Arno up to Volterra.',43.5,10.72,7,'050001 050002 050003 050004 050005 050006 050008 050009 050010 050011 050012 050014 050015 050016 050019 050020 050021 050022 050023 050024 050025 050026 050027 050028 050029 050030 050031 050032 050033 050034 050035 050036 050037 050038 050039 050040 050041'),
    ('arezzo-and-the-valdichiana','Arezzo and the Valdichiana','Hill towns looking over a broad farming valley.',43.45,11.83,8,'051001 051002 051003 051004 051005 051006 051007 051008 051010 051011 051012 051013 051014 051015 051016 051017 051018 051020 051021 051022 051023 051024 051025 051026 051027 051030 051031 051033 051034 051035 051037 051038 051039 051040 051041 051042 052008 052009 052011 052015 052027 052031 052033 052035 052036'),
    ('maremma','Maremma','Wild coast, wide plains and tufa towns in the south.',42.75,11.2,9,'053001 053002 053003 053004 053005 053006 053007 053008 053009 053010 053011 053012 053013 053014 053015 053016 053017 053018 053019 053020 053021 053022 053023 053024 053025 053026 053027 053028')
  ) a(slug,name,summary,lat,lng,sort,codes)
  where r.site_id = 'italy' and r.slug = 'tuscany';

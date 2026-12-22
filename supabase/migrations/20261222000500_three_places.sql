-- Barcelona, Madrid and Mallorca are the three places the Spanish website is built around, in that order.
update public.regions r set sort = v.sort from (values ('barcelona',1),('madrid',2),('mallorca',3)) v(slug,sort) where r.site_id = 'spain' and r.slug = v.slug;

insert into public.areas (site_id, region_id, slug, name, lat, lng, sort)
  select 'spain', r.id, a.slug, a.name, a.lat, a.lng, a.sort from public.regions r
  join (values ('barcelona','eixample','Eixample',41.392,2.163,11),('barcelona','old-town','Old Town',41.383,2.180,12),('barcelona','gracia','Gràcia',41.404,2.156,13),
               ('barcelona','sarria-sant-gervasi','Sarrià–Sant Gervasi',41.402,2.130,14),('barcelona','poblenou','Poblenou',41.401,2.203,15),
               ('madrid','salamanca','Salamanca',40.429,-3.679,21),('madrid','chamberi','Chamberí',40.435,-3.702,22),('madrid','retiro','Retiro',40.411,-3.676,23),('madrid','centro','Centro',40.415,-3.708,24)
  ) a(region,slug,name,lat,lng,sort) on a.region = r.slug
  where r.site_id = 'spain'
  on conflict do nothing;

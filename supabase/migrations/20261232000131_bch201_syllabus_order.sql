-- BCH 201 map follows the CCMAS outline order; extras come after. Status is not touched.
with m as (select id from public.modules where code = 'BCH 201'),
map(old, new) as (values (10,10),(30,20),(20,30),(50,40),(400,50),(100,60),(110,70),(120,80),(130,90),(140,100),(150,110),(160,120),(170,130),(180,140),(200,150),(210,160),(220,170),(230,180),(240,190),(410,200),(420,210),(430,220),(40,230),(60,240),(70,250),(190,260),(80,270),(90,280),(250,290),(260,300),(270,310),(280,320),(290,330),(300,340),(310,350),(320,360),(330,370),(340,380),(350,390),(390,400),(360,410),(370,420),(380,430),(440,440)),
moved as (select l.id, map.new from public.lessons l join m on m.id = l.module_id join map on map.old = l.position)
update public.lessons l set position = moved.new from moved where moved.id = l.id;

with m as (select id from public.modules where code = 'BCH 201'),
chain as (select l.id, lag(l.id) over (order by l.position) prev from public.lessons l join m on m.id = l.module_id)
update public.lessons l set prerequisite_lesson_id = chain.prev from chain where chain.id = l.id;

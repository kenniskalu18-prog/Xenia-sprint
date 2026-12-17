-- Lettered markers: labeled twin shows A, B, C... beside each label; the recall twin shows the same letters where the labels were.
update public.diagram_cards set labeled = 'dl-' || labeled, unlabeled = 'du-' || labeled where labeled not like 'dl-%';

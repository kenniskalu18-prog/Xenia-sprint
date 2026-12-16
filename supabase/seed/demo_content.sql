-- SAMPLE / DEMO CONTENT ONLY. Not verified CCMAS material. Replace via the Admin Console.
do $$
declare
  c uuid; m uuid; l uuid; q uuid; o uuid; k int; rec jsonb; qq jsonb; oo jsonb; i int; j int;
  data jsonb := $json$[
  {"slug":"anatomy","title":"Anatomy","color":"#D6AD18","desc":"Structure of the human body. Sample content only.","module":"[SAMPLE] Foundations",
   "lessons":[
    {"t":"[SAMPLE] Anatomical position and planes","obj":["Describe the anatomical position","Name the three cardinal planes"],
     "body":"## Anatomical position\nThe body stands erect, facing forward, arms at the sides with palms facing forward.\n\n## Planes\n- **Sagittal** divides left and right.\n- **Coronal (frontal)** divides front and back.\n- **Transverse** divides upper and lower.\n\n> Sample teaching text. Add approved class content here.",
     "qs":[
      {"s":"Which plane divides the body into anterior and posterior parts?","o":["Sagittal","Coronal","Transverse","Oblique"],"a":1,"e":"The coronal (frontal) plane runs vertically and separates front from back."},
      {"s":"Which plane divides the body into superior and inferior parts?","o":["Coronal","Sagittal","Transverse","Median"],"a":2,"e":"The transverse (horizontal) plane separates upper from lower."},
      {"s":"In the anatomical position the palms face:","o":["Backward","Forward","Medially","Upward"],"a":1,"e":"Palms face forward so that the thumbs point laterally."}]},
    {"t":"[SAMPLE] Directional terms","obj":["Use proximal/distal and superficial/deep correctly"],
     "body":"## Directional terms\n- **Proximal / distal**: nearer to / farther from the point of attachment of a limb.\n- **Superficial / deep**: nearer to / farther from the body surface.\n\n> Sample teaching text. Add approved class content here.",
     "qs":[
      {"s":"The elbow is ___ to the wrist.","o":["Distal","Proximal","Lateral","Deep"],"a":1,"e":"The elbow is closer to the trunk than the wrist, so it is proximal."},
      {"s":"The skin is ___ to the muscles beneath it.","o":["Deep","Superficial","Medial","Posterior"],"a":1,"e":"The skin is at the surface, so it is superficial."},
      {"s":"Which term means toward the midline?","o":["Lateral","Medial","Distal","Anterior"],"a":1,"e":"Medial means toward the median plane; lateral means away from it."}]}]},
  {"slug":"physiology","title":"Physiology","color":"#2F6FB2","desc":"How the body works. Sample content only.","module":"[SAMPLE] Cell physiology",
   "lessons":[
    {"t":"[SAMPLE] Cell membrane transport","obj":["Contrast passive and active transport"],
     "body":"## Transport\n**Diffusion** moves solutes down a concentration gradient without energy. **Active transport** moves solutes against a gradient and uses ATP.\n\n> Sample teaching text. Add approved class content here.",
     "qs":[
      {"s":"Which process moves a solute down its concentration gradient without using energy?","o":["Primary active transport","Simple diffusion","Endocytosis","Secondary active transport"],"a":1,"e":"Simple diffusion is passive."},
      {"s":"The Na+/K+ ATPase is an example of:","o":["Facilitated diffusion","Osmosis","Primary active transport","Simple diffusion"],"a":2,"e":"It uses ATP directly to move ions against their gradients."},
      {"s":"Osmosis is the movement of:","o":["Solute only","Water across a semipermeable membrane","ATP","Proteins"],"a":1,"e":"Osmosis is net movement of water across a semipermeable membrane."}]},
    {"t":"[SAMPLE] Body fluid compartments","obj":["Name the major fluid compartments"],
     "body":"## Compartments\nTotal body water is divided into **intracellular fluid (ICF)** and **extracellular fluid (ECF)**. ECF includes interstitial fluid and plasma.\n\n> Sample teaching text. Add approved class content here.",
     "qs":[
      {"s":"Which compartment holds the largest share of total body water?","o":["Plasma","Interstitial fluid","Intracellular fluid","Transcellular fluid"],"a":2,"e":"About two thirds of body water is intracellular."},
      {"s":"Plasma is part of the:","o":["Intracellular fluid","Extracellular fluid","Transcellular only","Cytosol"],"a":1,"e":"Plasma and interstitial fluid make up ECF."},
      {"s":"The main cation of ECF is:","o":["Potassium","Sodium","Magnesium","Calcium"],"a":1,"e":"Sodium is the main extracellular cation; potassium is the main intracellular cation."}]}]},
  {"slug":"biochemistry","title":"Biochemistry","color":"#2E8B57","desc":"The chemistry of life. Sample content only.","module":"[SAMPLE] Biomolecules",
   "lessons":[
    {"t":"[SAMPLE] Amino acids and peptide bonds","obj":["Describe an amino acid","Identify a peptide bond"],
     "body":"## Amino acids\nEach has an amino group, a carboxyl group, a hydrogen and a variable side chain on the alpha carbon. A **peptide bond** joins the carboxyl group of one to the amino group of the next.\n\n> Sample teaching text. Add approved class content here.",
     "qs":[
      {"s":"A peptide bond forms between:","o":["Two amino groups","Carboxyl group and amino group","Two carboxyl groups","Two side chains"],"a":1,"e":"It is a condensation reaction between a carboxyl group and an amino group."},
      {"s":"What is released when a peptide bond forms?","o":["Water","Carbon dioxide","Oxygen","Ammonia"],"a":0,"e":"Formation is a dehydration (condensation) reaction releasing water."},
      {"s":"What varies between different amino acids?","o":["The amino group","The carboxyl group","The side chain (R group)","The peptide bond"],"a":2,"e":"The R group differs and gives each amino acid its properties."}]},
    {"t":"[SAMPLE] Enzymes","obj":["Define an enzyme","State how enzymes affect reactions"],
     "body":"## Enzymes\nEnzymes are biological catalysts, mostly proteins. They lower the **activation energy** and are not consumed in the reaction.\n\n> Sample teaching text. Add approved class content here.",
     "qs":[
      {"s":"Enzymes speed up reactions by:","o":["Raising activation energy","Lowering activation energy","Changing the equilibrium constant","Being consumed"],"a":1,"e":"Catalysts lower activation energy; equilibrium is unchanged."},
      {"s":"Most enzymes are:","o":["Lipids","Proteins","Monosaccharides","Nucleotides"],"a":1,"e":"The majority of enzymes are proteins."},
      {"s":"The region where substrate binds is the:","o":["Allosteric tail","Active site","Cofactor","Product"],"a":1,"e":"Substrate binds at the active site."}]}]}
  ]$json$;
begin
  set local session_replication_role = replica; -- skip guard triggers: seeding runs as the database owner
  k := 0;
  for rec in select * from jsonb_array_elements(data) loop
    k := k + 1;
    insert into courses (slug, title, description, color, position, status)
      values (rec->>'slug', rec->>'title', rec->>'desc', rec->>'color', k, 'published') returning id into c;
    insert into modules (course_id, title, position, status) values (c, rec->>'module', 1, 'published') returning id into m;
    i := 0;
    for qq in select * from jsonb_array_elements(rec->'lessons') loop
      i := i + 1;
      insert into lessons (module_id, title, objectives, body, source_ref, is_sample, position, status)
        values (m, qq->>'t', array(select jsonb_array_elements_text(qq->'obj')), qq->>'body',
                'SAMPLE - unverified demonstration content', true, i, 'published') returning id into l;
      j := 0;
      for oo in select * from jsonb_array_elements(qq->'qs') loop
        j := j + 1;
        insert into questions (lesson_id, stem, difficulty, topic, source_ref, position, status)
          values (l, oo->>'s', 1, rec->>'slug', 'SAMPLE - unverified demonstration content', j, 'published') returning id into q;
        declare n int := 0; ox jsonb; correct uuid; oid uuid; begin
          for ox in select * from jsonb_array_elements(oo->'o') loop
            insert into question_options (question_id, text, position) values (q, ox #>> '{}', n) returning id into oid;
            if n = (oo->>'a')::int then correct := oid; end if;
            n := n + 1;
          end loop;
          insert into question_answers (question_id, correct_option_id, explanation) values (q, correct, oo->>'e');
        end;
      end loop;
    end loop;
  end loop;
end $$;

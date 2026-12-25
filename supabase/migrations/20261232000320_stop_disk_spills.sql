-- These two reads wrote their sorting to disk on every call and were using up the Disk IO budget. Let them sort in memory.
alter function public.quiz_topic_counts() set work_mem = '32MB';
alter function public.offline_manifest() set work_mem = '32MB';

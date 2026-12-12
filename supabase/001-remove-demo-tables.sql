-- ONE-TIME script: removes the tables of the first demo version of the portal.
-- Run it before schema.sql, only if you already ran the old schema.
-- Never run it again afterwards: it deletes all enrollments.
drop table if exists grades cascade;
drop table if exists submissions cascade;
drop table if exists enrollments cascade;

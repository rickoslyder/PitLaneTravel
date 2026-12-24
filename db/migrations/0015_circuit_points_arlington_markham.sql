-- Circuits: move two stored points onto their venues.
--
-- The Streets of Arlington and Streets of Markham rows were created from the
-- calendar seed with coordinates 5.7 km and 25.5 km from each circuit (the
-- seed checks a coordinate only against its stated country, which both
-- satisfied), so the hub map, the travel map and the flight search centred on
-- the wrong place. The seed file, the locator snapshot and the basemap manifest
-- carry the corrected points; this brings the two rows to the same values, at
-- the column's seven decimal places.
--
--   Streets of Arlington  32.7477462,  -97.0884693
--   Streets of Markham    43.8530637,  -79.3100433
--
-- Idempotent: only a row that still holds its old coordinate moves, so running
-- it twice changes nothing and a row already corrected by hand is left alone.
-- Authored for review; it is applied by the normal migration run, never by
-- hand against a shared database. Merge it with the repository change that
-- moves the basemap origins, because the locator draws the circuit pin from
-- this row relative to those origins.

UPDATE public.circuits
   SET latitude = 32.7477462,
       longitude = -97.0884693,
       updated_at = now()
 WHERE lower(btrim(name)) = lower(btrim('Streets of Arlington'))
   AND latitude = 32.705
   AND longitude = -97.1228;

UPDATE public.circuits
   SET latitude = 43.8530637,
       longitude = -79.3100433,
       updated_at = now()
 WHERE lower(btrim(name)) = lower(btrim('Streets of Markham'))
   AND latitude = 43.6372222
   AND longitude = -79.4155556;

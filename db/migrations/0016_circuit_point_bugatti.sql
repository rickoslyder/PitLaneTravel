-- Circuits: move the Bugatti Circuit point onto its own track.
--
-- The Bugatti Circuit row was created from the calendar seed with the point
-- the seed also gives the 24-hour Circuit de la Sarthe, which lies on the
-- Mulsanne Straight, 2.4 km from the Bugatti track (way 1101935462 and the
-- four other ways OpenStreetMap maps as "Circuit Bugatti"). The hub map, the
-- travel map and the flight search therefore centred away from the circuit
-- the page is about. The seed file, the locator snapshot and the basemap
-- manifest now carry the centre of the track's mapped bounds; this brings the
-- row to the same values, at the column's seven decimal places.
--
--   Bugatti Circuit  47.9532340,  0.2134473
--
-- The Circuit de la Sarthe row keeps its point, which lies on that circuit's
-- own track. Idempotent: only a row that still holds the old coordinate moves.
-- Authored for review; it is applied by the normal migration run, never by
-- hand against a shared database. Merge it with the repository change that
-- moves the basemap origin, because the locator draws the circuit pin from
-- this row relative to that origin. It follows migration 0015.

UPDATE public.circuits
   SET latitude = 47.9532340,
       longitude = 0.2134473,
       updated_at = now()
 WHERE lower(btrim(name)) = lower(btrim('Bugatti Circuit'))
   AND latitude = 47.9333333
   AND longitude = 0.2333333;

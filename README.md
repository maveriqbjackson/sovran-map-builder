# SOVRAN map builder

Builds the surveillance map on [mysovran.online](https://mysovran.online/map.html) in the background, one state at a time,
from OpenStreetMap. This repo only holds the schedule; the builder itself lives with the site. The map data is public
on the site already, and nothing about anyone who uses SOVRAN is ever here.

Every 15 minutes it looks at the line of states asked for in Ash HQ. If one is waiting (or a built state is more
than 60 days old), it builds it and saves it to the site. Building here is free because this repo is public.

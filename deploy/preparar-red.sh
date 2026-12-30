#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p red
docker compose run -T --rm --no-deps -v "$PWD/red:/salida" -v "$PWD:/entrada:ro" rutas sh -ec '
  sed "s/weight_name  * = .routability./weight_name = \"duration\"/" /opt/car.lua >/opt/duracion.lua
  grep "weight_name = \"duration\"" /opt/duracion.lua
  cp /entrada/villa.osm.pbf /salida/villa.osm.pbf
  osrm-extract -p /opt/duracion.lua /salida/villa.osm.pbf
  osrm-partition /salida/villa.osrm
  osrm-customize /salida/villa.osrm
' </dev/null
docker compose up -d --force-recreate rutas

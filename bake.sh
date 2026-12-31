node export.mjs
g++ -ffast-math -O3 -march=native -fopenmp bake.cpp -o bake && time ./bake 64 <objs >map.raw && convert -size 2048x2048 -depth 8 gray:map.raw -quality 96 light.webp

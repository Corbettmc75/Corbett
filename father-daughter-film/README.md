# Father & Daughter: a visual journey through sound
`make.sh <recording> <work dir> [flower_s=126 portal_s=.. harmony_s=..]` listens to the recording, paints every frame, and writes `film-1080p.mp4` and `film-iphone.mp4`. The sound is copied, never re-encoded (uncompressed sound is stored losslessly), and its checksum is compared at the end.

- `analyze.py`: bass, guitar, voices, high strings and silence, frame by frame. The two voices are estimated from pitch. It also picks the moment the songs meet and the harmony; pass the times to override.
- `scenes.h`: the nine worlds. `film.cpp`: camera, transitions, light trails, glow, colour. `vec.h`: maths.
- `demo_features.py`: a stand-in rhythm for looking at scenes without a recording.

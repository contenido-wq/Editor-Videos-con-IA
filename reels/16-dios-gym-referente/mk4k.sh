G="eq=contrast=1.03:saturation=0.98,unsharp=5:5:0.45"
i=0; while read f s d; do ffmpeg -nostdin -v error -y -ss $s -t $d -i src/$f.mov -an -vf "scale=2160:3840:force_original_aspect_ratio=increase:flags=lanczos,crop=2160:3840,fps=30,$G" -c:v libx264 -crf 12 -preset medium -pix_fmt yuv420p seg$i.mp4; i=$((i+1)); done < shots.txt
for i in 0 1 2 3 4 5 6; do ffmpeg -nostdin -v error -y -sseof -0.6 -i seg$i.mp4 -frames:v 1 -vf scale=-2:400 e$i.jpg; ffmpeg -nostdin -v error -y -i seg$i.mp4 -frames:v 1 -vf scale=-2:400 b$i.jpg; done
ffmpeg -nostdin -v error -y $(for i in 0 1 2 3 4 5 6; do echo -i b$i.jpg; done) -filter_complex hstack=7 B.jpg
ffmpeg -nostdin -v error -y $(for i in 0 1 2 3 4 5 6; do echo -i e$i.jpg; done) -filter_complex hstack=7 E.jpg
ffmpeg -nostdin -v error -y -i B.jpg -i E.jpg -filter_complex vstack BE.jpg

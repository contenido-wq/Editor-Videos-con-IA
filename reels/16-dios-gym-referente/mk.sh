G="eq=brightness=-0.075:contrast=1.2:saturation=0.62,colorbalance=rs=0.15:bs=-0.2:rm=0.1:bm=-0.13,vignette=PI/4.5"
i=0; while read f s d; do ffmpeg -nostdin -v error -y -ss $s -t $d -i src/$f.mov -an -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,$G" -c:v libx264 -crf 16 -preset fast seg$i.mp4; i=$((i+1)); done < shots.txt
for i in 0 1 2 3 4 5 6; do ffmpeg -nostdin -v error -y -sseof -0.6 -i seg$i.mp4 -frames:v 1 -vf scale=-2:400 e$i.jpg; ffmpeg -nostdin -v error -y -i seg$i.mp4 -frames:v 1 -vf scale=-2:400 b$i.jpg; done
ffmpeg -nostdin -v error -y $(for i in 0 1 2 3 4 5 6; do echo -i b$i.jpg; done) -filter_complex hstack=7 B.jpg
ffmpeg -nostdin -v error -y $(for i in 0 1 2 3 4 5 6; do echo -i e$i.jpg; done) -filter_complex hstack=7 E.jpg
ffmpeg -nostdin -v error -y -i B.jpg -i E.jpg -filter_complex vstack BE.jpg

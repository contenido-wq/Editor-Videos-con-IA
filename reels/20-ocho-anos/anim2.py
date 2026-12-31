import json,sys,os
from concurrent.futures import ThreadPoolExecutor
from kie import *
BASE=(" Japanese anime action style animation: fast snappy movements with strong anticipation and impact frames, dynamic speed lines, hair and clothes whipping in the wind, quick camera push-in and whip pan, energetic, keep the same character design and colors.")
A={
'dias':"The man runs frantically inside the hamster wheel, the wheel spins very fast, the coin swings just out of reach, calendar pages whirl violently around him.",
'meses':"The man sighs and lowers his head over the envelope, red X marks slam onto the planner one after another, the clock hands spin very fast, the lamp flickers, fast camera push-in.",
'anos':"Golden sunlight bursts over the city, wind whips his shirt, he lifts his chin and smiles with confidence while the camera sweeps fast around him and buildings light up.",
'iceberg':"The camera dives fast from the man on top down under the water along the iceberg, bubbles rushing, the small scenes inside work frantically.",
'celebra':"The man leaps and punches the sky, fireworks explode rapidly one after another, confetti bursts.",
'soltar':"The man yanks his arms open, the chains shatter violently into pieces and hundreds of golden birds explode upward.",
'dios':"A burst of golden light rays strikes down, wind blasts his shirt and hair, clouds rush fast across the sky, he opens his arms wider.",
'cinco':"The man snaps his head toward the keyhole and leans in quickly, light flares out of the keyhole, the camera rushes toward it.",
'influencer':"The stage lights flash fast, the crowd jumps and waves wildly, hearts shoot upward, the man slowly lowers his head while the camera zooms in fast on him.",
'comparar':"The golden reflection suddenly steps forward and flashes, the man recoils and clenches his fist, fast camera push.",
'retador':"Lightning strikes, violent wind and rain streak across, the man charges forward fast toward the camera.",
'ia':"The giant robot lunges forward fast, its arms swinging down toward the laptop, the man jumps up in alarm, visor flashes.",
'carrera':"Both runners explode off the starting line and sprint toward the camera with speed lines and dust.",
'noche':"The man types extremely fast, papers fly off the desk, time lapse of the window sky changing rapidly, he slams his hand on the desk with determination.",
'admiran':"The man raises the microphone with energy and points at the audience, the people cheer and jump, light burst.",
'escalera':"The man sprints up the staircase very fast toward the sun, dust kicks up, the camera chases him, sun flares.",
'aliado':"The man and the robot dash forward at incredible speed with light trails and speed lines, the background rushing past.",
'castillo':"The card tower explodes and collapses in a fast shockwave, cards fly toward the camera, the man shields himself.",
'semilla':"The sapling bursts upward growing rapidly into a young tree with a shockwave of golden leaves and light, roots spreading fast.",
'reloj':"The hourglass spins and flashes, sand storms around the man in a fast vortex, he looks at the camera intensely, quick zoom to his face.",
}
def one(k):
    u=upload(f'img/{k}.png',f'jt21b_{k}.png')
    t=create({"model":"bytedance/v1-pro-fast-image-to-video","input":{"prompt":A[k]+BASE,"image_url":u,"resolution":"720p","duration":"5","aspect_ratio":"9:16"}})
    r=wait(t,1500) if t else None
    if r: dl(r,f'vid/a_{k}.mp4')
    print(k,bool(r),flush=True)
ks=sys.argv[1:] or [k for k in A if not os.path.exists(f'vid/a_{k}.mp4')]
with ThreadPoolExecutor(6) as ex: list(ex.map(one,ks))

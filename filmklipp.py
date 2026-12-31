"""Filmklipp från Pexels (fri licens för reklam). Hämtas när inlägget byggs; bara nummer och filnamn ligger i projektet."""
import os, re, subprocess, time, urllib.request
_hd = lambda s: {x.split('-')[0]: x + '.mp4' for x in s.split()}
KLIPP = _hd('''4218338-hd_1080_1920_25fps 4723571-hd_1080_1920_25fps 5473582-hd_1080_1920_30fps 6144277-hd_1080_2048_25fps
6663332-hd_1080_1872_30fps 6663659-hd_1080_1872_30fps 6664280-hd_1080_1872_30fps 6666667-hd_1080_1872_30fps 6706805-hd_1080_1920_25fps
6923011-hd_1080_1920_24fps 7049300-hd_1080_1920_30fps 7123826-hd_1080_2048_30fps 7390209-hd_1080_1920_30fps 7440083-hd_1080_2048_25fps
7440185-hd_1080_2048_25fps 7440190-hd_1080_2048_25fps 7440200-hd_1080_2048_25fps 7450681-hd_1080_2048_25fps 7626945-hd_1080_1920_25fps
7876279-hd_1080_2048_25fps 8102244-hd_1080_2048_25fps 8331895-hd_1080_2048_25fps 8331944-hd_1080_2048_25fps 9035656-hd_1080_1920_24fps
9474122-hd_1080_1920_24fps 12322786-hd_1080_1920_30fps
6639618-hd_1080_2048_25fps 4659825-hd_1080_2048_25fps 5473621-hd_1080_1920_30fps 8447672-hd_1080_2048_25fps 8447669-hd_1080_2048_25fps
5422161-hd_1080_1920_25fps 4153587-hd_1080_2048_25fps 7020172-hd_1080_1920_25fps 6503405-hd_1080_1920_30fps 6501838-hd_1080_1920_30fps
7440188-hd_1080_2048_25fps 3997176-hd_1080_2048_25fps 5422230-hd_1080_1920_25fps 5240831-hd_1080_1920_25fps 7615862-hd_1080_1920_24fps
3996976-hd_1080_2048_25fps 7575519-hd_1080_1920_24fps 5084708-hd_1080_2048_24fps 7721286-hd_1080_2048_25fps 7450001-hd_1080_2048_25fps
7449993-hd_1080_2048_25fps''')
KLIPP |= {'27523010': '12158937_1440_2560_30fps.mp4', '27573266': '12172319_1440_2560_30fps.mp4', '32152172': '13708561_1080_1920_25fps.mp4',
          '35576407': '15075355_1440_2560_60fps.mp4', '36512423': '15482036_1440_2560_30fps.mp4', '36707549': '15558864_1080_1920_30fps.mp4'}


def hamta(i, mapp):
    """Ger en fil i 1080 x 1920, 30 bilder/s, utan ljud. PROVKLIPP=true gör en märkt provyta i stället (ingen nätåtkomst)."""
    ut = f'{mapp}/{i}.mp4'
    os.makedirs(mapp, exist_ok=True)
    if os.path.exists(ut):
        return ut
    form = ['-an', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-g', '15', ut + '.tmp.mp4']
    if os.environ.get('PROVKLIPP') == 'true':
        f = ['0x8a6f60', '0x5d6b73', '0xb59a86', '0x3d3a45', '0x9fa39a'][int(i) % 5]
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'gradients=s=1080x1920:c0={f}:c1=0xe8ddd3:x0=0:y0=0:x1=1080:y1=1920:r=30:d=14', '-vf', f"drawtext=text='PROV {i}':fontsize=50:x=(w-tw)/2:y=h*.42:fontcolor=white@.5", *form], check=True)
    else:
        for n in range(4):
            try:
                r = urllib.request.Request(f'https://videos.pexels.com/video-files/{i}/{KLIPP[i]}', headers={'User-Agent': 'Mozilla/5.0'})
                d = urllib.request.urlopen(r, timeout=120).read()
                assert len(d) > 100000
                break
            except Exception as e:
                if n == 3:
                    raise SystemExit(f'Klippet {i} gick inte att hämta: {e}')
                time.sleep(4 * (n + 1))
        open(ut + '.ra', 'wb').write(d)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', ut + '.ra', '-t', '14', '-vf', 'fps=30,scale=1080:1920:force_original_aspect_ratio=increase:out_range=tv:out_color_matrix=bt709,format=yuv420p,crop=1080:1920,setsar=1,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709', *form], check=True)
        os.remove(ut + '.ra')
    os.replace(ut + '.tmp.mp4', ut)
    return ut


def langd(fil):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fil], capture_output=True, text=True, check=True).stdout)


def bild(i, tid, mapp):
    fil = hamta(i, mapp)
    return subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(min(tid, max(0, langd(fil) - .2))), '-i', fil, '-frames:v', '1', '-q:v', '2', '-f', 'mjpeg', '-'], capture_output=True, check=True).stdout

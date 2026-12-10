"""Control técnico de un video antes de publicarlo. Devuelve la lista de problemas (vacía = ok).

Revisa: que existan video, caption y chequeo de datos aprobado; formato 1080×1920 H.264/AAC;
duración entre 20 y 90 s; volumen cerca de -14 LUFS; caption corto; y que la voz diga el guion
(compara la transcripción con el texto: si se pierde más del 8 % de las palabras, falla).

Uso: python -I control.py <slug>
"""
import difflib, json, os, re, subprocess, sys, unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # con python -I no se agrega solo
import cuenta  # noqa: E402


def norm(p):
    p = unicodedata.normalize('NFD', p.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in p if unicodedata.category(c) != 'Mn'))


def sonda(video):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration',
                        '-of', 'json', video], capture_output=True, text=True)
    return json.loads(r.stdout or '{}')


def loudness(video):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    m = re.findall(r'^\s+I:\s+(-?[\d.]+) LUFS', r.stderr, re.M)
    return float(m[-1]) if m else None


def voz_coincide(slug, video):
    import numpy as np, wave, tempfile
    from faster_whisper import WhisperModel
    from numeros import a_cifras, UNIDADES_EN, MULT_EN
    idioma = cuenta.para(slug)['idioma']
    guion = json.load(open(os.path.join(cuenta.carpeta(slug), 'guion.json'), encoding='utf-8'))
    # whisper escribe "2013" donde el guion dice "dos mil trece": se pasan los números a cifras antes de comparar
    # en inglés whisper escribe "$5", "20%", "2.50" donde el guion dice "five dollars", "twenty percent", "two fifty" (en-057, 27/11: 87 %
    # con la voz bien): los números y sus unidades no se comparan, de ningún lado
    def sin_numeros(palabras):
        if idioma != 'en':
            return palabras
        sueltas = set(UNIDADES_EN) | set(MULT_EN) | {'hundred', 'dollar', 'dollars', 'cent', 'cents', 'percent', 'and'}
        return [w for w in palabras if not re.search(r'\d', w) and re.sub(r'[^a-z]', '', w.lower()) not in sueltas]
    # "ENERGY STAR" dicho en un guion en castellano: whisper lo escribe como suena ("enerchi estar"), 6 veces en 120-filtro-aire
    # (91-92 % con la voz bien, 8 y 10/12): la marca no se compara
    def sin_marca(t):
        return re.sub(r'ENERGY STAR', '', t) if idioma == 'es' else t
    esperado = ''.join(norm(w) for f in guion['frases'] for w in sin_numeros(a_cifras(sin_marca(f['texto']), idioma=idioma).split()))
    tmp = os.path.join(tempfile.gettempdir(), f'control_{slug}.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-ac', '1', '-ar', '16000', tmp], check=True)
    w = wave.open(tmp)
    audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    w.close()
    texto = ' '.join(f['texto'] for f in guion['frases'])
    # en los procesadores de GitHub el modo int8 transcribe basura ("la parrilla se precauce…", 26/10): allá, precisión completa
    calculo = 'int8' if os.name == 'nt' else 'float32'
    modelo = WhisperModel('small', device='cpu', compute_type=calculo)

    def oir(**extra):
        segs, _ = modelo.transcribe(audio, language=idioma, **extra)
        segs = list(segs)
        return segs, ''.join(norm(x) for s in segs for x in sin_numeros(a_cifras(s.text, idioma=idioma).split()))

    segs, oido = oir(initial_prompt=texto)
    # whisper a veces se "come" la última frase de un audio largo aunque se oiga (en-009, 28/10: 91 %): si no alcanza, otra pasada
    # sin arrastrar el texto anterior y sin el filtro de silencio; vale la mejor de las dos
    def semejanza(o):
        return difflib.SequenceMatcher(a=esperado, b=o, autojunk=False).ratio()
    if semejanza(oido) < 0.96:
        segs2, oido2 = oir(initial_prompt=texto, condition_on_previous_text=False, no_speech_threshold=0.9, log_prob_threshold=-2.0)
        if len(oido2) > len(oido):
            segs, oido = segs2, oido2
    # en-012 y en-022 (nov): con el guion entero como initial_prompt, whisper repite el final del guion y se salta el resto (33-40 %
    # aunque la voz esté bien): última pasada sin el guion como pista, y se queda la que más se parece
    if semejanza(oido) < 0.92:
        segs3, oido3 = oir(condition_on_previous_text=False, no_speech_threshold=0.9, log_prob_threshold=-2.0, beam_size=5)
        if semejanza(oido3) > semejanza(oido):
            segs, oido = segs3, oido3
    os.remove(tmp)
    # comparación letra por letra: "ari rang" / "arirang" o "armi" / "army" casi no restan; una frase cambiada sí
    sm = difflib.SequenceMatcher(a=esperado, b=oido, autojunk=False)
    parecido = sum(b.size for b in sm.get_matching_blocks()) / max(1, len(esperado))
    if parecido < 0.92:  # para entender el porqué en el registro (la nube daba distinto que la PC, 26/10)
        print(f'control de voz {parecido:.0%}: esperado {len(esperado)} letras, oído {len(oido)}')
        print('  oído:', ' '.join(s.text.strip() for s in segs)[:500] if isinstance(segs, list) else oido[:500])
    return parecido


def controlar(slug, voz=True):
    carpeta = cuenta.carpeta(slug)
    video = os.path.join(carpeta, f'{slug}.mp4')
    problemas = []
    for archivo in (video, os.path.join(carpeta, 'caption.txt'), os.path.join(carpeta, 'guion.json')):
        if not os.path.exists(archivo):
            problemas.append(f'falta {os.path.basename(archivo)}')
    if problemas:
        return problemas

    chequeo = os.path.join(carpeta, 'chequeo.json')
    if not os.path.exists(chequeo):
        problemas.append('falta el chequeo de datos')
    else:
        c = json.load(open(chequeo, encoding='utf-8'))
        if c.get('veredicto') != 'aprobado':
            problemas.append(f"chequeo de datos: {c.get('veredicto')} ({c.get('motivo', '')})")

    info = sonda(video)
    streams = {s['codec_name']: s for s in info.get('streams', [])}
    v = streams.get('h264')
    if not v or (v.get('width'), v.get('height')) != (1080, 1920):
        problemas.append('el video no es H.264 1080×1920')
    if 'aac' not in streams:
        problemas.append('falta audio AAC')
    dur = float(info.get('format', {}).get('duration', 0))
    if not 20 <= dur <= 90:
        problemas.append(f'duración rara: {dur:.1f} s')
    lu = loudness(video)
    if lu is None or not -16.5 <= lu <= -12:
        problemas.append(f'volumen fuera de rango: {lu} LUFS')
    caption = open(os.path.join(carpeta, 'caption.txt'), encoding='utf-8').read()
    if not 80 <= len(caption) <= 2200:
        problemas.append(f'caption de largo raro: {len(caption)} caracteres')
    if voz and not problemas:
        coincide = voz_coincide(slug, video)
        if coincide < 0.92:
            problemas.append(f'la voz no coincide con el guion ({coincide:.0%})')
    return problemas


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    p = controlar(sys.argv[1])
    print('OK' if not p else 'PROBLEMAS:\n- ' + '\n- '.join(p))

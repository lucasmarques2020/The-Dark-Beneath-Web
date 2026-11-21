"""Converte a sequência de quadros do Movie Maker (q00000000.png …) num MP4 H.264 para o site, pelo Blender (que traz
o FFmpeg embutido; o sistema não tem ffmpeg). Só o trecho do clipe (CLIPE_INICIO..CLIPE_FIM), sem áudio.

Uso: flatpak run org.blender.Blender -b --factory-startup --python quadros_para_video.py -- \\
       <pasta_quadros> <inicio> <fim> <saida.mp4> [largura=960]
"""
import sys
from pathlib import Path

import bpy

a = sys.argv[sys.argv.index("--") + 1:]
folder, start, end, out = Path(a[0]), int(a[1]), int(a[2]), Path(a[3])
width = int(a[4]) if len(a) > 4 else 960
files = [f"q{n:08d}.png" for n in range(start, end + 1) if (folder / f"q{n:08d}.png").exists()]
scene = bpy.context.scene
scene.sequence_editor_create()
strips = scene.sequence_editor.strips if hasattr(scene.sequence_editor, "strips") else scene.sequence_editor.sequences
strip = strips.new_image(name="clipe", filepath=str(folder / files[0]), channel=1, frame_start=1)
for f in files[1:]:
    strip.elements.append(f)
scene.frame_start = 1
scene.frame_end = len(files)
scene.render.fps = 30
scene.render.resolution_x = width
scene.render.resolution_y = round(width * 9 / 16)
scene.render.resolution_percentage = 100
if hasattr(scene.render.image_settings, "media_type"):  # Blender 5: o vídeo é um "media_type" próprio
    scene.render.image_settings.media_type = "VIDEO"
scene.render.image_settings.file_format = "FFMPEG"
ff = scene.render.ffmpeg
ff.format = "MPEG4"
ff.codec = "H264"
ff.constant_rate_factor = __import__("os").environ.get("TDB_QUALIDADE", "MEDIUM")  # HIGH, MEDIUM, LOW, VERYLOW
ff.ffmpeg_preset = "GOOD"
ff.gopsize = 30
ff.audio_codec = "NONE"
scene.render.filepath = str(out)
scene.render.use_file_extension = False
bpy.ops.render.render(animation=True)
print("VIDEO_OK", out, len(files), "quadros")

"""Converte um vídeo (ex.: o do HUB) para MP4 H.264 SEM ÁUDIO, na largura pedida, pelo Blender (FFmpeg embutido).
Uso: flatpak run org.blender.Blender -b --factory-startup --python video_para_site.py -- <entrada> <saida.mp4> [largura]
"""
import sys
from pathlib import Path

import bpy

a = sys.argv[sys.argv.index("--") + 1:]
src, out = Path(a[0]), Path(a[1])
width = int(a[2]) if len(a) > 2 else 1280
scene = bpy.context.scene
scene.sequence_editor_create()
strips = scene.sequence_editor.strips if hasattr(scene.sequence_editor, "strips") else scene.sequence_editor.sequences
movie = strips.new_movie(name="video", filepath=str(src), channel=1, frame_start=1)
fps = movie.fps if movie.fps > 0 else 24
scene.render.fps = round(fps)
scene.frame_start = 1
scene.frame_end = movie.frame_final_duration
scene.render.resolution_x = width
scene.render.resolution_y = round(width * movie.elements[0].orig_height / movie.elements[0].orig_width) if movie.elements else round(width * 9 / 16)
scene.render.resolution_percentage = 100
if hasattr(scene.render.image_settings, "media_type"):  # Blender 5: o vídeo é um "media_type" próprio
    scene.render.image_settings.media_type = "VIDEO"
scene.render.image_settings.file_format = "FFMPEG"
ff = scene.render.ffmpeg
ff.format = "MPEG4"
ff.codec = "H264"
ff.constant_rate_factor = __import__("os").environ.get("TDB_QUALIDADE", "MEDIUM")  # HIGH, MEDIUM, LOW, VERYLOW
ff.ffmpeg_preset = "GOOD"
ff.gopsize = round(fps)
ff.audio_codec = "NONE"
scene.render.filepath = str(out)
scene.render.use_file_extension = False
bpy.ops.render.render(animation=True)
print("VIDEO_OK", out, scene.frame_end, "quadros", scene.render.fps, "qps")

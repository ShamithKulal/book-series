"""Transcribe the narration; writes word times. python check_voice.py <models dir> <wav> [out.json]"""
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8',download_root=sys.argv[1])
s,_=m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32),word_timestamps=True,beam_size=2)
w=[]
for x in s:
    print(f"{x.start:6.1f} {x.text}"); w+=[[round(q.start,2),round(q.end,2),q.word.strip()] for q in x.words]
if len(sys.argv)>3: json.dump(w,open(sys.argv[3],'w'))

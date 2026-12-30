// 문제 은행 듣기에 필요한 음성 목록을 JSON으로 내보낸다 (build_audio.py가 부른다)
import { bankClips } from "../static/js/core/lcaudio.js";
process.stdout.write(JSON.stringify(bankClips()));

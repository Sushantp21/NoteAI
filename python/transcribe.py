import sys
import whisper

def transcribe_audio(file_path):
    model = whisper.load_model("base")
    result = model.transcribe(file_path);f,
    return result["text"]

if __name__ == "__main__":
    audio_path = sys.argv[1]
    text = transcribe_audio(audio_path)
    print(text)

# Nearby Care Finder

The public GitHub Pages demo accepts synthetic concerns and photos only. To run it locally, launch `python3 server.py` and visit http://localhost:8000. The public demo uses the same static files. No account or key is required.

## Speech and privacy

A microphone tap downloads the pinned vosk-browser 0.0.8 WebAssembly engine (integrity checked) from jsDelivr and a pinned public English Vosk small model from Hugging Face. Model assets can be cached by the browser. Voice recognition runs on the device. Audio, photos and editable transcripts stay in memory. No cloud recognizer, analytics or diagnosis. Start live conversation once and pause between fictional English messages. Each completed utterance updates nearby results on the same microphone stream after an explicit No on the emergency question. Yes or Unsure bypasses results and shows the 112 link. A tap is required to place a call.

On Android use the HTTPS page directly in Chrome. Allow microphone access in the site prompt and Android app settings. Wait for the first model download before talking. For download errors, check connectivity and available device memory and retry. Type a message and press Enter for the same conversation. Stop microphone releases the stream. Spoken acknowledgements are optional and require a local English voice. Recognition pauses during playback. Official hospital profiles are displayed by branch in the selected neighbourhood; unmatched map entries have no verified roster. This engine supplies its own language model and does not require a Chrome speech pack.

## Directory

Saved extracts are real named OpenStreetMap hospitals and clinics in three fixed neighbourhood bounding boxes (0.01° square each). Data extracted 2026-12-14. The public map refresh reads the selected box from api.openstreetmap.org when the displayed refresh option is selected or the refresh button is pressed, with a 30-second cooldown and no automatic retries. Location permission selects a neighbourhood locally. Only its public bounding box goes to the map provider. Each entry links to its OSM record. Dataset © OpenStreetMap contributors, Open Database License 1.0, https://www.openstreetmap.org/copyright . No roster, hours or credential verification follows from a map listing. The separate curated/sample specialist directory uses official profile links. Confirm care directly with providers. This is an interface prototype requiring clinical review before triage use.

The local-only optional Google Places server accepts fixed neighbourhood/type values and requires an authorised server environment key plus ENABLE_PLACES=1. It is disabled by default. The hosted version uses OpenStreetMap; no Google key or backend is deployed. Do not expose the local demo server publicly.

Speech engine: https://github.com/ccoreilly/vosk-browser . English model: https://alphacephei.com/vosk/models (small-en-us-0.15), mirrored at https://huggingface.co/Andesprit/vosk-small .
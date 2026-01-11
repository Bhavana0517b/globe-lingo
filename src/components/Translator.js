import React, { useState, useRef } from "react";
import "./Translator.css";
import languageList from "./language.json";

export default function Translator() {
  const [inputFormat, setInputFormat] = useState("en");
  const [outputFormat, setOutputFormat] = useState("hi");
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);

  const recognitionRef = useRef(null);

  const speechLangMap = {
    en: "en-US",
    hi: "hi-IN",
    te: "te-IN",
    ta: "ta-IN",
    kn: "kn-IN",
    zh: "zh-CN",
    es: "es-ES",
    de: "de-DE",
    ar: "ar-SA",
    fr: "fr-FR",
  };

  // Speech recognition
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.lang = speechLangMap[inputFormat] || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join("");
      setInputText((prev) => (prev ? prev + " " + transcript : transcript));
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        alert("Permission denied for microphone. Please allow access.");
      }
    };

    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
    } catch (err) {
      console.error("Recognition start error", err);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error(err);
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleReverseLanguage = () => {
    const prev = inputFormat;
    setInputFormat(outputFormat);
    setOutputFormat(prev);
    setInputText("");
    setTranslatedText("");
  };

  const handleRemoveInputText = () => {
    setInputText("");
    setTranslatedText("");
  };

  // ✅ Translate using MyMemory API
  const handleTranslate = async () => {
    if (!inputText) {
      alert("Please enter text to translate.");
      return;
    }

    setLoading(true);
    setTranslatedText("");

    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          inputText
        )}&langpair=${inputFormat}|${outputFormat}`
      );

      const data = await response.json();
      if (data && data.responseData && data.responseData.translatedText) {
        setTranslatedText(data.responseData.translatedText);
      } else {
        setTranslatedText("Translation failed. Please try again.");
      }
    } catch (err) {
      console.error("Translate error:", err);
      setTranslatedText("Translation failed. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="translator-card">
        <h5 className="title">Globe Lingo</h5>

        <div className="row1">
          <select
            value={inputFormat}
            onChange={(e) => {
              setInputFormat(e.target.value);
              setTranslatedText("");
            }}
            aria-label="From language"
          >
            {Object.keys(languageList).map((key) => (
              <option key={key} value={key}>
                {languageList[key].name}
              </option>
            ))}
          </select>

          <button
            className="swap-btn"
            title="Swap languages"
            onClick={handleReverseLanguage}
          >
            ⇄
          </button>

          <select
            value={outputFormat}
            onChange={(e) => {
              setOutputFormat(e.target.value);
              setTranslatedText("");
            }}
            aria-label="To language"
          >
            {Object.keys(languageList).map((key) => (
              <option key={key} value={key}>
                {languageList[key].name}
              </option>
            ))}
          </select>
        </div>

        <div className="row2">
          <div className="inputText">
            <button
              className="clear-input"
              onClick={handleRemoveInputText}
              style={{ display: inputText ? "block" : "none" }}
            >
              ✕
            </button>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type here or use Start Listening."
            />
            <div className="listening-controls">
              {!isListening ? (
                <button className="listen-btn" onClick={startListening}>
                  🎙️ Start Listening
                </button>
              ) : (
                <button className="stop-btn" onClick={stopListening}>
                  🛑 Stop Listening
                </button>
              )}
            </div>
          </div>

          <div className="outputText" aria-live="polite">
            {loading ? (
              <em>Translating...</em>
            ) : translatedText ? (
              translatedText
            ) : (
              <span className="muted">Translated text will appear here</span>
            )}
          </div>
        </div>

        <div className="row3">
          <button
            className="translate-btn"
            onClick={handleTranslate}
            disabled={loading}
          >
            {loading ? "Translating..." : "Translate"}
          </button>
        </div>
      </div>
    </div>
  );
}

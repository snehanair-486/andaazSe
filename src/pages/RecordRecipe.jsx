import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../data/mockRecipes';
import { useRecipes } from '../context/RecipeContext';
import { transcribeAudio, uploadAudioFile } from '../services/api';
import AudioRecorder from '../components/AudioRecorder';

export default function RecordRecipe() {
  const navigate = useNavigate();
  const { setPendingWorkflow, showToast } = useRecipes();

  const [recipeName, setRecipeName] = useState('');
  const [personName, setPersonName] = useState('');
  const [language, setLanguage] = useState('Hindi');
  const [audioData, setAudioData] = useState(null);

  // Real upload & Groq transcription state
  const [uploadedAudioId, setUploadedAudioId] = useState(null);
  const [stage, setStage] = useState('idle'); // 'idle' | 'uploading' | 'transcribing' | 'transcribed'
  const [transcript, setTranscript] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('');
  const [error, setError] = useState('');

  const isBusy = stage === 'uploading' || stage === 'transcribing';
  const selectedLangObj = SUPPORTED_LANGUAGES.find((l) => l.label === language);

  const handleAudioReady = (data) => {
    setAudioData(data);
    setUploadedAudioId(null);
    setTranscript('');
    setDetectedLanguage('');
    setStage('idle');
    setError('');
  };

  const handleClearAudio = () => {
    setAudioData(null);
    setUploadedAudioId(null);
    setTranscript('');
    setDetectedLanguage('');
    setStage('idle');
    setError('');
  };

  // Step 2 & 3: Upload recording to backend/uploads/ -> Transcribe with Groq Whisper
  const handleUploadAndTranscribe = async () => {
    if (isBusy) return;
    if (!audioData?.blob) {
      setError('Please record or upload an audio clip first.');
      return;
    }

    setError('');
    let audioId = uploadedAudioId;

    try {
      // Only upload once if retrying transcription on an already-uploaded file
      if (!audioId) {
        setStage('uploading');
        const uploadResult = await uploadAudioFile(audioData.blob, audioData.fileName);
        audioId = uploadResult.audioId || uploadResult.audioFileName;
        setUploadedAudioId(audioId);
      }

      setStage('transcribing');
      const transcribeResult = await transcribeAudio({
        audioId,
        language,
      });

      setTranscript(transcribeResult.transcript || '');
      setDetectedLanguage(transcribeResult.detectedLanguage || language);
      setStage('transcribed');
      showToast('Transcription complete! Review your transcript below.');
    } catch (err) {
      setStage('idle');
      setError(
        err.message ||
          'Transcription failed. Please check your Groq API configuration and try again.'
      );
    }
  };

  // Step 4: Navigate to /processing where Groq extracts the structured recipe JSON
  const handleGenerateRecipe = () => {
    if (isBusy) return;
    if (!transcript.trim()) {
      setError('Please enter or transcribe the recipe narration before generating.');
      return;
    }

    setPendingWorkflow({
      recipeName: recipeName.trim(),
      contributorName: personName.trim() || 'Family Storyteller',
      language: detectedLanguage || language,
      transcript: transcript.trim(),
      audioId: uploadedAudioId,
      audioFileName: uploadedAudioId,
      audioUrl: audioData?.url || null,
    });

    navigate('/processing');
  };

  return (
    <div className="paper-surface min-h-[calc(100vh-74px)] pb-20 pt-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E3D5] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#C66B45]">
            <Sparkles className="h-3.5 w-3.5" />
            Capture a Family Memory
          </p>
          <h1 className="font-display mt-4 text-3xl font-bold text-[#51372C] sm:text-4xl">
            Record a Recipe Story
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#765B4E] sm:text-base">
            Record or upload a voice note in English, Hindi, or Tamil. Groq Whisper transcribes
            it directly so you can review before extracting the recipe.
          </p>
        </div>

        {/* Main Card */}
        <div className="mt-9 rounded-[2rem] border border-[#E8CEB8] bg-[#FFFDF9] p-6 shadow-[0_18px_40px_-18px_rgba(81,55,44,0.16)] sm:p-9 space-y-8">
          {/* Details Form */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="recipe-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#765B4E]"
              >
                Recipe Name <span className="normal-case font-normal text-[#9B8275]">(optional)</span>
              </label>
              <input
                id="recipe-name"
                type="text"
                value={recipeName}
                onChange={(e) => setRecipeName(e.target.value)}
                disabled={isBusy}
                placeholder="e.g., Dadi's Gajar Ka Halwa"
                className="w-full rounded-2xl border border-[#E8CEB8] bg-[#FFF9F0] px-4 py-3 text-sm text-[#51372C] placeholder-[#9B8275] transition focus:border-[#C66B45] focus:outline-none focus:ring-2 focus:ring-[#C66B45]/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="person-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#765B4E]"
              >
                Who Is Sharing This?
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8275]" />
                <input
                  id="person-name"
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  disabled={isBusy}
                  placeholder="e.g., Kamla Dadi, Lakshmi Paati"
                  className="w-full rounded-2xl border border-[#E8CEB8] bg-[#FFF9F0] py-3 pl-10 pr-4 text-sm text-[#51372C] placeholder-[#9B8275] transition focus:border-[#C66B45] focus:outline-none focus:ring-2 focus:ring-[#C66B45]/20 disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {/* Language Selector */}
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#765B4E]">
              Spoken Language
            </p>
            <div className="grid grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const active = language === lang.label;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setLanguage(lang.label)}
                    className={`rounded-2xl border px-3 py-3 text-center transition-all duration-200 disabled:opacity-60 ${
                      active
                        ? 'border-[#C66B45] bg-[#FDF1E8] text-[#51372C] shadow-[0_6px_16px_-8px_rgba(198,107,69,0.5)]'
                        : 'border-[#E8CEB8] bg-[#FFF9F0] text-[#765B4E] hover:border-[#C66B45]/45 hover:bg-[#FCF3E6]'
                    }`}
                  >
                    <span className="block text-sm font-bold">{lang.label}</span>
                    <span className="mt-0.5 block text-xs opacity-75">{lang.nativeLabel}</span>
                  </button>
                );
              })}
            </div>
            {selectedLangObj && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#78866B]">
                <Info className="h-3.5 w-3.5 shrink-0" />
                {selectedLangObj.hint}
              </p>
            )}
          </div>

          {/* Audio Recorder / Uploader */}
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#765B4E]">
              Step 1 · Audio Recording or Upload
            </p>
            <AudioRecorder
              audioData={audioData}
              onAudioReady={handleAudioReady}
              onClear={handleClearAudio}
            />
          </div>

          {/* Step 2: Upload & Transcribe Action */}
          {audioData && stage !== 'transcribed' && (
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-5 sm:flex-row">
              <div>
                <p className="text-sm font-bold text-[#51372C]">
                  {uploadedAudioId
                    ? 'Audio saved locally — ready to transcribe'
                    : 'Ready to upload & transcribe with Groq'}
                </p>
                <p className="mt-0.5 text-xs text-[#765B4E]">
                  {stage === 'uploading'
                    ? 'Saving audio securely to your local backend…'
                    : stage === 'transcribing'
                    ? 'Converting speech into text with Groq Whisper…'
                    : 'Your original spoken language will be preserved in the transcript.'}
                </p>
              </div>

              <button
                type="button"
                disabled={isBusy}
                onClick={handleUploadAndTranscribe}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#51372C] px-6 py-3 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#3A251D] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : uploadedAudioId ? (
                  <RotateCcw className="h-4 w-4" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {stage === 'uploading'
                  ? 'Uploading…'
                  : stage === 'transcribing'
                  ? 'Transcribing…'
                  : uploadedAudioId
                  ? 'Retry Transcription'
                  : 'Upload & Transcribe'}
              </button>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[#E5B8AC] bg-[#FDF2EE] px-4 py-3 text-sm text-[#8C3D20] animate-fade-rise"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="flex-1">
                <p className="font-medium">{error}</p>
                {uploadedAudioId && !isBusy && (
                  <button
                    type="button"
                    onClick={handleUploadAndTranscribe}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 hover:text-[#51372C]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry transcription without re-uploading
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Actual Groq Transcript Review & Edit */}
          {stage === 'transcribed' && (
            <div className="rounded-3xl border border-[#C9D3BF] bg-[#F3F6EF] p-5 sm:p-6 animate-fade-rise space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-[#5F6C54]" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#51372C]">
                      Review Transcript
                    </h2>
                    <p className="text-xs text-[#5F6C54]">
                      Transcribed via Groq Whisper · Detected language: {detectedLanguage || language}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleUploadAndTranscribe}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4DFCA] bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Re-transcribe
                </button>
              </div>

              <textarea
                rows={6}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                aria-label="Editable recipe transcript"
                className="w-full rounded-2xl border border-[#D4DFCA] bg-[#FFFDF9] p-4 text-sm leading-relaxed text-[#51372C] focus:border-[#78866B] focus:outline-none focus:ring-2 focus:ring-[#78866B]/20"
              />

              <p className="flex items-center gap-1.5 text-xs text-[#5F6C54]">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                Feel free to fix any spelling of family spice names before generating the recipe.
              </p>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#F5E3D5] pt-6 sm:flex-row">
            <div className="flex items-center gap-2 text-xs text-[#765B4E]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#78866B]" />
              <span>Stored locally in SQLite &amp; backend uploads. Processed via Groq AI.</span>
            </div>

            <button
              type="button"
              onClick={handleGenerateRecipe}
              disabled={!transcript.trim() || isBusy}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-all duration-200 sm:w-auto ${
                transcript.trim() && !isBusy
                  ? 'bg-[#C66B45] text-[#FFF9F0] shadow-[0_12px_24px_-8px_rgba(198,107,69,0.65)] hover:-translate-y-0.5 hover:bg-[#A95432]'
                  : 'cursor-not-allowed bg-[#E8CEB8]/80 text-[#9B8275]'
              }`}
            >
              Generate My Recipe
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Helpful Recording Prompts */}
        <div className="mt-7 rounded-3xl border border-[#E8CEB8]/80 bg-[#FCF3E6]/75 p-6">
          <h2 className="font-display text-lg font-bold text-[#51372C]">
            Gentle prompts to spark the story
          </h2>
          <ul className="mt-3 grid gap-2.5 text-sm text-[#765B4E] sm:grid-cols-2">
            <li>• "When do you usually make this dish at home?"</li>
            <li>• "How do you know when the masala or ghee is ready?"</li>
            <li>• "What small mistake do beginners usually make?"</li>
            <li>• "What is the secret ingredient or final garnish?"</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

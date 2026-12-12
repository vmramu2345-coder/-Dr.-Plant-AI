import React from 'react';
import AudioPlayer from './AudioPlayer';

export function KeyPointText({ text, className = '' }) {
  const content = typeof text === 'string' ? text.trim() : '';
  const firstSentence = content.match(/^(.+?[.!?।])(?:\s+|$)([\s\S]*)$/u);

  return (
    <p className={className}>
      {firstSentence ? (
        <>
          <strong className="font-bold text-inherit">{firstSentence[1]}</strong>
          {firstSentence[2] && ` ${firstSentence[2]}`}
        </>
      ) : (
        <strong className="font-bold text-inherit">{content}</strong>
      )}
    </p>
  );
}

export default function DiagnosisResult({ diagnosisData }) {
  return (
    <div className="bg-slate-900 p-4 rounded-xl text-white space-y-4">
      <h3 className="text-lg font-bold text-emerald-400">
        {diagnosisData.diseaseName}
      </h3>

      <KeyPointText text={diagnosisData.description} className="text-sm text-slate-300" />

      {/* Renders speech synthesis audio button */}
      <AudioPlayer text={`${diagnosisData.diseaseName}. ${diagnosisData.description}`} />
    </div>
  );
}

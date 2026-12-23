// say('receipt') membacakan kata. Suara berhenti sendiri saat pindah halaman.
import { useCallback, useEffect } from 'react';
import { speak, stopSpeaking } from '../services/speech.js';
import { useI18n } from './useI18n.js';
import { useToast } from './useToast.js';

export function useSpeech() {
  const { t } = useI18n();
  const { message, showMessage } = useToast();
  useEffect(() => stopSpeaking, []);
  const say = useCallback((text) => speak([{ text }], { onUnavailable: () => showMessage(t('audio.missing')) }), [showMessage, t]);
  return { say, message };
}

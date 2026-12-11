import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, AppState, Platform, Pressable, StatusBar, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { CormorantGaramond_600SemiBold_Italic } from '@expo-google-fonts/cormorant-garamond/600SemiBold_Italic';
import { advance, newRun, pause, resume, turn } from './game.mjs';
import { MOSAICS } from './mosaics';
import { Chapel, Surround } from './Chapel';
import { Glass, getField } from './Glass';
import { Heart, Icon, Ornament } from './Icons';
import { ScriptureLibrary, ScriptureLink, ScriptureQuote } from './Scripture';
import { GAME_OVER_SCRIPTURE, TITLE_SCRIPTURE, scriptureForWindow } from './scripture.mjs';
import Input from './Input';
import { useChime } from './chime';
import {
  ADS_ENABLED, AdsBanner, AdsProvider, BANNER_RESERVE, useRestartInterstitial,
} from './ads';
import { subscribeTVRemote } from './tvRemote';

const WEB = Platform.OS === 'web';
const TV = Platform.isTV === true;
const KEYS = { best: 'sgs.best', muted: 'sgs.muted', tutorial: 'sgs.learned' };
const format = (n) => n.toLocaleString();
const save = (key, value) => { void AsyncStorage.setItem(key, String(value)).catch(() => {}); };
const valueIn = (entries, key) => entries.find(([entry]) => entry === key)?.[1];
const motionQuery = '(prefers-reduced-motion: reduce)';

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => WEB && !!globalThis.matchMedia?.(motionQuery).matches);
  useEffect(() => {
    if (WEB) {
      const query = globalThis.matchMedia?.(motionQuery);
      query?.addEventListener('change', (listener));
      return () => query?.removeEventListener('change', listener);
      function listener(event) { setReduced(event.matches); }
    }
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (mounted) setReduced(value); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { mounted = false; subscription.remove(); };
  }, []);
  return reduced;
}

function useKeyboardHint() {
  const keyboardQuery = '(hover: hover) and (pointer: fine)';
  const [keyboard, setKeyboard] = useState(() => WEB && !!globalThis.matchMedia?.(keyboardQuery).matches);
  useEffect(() => {
    if (!WEB) return;
    const query = globalThis.matchMedia?.(keyboardQuery);
    const listener = (event) => setKeyboard(event.matches);
    query?.addEventListener('change', listener);
    return () => query?.removeEventListener('change', listener);
  }, []);
  return keyboard;
}

function Control({ label, id, icon, onPress, selected }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }}
      testID={id} hitSlop={2} onPress={onPress}
      style={({ pressed, hovered }) => [styles.control, (pressed || hovered) && styles.controlHover]}>
      <Icon name={icon} size={19} />
    </Pressable>
  );
}

function Action({ label, icon, onPress, id, innerRef, disabled, preferredFocus }) {
  return (
    <Pressable accessibilityRole="button" testID={id} onPress={onPress}
      ref={innerRef} disabled={disabled} hasTVPreferredFocus={preferredFocus}
      style={({ pressed, hovered }) => [styles.action, (pressed || hovered) && styles.actionHover]}>
      <Icon name={icon} color="#f5e9cf" size={18} />
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function Footer({ run, design, tutorial, keyboard, bottom }) {
  return (
    <View pointerEvents="none" style={[styles.footer, { bottom }]}>
      {tutorial ? <View style={styles.hint} testID="tutorial">
        <Icon name="arrows" size={19} />
        <View style={styles.hintCopy}>
          <Text style={styles.hintText}>Drag to turn the window</Text>
          {keyboard && <Text style={styles.hintSub}>or use the ← and → arrow keys</Text>}
        </View>
      </View> : <>
        <View style={styles.progressLine} accessibilityLabel={`${run.lit.length} of 12 panes`}>
          {Array.from({ length: 12 }, (_, i) => <View key={i}
            style={[styles.progressMark, i < run.lit.length && styles.progressLit]} />)}
        </View>
        <View style={styles.progressCaption}>
          <Text style={styles.windowName}>{design.name}</Text>
          <Text testID="progress" style={styles.windowCount}>{run.lit.length} / 12</Text>
        </View>
      </>}
    </View>
  );
}

function Game() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [fontsReady] = useFonts({ Cormorant: CormorantGaramond_600SemiBold, CormorantItalic: CormorantGaramond_600SemiBold_Italic });
  const [bannerHeight, setBannerHeight] = useState(ADS_ENABLED ? BANNER_RESERVE : 0);
  const [reader, setReader] = useState(() => WEB && globalThis.location?.hash === '#scripture' ? { passage: null } : null);
  const bannerVisible = ADS_ENABLED && !TV && !WEB && !reader;
  const reservedBanner = bannerVisible ? Math.max(bannerHeight, BANNER_RESERVE) : 0;
  const desktop = width >= 640 || TV;
  const availableH = Math.max(1, height - reservedBanner - (desktop && !TV ? 44 : 0));
  const stageH = desktop ? Math.max(1, Math.min(950, availableH)) : availableH;
  const stageW = desktop ? Math.min(452, width - 48, stageH * .51) : width;
  const field = useMemo(() => getField(Math.max(1, stageW), Math.max(1, stageH)), [stageW, stageH]);
  const reducedMotion = useReducedMotion();
  const keyboard = useKeyboardHint();
  const chime = useChime();
  const showRestartAd = useRestartInterstitial();
  const [frame, setFrame] = useState({ run: null, now: 0 });
  const [best, setBest] = useState(0);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);
  const model = useRef(null);
  const drag = useRef(null);
  const settings = useRef({ muted: false, best: 0, learned: false });
  const action = useRef(null);
  const pauseButton = useRef(null);
  const resumed = useRef(false);

  useEffect(() => {
    let mounted = true;
    void AsyncStorage.multiGet(Object.values(KEYS)).then((entries) => {
      if (!mounted) return;
      settings.current.best = Math.max(0, Number.parseInt(valueIn(entries, KEYS.best), 10) || 0);
      settings.current.muted = valueIn(entries, KEYS.muted) === 'true';
      settings.current.learned = valueIn(entries, KEYS.tutorial) === 'true';
      setBest(settings.current.best);
      setMuted(settings.current.muted);
    }).catch(() => {}).finally(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);

  const apply = useCallback((next, now, audible = true) => {
    const previous = model.current;
    model.current = next;
    if (next.result?.hit && next.result !== previous?.result) {
      if (audible && !settings.current.muted) chime.play(next.phase === 'complete');
      if (next.score > settings.current.best) {
        settings.current.best = next.score;
        setBest(next.score);
        save(KEYS.best, next.score);
      }
    }
    if (previous?.phase === 'tutorial' && next.phase === 'fall') {
      settings.current.learned = true;
      save(KEYS.tutorial, true);
    }
    setFrame({ run: next, now });
  }, [chime]);

  const active = !!frame.run && frame.run.pausedAt === null && !['tutorial', 'over'].includes(frame.run.phase);
  useEffect(() => {
    if (!active) return;
    let id;
    const tick = () => {
      const now = performance.now();
      const current = model.current;
      if (!current || current.pausedAt !== null || current.phase === 'over') return;
      const next = advance(current, now);
      apply(next, now);
      if (next.phase !== 'over') id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active, apply]);

  const start = useCallback(() => {
    if (!ready) return;
    if (!settings.current.muted) chime.unlock();
    const now = performance.now();
    drag.current = null;
    apply(newRun(now, !settings.current.learned), now);
  }, [apply, chime, ready]);

  const restartAfterGameOver = useCallback(() => {
    showRestartAd(start);
  }, [showRestartAd, start]);

  const rotate = useCallback((degrees) => {
    const current = model.current;
    if (!current || current.pausedAt !== null) return;
    const now = performance.now();
    const next = turn(current, degrees, now);
    if (next !== current) apply(next, now);
  }, [apply]);

  useEffect(() => {
    if (!TV) return;
    return subscribeTVRemote((event) => {
      if (reader) return;
      if (event.eventKeyAction === 0) return;
      if (event.eventType === 'left') rotate(-90);
      if (event.eventType === 'right') rotate(90);
    });
  }, [reader, rotate]);

  const pauseGame = useCallback((audible = false) => {
    const current = model.current;
    if (!current || current.pausedAt !== null || current.phase === 'over') return;
    drag.current = null;
    const now = performance.now();
    apply(pause(current, now), now, audible);
  }, [apply]);

  const openScripture = (passage = null) => {
    pauseGame();
    setReader({ passage });
  };

  const closeScripture = useCallback(() => {
    if (WEB && window.location.hash === '#scripture') {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
    setReader(null);
  }, []);

  const resumeGame = useCallback(() => {
    const current = model.current;
    if (!current || current.pausedAt === null || (WEB && document.hidden)) return;
    if (!settings.current.muted) chime.unlock();
    const now = performance.now();
    resumed.current = true;
    apply(resume(current, now), now);
  }, [apply, chime]);

  useEffect(() => {
    if (WEB) {
      const onVisibility = () => { if (document.hidden) pauseGame(); };
      const onKey = (event) => {
        if (reader || event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === 'Escape' && model.current && model.current.phase !== 'over') {
          event.preventDefault();
          if (model.current.pausedAt === null) pauseGame(true);
          else resumeGame();
        }
        if (['ArrowLeft', 'ArrowRight'].includes(event.key) && model.current?.pausedAt === null) {
          event.preventDefault();
          if (!event.repeat) rotate(event.key === 'ArrowRight' ? 90 : -90);
        }
      };
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('keydown', onKey);
      };
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') pauseGame();
    });
    return () => subscription.remove();
  }, [pauseGame, reader, resumeGame, rotate]);

  const toggleSound = () => {
    const next = !settings.current.muted;
    settings.current.muted = next;
    if (!next) chime.unlock();
    setMuted(next);
    save(KEYS.muted, next);
  };

  const begin = (id, x, playAreaWidth = stageW - (desktop ? 2 : 0)) => {
    const current = model.current;
    if (!current || current.pausedAt !== null || current.phase === 'over' || !current.hearts || drag.current) return false;
    drag.current = { id, x, playAreaWidth, moved: false };
    return true;
  };
  const move = (id, x) => {
    const held = drag.current;
    if (!held || held.id !== id) return;
    const pixels = x - held.x;
    if (!pixels || (!held.moved && model.current.phase === 'tutorial' && Math.abs(pixels) < 4)) return;
    held.x = x;
    held.moved = true;
    rotate(pixels / held.playAreaWidth * 360);
  };
  const end = (id) => {
    if (drag.current?.id === id) drag.current = null;
  };

  const { run, now } = frame;
  const paused = !!run && run.pausedAt !== null;
  const over = run?.phase === 'over';
  const tutorial = run?.phase === 'tutorial';
  const complete = run?.phase === 'complete';
  const windowScripture = complete ? scriptureForWindow(run.completed) : null;
  const design = MOSAICS[(run?.completed ?? 0) % MOSAICS.length];
  const sheetVisible = paused || over;
  const status = run?.phase === 'result' ? (run.result.hit ? '+10' : '−1 heart') : '';
  const top = Math.max(16, desktop ? 16 : insets.top + 7);
  const bottom = Math.max(13, desktop ? 13 : insets.bottom + 7);
  const unit = Math.min(stageW / 390, stageH / 800);
  const titleSize = Math.max(44, Math.min(74, 72 * unit));
  const titleFont = fontsReady && styles.serif;
  const titleItalic = fontsReady && styles.serifItalic;

  useEffect(() => {
    if (!WEB) return;
    if (reader) return;
    if (sheetVisible) action.current?.focus?.();
    if (!sheetVisible && resumed.current) {
      resumed.current = false;
      pauseButton.current?.focus?.();
    }
  }, [reader, sheetVisible]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#efe1c7" />
      {desktop && !TV && <View pointerEvents="none" style={StyleSheet.absoluteFill}><Surround /></View>}
      <View style={[styles.stage, { width: stageW, height: stageH }, desktop && styles.framed]} testID="play-area">
        <View pointerEvents="none" style={StyleSheet.absoluteFill}><Chapel /></View>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Glass field={field} run={run} now={now} reducedMotion={reducedMotion} />
        </View>
        <Input begin={begin} move={move} end={end} />
        <View pointerEvents="box-none" style={[styles.hud, { top }]}>
          {run ? <View pointerEvents="none" style={styles.scoreBlock}>
            <Text style={styles.label}>Score</Text>
            <Text testID="score" style={[styles.score, titleFont]}>{format(run.score)}</Text>
          </View> : <View style={styles.scoreBlock} pointerEvents="none" />}
          {run && <View pointerEvents="none" style={styles.hearts} testID="hearts"
            accessible accessibilityLabel={`${run.hearts} of 3 hearts`}>
            {[0, 1, 2].map((i) => <Heart key={i} full={i < run.hearts} />)}
          </View>}
          <View pointerEvents="box-none" style={styles.controls}>
            <Control id="sound-control" label={muted ? 'Unmute sound' : 'Mute sound'} icon={muted ? 'muted' : 'audio'}
              onPress={toggleSound} selected={muted} />
            {run && !sheetVisible && <Pressable accessibilityRole="button" accessibilityLabel="Pause" testID="pause"
              ref={pauseButton} onPress={() => pauseGame(true)} hitSlop={2}
              style={({ pressed, hovered }) => [styles.control, (pressed || hovered) && styles.controlHover]}>
              <Icon name="pause" size={20} />
            </Pressable>}
          </View>
        </View>

        {!run && <View pointerEvents="box-none" style={[styles.titleGroup, { top: stageH * .19 }]}>
          <Ornament />
          <View pointerEvents="none" style={styles.titleWords} accessible accessibilityRole="header" accessibilityLabel="Gospel Glass">
            <Text style={[styles.title, titleFont, { fontSize: titleSize * .79, lineHeight: titleSize * .77 }]} numberOfLines={1}>Gospel</Text>
            <Text style={[styles.title, styles.glassTitle, titleItalic, { fontSize: titleSize * 1.1, lineHeight: titleSize * 1.02 }]} numberOfLines={1}>Glass</Text>
          </View>
          <View pointerEvents="none" style={styles.titleVerse}>
            <ScriptureQuote passage={TITLE_SCRIPTURE} fontsReady={fontsReady} testID="title-scripture" />
          </View>
          <View style={styles.titleActions}>
            <Action label="Play" icon="play" onPress={start} id="play" disabled={!ready} preferredFocus={TV} />
            <ScriptureLink onPress={() => openScripture()} testID="open-scripture" />
          </View>
        </View>}

        {run && !sheetVisible && <Footer run={run} design={design} tutorial={tutorial} keyboard={keyboard} bottom={bottom} />}
        {windowScripture && !sheetVisible && <View style={[styles.completion, { top: stageH * .315 }]} testID="window-scripture">
          <Text testID="feedback" accessibilityLiveRegion="polite" style={styles.completionLabel}>Window complete</Text>
          <ScriptureQuote passage={windowScripture} fontsReady={fontsReady} />
          <ScriptureLink label="Read passage" onPress={() => openScripture(windowScripture)} testID="read-window-scripture" />
        </View>}
        {status && !sheetVisible && <View pointerEvents="none" style={[styles.feedback, { top: stageH * .544 }]}>
          <Text testID="feedback" accessibilityLiveRegion="polite" style={[
            styles.feedbackText,
            status === '−1 heart' && styles.missText,
          ]}>{status}</Text>
        </View>}
        {sheetVisible && <View style={[styles.veil, { paddingTop: stageH * .215 }]}>
          <View style={styles.sheet} accessibilityViewIsModal>
            <Ornament />
            <Text accessibilityRole="header" style={[styles.sheetTitle, titleFont]}>{over ? 'Out of hearts' : 'Paused'}</Text>
            {over && <View style={styles.results}>
              <View style={styles.resultStat}>
                <Text style={styles.label}>Final score</Text>
                <Text testID="final-score" style={[styles.resultValue, titleFont]}>{format(run.score)}</Text>
              </View>
              <View style={[styles.resultStat, styles.bestStat]}>
                <Text style={styles.label}>Personal best</Text>
                <Text testID="personal-best" style={[styles.resultValue, titleFont]}>{format(best)}</Text>
              </View>
            </View>}
            {over && <View style={styles.endVerse}><ScriptureQuote passage={GAME_OVER_SCRIPTURE} fontsReady={fontsReady} testID="game-over-scripture" /></View>}
            <Action label={over ? 'Play again' : 'Resume'} icon={over ? 'replay' : 'play'}
              onPress={over ? restartAfterGameOver : resumeGame} id={over ? 'restart' : 'resume'}
              innerRef={action} preferredFocus={TV} />
            <ScriptureLink onPress={() => openScripture(over ? GAME_OVER_SCRIPTURE : windowScripture)} testID="sheet-scripture" />
          </View>
        </View>}
      </View>
      {bannerVisible && <AdsBanner visible={bannerVisible} width={Math.min(stageW, width)} onHeight={setBannerHeight} />}
      {reader && <ScriptureLibrary passage={reader.passage} onClose={closeScripture} fontsReady={fontsReady}
        width={Math.min(stageW - 24, 428)} height={Math.min(stageH - Math.max(40, insets.top + insets.bottom + 24), 730)} />}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AdsProvider>
        <Game />
      </AdsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#d6c7ab', overflow: 'hidden' },
  stage: { position: 'relative', backgroundColor: '#efe1c7', overflow: 'hidden' },
  framed: { borderRadius: 25, borderWidth: 1, borderColor: '#a08966', boxShadow: '0 26px 85px rgba(52,38,22,.28), 0 4px 12px rgba(52,38,22,.16)' },
  hud: { position: 'absolute', left: 16, right: 16, minHeight: 51, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', zIndex: 3 },
  scoreBlock: { minWidth: 78, paddingLeft: 3, paddingTop: 2 },
  label: { textTransform: 'uppercase', letterSpacing: 1.45, fontSize: 10, color: '#65553f', fontWeight: '700' },
  score: { color: '#382e25', fontSize: 37, lineHeight: 39, fontVariant: ['tabular-nums'] },
  hearts: { flexDirection: 'row', gap: 4, justifyContent: 'center', position: 'absolute', top: 12, alignSelf: 'center', left: '50%', transform: [{ translateX: -32.5 }] },
  controls: { flexDirection: 'row', gap: 6, marginLeft: 'auto' },
  control: { height: 44, width: 44, borderRadius: 22, borderWidth: 1, borderColor: '#af9979', backgroundColor: '#f3e7ce', alignItems: 'center', justifyContent: 'center' },
  controlHover: { backgroundColor: '#e9d8b8' },
  titleGroup: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  titleWords: { alignItems: 'center', marginTop: 7 },
  title: { color: '#352a21', textAlign: 'center', fontFamily: WEB ? 'Georgia, serif' : 'serif', letterSpacing: -1.9 },
  glassTitle: { paddingHorizontal: 10, color: '#39362a', fontStyle: 'italic' },
  serif: { fontFamily: 'Cormorant' },
  serifItalic: { fontFamily: 'CormorantItalic', fontStyle: 'normal' },
  titleVerse: { marginTop: 10, maxWidth: 268 },
  titleActions: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  action: { minHeight: 47, minWidth: 136, paddingHorizontal: 24, borderRadius: 8, borderWidth: 1, gap: 8,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#30392d', borderColor: '#252e24',
    boxShadow: '0 3px 6px rgba(54,46,26,.16)' },
  actionHover: { backgroundColor: '#465241' },
  actionText: { fontSize: 15, color: '#fff4de', fontWeight: '700', letterSpacing: .15 },
  footer: { position: 'absolute', alignItems: 'center', left: 12, right: 12 },
  progressLine: { flexDirection: 'row', gap: 4 },
  progressMark: { width: 5.5, height: 5.5, transform: [{ rotate: '45deg' }], borderWidth: .9, borderColor: '#8a7455', backgroundColor: '#f2e3c6' },
  progressLit: { backgroundColor: '#9f6d3d', borderColor: '#835933' },
  progressCaption: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
  windowName: { color: '#4e3e2c', fontSize: 12, fontWeight: '700' },
  windowCount: { color: '#5f4e38', fontSize: 11, fontVariant: ['tabular-nums'] },
  hint: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, paddingVertical: 5, borderWidth: 1,
    borderColor: '#bfa783', borderRadius: 9, gap: 7, backgroundColor: '#f4e7cb' },
  hintCopy: { alignItems: 'center' },
  hintText: { color: '#483b2c', fontSize: 12, fontWeight: '700' },
  hintSub: { color: '#60513d', fontSize: 10, marginTop: 2 },
  feedback: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  feedbackText: { color: '#384634', borderColor: '#958e66', backgroundColor: '#f9edcf', borderWidth: 1, borderRadius: 6,
    minWidth: 42, textAlign: 'center', overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 4, fontSize: 12, fontWeight: '700' },
  missText: { color: '#8a3444', borderColor: '#ae7a70' },
  completion: { position: 'absolute', alignSelf: 'center', width: '78%', maxWidth: 324, alignItems: 'center',
    gap: 9, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 3, borderRadius: 12, borderWidth: 1,
    borderColor: '#b69b72', backgroundColor: '#f7ecd5', boxShadow: '0 4px 15px rgba(76,54,30,.13)' },
  completionLabel: { color: '#6e4b2b', fontSize: 12, fontWeight: '700' },
  veil: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(71,54,36,.22)', alignItems: 'center', zIndex: 2 },
  sheet: { alignItems: 'center', width: '80%', maxWidth: 322, borderRadius: 13, paddingHorizontal: 16,
    paddingTop: 16, paddingBottom: 8, borderWidth: 1, borderColor: '#b69b72', backgroundColor: '#f7ecd5',
    boxShadow: '0 12px 45px rgba(76,54,30,.17)' },
  sheetTitle: { marginTop: 3, marginBottom: 15, color: '#3b2f25', fontSize: 43, lineHeight: 45, textAlign: 'center' },
  results: { flexDirection: 'row', marginBottom: 16, alignSelf: 'stretch' },
  resultStat: { flex: 1, alignItems: 'center', gap: 4 },
  bestStat: { borderLeftWidth: 1, borderColor: '#d5bf9d' },
  resultValue: { color: '#382e25', fontSize: 31, fontVariant: ['tabular-nums'] },
  endVerse: { marginBottom: 15, alignSelf: 'stretch' },
});
